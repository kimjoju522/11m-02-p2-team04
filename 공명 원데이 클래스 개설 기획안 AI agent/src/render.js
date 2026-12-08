// AI 출력 + 입력값 → 양식대로 된 기획안 문서.
// 양식(10개 항목)의 순서와 제목은 여기서 고정한다. AI는 양식을 바꿀 수 없다.

import { deriveFacts, formatWon, formatPercent } from './facts.js';

// AI가 제안한 부분에 붙는 표시. 확정된 내용이 아니라, 팀이 정하기 전까지 넣어 둔 임시값(더미)이라는 뜻이다.
export const AI_MARK = 'AI 제안 · 임시값';

const ceil100 = (amount) => Math.ceil(amount / 100 - 1e-9) * 100;

/** 7번 "참가비와 수익 구조"의 내용. 전부 입력값과 계산값이다. */
function moneyBlocks(input, m) {
  const { minPeople, maxPeople } = input.class;
  const { perPerson, fixed } = input.costs;

  const costRows = [
    ...perPerson.map((e) => ['변동비 (1인당)', e.item, formatWon(e.amount)]),
    ['변동비 (1인당)', `판매·결제 수수료 (참가비의 ${m.ratePercent}%)`, formatWon(m.salesFeePerPerson)],
    ['변동비 (1인당)', '합계', formatWon(m.variablePerPerson)],
    ...fixed.map((e) => ['고정비 (회당)', e.item, formatWon(e.amount)]),
    ['고정비 (회당)', '합계', formatWon(m.fixedTotal)],
  ];

  const formulaRows = [
    ['1인당 공헌이익', '참가비 − 1인당 변동비', formatWon(m.marginPerPerson)],
    ['공헌이익률', '1인당 공헌이익 ÷ 참가비', m.marginRate === null ? '계산 불가 (참가비 0원)' : formatPercent(m.marginRate)],
    ['손익분기 인원', '회당 고정비 ÷ 1인당 공헌이익 (올림)', m.breakEvenPeople === null ? '없음 (인원이 늘어도 적자)' : `${m.breakEvenPeople}명`],
    ...(m.targetProfit === null ? [] : [[
      `목표 달성 인원 (목표 이익 ${formatWon(m.targetProfit)})`,
      '(회당 고정비 + 목표 이익) ÷ 1인당 공헌이익 (올림)',
      m.targetPeople === null ? '없음' : `${m.targetPeople}명${m.targetPeople > maxPeople ? ` (정원 ${maxPeople}명 초과)` : ''}`,
    ]]),
    ['손익분기 참가비', '(회당 고정비 ÷ 인원 + 1인당 변동비 항목) ÷ (1 − 수수료율)',
      `${minPeople}명일 때 ${formatWon(ceil100(m.breakEvenFeeAtMin))}, ${maxPeople}명일 때 ${formatWon(ceil100(m.breakEvenFeeAtMax))}`],
    ...(m.safetyMargin === null ? [] : [['안전 여유율', '(정원 − 손익분기 인원) ÷ 정원', formatPercent(m.safetyMargin)]]),
  ];

  const scenarioRows = m.scenarios.map((sc) => [
    `${sc.people}명 (${sc.label})`, formatWon(sc.revenue), formatWon(sc.variable), formatWon(sc.fixed),
    formatWon(sc.profit), sc.profitRate === null ? '-' : formatPercent(sc.profitRate),
  ]);

  const verdicts = {
    safe: [`최소 인원(${minPeople}명)만 모여도 적자가 아님. 손익분기 인원은 ${m.breakEvenPeople}명`],
    aboveMin: [
      `손익분기 인원은 ${m.breakEvenPeople}명임. 최소 인원(${minPeople}명)으로 열면 ${formatWon(-m.atMin.profit)} 적자`,
      `최소 인원을 ${m.breakEvenPeople}명으로 올리거나, 참가비를 ${formatWon(ceil100(m.breakEvenFeeAtMin))} 이상으로 올리거나, 비용을 줄여야 함`,
    ],
    overCapacity: [
      `정원(${maxPeople}명)을 채워도 ${formatWon(-m.atMax.profit)} 적자. 손익분기 인원은 ${m.breakEvenPeople}명`,
      `정원 기준 손익분기 참가비는 ${formatWon(ceil100(m.breakEvenFeeAtMax))}임. 참가비·정원·비용 조정 필요`,
    ],
    never: ['1인당 공헌이익이 0원 이하라 인원이 늘어도 적자임. 참가비를 올리거나 1인당 변동비를 줄여야 함'],
  }[m.verdict];

  const blocks = [
    { type: 'pairs', rows: [
      ['1인 참가비', `${formatWon(m.fee)} (재료비 ${input.fee.materialsIncluded ? '포함' : '별도'})`],
    ] },
    { type: 'table', label: '비용 구조', head: ['구분', '항목', '금액'], rows: costRows },
    { type: 'table', label: '수익 공식', head: ['지표', '공식', '값'], rows: formulaRows },
    { type: 'table', label: '인원별 손익 (1회 기준)', head: ['인원', '매출', '변동비', '고정비', '이익', '이익률'], rows: scenarioRows },
    { type: 'list', label: '판단', items: verdicts },
  ];
  if (m.shares.length) {
    const cell = (v) => (v === null ? '이익 없음 (배분 없음)' : formatWon(v));
    blocks.push({
      type: 'table',
      label: '이익 배분',
      head: ['배분 대상', '비율', `${minPeople}명일 때`, `${maxPeople}명일 때`],
      rows: m.shares.map((sh) => [sh.who, `${sh.rate}%`, cell(sh.atMin), cell(sh.atMax)]),
    });
  }
  return { blocks, verdicts };
}

