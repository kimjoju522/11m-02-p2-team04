// Gemini API 연결. createClassPlan()의 두 번째 인자로 넣는 callLLM 함수를 만든다.
// API 키는 여기에 적지 않는다. 폴더의 .env 파일(GEMINI_API_KEY)에서 읽는다.
//
// 무료로 쓸 수 있는 모델을 성능이 좋은 순서로 쓴다.
// 앞 모델의 무료 사용량이 끝나면(또는 그 모델을 쓸 수 없으면) 다음 모델로 넘어간다.

import { GoogleGenAI } from '@google/genai';

/** 무료 등급이 있는 글 생성 모델, 성능이 좋은 순서 (2026-12-08 Gemini 가격 문서 기준) */
export const FREE_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
];

const SKIP_MINUTES = 10; // 사용량이 끝난 모델을 이 시간 동안 건너뛴 뒤 다시 시도한다
const RETRY_ROUNDS = 3; // 모델 전부가 막혔을 때 처음부터 다시 시도하는 횟수
const RETRY_WAIT_MS = 8_000; // 다시 시도하기 전 기다리는 시간(회차마다 늘어남)
const TIMEOUT_MS = 90_000; // 한 모델이 이 시간 안에 답하지 않으면 다음 모델로 넘어간다

/** AI 호출이 실패했을 때 던지는 오류. message는 화면에 그대로 보여 줄 수 있는 한국어 문장이다. */
export class LLMError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'LLMError';
  }
}

/** 이 오류가 나면 다음 모델로 넘어간다 */
function shouldTryNextModel(status, message, name = '') {
  if (/timeout|timed out|abort/i.test(`${name} ${message}`)) return 'overloaded';                // 응답 없음
  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(message)) return 'quota'; // 사용량 끝
  if (status === 404 || status === 403) return 'unavailable';                                  // 이 키로 못 쓰는 모델
  if (status === 500 || status === 503 || status === 529) return 'overloaded';                 // 모델 쪽 장애
  return null;
}

function modelsFromEnv() {
  const list = (process.env.GEMINI_MODELS ?? '').split(',').map((m) => m.trim()).filter(Boolean);
  return list.length ? list : FREE_MODELS;
}

/** 대화 기록을 Gemini에 보낼 글 하나로 만든다. 다시 시킬 때는 이전 답과 고칠 점을 이어 붙인다. */
function toInput(messages) {
  if (messages.length === 1) return messages[0].content;
  return messages
    .map((m) => (m.role === 'assistant' ? `[네가 방금 출력한 것]\n${m.content}` : m.content))
    .join('\n\n---\n\n');
}

/**
 * @param {object} [options]
 * @param {string[]} [options.models] 쓸 모델 목록, 먼저 쓸 것부터. 기본은 FREE_MODELS (또는 .env의 GEMINI_MODELS)
 * @param {(usage: {model: string, inputTokens?: number, outputTokens?: number}) => void} [options.onUsage]
 *        호출 1번마다 쓴 모델과 토큰 수를 받는다
 * @param {(event: {from: string, to: string|undefined, reason: string}) => void} [options.onFallback]
 *        다음 모델로 넘어갈 때 받는다
 * @param {object} [options.client] 테스트용. 넣지 않으면 GEMINI_API_KEY로 만든다
 * @returns {(req: {system: string, messages: {role: string, content: string}[]}) => Promise<string>}
 */
export function createGeminiCaller({ models = modelsFromEnv(), onUsage, onFallback, client } = {}) {
  const ai = client ?? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const skipUntil = new Map(); // 모델 이름 → 이 시각까지 건너뜀

  // 모델이 전부 한꺼번에 '수요 과다(503)'일 때가 있다. 잠깐 쉬었다가 처음부터 다시 시도한다.
  return async function callLLM(request) {
    let lastError;
    for (let round = 0; round <= RETRY_ROUNDS; round++) {
      try {
        return await callOnce(request);
      } catch (error) {
        lastError = error;
        if (!(error instanceof LLMError) || !error.retryable || round === RETRY_ROUNDS) break;
        await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS * (round + 1)));
      }
    }
    throw lastError;
  };

  async function callOnce({ system, messages }) {
    const now = Date.now();
    const usable = models.filter((m) => (skipUntil.get(m) ?? 0) <= now);
    const order = usable.length ? usable : models; // 전부 건너뛰는 중이면 처음부터 다시 시도
    const failures = [];
    let overloadedCount = 0;

    for (const [i, model] of order.entries()) {
      try {
        const interaction = await ai.interactions.create({
          model,
          system_instruction: system,
          input: toInput(messages),
          store: false, // 대화를 Google 쪽에 저장하지 않는다
        }, {
          // 막힌 모델에서 SDK가 혼자 여러 번 다시 시도하며 기다리지 않게 한다. 바로 다음 모델로 넘어간다.
          retries: { strategy: 'none' },
          timeout_ms: TIMEOUT_MS,
        });

        onUsage?.({
          model,
          inputTokens: interaction.usage?.total_input_tokens,
          outputTokens: interaction.usage?.total_output_tokens,
        });

        const text = interaction.output_text ?? '';
        if (!text.trim()) throw new LLMError('AI가 빈 답을 돌려주었습니다. 다시 시도해 주세요.');
        return text;
      } catch (error) {
        if (error instanceof LLMError) throw error;

        const status = error?.status;
        const message = String(error?.message ?? error);
        const reason = shouldTryNextModel(status, message, error?.name);

        if (!reason) {
          if (status === 400 && /API key/i.test(message) || status === 401) {
            throw new LLMError('API 키가 올바르지 않습니다. .env 파일의 GEMINI_API_KEY를 확인해 주세요.', { cause: error });
          }
          if (status === undefined) {
            throw new LLMError(`AI 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요. (${message})`, { cause: error });
          }
          throw new LLMError(`AI 호출에 실패했습니다. (${status}: ${message})`, { cause: error });
        }

        if (reason === 'overloaded') overloadedCount++;
        if (reason !== 'overloaded') skipUntil.set(model, Date.now() + SKIP_MINUTES * 60_000);
        failures.push(`${model}: ${reason === 'quota' ? '무료 사용량 끝' : reason === 'unavailable' ? '이 키로 쓸 수 없음' : '수요 과다 또는 응답 없음'}`);
        onFallback?.({ from: model, to: order[i + 1], reason });
      }
    }

    const error = new LLMError(`쓸 수 있는 모델이 없습니다. 잠시 뒤에 다시 시도해 주세요. (${failures.join(', ')})`);
    error.retryable = overloadedCount > 0; // 사용량 끝·이 키로 못 쓰는 경우는 기다려도 소용없다
    throw error;
  }
}
