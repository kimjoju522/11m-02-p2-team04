"""판매 페이지 HTML → 제품별 항목 JSON.

사용: docs 폴더에서 `python html2json.py` → 아래 PAGES 네 개를 다시 만들고, HTML의 글자가
JSON에 빠짐없이 들어갔는지 확인한다. HTML을 고친 뒤에 실행한다.
"""
import json, os, re, sys

DOCS = os.path.dirname(os.path.abspath(__file__))
PAGES = {
    'hahyangju': 'goods_pages/hahyangju_detail.html',
    'changhojang': 'goods_pages/changhojang_detail.html',
    'jogakjang': 'goods_pages/jogakjang_detail.html',
    'daegojang': 'goods_pages/daegojang_detail.html',
}
from html.parser import HTMLParser

VOID = {'br', 'img', 'meta', 'link', 'hr', 'input', 'source'}
SKIP = {'style', 'script', 'head', 'svg', 'button'}

class Node:
    def __init__(s, tag, attrs, parent):
        s.tag, s.attrs, s.parent, s.kids = tag, dict(attrs), parent, []

class Tree(HTMLParser):
    def __init__(s):
        super().__init__(); s.root = Node('root', {}, None); s.cur = s.root
    def handle_starttag(s, tag, attrs):
        n = Node(tag, attrs, s.cur); s.cur.kids.append(n)
        if tag not in VOID: s.cur = n
    def handle_endtag(s, tag):
        c = s.cur
        while c is not s.root and c.tag != tag: c = c.parent
        if c is not s.root: s.cur = c.parent
    def handle_data(s, d): s.cur.kids.append(d)

def text(n):
    if isinstance(n, str): return n
    if n.tag in SKIP or n.attrs.get('aria-hidden') == 'true': return ''  # 번호 배지 등 꾸밈 글자
    if n.tag == 'br': return '\n'
    return ''.join(text(k) for k in n.kids)

def clean(t):
    return '\n'.join(re.sub(r'\s+', ' ', l).strip() for l in t.split('\n')).strip()

def blocks(n, out):
    """문서 순서대로 블록을 뽑는다: heading / paragraph / list / table / image."""
    if isinstance(n, str):
        t = clean(n)
        if t: out.append({'type': 'paragraph', 'text': t})  # 맨 텍스트
        return
    tag = n.tag
    if tag in SKIP: return
    cls = n.attrs.get('class') or ''
    if tag == 'a' and 'button' in cls.split(): return  # 페이지 안 이동 버튼(내용 아님)
    if tag == 'div' and 'feature' in cls.split():  # 둥 사양 칸: <strong>값</strong><span>이름</span>
        el = [k for k in n.kids if not isinstance(k, str)]
        out.append({'type': 'spec', 'value': clean(text(el[0])), 'label': clean(text(el[1]))}); return
    if tag == 'footer':
        out.append({'type': 'footer_start'})
        for k in n.kids: blocks(k, out)
        return
    if re.fullmatch(r'h[1-4]', tag):
        out.append({'type': 'heading', 'level': int(tag[1]), 'text': clean(text(n))}); return
    if tag in ('p', 'figcaption', 'blockquote'):
        t = clean(text(n))
        if t: out.append({'type': 'caption' if tag == 'figcaption' else 'paragraph', 'text': t})
        return
    if tag in ('ul', 'ol'):
        items = [clean(text(k)) for k in n.kids if not isinstance(k, str) and k.tag == 'li']
        out.append({'type': 'list', 'ordered': tag == 'ol', 'items': [i for i in items if i]}); return
    if tag == 'table':
        rows = []
        def walk(x):
            for k in x.kids:
                if isinstance(k, str): continue
                if k.tag == 'tr':
                    rows.append([clean(text(c)) for c in k.kids if not isinstance(c, str) and c.tag in ('td', 'th')])
                else: walk(k)
        walk(n)
        if rows and all(len(r) == 2 for r in rows):
            out.append({'type': 'table', 'rows': [{'label': a, 'value': b} for a, b in rows]})
        else:
            out.append({'type': 'table', 'rows': rows})
        return
    if tag == 'img':
        out.append({'type': 'image', 'src': n.attrs.get('src', ''), 'alt': n.attrs.get('alt', '')}); return
    # div·section·span 등: 안에 블록 태그가 없으면 한 문단으로 본다
    if tag in ('div', 'section', 'figure', 'a', 'span', 'b', 'strong', 'small', 'article', 'header', 'footer', 'main', 'aside', 'label', 'details', 'summary', 'dl', 'dt', 'dd', 'nav', 'em', 'i'):
        if tag != 'figure' and not has_block(n):
            t = clean(text(n))
            if t: out.append({'type': 'paragraph', 'text': t})
            return
    for k in n.kids: blocks(k, out)

BLOCK = {'p', 'ul', 'ol', 'table', 'img', 'figure', 'figcaption', 'h1', 'h2', 'h3', 'h4', 'div', 'section', 'blockquote', 'dl'}
def has_block(n):
    return any(not isinstance(k, str) and (k.tag in BLOCK or has_block(k)) for k in n.kids)

