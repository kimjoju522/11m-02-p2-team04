"""공명 카드뉴스: 채울 자리(JSON) → 양식(HTML/CSS) → PNG.

흐름
  1. write_copy()  : LLM 이 요청을 읽고 '채울 자리' JSON 을 쓴다 (skills_local/gongmyeong-card/SKILL.md 지침).
  2. normalize()   : 고정 문장(브랜드 스토리)을 채우고, 비어 있는 사실 칸에 '확인 필요'를 넣는다.
  3. render_deck() : 양식/<굿즈|클래스>/ 의 CSS 로 장마다 HTML 을 만들고 Chrome 으로 1080x1350 PNG 를 뽑는다.
                     글 규칙 점검 + 브라우저 레이아웃 점검 결과를 점검.md 에 적는다.

양식의 모양은 양식/굿즈/goods.css, 양식/클래스/class.css 가 정한다. 이 파일은 자리를 채울 뿐이다.
채울 자리의 뜻은 양식/<종류>/예시.json 과 skills_local/gongmyeong-card/SKILL.md 를 본다.
"""
import copy
import html
import json
import re
from pathlib import Path

from . import config, render

FORM_DIR = config.ROOT / "양식"
SKILL_MD = config.LOCAL_SKILLS_DIR / "gongmyeong-card" / "SKILL.md"
PAGE = render.PAGES["card"]                 # 1080 x 1350
RENDER_BUDGET_MS = 8000                     # 웹 글꼴(고운바탕)을 받아 올 시간까지 기다린다
CHECK = "확인 필요"

KINDS = {"goods": "굿즈", "class": "클래스"}
ALIASES = {"굿즈": "goods", "goods": "goods", "클래스": "class", "원데이클래스": "class", "class": "class"}
# 명령줄 --photos 로 사진을 차례로 줄 때 들어가는 자리
PHOTO_ORDER = {"goods": ["cover", "hand", "detail"], "class": ["cover", "scene1", "scene2", "artisan"]}

# ── 고정 문장: 브랜드 스토리 최종본에서 온 문장. LLM 이 바꾸지 못한다(직접 쓴 JSON 에서는 덮어쓸 수 있다) ──
FIXED = {
    "goods": {
        "hand.headline": "한 사람의 손에서,\n다음 사람의\n손으로.",
        "last.headline": "장인이\n마지막 한 번을\n남겨 두었습니다.",
        "seat.headline": "그 줄 끝에,\n한 칸을 더.",
        "close.headline": "기술은 장인이 잇고,\n울림은 당신이 잇습니다.",
        "close.body": "사라지기 전에, 알려지게.\n줄 끝에 당신 자리를 비워 두었습니다. 함께해 주세요.",
    },
    "class": {
        "craft_intro.headline": "한 사람의 손에서,\n다음 사람의\n손으로.",
        "member.headline": "그 줄 끝에,\n한 칸을 더.",
        "member.sub": "수업을 마치면\n공명자가 됩니다.",
        "info.headline": "줄 끝에 당신 자리를\n비워 두었습니다.",
        "info.ask": "함께해 주세요.",
    },
}
CHAIN = ["보유자", "전승교육사", "이수자", "전수생"]     # 이어져 온 줄. 그 끝에 공명자 칸이 붙는다
BANNED = ["손님", "고객", "후원자", "서포터"]            # 사는 사람·참여자는 '공명자'라고 부른다
ASK = "함께해 주세요"                                    # 청하는 말은 마지막 장에 한 번만


class FormError(Exception):
    pass


def kind_of(name: str) -> str:
    k = ALIASES.get(str(name).strip().replace(" ", "").lower())
    if not k:
        raise FormError(f"모르는 종류: {name!r}. '굿즈' 또는 '클래스' 중에서 고르세요.")
    return k


# ---------------------------------------------------------------- 자리 채우기
def _get(d: dict, dotted: str):
    a, b = dotted.split(".")
    return (d.get(a) or {}).get(b)


def _set(d: dict, dotted: str, value) -> None:
    a, b = dotted.split(".")
    if not isinstance(d.get(a), dict):
        d[a] = {}
    d[a][b] = value