/** 양식에 들어갈 내용을 한곳에 모은다. 마크다운과 HTML이 같은 내용을 쓴다. */
export function buildDocument(input, ai, warnings = []) {
  const f = deriveFacts(input);
  const cls = input.class;
  const master = input.heritage.masterTitle
    ? `${input.heritage.masterName} (${input.heritage.masterTitle})`
    : input.heritage.masterName;

  const money = moneyBlocks(input, f.money);
  const tempParts = [
    '5번 진행 순서',
    ...(ai.safetySuggestions.length ? ['6번 안전 주의사항 중 표시 항목'] : []),
    '8번 당일 역할 분담',
  ];

  const autoChecks = [
    `"${AI_MARK}" 표시 부분(${tempParts.join(', ')})은 임시값임. 팀과 전승자가 정한 내용으로 교체 필요`,
    ...(f.money.verdict === 'safe' ? [] : [`수익 구조: ${money.verdicts[0]}. 7번 확인 필요`]),
    ...(!input.place.directions ? ['오시는 길 미입력. 안내 문구 확인 필요'] : []),
    ...(!input.recruit.contact ? ['문의처 미입력'] : []),
  ];

  return {
    title: '원데이 클래스 개설 기획안',
    subtitle: cls.title,
    notice: `표기 안내: "${AI_MARK}" 표시가 붙은 부분은 확정된 내용이 아님. AI가 넣어 둔 임시값(더미)이며, 팀이 내용을 정하면 그 값으로 바꿈.`,
    sections: [
      {
        heading: '1. 클래스 개요',
        blocks: [{ type: 'pairs', rows: [
          ['클래스명', cls.title],
          ['종목', input.heritage.category],
          ['전승자(강사)', master],
          ['완성품', cls.product],
          ['한 줄 소개', ai.oneLine],
        ] }],
      },
      {
        heading: '2. 기획 의도와 목표',
        blocks: [
          { type: 'text', label: '기획 의도', text: ai.intent },
          { type: 'list', label: '목표 (참가자가 가져가는 것)', items: ai.goals },
        ],
      },
      {
        heading: '3. 대상',
        blocks: [{ type: 'pairs', rows: [
          ['대상 연령', cls.targetAge],
          ['난이도', cls.level],
          ['정원', `최소 ${cls.minPeople}명 ~ 최대 ${cls.maxPeople}명`],
          ['추천 대상', ai.targetDescription],
        ] }],
      },
      {
        heading: '4. 일시·장소',
        blocks: [{ type: 'pairs', rows: [
          ['날짜', f.dateText],
          ['시간', `${input.schedule.startTime} ~ ${input.schedule.endTime} (${f.durationText})`],
          ['장소', input.place.name],
          ['주소', input.place.address],
          ['오시는 길', input.place.directions || '미입력 (확인 필요)'],
        ] }],
      },
      {
        heading: `5. 진행 순서 (${AI_MARK})`,
        blocks: [{
          type: 'table',
          head: ['시간', '단계', '내용', '진행자'],
          rows: ai.timetable.map((r) => [`${r.start}~${r.end}`, r.stage, r.content, r.lead]),
        }],
      },
      {
        heading: '6. 준비물·재료·안전',
        blocks: [
          { type: 'list', label: '주최 준비물', items: input.materials.providedByHost },
          { type: 'list', label: '참가자 준비물', items: input.materials.broughtByParticipant.length ? input.materials.broughtByParticipant : ['없음'] },
          {
            type: 'list',
            label: '안전 주의사항',
            items: [
              ...(input.safetyNotes ?? []),
              ...ai.safetySuggestions.map((s) => `${s} (${AI_MARK})`),
            ].concat((input.safetyNotes ?? []).length + ai.safetySuggestions.length === 0 ? ['입력된 내용 없음 (확인 필요)'] : []),
          },
        ],
      },
      {
        heading: '7. 참가비와 수익 구조',
        blocks: money.blocks,
      },
      {
        heading: '8. 모집·운영',
        blocks: [
          { type: 'pairs', rows: [
            ['신청 방법', input.recruit.method],
            ['신청 마감', f.deadlineText],
            ['환불·취소 기준', input.recruit.refundPolicy],
            ['문의처', input.recruit.contact || '미입력 (확인 필요)'],
            ['당일 운영 인원', [master, ...input.staff.map((s) => `${s.name} (${s.role})`)].join(', ')],
          ] },
          {
            type: 'table',
            label: `당일 역할 분담 (${AI_MARK})`,
            head: ['담당', '할 일'],
            rows: ai.roleSuggestions.map((r) => [r.who, r.task]),
          },
        ],
      },
      {
        heading: '9. 차별화 요소와 기대효과',
        blocks: [
          { type: 'list', label: '차별화 요소', items: ai.differentiators },
          { type: 'list', label: '기대효과', items: ai.expectedEffects },
          ...(input.masterMessage ? [{ type: 'text', label: '전승자의 말', text: input.masterMessage }] : []),
        ],
      },
      {
        heading: '10. 확인 필요 항목',
        blocks: [{ type: 'list', items: [...new Set([...ai.needsCheck, ...autoChecks, ...warnings])] }],
      },
    ],
    footer: `사실 정보(일시·장소·정원·참가비·비용·준비물·모집)는 운영관리자 입력값 그대로이고, 7번의 수익 계산은 프로그램이 입력값으로 계산함. 한 줄 소개, 추천 대상, 2·9번의 서술은 AI가 작성함. "${AI_MARK}" 표시 부분은 확정 전 임시값(더미)임.`,
  };
}

