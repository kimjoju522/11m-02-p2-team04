"""공명 캐러셀 에이전트 실행 진입점.

사용 예:
  python agent.py setup                                   (처음 한 번: API 키 등록)
  python agent.py render 양식/굿즈/예시.json              (LLM 없이: 채울 자리 JSON → PNG)
  python agent.py card 굿즈 --file inputs/요청.txt --photos inputs/표지.jpg inputs/컷2.jpg
  python agent.py card 클래스 "창호장 작은 창살 액자 수업, 12월 27일 오후 2시, 3만원, 정원 10명"
  python agent.py card 장인 --file 양식/장인/자료/모필장.txt --photos inputs/장인/모필장/1_장인.png inputs/장인/모필장/2_작품1.jpg
  python agent.py list

card 의 흐름 (단계·순서·종료를 코드가 결정):
  1단계  LLM 이 요청을 읽고 '채울 자리' JSON 을 쓴다 (skills_local/gongmyeong-card/SKILL.md)
  2단계  코드가 양식(양식/굿즈, 양식/클래스, 양식/장인)에 끼워 1080x1350 PNG 로 뽑는다
  3단계  글 규칙·레이아웃을 점검해 점검.md 에 적는다
"""
import argparse
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

from core import config, gongmyeong, llm, tools  # noqa: E402
from core.loop import Agent, log, new_run_dir  # noqa: E402


def run_one(skill: str, request: str, run_dir: Path) -> dict:
    return Agent(skill, run_dir).run(request)


def run_parallel(skills: list[str], request_for, parent: Path) -> list[dict]:
    """같은 단계의 에이전트들을 스레드로 동시에 실행한다. 각자 독립된 대화를 가진다."""
    with ThreadPoolExecutor(max_workers=len(skills)) as ex:
        futs = [ex.submit(run_one, s, request_for(s), parent / s) for s in skills]
        return [f.result() for f in futs]


def _report(res: dict, root: Path) -> None:
    print(f"\n[결과 폴더] {root}")
    print(f"  한눈에 보기: {res['sheet']}")
    print(f"  장별 PNG   : {root / 'slides_png'}  ({len(res['pngs'])}장)")
    if (root / "caption.md").exists():
        print(f"  캡션       : {root / 'caption.md'}")
    if res["warnings"]:
        print(f"\n고칠 곳·확인할 곳 {len(res['warnings'])}개 (점검.md):")
        for w in res["warnings"]:
            print(f"  - {w}")
    else:
        print("\n점검: 문제 없음")
    print(f"\n글을 고치려면 {root / 'data.json'} 을 고친 뒤:  python agent.py render \"{root / 'data.json'}\"")


def cmd_render(path: str, photos: list[str]) -> None:
    """채울 자리 JSON 을 그대로 양식에 끼워 PNG 로 뽑는다 (LLM 을 쓰지 않는다)."""
    src = Path(path)
    if not src.exists():
        sys.exit(f"파일이 없습니다: {src}")
    data = json.loads(src.read_text(encoding="utf-8"))
    if photos:
        gongmyeong.apply_photos(data, photos)
    root = new_run_dir(gongmyeong.KINDS[gongmyeong.kind_of(data.get("kind", ""))])
    res = gongmyeong.render_deck(data, root, log=lambda m: log("render", m))
    _report(res, root)