def normalize(data: dict, lock_fixed: bool = False) -> dict:
    """고정 문장을 채우고, 값이 빈 사실 칸에 '확인 필요'를 넣는다.
    lock_fixed=True (LLM 이 쓴 JSON) 면 고정 문장을 무조건 양식의 문장으로 되돌린다."""
    d = copy.deepcopy(data)
    kind = d["kind"] = kind_of(d.get("kind", ""))
    for key, text in FIXED[kind].items():
        if lock_fixed or not _get(d, key):
            _set(d, key, text)
    for sec in ("seat", "facts", "info"):
        for row in (d.get(sec) or {}).get("rows") or []:
            if isinstance(row, dict) and not str(row.get("value") or "").strip():
                row["value"] = CHECK
    for must in ("craft", "title"):
        if not str(d.get(must) or "").strip():
            raise FormError(f"'{must}' 자리가 비어 있습니다. (craft = 종목 이름, title = 굿즈·클래스 이름)")
    d.setdefault("craft_hanja", "")
    if not isinstance(d.get("photos"), dict):
        d["photos"] = {}
    return d


def apply_photos(data: dict, paths: list[str]) -> None:
    """명령줄에서 차례로 준 사진을 자리에 넣는다 (굿즈: 표지·2장·3장 / 클래스: 표지·현장1·현장2·장인)."""
    ph = data.setdefault("photos", {})
    for slot, p in zip(PHOTO_ORDER[kind_of(data["kind"])], paths):
        if slot.startswith("scene"):
            ph.setdefault("scene", [])
            ph["scene"] = [x for x in ph["scene"] if x] + [p]
        else:
            ph[slot] = p


# ---------------------------------------------------------------- HTML 조각
def esc(text) -> str:
    """글자를 안전하게 바꾸고, 줄바꿈(\\n)은 <br> 로."""
    return html.escape(str(text or "").strip()).replace("\n", "<br>")


class Builder:
    def __init__(self, data: dict):
        self.d = data
        self.warn: list[str] = []
        self.used_photos: dict[str, str] = {}      # 같은 사진을 두 번 쓰지 않는다

    def sec(self, name: str) -> dict:
        v = self.d.get(name)
        return v if isinstance(v, dict) else {}

    def photo(self, ref, where: str) -> Path | None:
        ref = str(ref or "").strip()
        if not ref:
            return None
        p = Path(ref)
        if not p.is_absolute():
            p = config.ROOT / ref
        if not p.exists():
            self.warn.append(f"{where}: 사진 파일이 없어 사진 없이 만들었습니다 → {ref}")
            return None
        if p.suffix.lower() not in render.IMAGE_EXT:
            self.warn.append(f"{where}: 그림 파일(png·jpg·webp)이 아니라서 뺐습니다 → {ref}")
            return None
        key = str(p.resolve())
        if key in self.used_photos:
            self.warn.append(f"{where}: {self.used_photos[key]} 과(와) 같은 사진이라 뺐습니다. 한 카드뉴스에서 같은 사진은 한 번만 씁니다.")
            return None
        self.used_photos[key] = where
        return p

    def photo_div(self, p: Path | None, cls: str = "photo") -> str:
        if not p:
            return ""
        return f'<div class="{cls}"><img src="{render._data_uri(p)}" alt=""></div>'

    def foot(self) -> str:
        hanja = f"<span>{esc(self.d.get('craft_hanja'))}</span>" if self.d.get("craft_hanja") else ""
        return (f'<footer class="foot"><span class="mark">共鳴</span>'
                f'<span class="craft">{esc(self.d["craft"])}{hanja}</span></footer>')

    def hanja_v(self) -> str:
        return f'<p class="hanja-v">{esc(self.d["craft_hanja"])}</p>' if self.d.get("craft_hanja") else ""

    def check(self, text) -> str:
        return f'<span class="check">{esc(text)}</span>' if str(text or "").strip() else ""

    def rows(self, rows) -> str:
        out = []
        for r in rows or []:
            if isinstance(r, dict) and str(r.get("label") or "").strip():
                out.append(f"<div><dt>{esc(r['label'])}</dt><dd>{esc(r.get('value'))}</dd></div>")
        return '<dl class="spec">' + "".join(out) + "</dl>"

    def chain(self) -> str:
        return ('<ol class="chain">' + "".join(f"<li>{c}</li>" for c in CHAIN)
                + '<li class="new">공명자<small>共鳴者</small></li></ol>')

    def slide(self, cls: str, body: str) -> str:
        return f'<section class="slide {cls}">{body}{self.foot()}</section>'

    # ── 두 양식이 같이 쓰는 장 ──
    def cover(self, headline, sub) -> str:
        p = self.photo(self.d["photos"].get("cover"), "표지")
        if not p:
            self.warn.append("표지: 사진이 없어 검은 바탕 표지로 만들었습니다. 표지에는 사진을 넣는 것을 권합니다.")
        return self.slide("cover" + ("" if p else " no-photo"),
                          self.photo_div(p) + self.hanja_v()
                          + f'<div class="title"><h1 class="display">{esc(headline)}</h1><p>{esc(sub)}</p></div>')

    def hand(self, sec: dict, photo_ref, where: str) -> str:
        p = self.photo(photo_ref, where)
        return self.slide("hand" + ("" if p else " no-photo"),
                          f'<div class="text"><h2 class="display">{esc(sec.get("headline"))}</h2>'
                          f'<p class="body">{esc(sec.get("body"))}</p>{self.check(sec.get("check"))}</div>'
                          + self.photo_div(p))