// ── 마크다운 ─────────────────────────────────────────────

const mdCell = (v) => String(v).replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');

function mdTable(head, rows) {
  return [
    `| ${head.map(mdCell).join(' | ')} |`,
    `|${head.map(() => '---').join('|')}|`,
    ...rows.map((r) => `| ${r.map(mdCell).join(' | ')} |`),
  ].join('\n');
}

function mdBlock(block) {
  const label = block.label ? `**${block.label}**\n\n` : '';
  if (block.type === 'pairs') return label + mdTable(['항목', '내용'], block.rows);
  if (block.type === 'table') return label + mdTable(block.head, block.rows);
  if (block.type === 'list') return label + block.items.map((i) => `- ${i}`).join('\n');
  return label + block.text;
}

export function renderMarkdown(input, ai, warnings = []) {
  const doc = buildDocument(input, ai, warnings);
  return [
    `# ${doc.title}`,
    `**${doc.subtitle}**`,
    `> ${doc.notice}`,
    ...doc.sections.map((s) => [`## ${s.heading}`, ...s.blocks.map(mdBlock)].join('\n\n')),
    '---',
    `*${doc.footer}*`,
    '',
  ].join('\n\n');
}

// ── HTML (A4 인쇄용, 파일 하나로 열림) ────────────────────

