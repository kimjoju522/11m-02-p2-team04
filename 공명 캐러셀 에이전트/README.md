# 공명 캐러셀 에이전트

공명(共鳴)의 인스타그램 카드뉴스를 만드는 에이전트예요.
**모양(양식)은 고정**이고, AI 는 정해진 자리에 들어갈 **글만** 써요. 사진은 사람이 넣어요.

| 양식 | 장수 | 흐름 |
| --- | --- | --- |
| 굿즈 | 6장 | 표지 → 손 → 두 번째 컷 → 남겨 둔 한 번 → 공명자의 자리 → 맺음 |
| 클래스 | 8장 (7장도 가능) | 표지 → 공감 → 종목·장인 → 하는 일 → 클래스 정보 → 현장 분위기 → 공명자 → 혜택·안내 |

## 처음 준비

```powershell
pip install -r requirements.txt
```

글 쓰는 AI 는 `.env` 에서 골라요. `.env.example` 을 `.env` 로 복사해서 채우면 돼요.

- **GPT**: `.env` 에 `OPENAI_API_KEY=...` 를 넣으면 GPT 로 써요(모델은 `OPENAI_MODEL`). 키가 있으면 GPT 가 먼저예요.
- **Gemini**: `python agent.py setup` 으로 키를 등록해요.
- **키가 없으면**: 이 PC 의 Claude Code 로그인으로 돌아가요.
- 특정 백엔드로 고정하려면 `LLM_BACKEND=openai` (또는 `gemini`, `claude_cli`).

PNG 는 이 PC 의 Chrome(없으면 Edge)으로 뽑아요. 글꼴(고운바탕)을 인터넷에서 받아 오니 **인터넷이 연결돼 있어야** 해요.

## 실행

요청을 글로 주면 AI 가 글을 쓰고 PNG 까지 뽑아요. 사진은 `--photos` 로 차례대로 줘요.

```powershell
python agent.py card 굿즈 --file 양식/굿즈/요청_예시.txt --photos inputs/표지.jpg inputs/컷2.jpg inputs/컷3.jpg
```

```powershell
python agent.py card 클래스 --file 양식/클래스/요청_예시.txt --photos inputs/표지.jpg inputs/현장1.jpg inputs/현장2.jpg
```

AI 없이, 채울 자리 JSON 을 그대로 PNG 로 뽑을 수도 있어요. 글을 손으로 고친 뒤 다시 뽑을 때 써요.

```powershell
python agent.py render 양식/굿즈/예시.json
```

### 사진 순서 (`--photos`)

| 양식 | 1번째 | 2번째 | 3번째 | 4번째 |
| --- | --- | --- | --- | --- |
| 굿즈 | 표지 | 2장 작은 컷 | 3장 두 번째 컷 | |
| 클래스 | 표지 | 현장 분위기 1 | 현장 분위기 2 | 장인(3장) |

- 사진은 `inputs/` 에 넣고 `inputs/파일이름.jpg` 로 적어요(png·jpg·webp). `inputs/` 는 git 에 올라가지 않아요.
- **사진이 모자라도 돼요.** 1장만 주면 표지에만 들어가고 나머지 장은 글만으로 서요. 클래스의 '현장 분위기' 장은 사진이 없으면 빠져요.
- **같은 사진은 한 번만** 써요. 두 번 넣으면 두 번째는 빠져요.
- 표지 사진은 물건이 위쪽 2/3 안에 오는 게 좋아요. 아래쪽에 제목이 올라가요.

## 결과

`outputs/<날짜시각>_<굿즈|클래스>/` 에 생겨요.

| 파일 | 내용 |
| --- | --- |
| `slides_png/slide_01.png` … | 올릴 그림 (1080×1350) |
| `한눈에.jpg` | 전체 장 모아 보기 |
| `caption.md` | 캡션과 해시태그 |
| `점검.md` | 고칠 곳·확인할 곳 |
| `data.json` | 실제로 들어간 글. 고쳐서 `render` 로 다시 뽑을 수 있어요 |
| `copy_raw.json`, `request.txt` | AI 가 쓴 원본과 받은 요청 |

### 점검이 잡아 주는 것

- **확인 필요**: 요청에 없던 사실(날짜·가격·장소·난이도 등)은 AI 가 지어내지 않고 비워 둬요. 그 자리에 "확인 필요"가 찍히고 `점검.md` 에 목록이 나와요. **게시 전에 채워야 해요.**
- **글 규칙**: 손님·고객·후원자 같은 말(공명에서는 '공명자'), "함께해 주세요"가 두 번 이상 나올 때.
- **레이아웃**: 글이 길어 아래 줄을 넘거나 사진과 겹칠 때, 글꼴을 못 받았을 때.
- **사진**: 파일이 없거나 같은 사진을 두 번 썼을 때.

## 양식을 고치고 싶을 때

| 무엇을 | 어디를 |
| --- | --- |
| 색·글꼴·여백·배치 | `양식/굿즈/goods.css`, `양식/클래스/class.css` (클래스는 굿즈 위에 얹혀요) |
| 눈으로 보며 고치기 | `양식/굿즈/견본.html`, `양식/클래스/견본.html` 을 브라우저로 열기 |
| 채울 자리와 예시 | `양식/굿즈/예시.json`, `양식/클래스/예시.json` |
| 장 구성, 고정 문장 | `core/gongmyeong.py` 의 `build_goods`, `build_class`, `FIXED` |
| AI 가 글 쓰는 규칙 | `skills_local/gongmyeong-card/SKILL.md` |

양식의 큰 문장("한 사람의 손에서, 다음 사람의 손으로.", "그 줄 끝에, 한 칸을 더.", "기술은 장인이 잇고, 울림은 당신이 잇습니다." 등)은
브랜드 스토리에서 온 **고정 문장**이라 AI 가 바꾸지 못해요. 바꾸려면 `FIXED` 를 고치거나 `data.json` 에 직접 적어요.

## 폴더

```
공명 캐러셀 에이전트/
  agent.py                      실행 진입점
  core/gongmyeong.py            채울 자리(JSON) → 양식 → PNG, 점검, AI 글쓰기 연결
  core/llm.py                   LLM 백엔드 (openai / gemini / claude_cli)
  core/render.py                HTML → PNG (Chrome)
  core/loop.py, core/tools.py   인스타 글 에이전트용 루프와 도구 (run, parallel)
  양식/굿즈, 양식/클래스         양식 CSS, 견본, 예시 JSON, 요청 예시
  skills_local/gongmyeong-card  AI 글쓰기 지침
  upstream/                     인스타 글 스킬 원본 (MIT, 수정하지 않음)
  inputs/                       사진·요청서를 넣는 곳 (git 제외)
  outputs/                      실행 결과 (git 제외)
```

## 그 밖에

- `python agent.py run ig-caption "..."` 처럼 원본 인스타 글 스킬(캡션·스토리·릴스 대본 등)도 그대로 쓸 수 있어요. 목록은 `python agent.py list`.
- 게시는 하지 않아요. 파일만 만들어요.
- 이 폴더는 k뉴딜 '이미지 에이전트'(대사투용)에서 출발했어요. 마스코트·사투리·축제 포스터·디자인 스튜디오 기능은 공명판에서 뺐어요.