def build_goods(d: dict) -> tuple[list[tuple[str, str]], list[str]]:
    """굿즈 6장: 표지 → 손 → 두 번째 컷 → 남겨 둔 한 번 → 공명자의 자리 → 맺음"""
    b = Builder(d)
    hand, detail, last, seat, close = (b.sec(k) for k in ("hand", "detail", "last", "seat", "close"))
    out = [("표지", b.cover(d["title"], d.get("subtitle")))]
    out.append(("손", b.hand(hand, d["photos"].get("hand"), "2장")))
    p = b.photo(d["photos"].get("detail"), "3장")
    out.append(("두 번째 컷", b.slide(
        "detail" + ("" if p else " no-photo"),
        b.hanja_v() + b.photo_div(p)
        + f'<div class="text"><h2 class="display small">{esc(detail.get("caption"))}</h2></div>')))
    lattice = ('<svg class="lattice" viewBox="0 0 314 314" aria-hidden="true">'
               '<path d="M1 1H313V209M209 313H1V1M105 1V313M209 1V313M1 105H313M1 209H313"/>'
               '<path class="empty" d="M313 209V313H209"/></svg>')
    out.append(("남겨 둔 한 번", b.slide(
        "last", lattice + f'<div class="text"><h2 class="display">{esc(last.get("headline"))}</h2>'
        f'<p class="body">{esc(last.get("body"))}</p>{b.check(last.get("check"))}</div>')))
    out.append(("공명자의 자리", b.slide(
        "seat", f'<div class="text"><h2 class="display">{esc(seat.get("headline"))}</h2></div>'
        + b.chain() + b.rows(seat.get("rows")))))
    out.append(("맺음", b.slide(
        "close dark", '<p class="hanja-v big">共鳴</p>'
        f'<div class="text"><h2 class="display small">{esc(close.get("headline"))}</h2>'
        f'<p class="body">{esc(close.get("body"))}</p></div><p class="how">{esc(close.get("how"))}</p>')))
    return out, b.warn


