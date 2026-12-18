"""번호를 붙인 캡처를 만든다. 실전AX 폴더에서: python 설계서/원본/화면_번호_붙이기.py [화면 번호 ...]
로그인이 필요한 화면은 화면/받은화면(이름·연락처를 가린 것)을 쓰고, 공개 화면은 지금 웹을 연다. 저장이나 신청 요청은 막는다."""
import asyncio,sys,pathlib,json; T=pathlib.Path('설계서/원본'); sys.path[:0]=[str(T)]; sys.dont_write_bytecode=True
from 화면_캡처_도구 import run; import 화면_내용 as C, re, importlib.util, shutil
only=sys.argv[1:]; OUT=pathlib.Path('설계서/원본/화면/번호'); OUT.mkdir(parents=True,exist_ok=True); U='https://gongmyeong-web.vercel.app/'
HIDE="(()=>{const e=[...document.querySelectorAll('body *')].filter(x=>x.textContent.includes('새 버전이 나왔어요')&&x.textContent.length<60)[0];if(e)e.style.display='none';document.querySelectorAll('tr').forEach(r=>{if(/^\\s*(사진 없음)?\\s*(zxc|sdf|FF|asd|새김 명함 케이ㅡㅅ|xcv|ff|ㅁ|\\\\[시험\\\\])/.test(r.innerText.replace(/\\s+/g,' ')))r.style.display='none'})})()"
EXTRA="""(()=>{document.querySelectorAll('.mav').forEach(e=>{if(e.textContent.trim()==='원')e.textContent='홍'});const w=document.getElementById('mp-who');if(w)w.textContent=w.textContent.replace(/^[^·]+·/,'공명이 ·');document.querySelectorAll('.smsview,.smsview *').forEach(e=>{if(!e.children.length)e.textContent=e.textContent.replace('시험 홍길동','홍길동')});document.querySelectorAll('tr').forEach(r=>{if(r.children[0]&&/^\\s*\\[시험\\]/.test(r.children[0].textContent))r.style.display='none'});document.querySelectorAll('details').forEach(d=>{if(/^\\s*연습용 예시 신청/.test(d.textContent))d.open=true});const n=document.getElementById('newver');if(n)n.remove()})()"""
JS=r"""(marks)=>{const N=s=>s.replace(/[\s\u2060\u200b]/g,'');const miss=[],info=[];marks.forEach((q,i)=>{let el=null;for(const alt of q.split('|')){const [k,rest]=[alt.slice(0,2),alt.slice(2)];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=0&&r.top<innerHeight-8&&r.left>=0&&r.left<innerWidth&&getComputedStyle(e).visibility!=='hidden'};
 if(k==='c:')el=[...document.querySelectorAll(rest)].find(vis);else{const at=rest.lastIndexOf('@');const txt=N(at>0?rest.slice(0,at):rest),sc=at>0?rest.slice(at+1):'';let L=[...document.querySelectorAll('body *')].filter(e=>!/^(SCRIPT|STYLE|OPTION|svg|path)$/i.test(e.tagName)&&!e.closest('#side'));
  if(sc){const isTag=/^(th|button|label)$/.test(sc);L=L.filter(e=>isTag?e.matches(sc):e.closest(sc))}
  L=L.filter(e=>N(e.textContent).startsWith(txt)&&vis(e)).sort((a,b)=>{const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return A.width*A.height-B.width*B.height});el=L[0]}
 if(el)break}
 if(!el){miss.push((i+1)+' '+q);return}const r=el.getBoundingClientRect(),b=document.createElement('div');b.textContent=i+1;const box=/^(BUTTON|A|SELECT)$/.test(el.tagName)&&parseFloat(getComputedStyle(el).borderTopWidth)>0||el.className==='cprev';let x=Math.max(3,box?r.left-17:r.left-38),y=Math.max(3,box?r.top-11:r.top+Math.min(r.height,30)/2-13.5);for(const o of document.querySelectorAll('.zz-no')){const p=o.getBoundingClientRect();if(Math.abs(p.left-x)<27&&Math.abs(p.top-y)<27)y=p.top+28}
 const P=document.getElementById('mypage')?.contains(el)?document.getElementById('mypage'):document.documentElement,z=P.currentCSSZoom||1;b.className='zz-no';b.style.cssText=`zoom:${1/z};position:fixed;left:${x}px;top:${y}px;width:27px;height:27px;border-radius:50%;background:#c8231b;color:#fff;font:700 16px/27px Pretendard,sans-serif;text-align:center;z-index:2147483647;box-shadow:0 0 0 2px #fff;letter-spacing:0`;P.append(b);{let L=x,M=y;for(let k=0;k<4;k++){const p=b.getBoundingClientRect();L+=x-p.left;M+=y-p.top;b.style.left=L+'px';b.style.top=M+'px'}const p=b.getBoundingClientRect();if(!box&&p.right>r.left-2&&r.left>40){b.style.left=(L-(p.right-r.left+4))+'px'}}info.push((i+1)+':'+el.tagName+'['+N(el.textContent).slice(0,14)+']'+(el.getAttribute('href')||el.dataset.act||''))});return {miss,info}}"""