# 판매 페이지 큰 제목(h2) → 항목 키
KEYS = [
    (r'^원본 문화유산', 'heritage_source'),
    (r'맛|담은 것', 'features'),
    (r'즐겨요|이렇게 씁니다', 'how_to_use'),
    (r'설치 방법', 'installation'),
    (r'연결 방법', 'connection_and_components'),
    (r'한정판', 'limited_edition'),
    (r'구성', 'components'),
    (r'원재료', 'ingredients_allergens'),
    (r'보관과 주의|^주의사항', 'cautions'),
    (r'^관리 팁', 'care_tips'),
    (r'^안전 주의', 'safety'),
    (r'제공고시|^상품 정보$', 'product_notice'),
    (r'제품 정보|제품 사양', 'product_info'),
    (r'구매 전', 'before_purchase'),
    (r'배송', 'shipping_returns'),
]
def key_for(title):
    for pat, k in KEYS:
        if re.search(pat, title): return k
    raise SystemExit(f'항목 키 없음: {title}')

def nest(bl):
    """h3 아래 블록을 묶는다: [{title, content:[...]}] 또는 h3 없는 블록."""
    out, cur = [], None
    for b in bl:
        if b['type'] == 'heading' and b['level'] >= 3:
            cur = {'title': b['text'], 'content': []}; out.append(cur)
        elif cur is not None: cur['content'].append(b)
        else: out.append(b)
    return out

def main(src, dst, pid):
    t = Tree(); t.feed(open(src, encoding='utf-8').read())
    bl = []; blocks(t.root, bl)
    footer = []
    if any(b['type'] == 'footer_start' for b in bl):
        i = next(i for i, b in enumerate(bl) if b['type'] == 'footer_start')
        bl, footer = bl[:i], bl[i + 1:]
    # <title> 은 head 에 있어 SKIP 되므로 따로 읽는다
    m = re.search(r'<title>(.*?)</title>', open(src, encoding='utf-8').read(), re.S)
    h2s = [i for i, b in enumerate(bl) if b['type'] == 'heading' and b['level'] == 2]
    # 둥은 첫 h2 가 히어로 문구라 이야기 시작이 아님: '그래서,' 가 들어 있는 h2 구간을 이야기로 본다
    ends = h2s[1:] + [len(bl)]
    secs = [(i, e) for i, e in zip(h2s, ends)]
    story = next((i, e) for i, e in secs if any(b['type'] == 'heading' and b['text'].startswith('그래서,') for b in bl[i:e]))
    head = bl[:story[0]]
    data = {
        'id': pid,
        'page_title': m.group(1).strip() if m else None,
        'product_name': m.group(1).split(' — ')[0].strip(),
        'source_html': os.path.relpath(src, DOCS).replace('\\', '/'),
        'header': nest(head),
        'story': {'title': bl[story[0]]['text'], 'sections': nest(bl[story[0] + 1:story[1]])},
    }
    for i, e in secs:
        if i <= story[0]: continue
        k = key_for(bl[i]['text'])
        assert k not in data, (k, bl[i]['text'])
        data[k] = {'title': bl[i]['text'], 'content': nest(bl[i + 1:e])}
    if footer: data['footer'] = footer
    with open(dst, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, ensure_ascii=False, indent=2); f.write('\n')

def check(src, dst):
    """HTML 본문의 글자 조각이 모두 JSON에 있는지. 일부러 뺀 이동 버튼만 빠져도 된다."""
    t = Tree(); t.feed(open(src, encoding='utf-8').read())
    frags = []
    def walk(n):
        if isinstance(n, str):
            if clean(n): frags.append(clean(n))
        elif n.tag not in SKIP and n.attrs.get('aria-hidden') != 'true' and not (n.tag == 'a' and 'button' in (n.attrs.get('class') or '').split()):
            if n.tag == 'img': frags.append(n.attrs.get('alt', ''))
            for k in n.kids: walk(k)
    walk(t.root)
    blob = []
    def flat(x):
        if isinstance(x, str): blob.append(x)
        elif isinstance(x, dict): [flat(v) for v in x.values()]
        elif isinstance(x, list): [flat(v) for v in x]
    flat(json.load(open(dst, encoding='utf-8')))
    B = re.sub(r'\s+', ' ', ' '.join(blob))
    return [f for f in frags if re.sub(r'\s+', ' ', f) not in B]

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    bad = False
    for pid, rel in PAGES.items():
        src = os.path.join(DOCS, rel); dst = src[:-len('.html')] + '.json'
        main(src, dst, pid)
        miss = check(src, dst)
        print(f'{rel[:-5]}.json', '빠진 글자 없음' if not miss else f'빠진 글자 {len(miss)}개: {miss[:3]}')
        bad = bad or bool(miss)
    sys.exit(1 if bad else 0)