def build_class(d: dict) -> tuple[list[tuple[str, str]], list[str]]:
    """클래스 8장: 표지 → 공감 → 종목·장인 → 하는 일 → 클래스 정보 → 현장 분위기 → 공명자 → 혜택·안내
    slides 가 7 이면 3장(종목·장인)을 뺀다."""
    b = Builder(d)
    cover, emp, intro, steps, facts, scene, member, info = (
        b.sec(k) for k in ("cover", "empathy", "craft_intro", "steps", "facts", "scene", "member", "info"))
    out = [("표지", b.cover(cover.get("headline") or d["title"], cover.get("sub")))]
    lines = "".join(f'<h2 class="display">{esc(t)}</h2>' for t in (emp.get("lines") or [])[:2])
    out.append(("공감", b.slide("empathy", b.hanja_v() + f'<div class="text">{lines}</div>'
                                         f'<p class="body">{esc(emp.get("body"))}</p>')))
    if int(d.get("slides") or 8) != 7:
        out.append(("종목·장인", b.hand(intro, d["photos"].get("artisan"), "3장")))
    items = "".join(f"<li>{esc(t)}</li>" for t in (steps.get("items") or [])[:4])
    out.append(("하는 일", b.slide(
        "intro", f'<div class="text"><h2 class="display">{esc(d["title"])}</h2>'
        f'<p class="body">{esc(steps.get("summary"))}</p></div><ol>{items}</ol>')))
    out.append(("클래스 정보", b.slide(
        "facts", f'<div class="text"><h2 class="display">{esc(facts.get("headline"))}</h2></div>'
        + b.rows(facts.get("rows")))))
    refs = d["photos"].get("scene") or []
    refs = [refs] if isinstance(refs, str) else list(refs)
    ps = [p for p in (b.photo(r, "현장 분위기") for r in refs[:2]) if p]
    quote = f'<p class="quote">{esc(scene.get("quote"))}</p>' if str(scene.get("quote") or "").strip() else ""
    text = f'<div class="text"><h2 class="display small">{esc(scene.get("caption"))}</h2>{quote}</div>'
    if ps:
        photos = b.photo_div(ps[0], "photo a") + (b.photo_div(ps[1], "photo b") if len(ps) > 1 else "")
        out.append(("현장 분위기", b.slide("scene" + ("" if len(ps) > 1 else " one"), photos + text)))
    else:
        b.warn.append("현장 분위기: 사진이 없어 이 장을 뺐습니다. 과정·완성작 사진을 1~2컷 넣으면 장이 생깁니다.")
    out.append(("공명자", b.slide(
        "seat", f'<div class="text"><h2 class="display">{esc(member.get("headline"))}</h2></div>' + b.chain()
        + f'<div class="note"><h3 class="display small">{esc(member.get("sub"))}</h3>'
          f'<p class="body">{esc(member.get("body"))}</p></div>')))
    out.append(("혜택·안내", b.slide(
        "info dark", f'<div class="text"><h2 class="display small">{esc(info.get("headline"))}</h2></div>'
        + b.rows(info.get("rows")) + f'<p class="ask display small">{esc(info.get("ask"))}</p>')))
    return out, b.warn


BUILDERS = {"goods": build_goods, "class": build_class}


# ---------------------------------------------------------------- 점검
def _texts(node, path="") -> list[tuple[str, str]]:
    """JSON 안의 모든 글자를 (자리, 글) 로 꺼낸다. 사진 경로는 뺀다."""
    out = []
    if isinstance(node, dict):
        for k, v in node.items():
            if k != "photos":
                out += _texts(v, f"{path}.{k}" if path else k)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            out += _texts(v, f"{path}[{i}]")
    elif isinstance(node, str) and node.strip():
        out.append((path, node))
    return out


def lint(d: dict) -> list[str]:
    """글 규칙 점검: 부르는 말, 청하는 말의 횟수, 확인이 필요한 자리."""
    warn, card = [], [(k, v) for k, v in _texts(d) if not k.startswith(("caption", "hashtags", "notes", "kind"))]
    for where, text in _texts(d):
        for w in BANNED:
            if w in text:
                warn.append(f"글 규칙: '{w}' 이(가) 있습니다 ({where}). 공명에서는 '공명자'라고 부릅니다.")
    n = sum(t.count(ASK) for _, t in card)
    if n > 1:
        warn.append(f"글 규칙: '{ASK}' 가 카드에 {n}번 나옵니다. 청하는 말은 마지막 장에 한 번만 씁니다.")
    need = [w for w, t in card if CHECK in t]
    if need:
        warn.append("게시 전 확인: '확인 필요'가 남은 자리 → " + ", ".join(need))
    return warn