# 번호가 글자를 가리는 화면은 자리를 옮긴다: (번호, 오른쪽으로, 아래로)
MOVE={k:'('+json.dumps(v)+").forEach(([n,x,y])=>{const b=[...document.querySelectorAll('.zz-no')].find(e=>e.textContent==n);b.style.left=parseFloat(b.style.left)+x+'px';b.style.top=parseFloat(b.style.top)+y+'px'})" for k,v in {'SU-04':[(3,107,0),(4,46,-19)]}.items()}
async def prep(g,src,w,h):
    await g.size(w,h,1.4)
    if src.startswith('dom:'): await g.go((T/'화면/받은화면'/(src[4:]+'.html')).resolve().as_uri(),3.5); await g.js(HIDE); await g.js(EXTRA); await g.js("document.querySelectorAll('dialog[data-was-open]').forEach(d=>{d.removeAttribute('open');d.showModal()})")
    else:
        a,_,t=src.partition('@'); await g.go(U+a,9 if a=='#/' else 9 if 'goods' in a else 6.5)
        for _ in range(25):
            if not await g.js("/가져오는 중/.test(document.body.innerText)||!!document.querySelector('a[href*=\"#/classes/ex-\"]')"): break
            await asyncio.sleep(1)
        await asyncio.sleep(1.5)
        if t: await g.js("(()=>{const e=[...document.querySelectorAll('h1,h2,h3,h4')].find(e=>e.offsetParent&&e.textContent.includes(%r));scrollTo({top:e.getBoundingClientRect().top+scrollY-150,behavior:'instant'})})()"%t); await asyncio.sleep(1.5)
async def job(g):
    bad=0
    for x in C.S:
        if only and x['no'] not in only: continue
        w=1440 if x['no'].startswith('SM') else 1280; await prep(g,x['src'],w,x['h'])
        r=await g.js('('+JS+')('+json.dumps([m[0] for m in x['marks']],ensure_ascii=False)+')'); await g.js(MOVE.get(x['no'],'0')); await asyncio.sleep(.3); await g.shot(OUT/(x['no']+'.png'))
        print(x['no'],x['name'],'| 못 찾음:' if r['miss'] else '', r['miss'] or '', '|',' '.join(r['info']))
    for x in C.S:
        for n,_ in x['extra']:
            if only and x['no'] not in only: continue
            if x['no'].startswith('SM'): await prep(g,'dom:'+n,1440,900); await g.shot(OUT/(n+'.png'))
            else: shutil.copy(f'설계서/원본/화면/사용자웹/{n}.png',OUT/(n+'.png'))
asyncio.run(run(job))
