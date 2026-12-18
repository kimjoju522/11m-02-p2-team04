"""설계도 원본(HTML)을 PDF로 바꾼다.  사용법: python pdf_만들기.py 시스템_아키텍처_설계서 [쪽 그림을 저장할 폴더]
- 목차 쪽의 □ 를 눌러서 체크하는 칸으로 바꾸고, 이전 PDF에 체크해 둔 것은 항목 글을 기준으로 이어 온다.
- 원본에서 <tr data-done> 인 항목은 처음부터 체크한다."""
import html, pathlib, re, subprocess, sys, tempfile
import pymupdf

here = pathlib.Path(__file__).resolve().parent
name = sys.argv[1]
src, out = here / f'{name}.html', here.parent / f'{name.replace("설계서", "설계도")}.pdf'   # 원본 이름은 설계서, PDF 이름은 설계도
text = src.read_text(encoding='utf8')
body = re.sub(r'<style>.*?</style>|src="data:[^"]+"|<!--.*?-->', '', text, flags=re.S)

# 확인할 것 항목 (원본에 적힌 순서)
plain = lambda s: html.unescape(re.sub('<[^>]+>', '', s)).strip()
items = [(plain(c), bool(d)) for d, c in re.findall(r'<tr( data-done)?><td>□</td><td>.*?</td><td>(.*?)</td>', body)]

checked = set()
if out.exists():
    with pymupdf.open(out) as old:
        for w in (w for p in old for w in (p.widgets() or [])):
            if w.field_value not in ('Off', False, None, ''):
                checked.add(w.field_label)

chrome = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                          r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if pathlib.Path(p).exists())
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    raw = pathlib.Path(tmp) / 'raw.pdf'
    subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/chrome', '--no-pdf-header-footer',
                    '--virtual-time-budget=15000', f'--print-to-pdf={raw}', src.as_uri()], check=True, capture_output=True, timeout=120)
    doc = pymupdf.open(stream=raw.read_bytes(), filetype='pdf')

boxes = [(n, r) for n, p in enumerate(doc) for r in p.search_for('□')]
if len(boxes) != len(items):
    sys.exit(f'멈춤: 체크 칸 {len(boxes)}개와 항목 {len(items)}개가 달라요. PDF를 바꾸지 않았어요.')
for i, ((n, r), (label, done)) in enumerate(zip(boxes, items)):
    c, w = (r.tl + r.br) / 2, pymupdf.Widget()
    w.field_type, w.field_name, w.field_label = pymupdf.PDF_WIDGET_TYPE_CHECKBOX, f'확인{i}', label
    w.rect = pymupdf.Rect(c.x - 6, c.y - 6, c.x + 6, c.y + 6)
    w.fill_color, w.border_color, w.border_width = (1, 1, 1), (.25, .3, .3), 1
    w.field_value = done or label in checked
    doc[n].add_widget(w)
doc.save(out, garbage=3, deflate=True)

# 검사
warn = []
sections = len(re.findall(r'<section class="p', body))
if sections != len(doc):
    warn.append(f'원본은 {sections}쪽인데 PDF는 {len(doc)}쪽이에요. 넘친 쪽이 있어요.')
for n, p in enumerate(doc, 1):
    words = p.get_text('words')
    foot = [w for w in words if w[4] == str(n) and w[1] > p.rect.height * .94]
    if foot and any(w[3] > foot[0][1] - 2 and w is not foot[0] for w in words):
        warn.append(f'{n}쪽: 글이 쪽 번호와 겹쳐요.')
for num, page in re.findall(r'href="#s(\d+)".*?<i></i><span>(\d+)</span>', body):
    title = plain(re.search(rf'id="s{num}".*?<h2[^>]*>(.*?)</h2>', body, re.S)[1])
    if title.replace(' ', '') not in doc[int(page) - 1].get_text().replace(' ', '').replace('\n', ''):
        warn.append(f'목차: "{title}"이 {page}쪽에 없어요.')
for bad in ('무형문화재', '인간문화재', '공명인', '보존회', 'MBTI', '공명 테스터', 'Groq가', 'Groq를', 'Groq와', '운영자 웹'):
    if bad in plain(body).replace('‘공명 테스터’', ''):   # 웹에 보이는 이름을 따옴표로 함께 적은 것은 괜찮다
        warn.append(f'쓰지 않는 말: {bad}')
if len(sys.argv) > 2:
    pics = pathlib.Path(sys.argv[2]); pics.mkdir(parents=True, exist_ok=True)
    for n, p in enumerate(doc, 1):
        p.get_pixmap(dpi=90).save(pics / f'{name}_{n}.png')
print(f'{out.name}: {len(doc)}쪽, 체크 {sum(d or l in checked for l, d in items)}/{len(items)}')
print('\n'.join('확인 필요 - ' + w for w in warn) or '검사에서 걸린 것 없음')
