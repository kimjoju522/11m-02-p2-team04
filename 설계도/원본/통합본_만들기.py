"""설계도 4종을 PDF 하나로 합친다.  실행: python 통합본_만들기.py   결과: 설계도/공명_설계도.pdf
표지 1장 → 전체 목차 → 설계도 4종. 설계도마다 앞에 장 표지(Ⅰ~Ⅳ)를 한 쪽 넣는다. 문서마다의 표지와 목차 쪽(문서 정보, 변경 이력, 확인할 것)은 뺀다.
원본 HTML은 고치지 않는다. 설계도를 고쳤으면 그 문서의 HTML을 먼저 새로 만들고 이것을 실행한다."""
import html, pathlib, re, subprocess, sys, tempfile
import pymupdf

here = pathlib.Path(__file__).resolve().parent
OUT = here.parent / '공명_설계도.pdf'
DOCS = ['시스템_아키텍처_설계서', '화면설계서', 'DB_설계서', 'API_설계서']          # 강사님 표의 순서
NAMES = ['시스템 아키텍처 설계도', '화면설계도', 'DB 설계도', '인터페이스(API) 설계도']
ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']
ABOUT = ['서버, 네트워크, 외부 연계를 포함한 전체 구성과 기술 스택', '두 웹의 메뉴 구조, 화면 흐름, 화면별 UI와 동작', '표의 관계(ERD)와 테이블 정의서', '내부와 외부 연계 목록, 요청과 응답 명세']   # 장 표지의 설명
plain = lambda s: ' '.join(html.unescape(re.sub('<[^>]+>', '', s)).split())
chrome = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if pathlib.Path(p).exists())


def render(text):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        f, out = pathlib.Path(tmp) / 'a.html', pathlib.Path(tmp) / 'a.pdf'
        f.write_text(text.replace('<head>', f'<head><base href="{here.as_uri()}/">', 1), encoding='utf8')   # 캡처는 원본 폴더에서 읽는다
        subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/c', '--no-pdf-header-footer', '--allow-file-access-from-files',
                        '--virtual-time-budget=20000', f'--print-to-pdf={out}', f.as_uri()], check=True, capture_output=True, timeout=180)
        return pymupdf.open(stream=out.read_bytes(), filetype='pdf')


def replace1(s, a, b):
    assert s.count(a) == 1, f'고칠 문장을 못 찾음: {a} ({s.count(a)}개)'
    return s.replace(a, b)


src = {n: (here / f'{n}.html').read_text(encoding='utf8') for n in DOCS}
SEC = re.compile(r'<section class="p[^"]*"[^>]*>.*?</section>', re.S)
shift, start, n = {}, {}, 3                          # 1쪽 표지, 2쪽 목차
for d in DOCS:
    start[d], shift[d] = n, n + 1 - 3                 # start 장 표지, 그다음 쪽부터 본문
    n += len(SEC.findall(src[d])) - 2 + 1
total = n - 1
at = lambda d, page: page + shift[d]                 # 문서 안의 쪽 → 통합본의 쪽

toc, parts = [], []
for d, name, no in zip(DOCS, NAMES, ROMAN):
    t = src[d]
    secs = SEC.findall(t)
    for li in re.findall(r'<li[^>]*>(.*?)</li>', re.search(r'<ul class="toc">(.*?)</ul>', t, re.S)[1], re.S):
        m = re.match(r'(.*?)\s*(\d+)$', plain(re.sub(r'<i></i>', ' ', li)))
        toc.append((d, name, m[1].strip(), at(d, int(m[2]))))
    body = '\n'.join(secs[2:])
    body = re.sub(r'<div class="f">(\d+)</div>', lambda m: f'<div class="f">{at(d, int(m[1]))}</div>', body)
    body, k = re.subn(r'(<div class="h"><span>공명 프로젝트</span><span>)([^<]*)(</span></div>)', lambda m: f'{m[1]}{no}. {m[2]}{m[3]}', body)
    assert k == len(secs) - 2, f'{d}: 머리글 {k}개'
    if d == '시스템_아키텍처_설계서':
        body = replace1(body, '자세한 순서는 8쪽에 있다', f'자세한 순서는 {at(d, 8)}쪽에 있다')
    if d == 'DB_설계서':
        body = replace1(body, '나머지 17개는 24쪽에', f'나머지 17개는 {at(d, 24)}쪽에')
    if d == '화면설계서':
        api = next(int(x) for x in re.findall(r'API 설계도 (\d+)쪽의 목록', body))
        body = replace1(body, f'API 설계도 {api}쪽의 목록', f'API 설계도의 목록({at("API_설계서", api)}쪽)')
        body, k = re.subn(r'(<tr><td>(?:<span class="nw">)?S[UM]-\d\d(?:</span>)?</td>(?:(?!</tr>).)*<td>)(\d+)(</td></tr>)', lambda m: m[1] + str(at(d, int(m[2]))) + m[3], body)
        print('화면 목록의 쪽 번호', k, '개')
    head, tail = t[:t.index('<body>') + 6], ''.join(re.findall(r'<script>.*?</script>', t[t.rindex('</section>'):], re.S))
    parts.append(render(head + body + tail + '</body></html>'))
    assert len(parts[-1]) == len(secs) - 2, f'{d}: 쪽수가 다름 {len(parts[-1])} / {len(secs) - 2}'