# 브라우저에서 재는 레이아웃 점검: 글이 길어 아래 줄을 넘는지, 서로 겹치는지, 글꼴을 받았는지
LAYOUT_JS = """
window.addEventListener('load', () => { document.fonts.ready.then(() => {
  const s = document.querySelector('.slide'), out = [], LINE = 1214, R = e => e.getBoundingClientRect();
  const name = e => (e.className && e.className.baseVal === undefined ? e.className : e.tagName.toLowerCase()).split(' ')[0];
  const kids = [...s.children].filter(e => getComputedStyle(e).display !== 'none' && !e.classList.contains('foot'));
  const cover = s.classList.contains('cover');
  if (!document.fonts.check('40px "Gowun Batang"')) out.push('글꼴(고운바탕)을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  for (const e of kids) {
    const r = R(e), photo = e.classList.contains('photo');
    if (!(cover && photo) && r.bottom > LINE - 12) out.push(`'${name(e)}' 이(가) 아래 줄을 ${Math.round(r.bottom - LINE + 12)}px 넘습니다. 글을 줄이세요.`);
    if (!photo && !e.classList.contains('hanja-v') && e.scrollWidth > e.clientWidth + 2) out.push(`'${name(e)}' 글이 옆으로 넘칩니다.`);
    if (cover && e.classList.contains('title') && r.top < 620) out.push('표지 제목이 너무 깁니다. 10자 안팎으로 줄이세요.');
  }
  if (!cover) for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
    const a = R(kids[i]), b = R(kids[j]);
    if (!a.width || !b.width) continue;
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (x > 8 && y > 8) out.push(`'${name(kids[i])}' 와(과) '${name(kids[j])}' 이(가) ${Math.round(y)}px 겹칩니다. 글을 줄이세요.`);
  }
  document.title = 'LAYOUT:' + JSON.stringify(out);
}); });
"""


# ---------------------------------------------------------------- 렌더링
def form_css(kind: str) -> str:
    """양식 CSS 를 한 덩어리로 (클래스 양식은 굿즈 양식 위에 얹는다)."""
    css = (FORM_DIR / "굿즈" / "goods.css").read_text(encoding="utf-8")
    if kind == "class":
        extra = (FORM_DIR / "클래스" / "class.css").read_text(encoding="utf-8")
        css += "\n" + re.sub(r'@import\s+url\("\.\./굿즈/goods\.css"\);', "", extra)
    return css + "\nbody { background: #fff; }\n"


def page_html(kind: str, section: str, title: str) -> str:
    return ('<!doctype html><html lang="ko"><head><meta charset="utf-8">'
            f"<title>{html.escape(title)}</title><style>{form_css(kind)}</style>"
            f"<script>{LAYOUT_JS}</script></head><body>{section}</body></html>")