const esc = (v) => String(v)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** 임시값 표시를 눈에 띄는 딱지로 바꾼다. (이미 esc()를 거친 글에만 쓴다) */
const badge = (escaped) => escaped.replaceAll(esc(AI_MARK), `<span class="tmp">${esc(AI_MARK)}</span>`);
const cellHtml = (v) => badge(esc(v));

function htmlTable(head, rows, cls = '') {
  return `<table class="${cls}"><thead><tr>${head.map((h) => `<th>${cellHtml(h)}</th>`).join('')}</tr></thead>`
    + `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${cellHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function htmlBlock(block) {
  const label = block.label ? `<h3>${cellHtml(block.label)}</h3>` : '';
  if (block.type === 'pairs') {
    return `${label}<table class="pairs"><tbody>${block.rows.map(([k, v]) => `<tr><th>${cellHtml(k)}</th><td>${cellHtml(v)}</td></tr>`).join('')}</tbody></table>`;
  }
  if (block.type === 'table') return label + htmlTable(block.head, block.rows);
  if (block.type === 'list') return `${label}<ul>${block.items.map((i) => `<li>${cellHtml(i)}</li>`).join('')}</ul>`;
  return `${label}<p>${cellHtml(block.text)}</p>`;
}

const HTML_STYLE = `
@page{size:A4;margin:16mm}
*{box-sizing:border-box}
body{margin:0;background:#eee;color:#111;font-family:"Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif;font-size:13px;line-height:1.55;word-break:keep-all}
main{max-width:210mm;margin:24px auto;background:#fff;padding:16mm}
h1{font-size:22px;margin:0 0 4px;letter-spacing:-.02em}
.sub{font-size:15px;font-weight:600;margin:0 0 18px;padding-bottom:12px;border-bottom:2px solid #111}
h2{font-size:14px;margin:20px 0 8px;padding:4px 8px;background:#f1f1ef;border-left:3px solid #111}
h3{font-size:12.5px;margin:10px 0 4px;color:#333}
p{margin:4px 0}
ul{margin:4px 0;padding-left:18px}
table{width:100%;border-collapse:collapse;margin:4px 0}
th,td{border:1px solid #bbb;padding:5px 8px;text-align:left;vertical-align:top}
thead th{background:#f7f7f5;font-weight:600}
table.pairs th{width:26%;background:#f7f7f5;font-weight:600}
section{break-inside:avoid}
td:nth-child(n+2){word-break:keep-all}
.notice{margin:0 0 14px;padding:8px 10px;border:1px dashed #b45309;background:#fff8eb;font-size:12px}
.tmp{display:inline-block;padding:0 6px;border:1px dashed #b45309;border-radius:3px;background:#fff8eb;color:#92400e;font-size:11px;font-weight:600;white-space:nowrap}
footer{margin-top:20px;padding-top:8px;border-top:1px solid #bbb;font-size:11px;color:#555}
@media print{body{background:#fff}main{margin:0;padding:0;max-width:none}}
`;

export function renderHtml(input, ai, warnings = []) {
  const doc = buildDocument(input, ai, warnings);
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)} - ${esc(doc.subtitle)}</title>
<style>${HTML_STYLE}</style>
</head>
<body>
<main>
<h1>${esc(doc.title)}</h1>
<p class="sub">${esc(doc.subtitle)}</p>
<p class="notice">${cellHtml(doc.notice)}</p>
${doc.sections.map((s) => `<section><h2>${cellHtml(s.heading)}</h2>${s.blocks.map(htmlBlock).join('')}</section>`).join('\n')}
<footer>${cellHtml(doc.footer)}</footer>
</main>
</body>
</html>
`;
}
