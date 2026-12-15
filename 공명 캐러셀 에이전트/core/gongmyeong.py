"""공명 카드뉴스: 채울 자리(JSON) → 양식(HTML/CSS) → PNG.

흐름
  1. write_copy()  : LLM 이 요청을 읽고 '채울 자리' JSON 을 쓴다 (skills_local/gongmyeong-card/SKILL.md 지침).
  2. normalize()   : 고정 문장(브랜드 스토리)을 채우고, 비어 있는 사실 칸에 '확인 필요'를 넣는다.
  3. render_deck() : 양식/<굿즈|클래스|장인>/ 의 CSS 로 장마다 HTML 을 만들고 Chrome 으로 1080x1350 PNG 를 뽑는다.
                     글 규칙 점검 + 브라우저 레이아웃 점검 결과를 점검.md 에 적는다.

양식의 모양은 양식/굿즈/goods.css, 양식/클래스/class.css, 양식/장인/artisan.css 가 정한다. 이 파일은 자리를 채울 뿐이다.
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

KINDS = {"goods": "굿즈", "class": "클래스", "artisan": "장인", "pastlife": "전생"}
ALIASES = {"굿즈": "goods", "goods": "goods", "클래스": "class", "원데이클래스": "class", "class": "class",
           "장인": "artisan", "장인이야기": "artisan", "artisan": "artisan",
           "전생": "pastlife", "전생테스트": "pastlife", "pastlife": "pastlife"}
CSS = {"goods": ["굿즈/goods.css"], "class": ["굿즈/goods.css", "클래스/class.css"],
       "artisan": ["굿즈/goods.css", "장인/artisan.css"], "pastlife": ["굿즈/goods.css", "전생/pastlife.css"]}
# 명령줄 --photos 로 사진을 차례로 줄 때 들어가는 자리
PHOTO_ORDER = {"goods": ["cover", "hand", "detail"], "class": ["cover", "scene1", "scene2", "artisan"],
               "artisan": ["cover", "work1", "work2", "process", "say", "next1", "next2"],
               "pastlife": ["qr"]}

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
    "pastlife": {
        "cover.tag": "대구 일곱 장인 전생테스트",
        "real.headline": "한 사람의 손에서,\n다음 사람의 손으로.",
        "cta.url": "https://gongmyeong-web.vercel.app/past-life/",
    },
    "artisan": {
        "path.headline": "한 사람의 손에서,\n다음 사람의\n손으로.",
        "close.headline": "기술은 장인이 잇고,\n울림은 당신이 잇습니다.",
        "close.body": "사라지기 전에, 알려지게.\n줄 끝에 당신 자리를 비워 두었습니다.\n함께해 주세요.",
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
        raise FormError(f"모르는 종류: {name!r}. '굿즈', '클래스', '장인', '전생' 중에서 고르세요.")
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
    for sec in ("seat", "facts", "info", "now"):
        for row in (d.get(sec) or {}).get("rows") or []:
            if isinstance(row, dict) and not str(row.get("value") or "").strip():
                row["value"] = CHECK
    for must in ("craft", "title"):
        if not str(d.get(must) or "").strip():
            raise FormError(f"'{must}' 자리가 비어 있습니다. (craft = 종목 이름, title = 굿즈·클래스 이름, 장인 양식은 장인 이름)")
    d.setdefault("craft_hanja", "")
    if not isinstance(d.get("photos"), dict):
        d["photos"] = {}
    return d


def apply_photos(data: dict, paths: list[str]) -> None:
    """명령줄에서 차례로 준 사진을 자리에 넣는다 (굿즈: 표지·2장·3장 / 클래스: 표지·현장1·현장2·장인)."""
    ph = data.setdefault("photos", {})
    for slot, p in zip(PHOTO_ORDER[kind_of(data["kind"])], paths):
        if slot.startswith(("scene", "next")):
            key = slot.rstrip("0123456789")
            cur = ph.get(key) or []
            ph[key] = [x for x in ([cur] if isinstance(cur, str) else cur) if x] + [p]
        else:
            ph[slot] = p


# ---------------------------------------------------------------- HTML 조각
def esc(text) -> str:
    """글자를 안전하게 바꾸고, 줄바꿈(\\n)은 <br> 로."""
    return html.escape(str(text or "").strip()).replace("\n", "<br>")


def trimmed_uri(path: Path, pad: float = 0.04) -> str:
    """흰 바탕(또는 단색 바탕) 사진의 바깥 여백을 잘라 낸 data URI. 작품이 작게 보이지 않도록 여백 안에 앉힐 때 쓴다."""
    import base64, io
    from PIL import Image, ImageChops
    try:
        im = Image.open(path)
        im.load()
    except Exception:
        return render._data_uri(path)
    rgb = im.convert("RGB")
    bg = Image.new("RGB", rgb.size, rgb.getpixel((0, 0)))
    diff = ImageChops.difference(rgb, bg).convert("L").point(lambda v: 255 if v > 24 else 0)
    box = diff.getbbox()
    if not box:
        return render._data_uri(path)
    w, h = rgb.size
    px, py = int(w * pad), int(h * pad)
    box = (max(0, box[0] - px), max(0, box[1] - py), min(w, box[2] + px), min(h, box[3] + py))
    out = (im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else rgb).crop(box)
    buf = io.BytesIO()
    if out.mode == "RGBA":
        out.save(buf, "PNG")
        mime = "image/png"
    else:
        out.save(buf, "JPEG", quality=92)
        mime = "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode()


def cut_side(path: Path) -> str:
    """배경을 지운 장인 사진이 어느 옆에서 잘렸는지: 'left' / 'right' / ''.
    잘린 쪽은 사진 테두리에 사람·물건이 길게 닿아 있다. 표지에서 그쪽을 슬라이드 끝에 붙인다."""
    from PIL import Image
    try:
        im = Image.open(path).convert("RGBA")
    except Exception:
        return ""
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    box = a.getbbox()
    if not box or box == (0, 0, im.width, im.height) and a.getextrema() == (255, 255):
        return ""                                   # 바탕이 남아 있는 사각 사진이면 판단하지 않는다
    x0, y0, x1, y1 = box
    def touch(b):
        c = a.crop(b)
        return c.histogram()[255] / max(1, c.width * c.height)
    left, right = touch((x0, y0, x0 + 2, y1)), touch((x1 - 2, y0, x1, y1))
    if max(left, right) < 0.3:
        return ""
    return "left" if left >= right else "right"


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


# 장인 이야기에 마스코트를 쓸 때, 2장(일하는 손)과 4장(만드는 것)에 크게 보여 줄 부분: (왼쪽, 위, 오른쪽, 아래) 비율
MASCOT_CROPS = {
    "jogakjang": {"hands": (.06, .44, .94, .864), "craft": (.24, .60, .72, .86)},
    "somokjang": {"hands": (.04, .46, .96, .903), "craft": (.50, .70, 1.0, 1.0)},
    "mopiljang": {"hands": (.06, .42, .98, .863), "craft": (.42, .49, .98, .79)},
}


def mascot_crop_uri(type_id: str, part: str) -> str:
    """마스코트 그림에서 손·만드는 것 부분만 잘라 data URI 로. part 가 "full" 이면 둘레의 흰 여백만 잘라 낸 전체 그림."""
    import base64, io
    from PIL import Image
    im = Image.open(FORM_DIR / "전생" / "마스코트" / f"{type_id}.webp").convert("RGB")
    if part == "full":      # 발·작업대 바닥이 줄 위에 딱 서도록. 옅은 그림자는 여백으로 본다
        x0, y0, x1, y1 = im.convert("L").point(lambda v: 255 if v < 215 else 0).getbbox()
        l, t, r, b = x0 / im.width - .02, y0 / im.height - .07, x1 / im.width + .02, y1 / im.height
        l, t, r = max(l, 0), max(t, 0), min(r, 1)
    else:
        l, t, r, b = MASCOT_CROPS[type_id][part]
    im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=93)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def build_artisan(d: dict) -> tuple[list[tuple[str, str]], list[str]]:
    """장인 이야기 7장: 표지 → 숫자 하나 → 걸어온 길 → 작품 → 장인의 말 → 지금 → 맺음
    숫자·장인의 말이 비어 있으면 그 장을 뺀다(사실을 지어내지 않으려고)."""
    b = Builder(d)
    cover, num, path, works, say, now, close = (
        b.sec(k) for k in ("cover", "number", "path", "works", "say", "now", "close"))
    # mascot: 장인 사진 대신 공명 마스코트를 쓴다. 이때는 밖에서 가져온 사진을 한 장도 쓰지 않는다(사용 허락 문제)
    mascot = str(d.get("mascot") or "").strip()
    if mascot:
        mascot = next((k for k, v in PL_TYPES.items() if mascot in (k, v[0])), "")
        if mascot not in MASCOT_CROPS:
            raise ValueError(f"마스코트 버전은 아직 {', '.join(PL_TYPES[k][0] for k in MASCOT_CROPS)}만 됩니다: {d.get('mascot')}")
        d = {**d, "photos": {}, "photo_credit": "", "photo_credits": {}}
    credit = str(d.get("photo_credit") or "").strip()
    credits = d.get("photo_credits") if isinstance(d.get("photo_credits"), dict) else {}
    def credit_of(slot: str) -> str:
        c = str(credits.get(slot) or credit).strip()
        return f'<p class="credit">사진: {esc(c)}</p>' if c else ""
    credit_html = credit_of("cover")
    def fig_cap(text) -> str:
        return f'<figcaption>{esc(text)}</figcaption>' if str(text or "").strip() else ""
    craft_line = esc(d["craft"]) + (f'<span>{esc(d["craft_hanja"])}</span>' if d.get("craft_hanja") else "")

    p = b.photo(d["photos"].get("cover"), "표지")
    if not p and not mascot:
        b.warn.append("표지: 장인 사진이 없어 글만으로 만들었습니다. 표지에는 장인 사진을 넣는 것을 권합니다.")
    # 표지에 작품 한 점을 작게 둔다(작품 1). 4장 작품에는 나머지 작품 사진이 들어간다 — 같은 사진을 두 번 쓰지 않는다
    caps = list(works.get("captions") or [])
    wp1 = b.photo(d["photos"].get("work1"), "표지 작품")
    piece_html = (f'<figure class="piece"><div class="pic"><img src="{trimmed_uri(wp1)}" alt=""></div>'
                  f'<figcaption>{esc(caps[0] if caps else "")}</figcaption></figure>') if wp1 else ""
    name_hj = f'<p class="name-hj">{esc(d.get("name_hanja"))}</p>' if d.get("name_hanja") else ""
    # 장인 사진이 옆에서 잘렸으면(어깨·팔·물건이 테두리에 닿음) 그쪽을 슬라이드 끝에 붙인다.
    # 왼쪽이 잘린 사진은 사람을 왼쪽에, 글을 오른쪽에 둔다. cover.portrait_side 로 직접 정할 수도 있다
    side = str(cover.get("portrait_side") or "").strip() or (cut_side(p) if p else "")
    side = "" if mascot else side
    layout = {"left": " side-left", "right": " bleed-right"}.get(side, "")
    out = [("표지", b.slide(
        "jcover" + (" with-mascot" if mascot else "" if p else " no-photo") + layout,
        (f'<div class="portrait"><img src="{mascot_crop_uri(mascot, "full")}" alt=""></div>' if mascot else "") +
        (f'<div class="portrait"><img src="{trimmed_uri(p, pad=0 if side else 0.01)}" alt=""></div>' if p else "")
        + f'<div class="who"><p class="status">{esc(d.get("status"))}</p><h1 class="display">{esc(d["title"])}</h1>'
          f'{name_hj}<p class="craft-name">{craft_line}</p></div>'
        + piece_html
        + f'<div class="headline"><p class="display">{esc(cover.get("headline"))}</p></div>'
        + ('<p class="credit">그림: 공명 마스코트</p>' if mascot else credit_html if p else "")))]

    extra = d["photos"].get("works_more") or []
    extra = [extra] if isinstance(extra, str) else list(extra)
    work_refs = [r for r in [d["photos"].get("work2")] + extra if str(r or "").strip()]
    def _exists(r):
        q = Path(str(r)); q = q if q.is_absolute() else config.ROOT / q
        return q.exists()
    process_to_works = bool(d["photos"].get("process")) and not any(_exists(r) for r in work_refs)

    if str(num.get("value") or "").strip():
        # 일하는 장면 사진(process)이 있으면 위쪽에 꽉 채워 깔고, 숫자는 그 아래에.
        # 4장에 넣을 작품 사진이 없으면 이 사진은 4장으로 간다(사진이 한쪽에 몰리지 않게)
        pp = None if process_to_works else b.photo(d["photos"].get("process"), "2장 일하는 장면")
        scene = (f'<figure class="scene"><div class="pic"><img src="{render._data_uri(pp)}" alt=""></div>'
                 f'{fig_cap(num.get("photo_caption"))}</figure>' + credit_of("process")) if pp else b.hanja_v()
        if mascot:
            scene = f'<figure class="scene tint"><div class="pic"><img src="{mascot_crop_uri(mascot, "hands")}" alt=""></div></figure>'
        out.append(("숫자 하나", b.slide(
            "num" + (" long" if len(str(num.get("value")).strip()) > 5 else "") + (" has-photo" if pp or mascot else ""),
            scene + f'<div class="figure"><b>{esc(num.get("value"))}</b><span>{esc(num.get("caption"))}</span></div>'
            f'<p class="body">{esc(num.get("body"))}</p>')))
    else:
        b.warn.append("숫자 하나: 자료에 숫자가 없어 이 장을 뺐습니다.")

    nodes = [n for n in (path.get("nodes") or []) if isinstance(n, dict) and str(n.get("name") or "").strip()][:5]
    lis = "".join(
        f'<li class="{esc(n.get("state")) if n.get("state") in ("me", "none") else ""}">'
        f'<b>{esc(n["name"])}</b>' + (f'<small>{esc(n.get("note"))}</small>' if str(n.get("note") or "").strip() else "") + "</li>"
        for n in nodes) + '<li class="new"><b>공명자</b><small>共鳴者</small></li>'
    cols = len(nodes) + 1
    if not nodes:
        b.warn.append("걸어온 길: 계보(path.nodes)가 비어 있습니다.")
    out.append(("걸어온 길", b.slide(
        "path", f'<div class="text"><h2 class="display">{esc(path.get("headline"))}</h2></div>'
        f'<ol class="lineage" style="grid-template-columns: repeat({cols}, 1fr); --last-col: {100 / cols:.2f}%">{lis}</ol>'
        f'<p class="body">{esc(path.get("body"))}</p>')))

    figs = []
    if mascot:
        figs.append(f'<figure><div class="pic tint"><img src="{mascot_crop_uri(mascot, "craft")}" alt="" class="fill"></div>'
                    f'{fig_cap(works.get("mascot_caption"))}</figure>')
    works_credit = credit_html
    if process_to_works:
        wq = b.photo(d["photos"].get("process"), "4장 일하는 장면")
        if wq:
            figs.append(f'<figure><div class="pic"><img src="{render._data_uri(wq)}" alt="" class="fill"></div>'
                        f'<figcaption>{esc(num.get("photo_caption"))}</figcaption></figure>')
            works_credit = credit_of("process")
    for i, ref in enumerate([d["photos"].get("work2")] + extra, 1):
        wp = b.photo(ref, f"4장 작품 {i}")
        if wp and len(figs) < 2:
            cap = caps[i] if i < len(caps) else ""
            figs.append(f'<figure><div class="pic"><img src="{trimmed_uri(wp)}" alt=""></div>'
                        f'<figcaption>{esc(cap)}</figcaption></figure>')
    out.append(("작품", b.slide(
        "works" + ("" if figs else " no-photo"),
        f'<div class="text"><h2 class="display small">{esc(works.get("headline"))}</h2>'
        f'<p class="body">{esc(works.get("body"))}</p></div>'
        + (f'<div class="pieces">{"".join(figs)}</div>' + works_credit if figs else ""))))

    if str(say.get("quote") or "").strip():
        if not str(say.get("cite") or "").strip():
            b.warn.append("장인의 말: 출처(say.cite)가 없습니다. 인용에는 출처를 꼭 적습니다.")
        sp = b.photo(d["photos"].get("say"), "5장 장인의 말")
        shot = (f'<figure class="shot"><div class="pic"><img src="{render._data_uri(sp)}" alt=""></div>'
                f'{fig_cap(say.get("photo_caption"))}</figure>' + credit_of("say")) if sp else ""
        out.append(("장인의 말", b.slide(
            "say" + (" has-photo" if sp else " with-mascot" if mascot else ""), shot
            + (f'<div class="portrait"><img src="{mascot_crop_uri(mascot, "full")}" alt=""></div>' if mascot else "") + '<p class="mark-q" aria-hidden="true">“</p>'
            f'<div class="text"><p class="display">{esc(say.get("quote"))}</p><cite>{esc(say.get("cite"))}</cite></div>'
            f'<p class="who-line">{esc(d["title"])} · {esc(d["craft"])} 보유자</p>')))
    else:
        b.warn.append("장인의 말: 자료에 실제 인용이 없어 이 장을 뺐습니다.")

    # 뒤를 잇는 사람(전승교육사 등) 사진: 오른쪽 위에 작게, 많아도 두 장
    nx = d["photos"].get("next") or []
    nx = [nx] if isinstance(nx, str) else list(nx)
    nps = [q for q in (b.photo(r, f"6장 뒤를 잇는 사람 {i}") for i, r in enumerate(nx, 1)) if q][:2]
    people = (f'<figure class="people n{len(nps)}"><div class="pics">'
              + "".join(f'<div class="pic"><img src="{render._data_uri(q)}" alt=""></div>' for q in nps)
              + f'</div>{fig_cap(now.get("photo_caption"))}</figure>' + credit_of("next")) if nps else ""
    out.append(("지금", b.slide(
        "now" + (" has-photo" if nps else ""), people
        + f'<div class="text"><h2 class="display small">{esc(now.get("headline"))}</h2></div>'
        + b.rows(now.get("rows")) + f'<p class="body">{esc(now.get("body"))}</p>')))

    out.append(("맺음", b.slide(
        "close dark", '<p class="hanja-v big">共鳴</p>'
        f'<div class="text"><h2 class="display small">{esc(close.get("headline"))}</h2>'
        f'<p class="body">{esc(close.get("body"))}</p></div><p class="how">{esc(close.get("how"))}</p>')))
    if not figs:
        b.warn.append("4장 작품: 표지에 쓴 작품 말고 남은 작품 사진이 없어 글만으로 만들었습니다. 작품 사진을 한 장 더 넣으면 사진이 들어갑니다.")
    if d["photos"] and not credit:
        b.warn.append("사진 출처(photo_credit)가 비어 있습니다. 사진을 쓴 곳을 적으세요.")
    return out, b.warn


# ── 전생테스트 ──
# 결과 일곱 개: 전생테스트 화면(past-life/quiz-data.js)의 값과 같게 둔다. 테스트 글이 바뀌면 여기도 맞춘다.
PL_TYPES = {
    "jogakjang": ("조각장", "1mm도 그냥 못 넘기는 금손",
                  "남들은 지나치는 작은 차이가 당신 눈엔 보여요. 전생의 당신은 금·은·동 그릇 표면에 정으로 무늬를 새기던 사람이었어요."),
    "somokjang": ("소목장", "맡기면 끝까지 하는 믿을맨",
                  "일단 순서부터 세우고, 오래가는 걸 고르는 당신. 전생의 당신은 장롱·문갑·반닫이 같은 나무 가구를 짜 맞추던 사람이었어요."),
    "changhojang": ("창호장", "공간을 편안하게 만드는 무드 장인",
                    "당신 곁에 있으면 이상하게 마음이 편해져요. 전생의 당신은 한옥의 문과 창을 만들던 사람이었어요."),
    "dancheongjang": ("단청장", "회색 하루에도 색을 칠하는 사람",
                      "과감한 색 조합도 당신 손에선 어울려요. 전생의 당신은 나무로 지은 건물에 여러 색으로 무늬를 그려 넣던 사람이었어요."),
    "daegojang": ("대고장", "등장하면 박자가 바뀌는 분위기 메이커",
                  "당신이 오면 조용하던 자리도 들썩여요. 전생의 당신은 나무 통에 가죽을 메워 큰 북을 만들던 사람이었어요."),
    "mopiljang": ("모필장", "조용히, 그러나 완벽하게 준비하는 사람",
                  "드러나진 않아도 일이 굴러가는 건 다 당신 준비 덕분이에요. 전생의 당신은 짐승 털을 한 올 한 올 골라 붓을 만들던 사람이었어요."),
    "hahyangju": ("하향주", "기다림 끝에 최고를 내놓는 호스트",
                  "좋은 건 꼭 나눠야 직성이 풀리는 당신. 전생의 당신은 대구 달성에서 찹쌀로 약주, 하향주를 빚던 사람이었어요."),
}
# 2장 말풍선: 주변 사람이 그 성격에게 할 법한 말. 결과 이름(한 줄 소개)은 테스트 화면과 같게 두고, 말풍선만 입말로 쓴다
PL_SAYS = {
    "jogakjang": "그걸 어떻게 알아봤어? 진짜 꼼꼼하다",
    "somokjang": "이건 너한테 맡기면 걱정 없지",
    "changhojang": "너랑 있으면 이상하게 마음이 편해",
    "dancheongjang": "색 고르는 건 네가 제일 잘하잖아",
    "daegojang": "너 오니까 분위기가 확 산다",
    "mopiljang": "벌써 다 준비해 놨어?",
    "hahyangju": "맛있는 거 있으면 꼭 챙겨 주더라",
}
PL_ORDER = ["jogakjang", "somokjang", "changhojang", "dancheongjang", "daegojang", "mopiljang", "hahyangju"]
_MASCOT_CACHE: dict = {}


def mascot_uri(type_id: str, size: int = 640) -> str:
    """마스코트(흰 호랑이) 그림을 작게 줄여 data URI 로. 같은 그림을 여러 장에 쓰므로 한 번만 만든다."""
    import base64, io
    from PIL import Image
    key = (type_id, size)
    if key not in _MASCOT_CACHE:
        src = FORM_DIR / "전생" / "마스코트" / f"{type_id}.webp"
        im = Image.open(src).convert("RGB")
        im.thumbnail((size, size))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=90)
        _MASCOT_CACHE[key] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    return _MASCOT_CACHE[key]


def build_pastlife(d: dict) -> tuple[list[tuple[str, str]], list[str]]:
    """전생테스트 홍보 7장: 표지 → 이런 말 → 일곱 장인 → 결과 미리 보기 → 하는 법 → 진짜 장인 → QR"""
    b = Builder(d)
    cover, hook, seven, result, how, real, cta = (
        b.sec(k) for k in ("cover", "hook", "seven", "result", "how", "real", "cta"))

    def hi(text) -> str:                         # *글* → 주홍으로 강조
        return re.sub(r"\*(.+?)\*", r"<em>\1</em>", esc(text))

    def tid(x, default):
        x = str(x or "").strip()
        if x in PL_TYPES:
            return x
        for k, v in PL_TYPES.items():
            if x == v[0]:
                return k
        if x:
            b.warn.append(f"전생: 모르는 결과 이름 {x!r} → {PL_TYPES[default][0]}(으)로 바꿨습니다.")
        return default

    def img(t, size=640, cls="mascot"):
        return f'<img class="{cls}" src="{mascot_uri(t, size)}" alt="{esc(PL_TYPES[t][0])} 마스코트">'

    def slide(cls, body):
        return b.slide("pl " + cls, body)

    hero = tid(cover.get("mascot"), "somokjang")
    out = [("표지", slide("pl-cover",
        f'<p class="tag">{esc(cover.get("tag"))}</p><h1>{hi(cover.get("headline"))}</h1>'
        f'<p class="lead">{hi(cover.get("sub"))}</p>'
        f'<div class="hero">{img(hero, 900)}</div>'
        + (f'<p class="chip">{hi(cover.get("chip"))}</p>' if str(cover.get("chip") or "").strip() else "")))]

    picks = [tid(x, PL_ORDER[i % 7]) for i, x in enumerate((hook.get("types") or ["jogakjang", "daegojang", "somokjang"])[:3])]
    rows = "".join(
        f'<div class="row{" r" if i % 2 else ""}"><div class="face">{img(t, 360, "")}</div>'
        f'<p class="bubble">“{esc(PL_SAYS[t])}”</p></div>' for i, t in enumerate(picks))
    out.append(("이런 말", slide("pl-hook",
        f'<div class="text"><h2>{hi(hook.get("headline"))}</h2></div><div class="talk">{rows}</div>'
        f'<p class="lead">{hi(hook.get("body"))}</p>')))

    grid = "".join(f'<figure><div class="pic">{img(t, 420, "")}</div><figcaption>{esc(PL_TYPES[t][0])}</figcaption></figure>'
                   for t in PL_ORDER)
    out.append(("일곱 장인", slide("pl-seven",
        f'<div class="text"><h2>{hi(seven.get("headline"))}</h2><p class="lead">{hi(seven.get("body"))}</p></div>'
        f'<div class="grid">{grid}</div>')))

    rt = tid(result.get("type"), "daegojang")
    craft, mod, desc = PL_TYPES[rt]
    out.append(("결과 미리 보기", slide("pl-result",
        f'<div class="text"><h2>{hi(result.get("headline"))}</h2></div>'
        f'<div class="card"><div class="who"><p>전생의 당신은</p><b>{esc(craft)}<small>이었어요</small></b>'
        f'<p class="mod">“{esc(mod)}”</p></div><div class="pic">{img(rt, 900, "")}</div>'
        f'<p class="desc">{esc(desc)}</p></div>')))

    opts = [o for o in (how.get("options") or []) if str(o).strip()][:5]
    steps = [s for s in (how.get("steps") or []) if str(s).strip()][:3]
    out.append(("하는 법", slide("pl-how",
        f'<div class="text"><h2>{hi(how.get("headline"))}</h2></div>'
        f'<div class="q"><span class="no">Q1</span><p>{esc(how.get("question"))}</p>'
        f'<ul>{"".join(f"<li>{esc(o)}</li>" for o in opts)}</ul></div>'
        + ('<p class="steps">' + '<span class="arw">→</span>'.join(f"<span>{esc(s)}</span>" for s in steps) + "</p>" if steps else ""))))

    faces = "".join(f'<div class="pic">{img(t, 300, "")}</div>' for t in PL_ORDER)
    out.append(("진짜 장인", slide("pl-real dark",
        f'<div class="text"><h2>{esc(real.get("headline"))}</h2><p class="lead">{hi(real.get("body"))}</p></div>'
        f'<div class="line7">{faces}<div class="seat">공명자</div></div>')))

    qr = b.photo(d["photos"].get("qr") or str(FORM_DIR / "전생" / "qr.png"), "7장 QR")
    if not qr:
        b.warn.append("7장 QR: QR 그림이 없습니다. 양식/전생/qr.png 를 넣거나 --photos 로 주세요.")
    ct = tid(cta.get("mascot"), "hahyangju")
    out.append(("QR", slide("pl-cta",
        f'<div class="text"><h2>{hi(cta.get("headline"))}</h2></div>'
        + (f'<div class="qrbox"><img src="{render._data_uri(qr)}" alt="전생테스트 QR"><p>카메라로 찍어 보세요</p></div>' if qr else "")
        + f'<div class="side"><p class="btn">{esc(cta.get("button") or "내 전생 알아보기 →")}</p>'
          f'<p class="lead">{hi(cta.get("body"))}</p><p class="url">{esc(re.sub(r"^https?://|/$", "", str(cta.get("url") or "")))}</p></div>'
        f'<div class="hero">{img(ct, 700)}</div>')))
    if hero == ct:
        b.warn.append("전생: 표지와 마지막 장의 마스코트가 같습니다. 다른 장인을 고르면 덜 겹쳐 보입니다.")
    return out, b.warn


BUILDERS = {"goods": build_goods, "class": build_class, "artisan": build_artisan, "pastlife": build_pastlife}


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
  const kids = [...s.children].filter(e => getComputedStyle(e).display !== 'none' && !e.classList.contains('foot') && !e.classList.contains('credit'));
  const cover = s.classList.contains('cover');
  if (![...document.fonts].some(f => f.family.replace(/"/g, '') === 'Gowun Batang' && f.status === 'loaded')) out.push('글꼴(고운바탕)을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  for (const e of kids) {
    const r = R(e), photo = e.classList.contains('photo') || e.classList.contains('portrait') || e.classList.contains('shot');
    if (!(cover && photo) && !e.classList.contains('portrait') && !e.classList.contains('shot') && !e.classList.contains('piece') && !e.classList.contains('hero') && r.bottom > LINE - 12) out.push(`'${name(e)}' 이(가) 아래 줄을 ${Math.round(r.bottom - LINE + 12)}px 넘습니다. 글을 줄이세요.`);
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
    css, imports = "", []
    for rel in CSS[kind]:
        part = (FORM_DIR / rel).read_text(encoding="utf-8")
        part = re.sub(r'@import\s+url\("\.\./굿즈/goods\.css"\);', "", part)
        imports += re.findall(r'@import\s+url\([^)]*\)[^;]*;', part)       # @import 는 CSS 맨 위에 있어야 먹는다
        css += "\n" + re.sub(r'@import\s+url\([^)]*\)[^;]*;', "", part)
    return "\n".join(imports) + css + "\nbody { background: #fff; }\n"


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
    if kind == "artisan":
        warn.append("게시 전 확인: 장인 사진·장인의 말은 당사자와 사진을 올린 곳(전수교육관 등)의 사용 허락을 받은 뒤 올립니다.")
        srcs = [s for s in (d.get("sources") or []) if isinstance(s, dict) and s.get("title")]
        if srcs:
            (run_dir / "출처.md").write_text("# 출처\n\n" + "\n".join(
                f"- {s['title']}" + (f" — {s['url']}" if s.get("url") else "") for s in srcs) + "\n", encoding="utf-8")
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