def cmd_card(kind: str, request: str, photos: list[str]) -> None:
    """요청 → (LLM) 채울 자리 JSON → 양식 → PNG"""
    kind = gongmyeong.kind_of(kind)
    root = new_run_dir(gongmyeong.KINDS[kind])
    root.mkdir(parents=True, exist_ok=True)
    backend = llm.make_backend()
    log("card", f"{gongmyeong.KINDS[kind]} 카드뉴스 시작 (백엔드: {backend.name}) -> {root}")
    (root / "request.txt").write_text(request, encoding="utf-8")
    data = gongmyeong.write_copy(kind, request, backend, log=lambda m: log("card", m))
    (root / "copy_raw.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    gongmyeong.apply_photos(data, photos)
    res = gongmyeong.render_deck(data, root, lock_fixed=True, log=lambda m: log("card", m))
    _report(res, root)


def set_env_value(path: Path, key: str, value: str) -> None:
    """ .env 의 KEY=값 한 줄만 바꾼다(없으면 추가). 다른 줄은 그대로 둔다."""
    lines = path.read_text(encoding="utf-8").splitlines() if path.exists() else []
    for i, line in enumerate(lines):
        if line.split("=", 1)[0].strip() == key and not line.lstrip().startswith("#"):
            lines[i] = f"{key}={value}"
            break
    else:
        lines.append(f"{key}={value}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def check_gemini_key(key: str) -> tuple[str | None, str]:
    """키로 무료 모델에 짧게 요청해 본다. (쓸 수 있는 모델, 메시지)"""
    try:
        from google import genai
        from google.genai import errors
    except ImportError:
        return None, "google-genai 패키지가 없습니다. 먼저 pip install -r requirements.txt 를 실행하세요."
    client = genai.Client(api_key=key)
    last = ""
    for model in [config.GEMINI_MODEL, *config.GEMINI_FALLBACK_MODELS]:
        try:
            client.models.generate_content(model=model, contents="ping")
            return model, f"연결 성공: {model}"
        except errors.ClientError as e:
            msg = str(e)
            if "API key not valid" in msg or "API_KEY_INVALID" in msg:
                return None, "키가 올바르지 않습니다. 다시 복사해서 넣어 주세요."
            last = f"{model}: {e.code} {msg[:120]}"
        except Exception as e:  # 네트워크 등
            last = f"{model}: {e}"
    return None, "쓸 수 있는 무료 모델을 찾지 못했습니다. " + last


def read_clipboard() -> str:
    """Windows 클립보드 글자 읽기 (붙여 넣기가 안 되는 터미널 대비)."""
    import subprocess as _sp
    try:
        r = _sp.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"],
                    capture_output=True, text=True, encoding="utf-8", timeout=10)
        return (r.stdout or "").strip()
    except Exception:
        return ""


def cmd_setup() -> None:
    import shutil as _sh
    env = config.ROOT / ".env"
    if not env.exists():
        _sh.copyfile(config.ROOT / ".env.example", env)
    print("=== 공명 캐러셀 에이전트 API 키 등록 ===")
    print("Gemini 키는 https://aistudio.google.com/apikey 에서 무료로 받을 수 있어요.\n")
    key = ""
    clip = read_clipboard()
    if re.fullmatch(r"(AIza|AQ\.)[0-9A-Za-z_.\-]{20,}", clip):  # 옛 형식 AIza..., 새 형식 AQ....
        print(f"클립보드에 Gemini 키가 있어요: {clip[:4]}...{clip[-4:]}")
        if input("이 키를 쓸까요? (Enter = 예, n = 아니오): ").strip().lower() not in ("n", "no", "아니오"):
            key = clip
    if not key:
        print("키를 복사(Ctrl+C)한 뒤 Enter 만 누르면 클립보드에서 읽어요.")
        print("또는 키를 직접 붙여 넣고 Enter 를 누르세요.")
        print("(지금 저장된 키를 그대로 두려면 s 를 입력)")
        typed = input("Gemini API 키: ").strip()
        if typed.lower() == "s":
            typed = ""
        elif not typed:
            typed = read_clipboard()
            if typed:
                print(f"클립보드에서 읽음: {typed[:4]}...{typed[-4:]}")
        key = typed
    if not key:
        key = config.GEMINI_API_KEY
        if not key:
            sys.exit("키가 입력되지 않았습니다. 다시 실행해 주세요.")
        print("저장된 키로 확인합니다.")
    print("키 확인 중...")
    model, msg = check_gemini_key(key)
    print(msg)
    if not model:
        sys.exit("등록하지 못했습니다.")
    set_env_value(env, "GEMINI_API_KEY", key)
    set_env_value(env, "LLM_BACKEND", "gemini")
    set_env_value(env, "GEMINI_MODEL", model)
    print(f"\n저장 완료: {env}")
    print(f"이제 글은 무료 Gemini({model})로 써요.")

    print("\n끝! 이제 이렇게 실행하세요:  python agent.py card 굿즈 --file inputs/요청.txt --photos inputs/표지.jpg")


def main() -> None:
    ap = argparse.ArgumentParser(description="공명 캐러셀 에이전트")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="LLM 백엔드와 쓸 수 있는 에이전트(스킬) 목록")
    sub.add_parser("setup", help="API 키 등록 (Gemini). OpenAI 는 .env 의 OPENAI_API_KEY")
    p = sub.add_parser("card", help="공명 카드뉴스: 요청 → 글(LLM) → 양식 → PNG")
    p.add_argument("kind", help="굿즈, 클래스, 장인, 전생")
    p.add_argument("request", nargs="?", default="")
    p.add_argument("--file", help="요청을 적은 글 파일")
    p.add_argument("--photos", nargs="*", default=[],
                   help="사진 경로를 차례로. 굿즈: 표지, 2장, 3장 / 클래스: 표지, 현장1, 현장2, 장인 / 장인: 장인 사진, 작품1, 작품2")
    p = sub.add_parser("render", help="채울 자리 JSON 을 양식에 끼워 PNG 로 (LLM 없음)")
    p.add_argument("data", help="JSON 경로 (예: 양식/굿즈/예시.json 또는 결과 폴더의 data.json)")
    p.add_argument("--photos", nargs="*", default=[], help="JSON 의 사진 대신 쓸 사진 (card 와 같은 순서)")
    p = sub.add_parser("run", help="인스타그램 글 에이전트 하나 실행 (ig-caption, ig-story 등)")
    p.add_argument("skill")
    p.add_argument("request", nargs="?", default="")
    p.add_argument("--file")
    p = sub.add_parser("parallel", help="여러 글 에이전트를 같은 요청으로 동시에 실행")
    p.add_argument("skills", help="쉼표로 구분 (예: ig-reel,ig-caption)")
    p.add_argument("request", nargs="?", default="")
    p.add_argument("--file")
    a = ap.parse_args()

    if a.cmd == "setup":
        cmd_setup()
        return

    if a.cmd == "list":
        b = config.resolve_backend()
        model = {"gemini": config.GEMINI_MODEL, "openai": config.OPENAI_MODEL, "claude_cli": config.CLAUDE_MODEL}[b]
        print(f"LLM 백엔드: {b} ({model})  (키 등록: python agent.py setup)")
        print("카드뉴스 양식: " + ", ".join(gongmyeong.KINDS.values()) + "  (python agent.py card <양식> ...)")
        for s, ts in tools.SKILL_TOOLS.items():
            print(f"  {s:13s} 도구: {', '.join(ts)}")
        return

    try:
        if a.cmd == "render":
            cmd_render(a.data, a.photos)
            return

        request = a.request
        if a.file:
            request = Path(a.file).read_text(encoding="utf-8")
        if not request.strip():
            ap.error("요청 내용을 주세요 (문자열 또는 --file).")
        llm.make_backend()  # 시작 전에 백엔드 준비 확인

        if a.cmd == "card":
            cmd_card(a.kind, request, a.photos)
        elif a.cmd == "run":
            r = run_one(a.skill, request, new_run_dir(a.skill))
            print("\n" + r["final"] + f"\n\n[결과 폴더] {r['run_dir']}")
        elif a.cmd == "parallel":
            skills = [s.strip() for s in a.skills.split(",") if s.strip()]
            root = new_run_dir("parallel")
            for r in run_parallel(skills, lambda s: request, root):
                print(f"\n===== {r['skill']} ({r['status']}) =====\n{r['final']}")
            print(f"\n[결과 폴더] {root}")
    except llm.LLMError as e:
        sys.exit(f"LLM 오류: {e}")
    except gongmyeong.FormError as e:
        sys.exit(f"양식 오류: {e}")


if __name__ == "__main__":
    main()