base = src[DOCS[0]]
cover = re.sub(r'<b>시스템 아키텍처 설계도</b>', '', SEC.findall(base)[0], count=1)
rows = ''
for d, name, no in zip(DOCS, NAMES, ROMAN):
    rows += f'<li class="dn"><a href="https://go.invalid/{start[d]}"><span>{no}. {name}</span><i></i><span>{start[d]}</span></a></li>'
    rows += ''.join(f'<li class="{"s" if re.match(r"[0-9]-", x) else "c"}"><a href="https://go.invalid/{p}"><span>{x}</span><i></i><span>{p}</span></a></li>' for dd, _, x, p in toc if dd == d)
css = '''<style>#all .toc{margin:0}#all .toc a{padding:0;font-size:12px;line-height:19.6px}#all .toc .dn a{font-size:14px;font-weight:700;line-height:24px;margin-top:8px}#all .toc .c a{padding-left:12px}#all .toc .s a{padding-left:30px;color:#3f4a50;font-size:11.5px}#all{padding-top:22mm;padding-bottom:14mm}</style>'''
front = render(base[:base.index('</head>')] + css + '</head><body>' + cover + f'<section class="p" id="all"><div class="h"><span>공명 프로젝트</span><span>설계도</span></div><h2 style="margin:0">목차</h2><ul class="toc">{rows}</ul><div class="f">2</div></section></body></html>')
assert len(front) == 2, f'표지와 목차가 {len(front)}쪽'

div_css = '''<style>.dv{display:flex;flex-direction:column;justify-content:center;padding:0 20mm}.dv .no{font-size:92px;font-weight:700;line-height:1;color:#2c7a6f}.dv .nm{font-size:38px;font-weight:700;line-height:1.3;margin-top:9mm;padding-bottom:8mm;border-bottom:3px solid #1d2327}.dv .ab{font-size:16px;color:#3f4a50;margin:7mm 0 9mm}.dv ol{list-style:none;margin:0;padding:0;font-size:15px;line-height:2}.dv li{display:flex;justify-content:space-between}</style>'''
divs = ''
for d, name, no, ab in zip(DOCS, NAMES, ROMAN, ABOUT):
    items = ''.join(f'<li><span>{x}</span><span>{p}</span></li>' for dd, _, x, p in toc if dd == d and not re.match(r'[0-9]-', x))
    divs += f'<section class="p dv"><div class="no">{no}</div><div class="nm">{name}</div><p class="ab">{ab}</p><ol>{items}</ol><div class="f">{start[d]}</div></section>'
dividers = render(base[:base.index('</head>')] + div_css + '</head><body>' + divs + '</body></html>')
assert len(dividers) == len(DOCS), f'장 표지가 {len(dividers)}쪽'

doc = pymupdf.open()
doc.insert_pdf(front)
for i, x in enumerate(parts):
    doc.insert_pdf(dividers, from_page=i, to_page=i)
    doc.insert_pdf(x)
assert len(doc) == total, (len(doc), total)
for l in doc[1].get_links():                         # 목차를 누르면 그 쪽으로 간다
    m = re.match(r'https://go\.invalid/(\d+)', l.get('uri', ''))
    if m:
        doc[1].delete_link(l)
        doc[1].insert_link({'kind': pymupdf.LINK_GOTO, 'from': l['from'], 'page': int(m[1]) - 1, 'to': pymupdf.Point(0, 0)})
marks = [[1, '표지', 1], [1, '목차', 2]]              # PDF 왼쪽의 책갈피
for d, name, no in zip(DOCS, NAMES, ROMAN):
    marks.append([1, f'{no}. {name}', start[d]])
    marks += [[3 if re.match(r'[0-9]-', x) else 2, x, p] for dd, _, x, p in toc if dd == d]
doc.set_toc(marks)
doc.set_metadata({'title': '공명 설계도', 'author': '4팀 공명'})
doc.save(OUT, garbage=4, deflate=True)
print(f'{OUT.name}: {total}쪽, {OUT.stat().st_size // 1024}KB', {n: start[d] for d, n in zip(DOCS, NAMES)})