def contact_sheet(pngs: list[Path], out: Path) -> None:
    from PIL import Image
    ims = [Image.open(p).convert("RGB") for p in pngs]
    cols = 4 if len(ims) > 6 else 3
    rows = -(-len(ims) // cols)
    w, h, gap = PAGE["w"], PAGE["h"], 20
    sheet = Image.new("RGB", (cols * (w + gap) + gap, rows * (h + gap) + gap), (200, 200, 200))
    for i, im in enumerate(ims):
        sheet.paste(im, (gap + (i % cols) * (w + gap), gap + (i // cols) * (h + gap)))
    sheet.thumbnail((2000, 2000))
    sheet.save(out, quality=88)


def render_deck(data: dict, run_dir: Path, lock_fixed: bool = False, log=print) -> dict:
    """채울 자리 JSON 한 벌을 카드뉴스 PNG 로 만든다. 돌려주는 값: {pngs, warnings, sheet, data}"""
    d = normalize(data, lock_fixed)
    kind = d["kind"]
    slides, warn = BUILDERS[kind](d)
    warn = lint(d) + warn
    hdir, pdir = run_dir / "slides_html", run_dir / "slides_png"
    hdir.mkdir(parents=True, exist_ok=True)
    pdir.mkdir(parents=True, exist_ok=True)
    (run_dir / "data.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    pngs = []
    for i, (role, section) in enumerate(slides, 1):
        hp, pp = hdir / f"slide_{i:02d}.html", pdir / f"slide_{i:02d}.png"
        hp.write_text(page_html(kind, section, f"{d['title']} {i}"), encoding="utf-8")
        render.screenshot(hp, pp, PAGE, budget=RENDER_BUDGET_MS)
        for issue in render.check_layout(hp, PAGE, budget=RENDER_BUDGET_MS):
            warn.append(f"{i}장({role}): {issue}")
        pngs.append(pp)
        log(f"{i}/{len(slides)}장 {role}")
    sheet = run_dir / "한눈에.jpg"
    contact_sheet(pngs, sheet)
    cap = str(d.get("caption") or "").strip()
    tags = " ".join(t if str(t).startswith("#") else f"#{t}" for t in (d.get("hashtags") or []))
    if cap or tags:
        (run_dir / "caption.md").write_text(f"{cap}\n\n{tags}\n".strip() + "\n", encoding="utf-8")
    report = [f"# 점검 결과 — {KINDS[kind]} · {d['craft']} · {d['title']}", "",
              f"- 장수: {len(slides)}장", f"- 한눈에 보기: {sheet.name}", ""]
    report += ["## 고칠 곳·확인할 곳", ""] + [f"- {w}" for w in warn] if warn else ["문제 없음."]
    if str(d.get("notes") or "").strip():
        report += ["", "## 글 쓴 쪽의 메모", "", str(d["notes"]).strip()]
    (run_dir / "점검.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    return {"pngs": pngs, "warnings": warn, "sheet": sheet, "data": d}


# ---------------------------------------------------------------- LLM 으로 자리 채우기
def _example(kind: str) -> dict:
    ex = json.loads((FORM_DIR / KINDS[kind] / "예시.json").read_text(encoding="utf-8"))
    ex.pop("photos", None)                       # 사진은 사람이 넣는다
    return ex


def extract_json(text: str) -> dict:
    t = text.strip()
    a, b = t.find("{"), t.rfind("}")
    if not 0 <= a < b:
        raise FormError("응답에서 JSON 을 찾지 못했습니다.")
    obj = json.loads(t[a:b + 1], strict=False)
    if isinstance(obj.get("final"), (dict, str)):             # 루프 형식으로 감싸서 준 경우
        obj = obj["final"] if isinstance(obj["final"], dict) else extract_json(obj["final"])
    if not isinstance(obj, dict):
        raise FormError("JSON 객체가 아닙니다.")
    return obj


def write_copy(kind: str, request: str, backend, log=print, tries: int = 2) -> dict:
    """요청을 읽고 LLM 이 채울 자리 JSON 을 쓴다. 형식이 틀리면 이유를 붙여 한 번 더 시킨다."""
    kind = kind_of(kind)
    system = (SKILL_MD.read_text(encoding="utf-8")
              + f"\n\n# 이번에 쓸 양식: {KINDS[kind]}\n\n아래와 같은 모양의 JSON 객체 하나만 출력한다. 앞뒤에 다른 글을 쓰지 않는다.\n"
                "값은 이번 요청에 맞게 새로 쓴다(예시의 내용을 베끼지 않는다).\n\n```json\n"
              + json.dumps(_example(kind), ensure_ascii=False, indent=2) + "\n```\n")
    messages = [{"role": "user", "content": request}]
    last = ""
    for n in range(1, tries + 1):
        reply = backend.complete(system, messages)
        try:
            data = extract_json(reply)
            data["kind"] = kind
            normalize(data, lock_fixed=True)             # 꼭 있어야 하는 자리가 있는지 미리 본다
            data.pop("photos", None)
            return data
        except (FormError, json.JSONDecodeError, ValueError) as e:
            last = str(e)
            log(f"글 {n}차: 형식 오류 → {last}")
            messages += [{"role": "assistant", "content": reply},
                         {"role": "user", "content": f"형식 오류: {last}\n규칙대로 JSON 객체 하나만 다시 출력하라."}]
    raise FormError(f"LLM 이 형식에 맞는 글을 쓰지 못했습니다: {last}")
