# 공명 웹사이트를 파일 하나로 합친다: _작업용/공명vN.html + _작업용/hall3d-vN.js + 이미지 → 공명vN.html
# 쓰는 법: 이 폴더에서  python build-single.py 4      (숫자 = 버전)
#          옛 방식(v2 → v3):  python build-single.py 공명v2.html 공명v3.html
# 합친 파일은 더블클릭으로 열린다(3D 라이브러리를 받아 와야 해서 인터넷은 필요).
import base64, mimetypes, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
os.chdir(here)
args = sys.argv[1:] or ['4']
src, out = (args[0], args[1]) if len(args) == 2 else ('_작업용/공명v%s.html' % args[0], '공명v%s.html' % args[0])
html = open(src, encoding='utf-8').read()

# 1) 3D 코드를 페이지 안에 넣는다
m = re.search(r'<script type="module" src="([^"]+)"></script>', html)
assert m, '3D 스크립트 태그를 찾지 못했습니다'
js = open(os.path.join(os.path.dirname(src), m.group(1)), encoding='utf-8').read()
html = html.replace(m.group(0), '<script type="module">\n' + js.replace('</script', r'<\/script') + '\n  </script>')

# 2) 이미지·모델 경로를 파일 내용(data URI)으로 바꾼다
mimetypes.add_type('image/webp', '.webp'); mimetypes.add_type('model/gltf-binary', '.glb')
cache, missing = {}, set()
def embed(m):
    q, path = m.group(1), m.group(2)
    if not os.path.isfile(path):
        missing.add(path); return m.group(0)
    if path not in cache:
        mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
        cache[path] = 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())
    return q + cache[path] + q
html = re.sub(r'''(["'])((?:images|models)/[^"'?#]+?\.(?:jpg|jpeg|png|webp|glb)|logo\.png)\1''', embed, html)

open(out, 'w', encoding='utf-8').write(html)
sys.stdout.reconfigure(encoding='utf-8')
print('만든 파일:', out, '%.1fMB' % (os.path.getsize(out) / 1e6))
print('넣은 파일 %d개:' % len(cache), ', '.join(sorted(cache)))
if missing: print('찾지 못한 경로:', ', '.join(sorted(missing)))
left = re.findall(r'(?:images|models)/[\w./-]+', html)
print('남은 로컬 경로:', sorted(set(left)) or '없음')
