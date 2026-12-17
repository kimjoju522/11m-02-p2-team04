# v6 작업 파일을 바탕으로 히어로만 갈아 끼워 초안(v7 붓, v8 먹길, v9 병풍)을 만든다.
import os, re
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
base = open('공명v6.html', encoding='utf-8').read()
COMMON = '''
  /* 초안 공통: 한지빛 히어로 */
  .hero.hx { position: relative; display: block; padding: 0; min-height: 0; height: max(620px, calc(100svh - 112px)); overflow: hidden; background: #ebe4d6; color: #17120d; --ink: #17120d; --seal: #a3261c; font-family: "Noto Serif KR", serif; }
  .hero.hx #h3-labels { display: none; }
  .hx button { font-family: inherit; }
  .bx-more, .bx-clear, .mk-scroll, .bp-panel { color: #17120d; }
'''
V = {}
V['7'] = dict(aria='공명 — 붓으로 이름을 따라 쓰기', html='''
      <div class="bx-grain" aria-hidden="true"></div>
      <div class="bx-names" id="bx-names"></div>
      <div class="bx-info" id="bx-info" aria-live="polite"></div>
      <p class="bx-hint">마우스를 누른 채 흐린 이름을 따라 써 보세요</p>
      <canvas id="bx-ink" aria-hidden="true"></canvas>
      <button type="button" class="bx-clear" id="bx-clear">새 종이</button>
      <div class="bx-brush" id="bx-brush" aria-hidden="true"><svg viewBox="0 0 60 300"><path d="M30 300 C18 276 16 250 20 222 L40 222 C44 250 42 276 30 300Z" fill="#17120d"/><rect x="18" y="200" width="24" height="24" fill="#6d5a3f"/><rect x="21" y="0" width="18" height="202" rx="4" fill="#3b2a1c"/><rect x="21" y="150" width="18" height="6" fill="#a3261c"/></svg></div>
      <div id="h3-labels"></div>''', css='''
  .hx-7 { cursor: none; touch-action: pan-y; }
  .bx-grain { position: absolute; inset: 0; background: radial-gradient(120% 90% at 50% 40%, rgba(255,252,244,.7), rgba(214,200,176,.25)), repeating-linear-gradient(90deg, rgba(120,96,60,.035) 0 1px, transparent 1px 7px); }
  #bx-ink { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; mix-blend-mode: multiply; z-index: 2; }
  .bx-names { position: absolute; z-index: 1; right: clamp(24px, 6vw, 96px); top: 50%; translate: 0 -50%; display: flex; flex-direction: row-reverse; gap: clamp(8px, 2vw, 34px); }
  .bx-name { writing-mode: vertical-rl; text-orientation: upright; background: none; border: 0; padding: 6px 0; cursor: none; font-weight: 500; font-size: clamp(40px, 5vw, 78px); line-height: 1.08; letter-spacing: .06em; color: rgba(23,18,13,.13); transition: color .9s ease, text-shadow .9s; }
  .bx-name.done { color: var(--ink); text-shadow: 0 0 1px var(--ink); }
  .bx-name.done:not(.on) { color: rgba(23,18,13,.55); }
  .bx-name:focus-visible { outline: 1px solid var(--seal); outline-offset: 6px; }
  .bx-info { position: absolute; z-index: 3; left: clamp(24px, 6vw, 96px); top: 50%; translate: 0 -50%; width: min(30vw, 400px); opacity: 0; }
  .bx-info.in { animation: bx-in 1.1s ease forwards; }
  @keyframes bx-in { from { opacity: 0; filter: blur(6px); } to { opacity: 1; filter: none; } }
  .bx-hj { margin: 0 0 18px; font-weight: 300; font-size: clamp(44px, 5vw, 76px); letter-spacing: .14em; line-height: 1; }
  .bx-k { margin: 0 0 6px; font-size: 14px; color: var(--seal); }
  .bx-info h2 { margin: 0 0 14px; font-weight: 500; font-size: 30px; }
  .bx-d { margin: 0 0 16px; font-weight: 300; font-size: 16px; line-height: 1.85; }
  .bx-info ul { margin: 0 0 22px; padding: 0; list-style: none; font-size: 15px; line-height: 1.9; }
  .bx-info li::before { content: ""; display: inline-block; width: 6px; height: 6px; background: var(--seal); margin-right: 10px; translate: 0 -2px; }
  .bx-more, .bx-clear { cursor: pointer; height: 44px; padding: 0 18px; background: none; border: 1px solid rgba(23,18,13,.5); font-size: 15px; letter-spacing: .08em; transition: background .25s, color .25s; }
  .hx .bx-more:hover, .hx .bx-more:focus-visible, .hx .bx-clear:hover, .hx .bx-clear:focus-visible { background: var(--ink); color: #ebe4d6; outline: none; }
  .bx-clear { position: absolute; z-index: 3; right: clamp(24px, 6vw, 96px); bottom: 26px; }
  .bx-hint { position: absolute; z-index: 1; left: clamp(24px, 6vw, 96px); bottom: 30px; margin: 0; font-weight: 300; font-size: 15px; letter-spacing: .16em; color: rgba(23,18,13,.6); transition: opacity .6s; }
  .hx-7.wrote .bx-hint { opacity: 0; }
  .bx-brush { position: absolute; z-index: 4; left: 0; top: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .3s; transform-origin: 0 0; }
  .bx-brush svg { position: absolute; left: -30px; bottom: 0; width: 60px; height: 300px; transform: translate(-6px, -22px) rotate(18deg); transform-origin: 50% 100%; filter: drop-shadow(22px 30px 14px rgba(40,26,10,.2)); transition: transform .16s ease, filter .16s ease; }
  /* 누르면 붓이 종이에 닿는다 */
  .hx-7.down .bx-brush svg { transform: rotate(18deg); filter: drop-shadow(6px 8px 6px rgba(40,26,10,.34)); }
  .hx-7.brushing .bx-brush { opacity: 1; }
  @media (hover: none) { .bx-brush { display: none; } .hx-7, .bx-name { cursor: auto; } }
  @media (max-width: 720px) {
    .bx-names { right: 50%; translate: 50% 0; top: 30px; gap: 6px; } .bx-name { font-size: 38px; }
    .bx-info { left: 24px; right: 24px; width: auto; top: auto; bottom: 84px; translate: none; } .bx-hj { display: none; } .bx-info ul { display: none; } .bx-d { font-size: 15px; }
    .bx-hint { left: 24px; bottom: 96px; }
  }''', js='hero-v7.js')
V['8'] = dict(aria='공명 — 먹길을 따라 걷기', html='''
      <div class="mk-view">
        <div class="mk-wall" aria-hidden="true"></div>
        <div class="mk-head"><p class="mk-t1">사라지기 전에,<br>알려지게</p><p class="mk-t2">대구의 무형유산 일곱을 먹길 따라 만납니다</p></div>
        <div class="mk-world">
          <div class="mk-floor" id="mk-floor">
            <svg viewBox="0 0 1400 5200" aria-hidden="true">
              <path id="mk-wash" d="M700 5120 C420 4900 380 4700 640 4480 C940 4230 1060 4040 800 3800 C520 3540 330 3380 560 3100 C800 2810 1090 2700 900 2400 C720 2120 380 2060 520 1740 C650 1450 1000 1420 930 1100 C870 830 560 800 640 520 C690 340 760 240 700 120" fill="none" stroke="rgba(23,18,13,.16)" stroke-width="110" stroke-linecap="round"/>
              <path id="mk-path" d="M700 5120 C420 4900 380 4700 640 4480 C940 4230 1060 4040 800 3800 C520 3540 330 3380 560 3100 C800 2810 1090 2700 900 2400 C720 2120 380 2060 520 1740 C650 1450 1000 1420 930 1100 C870 830 560 800 640 520 C690 340 760 240 700 120" fill="none" stroke="#17120d" stroke-width="54" stroke-linecap="round"/>
            </svg>
            <div class="mk-walker" id="mk-walker" aria-hidden="true"><svg viewBox="0 0 40 96"><ellipse cx="20" cy="15" rx="17" ry="4.5"/><rect x="14" y="3" width="12" height="11" rx="3"/><path d="M13 20 H27 L32 92 H8Z"/><rect x="31" y="26" width="2.5" height="66"/></svg></div>
          </div>
        </div>
        <p class="mk-hint">아래로 내려가며 길을 따라가세요</p>
      </div>
      <div id="h3-labels"></div>''', css='''
  .hero.hx.hx-8 { height: 460svh; overflow: visible; background: none; }
  .mk-view { position: sticky; top: 0; height: 100svh; overflow: hidden; background: #e9e2d2; }
  .mk-wall { position: absolute; left: 0; right: 0; top: 0; height: 36%; background: linear-gradient(90deg, #7d7065 0 56%, #b9ac9c 56%); }
  .mk-wall::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 40%; background: linear-gradient(transparent, rgba(40,28,18,.18)); }
  .mk-head { position: absolute; z-index: 3; left: clamp(24px, 6vw, 96px); top: clamp(96px, 16svh, 150px); color: #f3ecdd; transition: opacity .6s; }
  .mk-t1 { margin: 0 0 12px; font-weight: 300; font-size: clamp(30px, 4.4vw, 62px); line-height: 1.2; letter-spacing: .04em; }
  .mk-t2 { margin: 0; font-weight: 300; font-size: 15px; letter-spacing: .1em; opacity: .85; }
  .hx-8.moved .mk-head { opacity: 0; }
  .mk-world { position: absolute; inset: 0; perspective: 900px; perspective-origin: 50% 30%; }
  .mk-floor { position: absolute; left: 50%; bottom: 0; width: 1400px; height: 5200px; transform-origin: 50% 100%; transform-style: preserve-3d; will-change: transform; background: radial-gradient(60% 30% at 50% 80%, #f4eee0, #e9e2d2); }
  .mk-floor > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .mk-floor path { transition: stroke-dashoffset .25s linear; }
  .mk-scroll, .mk-mt, .mk-walker { position: absolute; transform-origin: 50% 100%; transform: translate(-50%, -100%) rotateX(-62deg); }
  .mk-scroll { width: 150px; padding: 0; border: 0; background: none; cursor: pointer; opacity: 0; transition: opacity .8s ease, filter .3s; filter: drop-shadow(0 26px 16px rgba(40,26,10,.3)); }
  .mk-scroll.up { opacity: 1; } .mk-scroll.past { opacity: 0; pointer-events: none; }
  .mk-rod { display: block; height: 9px; margin: 0 -8px; background: #2c2018; border-radius: 4px; }
  .mk-face { display: flex; flex-direction: row-reverse; justify-content: center; gap: 12px; height: 330px; padding: 34px 0; background: linear-gradient(#f7f1e4, #eadfc8); border-left: 9px solid #cfc2a8; border-right: 9px solid #cfc2a8; position: relative; }
  .mk-nm { writing-mode: vertical-rl; text-orientation: upright; font-weight: 500; font-size: 48px; letter-spacing: .1em; }
  .mk-hj { writing-mode: vertical-rl; text-orientation: upright; font-weight: 300; font-size: 19px; letter-spacing: .3em; color: rgba(23,18,13,.6); }
  .mk-face i { position: absolute; left: 22px; bottom: 26px; width: 20px; height: 20px; background: var(--seal); }
  .mk-scroll:hover, .mk-scroll:focus-visible { filter: drop-shadow(0 26px 16px rgba(40,26,10,.3)) brightness(1.06); outline: none; }
  .mk-scroll:focus-visible .mk-face { outline: 2px solid var(--seal); }
  .mk-mt { width: calc(300px * var(--s)); pointer-events: none; }
  .mk-mt svg { display: block; width: 100%; fill: #cfc3aa; filter: drop-shadow(0 10px 8px rgba(40,26,10,.12)); }
  .mk-mt:nth-of-type(odd) svg { fill: #b9ab90; }
  .mk-walker { width: 36px; fill: #17120d; transition: left .25s linear, top .25s linear; filter: drop-shadow(0 6px 4px rgba(20,12,4,.35)); }
  .mk-walker svg { display: block; width: 100%; }
  .mk-hint { position: absolute; z-index: 3; left: 0; right: 0; bottom: 24px; margin: 0; text-align: center; font-weight: 300; font-size: 14px; letter-spacing: .2em; color: rgba(23,18,13,.6); transition: opacity .6s; }
  .hx-8.moved .mk-hint { opacity: 0; }
  @media (max-width: 720px) { .mk-scroll { width: 190px; } .mk-face { height: 400px; } .mk-nm { font-size: 58px; } }
  @media (prefers-reduced-motion: reduce) { .mk-floor path, .mk-walker, .mk-scroll { transition: none; } }''', js='hero-v8.js')
V['9'] = dict(aria='공명 — 병풍 여덟 폭', html='''
      <div class="bp-wall" aria-hidden="true"></div>
      <div class="bp-stage" id="bp-stage"><div class="bp-row" id="bp-row"></div></div>
      <p class="bp-hint">한 폭을 누르면 그 유산이 펼쳐집니다</p>
      <div id="h3-labels"></div>''', css='''
  .hx-9 { background: #e7dfcf; }
  .bp-wall { position: absolute; inset: 0; background: linear-gradient(#8a7d71 0 68%, #5f554c 68% 68.4%, #e7dfcf 68.4%); }
  .bp-wall::after { content: ""; position: absolute; left: 0; right: 0; top: 68.4%; height: 20%; background: linear-gradient(rgba(40,28,18,.22), transparent); }
  .bp-stage { position: absolute; inset: 0; perspective: 1700px; perspective-origin: 50% 46%; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
  .bp-stage::-webkit-scrollbar { display: none; }
  .bp-row { position: relative; transform-style: preserve-3d; }
  .bp-panel { position: absolute; left: 0; padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 0 50%; transform-style: preserve-3d; text-align: center; }
  .bp-title { cursor: default; }
  .bp-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 11% 8% 9%; background: linear-gradient(#f6f0e2, #ebe1cb); border: 7px solid #241a13; border-top-width: 30px; border-bottom-width: 40px; box-shadow: inset 0 0 0 1px rgba(36,26,19,.25), 0 30px 30px -18px rgba(30,20,10,.5); transition: translate .4s cubic-bezier(.16,1,.3,1), filter .3s; overflow: hidden; }
  .bp-face::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 9%; background: #a3261c; opacity: .9; }
  .bp-face::after { content: ""; position: absolute; inset: 0; background: #1a120b; opacity: var(--shade, 0); pointer-events: none; }
  .bp-nm { margin-top: 26%; writing-mode: vertical-rl; text-orientation: upright; font-weight: 500; font-size: clamp(30px, 3.5vw, 54px); letter-spacing: .12em; line-height: 1; }
  .bp-hj { position: absolute; right: 9%; top: 17%; writing-mode: vertical-rl; text-orientation: upright; font-weight: 300; font-size: clamp(12px, 1.1vw, 16px); letter-spacing: .3em; color: rgba(23,18,13,.6); }
  .bp-face img { margin-top: auto; width: 86%; max-height: 34%; object-fit: contain; mix-blend-mode: multiply; filter: grayscale(.25) contrast(1.02); }
  .bp-work { margin-top: 8px; font-weight: 300; font-size: 12px; letter-spacing: .04em; color: rgba(23,18,13,.6); }
  .bp-face i { position: absolute; left: 9%; top: 17%; width: 13px; height: 13px; background: var(--seal); }
  button.bp-panel:hover .bp-face, button.bp-panel:focus-visible .bp-face { translate: 0 -14px; filter: brightness(1.07); }
  button.bp-panel:focus-visible { outline: none; } button.bp-panel:focus-visible .bp-face { box-shadow: 0 0 0 2px var(--seal), 0 30px 30px -18px rgba(30,20,10,.5); }
  .bp-title .bp-face { justify-content: center; gap: 10px; padding-top: 16%; }
  .bp-big { margin: 0; writing-mode: vertical-rl; text-orientation: upright; font-weight: 300; font-size: clamp(54px, 6vw, 96px); letter-spacing: .08em; line-height: 1; }
  .bp-title h1 { margin: 14px 0 0; font-weight: 500; font-size: clamp(18px, 1.6vw, 24px); letter-spacing: .3em; }
  .bp-tag { margin: 0; font-weight: 300; font-size: clamp(11px, 1vw, 14px); letter-spacing: .06em; }
  .bp-sub { margin: 0; font-weight: 300; font-size: 11px; color: rgba(23,18,13,.6); }
  .bp-hint { position: absolute; left: 0; right: 0; bottom: 22px; margin: 0; text-align: center; font-weight: 300; font-size: 14px; letter-spacing: .2em; color: rgba(23,18,13,.65); pointer-events: none; }
  @media (max-width: 820px) { .bp-nm { font-size: 40px; } .bp-hint::after { content: " · 옆으로 밀어 보세요"; } }''', js='hero-v9.js')

V['10'] = dict(dark=True, aria='공명 — 창호 너머 일곱 장인의 방', html="""
      <div class="ch-lintel"><p>문살 너머, 일곱 장인의 방</p></div>
      <div class="ch-rail" id="ch-rail"></div>
      <div class="ch-sill"><p class="ch-hint">한지를 건드리면 안이 보입니다. 문을 누르면 열립니다</p><button type="button" id="ch-reset">한지 새로 바르기</button></div>
      <div id="h3-labels"></div>""", css="""
  .hero.hx.hx-10 { display: flex; flex-direction: column; background: #0b0604; color: #ead7b4; }
  .ch-lintel, .ch-sill { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 clamp(16px, 3vw, 40px); background: linear-gradient(#2b170d, #150b06 70%, #0b0604); box-shadow: 0 6px 18px rgba(0,0,0,.6); position: relative; z-index: 4; }
  .ch-lintel { height: 46px; } .ch-sill { height: 58px; background: linear-gradient(#0b0604, #1d0f08 30%, #2b170d); box-shadow: 0 -6px 18px rgba(0,0,0,.6); }
  .ch-lintel p { margin: 0; font-weight: 300; font-size: 15px; letter-spacing: .34em; color: rgba(234,215,180,.8); }
  .ch-hint { margin: 0; font-weight: 300; font-size: 14px; letter-spacing: .12em; color: rgba(234,215,180,.7); }
  #ch-reset { flex: none; height: 38px; padding: 0 14px; cursor: pointer; background: none; border: 1px solid rgba(234,215,180,.4); color: #ead7b4; font-size: 14px; letter-spacing: .08em; opacity: 0; pointer-events: none; transition: opacity .4s, background .25s, color .25s; }
  .hx-10.touched #ch-reset { opacity: 1; pointer-events: auto; }
  #ch-reset:hover, #ch-reset:focus-visible { background: #ead7b4; color: #150b06; outline: none; }
  .ch-rail { flex: 1; min-height: 0; display: flex; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; background: #0b0604; }
  .ch-rail::-webkit-scrollbar { display: none; }
  .ch-bay { position: relative; flex: 1 0 0; min-width: 168px; }
  .ch-in { position: absolute; inset: 0; overflow: hidden; background: radial-gradient(90% 60% at 50% 66%, #f8dca0, #c98a48 46%, #4a2612 78%, #1c0e07); }
  .ch-in::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: linear-gradient(rgba(60,30,12,0), rgba(40,20,8,.75) 30%, #1c0e07); }
  .ch-fig { position: absolute; inset: 0; width: 100%; height: 100%; }
  .ch-in img { position: absolute; z-index: 1; object-fit: contain; filter: drop-shadow(0 14px 12px rgba(40,18,4,.5)); }
  .ch-txt, .ch-btns { position: absolute; z-index: 2; left: 0; right: 0; top: 5%; padding: 0 12%; text-align: center; color: #f6e2b8; text-shadow: 0 1px 10px rgba(20,8,2,.9); opacity: 0; visibility: hidden; transition: opacity .6s ease .35s, visibility 0s linear .9s; }
  .ch-btns { top: auto; bottom: 4.5%; }
  .ch-bay.open .ch-txt, .ch-bay.open .ch-btns { opacity: 1; visibility: visible; transition: opacity .6s ease .35s; }
  .ch-hj { margin: 0 0 6px; font-weight: 300; font-size: 15px; letter-spacing: .5em; text-indent: .5em; }
  .ch-txt h2 { margin: 0 0 8px; font-weight: 500; font-size: clamp(24px, 2.2vw, 34px); letter-spacing: .16em; text-indent: .16em; }
  .ch-k { margin: 0 0 16px; font-weight: 300; font-size: 12.5px; line-height: 1.6; color: rgba(246,226,184,.85); }
  .ch-btns { display: flex; flex-direction: column; gap: 8px; align-items: center; }
  .ch-btns button { cursor: pointer; height: 40px; padding: 0 16px; min-width: 7.5em; font-size: 14px; letter-spacing: .1em; background: #f6e2b8; color: #2a1608; border: 1px solid #f6e2b8; transition: background .25s, color .25s; }
  .ch-btns .ch-shut { background: none; color: #f6e2b8; }
  .ch-btns button:hover, .ch-btns button:focus-visible { background: #2a1608; color: #f6e2b8; outline: 2px solid #f6e2b8; outline-offset: 2px; }
  .ch-door { position: absolute; inset: 0; z-index: 3; display: block; padding: 0; border: 0; background: none; cursor: pointer; transition: transform 1.1s cubic-bezier(.3,.05,.2,1); touch-action: pan-x; }
  .ch-door canvas { display: block; width: 100%; height: 100%; }
  .ch-bay.open .ch-door { transform: translateX(-90%); z-index: 2; }
  .ch-bay:first-child.open .ch-door { transform: translateX(90%); }
  .ch-door:focus-visible { outline: 2px solid #e8c88a; outline-offset: -6px; }
  .ch-plate { position: absolute; left: 0; right: 0; bottom: 0; height: 17%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; pointer-events: auto; }
  .ch-plate b { font-weight: 300; font-size: clamp(16px, 1.5vw, 21px); letter-spacing: .3em; text-indent: .3em; color: #d9bc8c; }
  .ch-plate i { font-style: normal; font-weight: 300; font-size: 11px; letter-spacing: .4em; text-indent: .4em; color: rgba(217,188,140,.55); }
  @media (max-width: 720px) { .ch-lintel p { font-size: 13px; letter-spacing: .2em; } .ch-hint { font-size: 12px; letter-spacing: .02em; } }
  @media (prefers-reduced-motion: reduce) { .ch-door, .ch-txt, .ch-btns { transition: none !important; } }""", js='hero-v10.js')

V['11'] = dict(V['10'])
V['11']['js'] = 'hero-v11.js'
V['11']['html'] = V['10']['html'].replace('한지를 건드리면 안이 보입니다. 문을 누르면 열립니다', '한지 한 칸을 누르면 구멍이 뚫리고, 그 틈으로 방 안을 들여다봅니다').replace('<div id="h3-labels"></div>', """<div class="ch-peek" id="ch-peek" aria-hidden="true">
        <canvas id="pk-cv" aria-hidden="true"></canvas>
        <img id="pk-img" alt="">
        <div class="pk-txt">
          <p class="pk-hj" aria-hidden="true"></p>
          <h2></h2>
          <p class="pk-k"></p>
          <p class="pk-desc"></p>
          <div class="pk-btns"><button type="button" class="pk-more">자세히 보기</button><button type="button" class="pk-back">문밖으로 나오기</button></div>
        </div>
      </div>
      <div id="h3-labels"></div>""")
assert 'ch-peek' in V['11']['html'] and '한지 한 칸' in V['11']['html']
V['11']['css'] = V['10']['css'].replace('hx-10', 'hx-11') + """
  .hero.hx.hx-11 { position: relative; overflow: hidden; }
  .hx-11 .ch-door { cursor: pointer; }
  .hx-11 .ch-rail { transition: transform 1.1s cubic-bezier(.6,0,.9,.5); }
  .hx-11.peeking .ch-rail { transform: scale(9); overflow: hidden; }
  .ch-peek { position: absolute; inset: 0; z-index: 6; overflow: hidden; visibility: hidden; clip-path: circle(0px at var(--x, 50%) var(--y, 50%)); transition: clip-path .75s cubic-bezier(.5,0,.3,1), visibility 0s linear .75s;
    background: radial-gradient(60% 70% at var(--lx, 34%) var(--ly, 45%), #fbe2a8, #d59850 34%, #5a2e15 68%, #1a0c06 100%); color: #f6e2b8; }
  .hx-11.peeking .ch-peek { visibility: visible; clip-path: circle(150vmax at var(--x, 50%) var(--y, 50%)); transition: clip-path 1.2s cubic-bezier(.7,0,.6,1) .25s, visibility 0s; }
  /* 바닥과, 구멍 가장자리로 보는 듯한 어두운 테두리 */
  .ch-peek::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 30%; background: linear-gradient(rgba(40,20,8,0), rgba(34,16,6,.8) 40%, #160a05); }
  .ch-peek::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; box-shadow: inset 0 0 160px 70px #0b0604; }
  #pk-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
  #pk-img { position: absolute; z-index: 1; object-fit: contain; filter: drop-shadow(0 18px 16px rgba(30,12,2,.6)); }
  .pk-txt { position: absolute; z-index: 4; right: clamp(40px, 8vw, 130px); top: 50%; transform: translateY(-50%); width: min(36vw, 440px); text-shadow: 0 1px 14px rgba(15,6,2,.95); }
  .pk-hj { margin: 0 0 10px; font-weight: 300; font-size: 18px; letter-spacing: .5em; color: rgba(246,226,184,.8); }
  .pk-txt h2 { margin: 0 0 12px; font-weight: 500; font-size: clamp(38px, 4.6vw, 68px); letter-spacing: .12em; line-height: 1.15; }
  .pk-k { margin: 0 0 18px; font-weight: 300; font-size: 14px; letter-spacing: .06em; color: rgba(246,226,184,.8); }
  .pk-desc { margin: 0 0 28px; font-weight: 300; font-size: 17px; line-height: 1.85; word-break: keep-all; }
  .pk-btns { display: flex; flex-wrap: wrap; gap: 10px; }
  .pk-btns button { cursor: pointer; height: 46px; padding: 0 20px; font-size: 15px; letter-spacing: .1em; background: #f6e2b8; color: #2a1608; border: 1px solid #f6e2b8; transition: background .25s, color .25s; }
  .pk-btns .pk-back { background: rgba(20,9,4,.45); color: #f6e2b8; }
  .pk-btns button:hover, .pk-btns button:focus-visible { background: #2a1608; color: #f6e2b8; outline: 2px solid #f6e2b8; outline-offset: 2px; }
  @media (max-width: 760px) {
    .pk-txt { left: 22px; right: 22px; top: auto; bottom: 22px; width: auto; transform: none; }
    .pk-txt h2 { font-size: 34px; margin-bottom: 6px; } .pk-hj { font-size: 14px; margin-bottom: 4px; } .pk-k { margin-bottom: 10px; font-size: 13px; }
    .pk-desc { font-size: 14.5px; line-height: 1.7; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .ch-peek::after { box-shadow: inset 0 0 70px 26px #0b0604; }
  }
  @media (prefers-reduced-motion: reduce) { .hx-11 .ch-rail, .ch-peek { transition: none !important; } .hx-11.peeking .ch-rail { transform: none; } }"""

V['12'] = dict(V['10'])
V['12']['js'] = 'hero-v12.js'
V['12']['html'] = V['10']['html'].replace('한지를 건드리면 안이 보입니다. 문을 누르면 열립니다', '한지 한 칸을 누르면 구멍이 뚫립니다. 그 틈에 눈을 대고 방 안을 훔쳐보세요').replace('<div id="h3-labels"></div>', """<div class="ch-peek" id="ch-peek" aria-hidden="true"><div class="pk-scene" id="pk-scene"><i class="pk-bg"></i><canvas id="pk-cv"></canvas><img id="pk-img" alt=""></div></div>
      <div class="pk-ui" id="pk-ui" aria-hidden="true">
        <div class="pk-txt">
          <p class="pk-hj" aria-hidden="true"></p>
          <h2></h2>
          <p class="pk-k"></p>
          <p class="pk-desc"></p>
          <div class="pk-btns"><button type="button" class="pk-more">자세히 보기</button><button type="button" class="pk-back">눈 떼기</button></div>
        </div>
      </div>
      <div id="h3-labels"></div>""")
assert 'pk-scene' in V['12']['html'] and '훔쳐보세요' in V['12']['html']
V['12']['css'] = V['10']['css'].replace('hx-10', 'hx-12') + """
  .hero.hx.hx-12 { position: relative; overflow: hidden; }
  .hx-12 .ch-rail { position: relative; z-index: 1; }
  .hx-12.peeking .ch-rail { background: transparent; will-change: transform; }
  .hx-12 .ch-lintel, .hx-12 .ch-sill { opacity: calc(1 - var(--pe, 0) * 2.5); }
  .hx-12.peeking .ch-lintel, .hx-12.peeking .ch-sill, .hx-12.peeking .ch-rail { pointer-events: none; }
  .hx-12 .ch-bay.pk-on .ch-in { visibility: hidden; }
  .ch-peek { position: absolute; inset: 0; z-index: 0; overflow: hidden; visibility: hidden; background: #1c0e07; }
  .hx-12.peeking .ch-peek { visibility: visible; }
  .pk-scene { position: absolute; will-change: transform; }
  .pk-bg { position: absolute; inset: -200% -300%; }
  #pk-cv, #pk-img { position: absolute; }
  #pk-img { object-fit: contain; filter: drop-shadow(0 14px 12px rgba(40,18,4,.5)); }
  .pk-ui { position: absolute; inset: 0; z-index: 6; visibility: hidden; pointer-events: none; opacity: var(--te, 0); color: #f6e2b8; }
  .hx-12.peeking .pk-ui { visibility: visible; }
  .pk-ui::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(11,6,4,0) 50%, rgba(11,6,4,.82) 72%, rgba(11,6,4,.94)); }
  .pk-ui::after { content: ""; position: absolute; inset: 0; box-shadow: inset 0 0 140px 50px #0b0604; }
  .pk-txt { position: absolute; z-index: 1; pointer-events: auto; right: clamp(32px, 6vw, 100px); top: 50%; transform: translateY(-50%); width: min(34vw, 420px); text-shadow: 0 1px 14px rgba(15,6,2,.95); }
  .pk-hj { margin: 0 0 10px; font-weight: 300; font-size: 18px; letter-spacing: .5em; color: rgba(246,226,184,.8); }
  .pk-txt h2 { margin: 0 0 12px; font-weight: 500; font-size: clamp(38px, 4.4vw, 64px); letter-spacing: .12em; line-height: 1.15; }
  .pk-k { margin: 0 0 18px; font-weight: 300; font-size: 14px; letter-spacing: .06em; color: rgba(246,226,184,.8); }
  .pk-desc { margin: 0 0 28px; font-weight: 300; font-size: 17px; line-height: 1.85; word-break: keep-all; }
  .pk-btns { display: flex; flex-wrap: wrap; gap: 10px; }
  .pk-btns button { cursor: pointer; height: 46px; padding: 0 20px; font-size: 15px; letter-spacing: .1em; background: #f6e2b8; color: #2a1608; border: 1px solid #f6e2b8; transition: background .25s, color .25s; }
  .pk-btns .pk-back { background: rgba(20,9,4,.45); color: #f6e2b8; }
  .pk-btns button:hover, .pk-btns button:focus-visible { background: #2a1608; color: #f6e2b8; outline: 2px solid #f6e2b8; outline-offset: 2px; }
  @media (max-width: 760px) {
    .pk-ui::before { background: linear-gradient(rgba(11,6,4,0) 48%, rgba(11,6,4,.86) 64%, rgba(11,6,4,.96)); }
    .pk-ui::after { box-shadow: inset 0 0 60px 20px #0b0604; }
    .pk-txt { left: 22px; right: 22px; top: auto; bottom: 22px; width: auto; transform: none; }
    .pk-txt h2 { font-size: 34px; margin-bottom: 6px; } .pk-hj { font-size: 14px; margin-bottom: 4px; } .pk-k { margin-bottom: 10px; font-size: 13px; }
    .pk-desc { font-size: 14.5px; line-height: 1.7; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  }"""

V['13'] = dict(V['12'])
V['13']['js'] = 'hero-v13.js'
V['13']['html'] = V['12']['html'].replace('<img id="pk-img" alt="">', '<img id="pk-img" alt=""><video id="pk-vid" muted loop playsinline preload="none" aria-hidden="true"></video>').replace('<button type="button" class="pk-back">눈 떼기</button>', '<button type="button" class="pk-snd" aria-pressed="false">소리 켜기</button><button type="button" class="pk-back">눈 떼기</button>')
assert 'pk-vid' in V['13']['html'] and 'pk-snd' in V['13']['html']
V['13']['css'] = V['12']['css'].replace('hx-12', 'hx-13') + """
  #pk-vid { position: absolute; object-fit: cover; opacity: 0; background: #120804; filter: saturate(.92) contrast(1.04); }
  .hx-13.has-vid #pk-vid { opacity: var(--ve, 0); }
  .pk-btns .pk-snd { display: none; background: rgba(20,9,4,.45); color: #f6e2b8; }
  .hx-13.has-vid .pk-btns .pk-snd { display: inline-block; }"""

V['14'] = dict(V['13'])
V['14']['js'] = 'hero-v14.js'
V['14']['html'] = V['13']['html'].replace('<div class="pk-txt">', '<div class="pk-caps"><p class="pk-cap" aria-live="polite"></p><p class="pk-credit"></p></div>\n        <div class="pk-txt">')
assert 'pk-caps' in V['14']['html']
V['14']['css'] = V['13']['css'].replace('hx-13', 'hx-14') + """
  .pk-caps { position: absolute; z-index: 1; left: var(--cx, 50%); top: var(--cy, 60%); width: var(--cw, 60%); transform: translateX(-50%); text-align: center; opacity: 0; }
  .pk-cap { margin: 0; font-weight: 400; font-size: clamp(17px, 1.75vw, 25px); line-height: 1.6; letter-spacing: .05em; word-break: keep-all; color: #fff3d6; text-shadow: 0 1px 3px #000, 0 0 16px rgba(0,0,0,.95), 0 0 34px rgba(0,0,0,.8); }
  .pk-credit { margin: 8px 0 0; font-weight: 300; font-size: 13px; letter-spacing: .08em; color: rgba(255,243,214,.78); text-shadow: 0 1px 3px #000, 0 0 12px rgba(0,0,0,.9); }"""

V['15'] = dict(V['14'])
V['15']['js'] = 'hero-v15.js'
V['15']['html'] = V['14']['html'].replace('</video></div></div>', '</video></div><div class="pk-ytw" id="pk-ytw" aria-hidden="true"><div id="pk-yt"></div></div></div>')
assert 'pk-ytw' in V['15']['html']
V['15']['css'] = V['14']['css'].replace('hx-14', 'hx-15') + """
  /* 유튜브 플레이어: 위아래로 길게 잡아 제목·로고가 화면 밖으로 잘리게 한다 */
  .pk-ytw { position: absolute; overflow: hidden; pointer-events: none; opacity: 0; background: #120804; }
  .pk-ytw iframe { position: absolute; left: 0; top: -50%; width: 100%; height: 200%; border: 0; }
  .hx-15.has-yt .pk-btns .pk-snd { display: inline-block; }"""

V['16'] = dict(V['15'])
V['16']['js'] = 'hero-v16.js'
V['16']['html'] = V['15']['html'].replace('<div id="pk-yt"></div></div>', '<div id="pk-yt"></div><div class="pk-ytc"></div></div>')
assert 'pk-ytc' in V['16']['html']
V['16']['css'] = V['15']['css'].replace('hx-15', 'hx-16') + """
  .pk-ytc { position: absolute; inset: 0; background: #120804; }
  /* 영상이 있는 종목은 구멍 안에 그림자 장인과 작품 사진을 보이지 않는다 */
  .hx-16.yt-craft #pk-cv, .hx-16.yt-craft #pk-img { visibility: hidden; }"""

V['17'] = dict(V['16'])
V['17']['js'] = 'hero-v17.js'
V['17']['css'] = V['16']['css'].replace('hx-16', 'hx-17') + """
  /* 영상이 있는 종목: 구멍을 화면 가득 넓히고 글은 아래쪽에 얹는다. 원본 영상 아래쪽 자막 줄은 어둡게 덮는다 */
  .pk-ytw::after { content: ""; position: absolute; inset: 0; background: linear-gradient(rgba(11,6,4,0) 68%, #0b0604 86%); }
  .hx-17.yt-craft .pk-ui::before { background: linear-gradient(rgba(11,6,4,0) 60%, rgba(11,6,4,.9) 84%, #0b0604); }
  .hx-17.yt-craft .pk-ui::after { box-shadow: inset 0 0 90px 24px #0b0604; }
  .hx-17.yt-craft .pk-txt { left: clamp(28px, 6vw, 96px); right: clamp(28px, 6vw, 96px); top: auto; bottom: clamp(20px, 5vh, 48px); width: auto; transform: none; display: grid; grid-template-columns: 1fr auto; column-gap: 24px; align-items: end; }
  .hx-17.yt-craft .pk-txt > * { grid-column: 1; }
  .hx-17.yt-craft .pk-desc { display: none; }
  .hx-17.yt-craft .pk-hj { margin-bottom: 4px; font-size: 15px; }
  .hx-17.yt-craft .pk-txt h2 { margin-bottom: 4px; font-size: clamp(30px, 3.2vw, 46px); }
  .hx-17.yt-craft .pk-k { margin-bottom: 0; }
  .hx-17.yt-craft .pk-btns { grid-column: 2; grid-row: 1 / span 3; }
  @media (max-width: 760px) {
    .hx-17.yt-craft .pk-txt { display: block; left: 22px; right: 22px; bottom: 22px; }
    .hx-17.yt-craft .pk-k { margin-bottom: 10px; }
    .hx-17.yt-craft .pk-desc { display: block; }
    .hx-17.yt-craft .pk-ui::before { background: linear-gradient(rgba(11,6,4,0) 50%, rgba(11,6,4,.9) 64%, #0b0604); }
  }"""

V['18'] = dict(V['16'])
V['18']['js'] = 'hero-v18.js'
V['18']['css'] = V['16']['css'].replace('hx-16', 'hx-18') + """
  /* 영상 전체가 구멍 안에 들어온다: 가장자리는 어둠 속으로 풀리게 하고, 원본 아래쪽 자막 줄은 덮는다 */
  .hx-18 .pk-ytw { -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 78%, transparent 100%); mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 78%, transparent 100%); }
  .hx-18 .pk-ytw::after { content: ""; position: absolute; inset: 0; background: linear-gradient(rgba(18,8,4,0) 72%, #120804 87%); }"""

V['19'] = dict(V['16'])
V['19']['js'] = 'hero-v19.js'
V['19']['css'] = V['16']['css'].replace('hx-16', 'hx-19') + """
  /* 영상이 화면 가득 배경으로 흐른다: 원본 아래쪽 자막 줄은 어둡게 덮고, 글 쪽은 읽히게 살짝 어둡게 */
  .hx-19 .pk-ytw::after { content: ""; position: absolute; inset: 0; background: linear-gradient(rgba(11,6,4,0) 72%, #0b0604 89%); }
  .hx-19.yt-craft .pk-ui::before { background: linear-gradient(90deg, rgba(11,6,4,.12) 0%, rgba(11,6,4,.2) 42%, rgba(11,6,4,.8) 70%, rgba(11,6,4,.92)); }
  .hx-19.yt-craft .pk-ui::after { box-shadow: inset 0 0 120px 30px #0b0604; }
  @media (max-width: 760px) { .hx-19.yt-craft .pk-ui::before { background: linear-gradient(rgba(11,6,4,.15) 30%, rgba(11,6,4,.88) 62%, #0b0604); } }"""

V['20'] = dict(V['19'])
V['20']['js'] = 'hero-v20.js'
V['20']['html'] = V['19']['html'].replace('<div class="pk-caps">', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="pk-torn" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="60" xChannelSelector="R" yChannelSelector="G"/></filter></svg><div class="pk-rim" aria-hidden="true"><i></i></div><div class="pk-caps">')
assert 'pk-rim' in V['20']['html']
V['20']['css'] = V['19']['css'].replace('hx-19', 'hx-20') + """
  /* 눈앞의 찢긴 한지: 화면 가장자리에 흐릿하게 남아 구멍으로 들여다보는 느낌을 준다 */
  .pk-rim { display: none; position: absolute; inset: -19% -16%; opacity: .5; filter: url(#pk-torn) blur(4px); }
  .hx-20.yt-craft .pk-rim { display: block; }
  .pk-rim i { position: absolute; inset: 0;
    background: radial-gradient(ellipse 50% 50% at 50% 50%, #ecd3a0 82%, #c9a56c 88%, #8f6d42 100%);
    -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, transparent 82%, #000 84.5%); mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, transparent 82%, #000 84.5%); }
  .hx-20.yt-craft .pk-ui::after { box-shadow: none; }
  .hx-20 .pk-ytw::after { content: none; }   /* 영상을 가리던 아래쪽 어두운 띠를 없앤다(자막 줄은 화면 밖으로 밀어낸다) */"""

V['21'] = dict(V['20'])
V['21']['js'] = 'hero-v21.js'
V['21']['css'] = V['20']['css'].replace('hx-20', 'hx-21')

V['22'] = dict(V['21'])
V['22']['js'] = 'hero-v22.js'
V['22']['css'] = V['21']['css'].replace('hx-21', 'hx-22')

V['23'] = dict(V['22'])
V['23']['js'] = 'hero-v23.js'
V['23']['css'] = V['22']['css'].replace('hx-22', 'hx-23')

V['24'] = dict(V['23'])
V['24']['js'] = 'hero-v24.js'
V['24']['css'] = V['23']['css'].replace('hx-23', 'hx-24')

V['25'] = dict(V['24'])
V['25']['js'] = 'hero-v25.js'
V['25']['css'] = V['24']['css'].replace('hx-24', 'hx-25')

V['26'] = dict(V['25'])
V['26']['js'] = 'hero-v26.js'
V['26']['html'] = V['25']['html'].replace('<p class="pk-hj" aria-hidden="true"></p>', '<figure class="pk-work"><img alt=""><figcaption></figcaption></figure>\n          <p class="pk-hj" aria-hidden="true"></p>')
assert 'pk-work' in V['26']['html']
V['26']['css'] = V['25']['css'].replace('hx-25', 'hx-26') + """
  /* 글 위에 놓는 작품 사진 */
  .pk-work { margin: 0 0 22px; }
  .pk-work img { display: block; height: clamp(110px, 21vh, 190px); max-width: 100%; object-fit: contain; object-position: left bottom; filter: drop-shadow(0 16px 14px rgba(10,4,1,.7)); }
  .pk-work figcaption { margin-top: 10px; font-weight: 300; font-size: 13px; letter-spacing: .08em; color: rgba(246,226,184,.72); }
  @media (max-width: 760px) { .pk-work { display: none; } }
  @media (max-height: 700px) { .pk-work img { height: 96px; } .pk-work { margin-bottom: 12px; } }"""

V['27'] = dict(V['26'])
V['27']['js'] = 'hero-v27.js'
V['27']['css'] = V['26']['css'].replace('hx-26', 'hx-27') + """
  /* 종목별 플레이어: 지금 보는 종목 것만 보인다 */
  .pk-ytp { position: absolute; inset: 0; visibility: hidden; }
  .pk-ytp.on { visibility: visible; }"""

V['28'] = dict(V['27'])
V['28']['js'] = 'hero-v28.js'
V['28']['dark'] = False
V['28']['html'] = '<i id="ch-theme" data-theme="day" hidden></i>' + V['27']['html']
V['28']['css'] = V['27']['css'].replace('hx-27', 'hx-28') + """
  /* 메뉴 줄: 글꼴을 첫 화면과 같은 부리로, 순서가 아닌 번호는 뺀다 */
  .topbar .menu a, .topbar .my { font-family: "Noto Serif KR", serif; font-weight: 500; letter-spacing: .06em; }
  .topbar .menu a .mi { display: none; }
  /* 낮의 창호: 햇빛 받은 한지, 밝은 소나무 문살, 먹빛 글자 */
  :root { --white: #f6efe0; --black: #241a11; }
  .topbar { background: rgba(246,239,224,.92); }
  .topbar .my { border-color: rgba(36,26,17,.4); }
  .hero.hx.hx-28 { background: #efe4cf; color: #2a1d12; }
  .hx-28 .ch-rail { background: #b98f5f; }
  .hx-28 .ch-lintel, .hx-28 .ch-sill { background: #f6efe0; box-shadow: none; }
  .hx-28 .ch-lintel { border-bottom: 1px solid rgba(60,40,20,.22); }
  .hx-28 .ch-sill { border-top: 1px solid rgba(60,40,20,.22); }
  .hx-28 .ch-lintel p { color: rgba(36,26,17,.8); }
  .hx-28 .ch-hint { color: rgba(36,26,17,.7); }
  .hx-28 #ch-reset { border-color: rgba(36,26,17,.4); color: #241a11; }
  .hx-28 #ch-reset:hover, .hx-28 #ch-reset:focus-visible { background: #241a11; color: #f6efe0; }
  .hx-28 .ch-plate b { color: #2e1f12; font-weight: 400; }
  .hx-28 .ch-plate i { color: rgba(46,31,18,.6); }
  .gate-hero.hx-28::after { background: none; }
  .hx-28 .ch-door:focus-visible { outline-color: #241a11; }"""

V['29'] = dict(V['27'])
V['29']['js'] = 'hero-v28.js'
V['29']['html'] = '<i id="ch-theme" data-theme="eve" hidden></i>' + V['27']['html']
V['29']['css'] = V['27']['css'].replace('hx-27', 'hx-29') + """
  /* 메뉴 줄: 글꼴을 첫 화면과 같은 부리로, 순서가 아닌 번호는 뺀다 */
  .topbar .menu a, .topbar .my { font-family: "Noto Serif KR", serif; font-weight: 500; letter-spacing: .06em; }
  .topbar .menu a .mi { display: none; }
  /* 저녁의 창호: 짙은 나무, 방 안 등불이 한지에 호박색으로 비친다 */
  .topbar, body.in-hall .topbar { background: rgba(23,12,7,.94); }
  .topbar .menu a, .topbar .my, body.in-hall .topbar .menu a, body.in-hall .topbar .my { color: #ead7b4; }
  .topbar .my, body.in-hall .topbar .my { border-color: rgba(234,215,180,.45); }
  .topbar .menu a:hover, .topbar .menu a[aria-current] { border-bottom-color: #ead7b4; }
  .topbar .logo img { filter: invert(1); }
  .topbar .my-n[data-zero] { color: rgba(234,215,180,.7); border-color: rgba(234,215,180,.35); }
  .topbar .my:hover, .topbar .my:focus-visible { background: #ead7b4; color: #170c07; }
  .gate-hero.hx-29::after { background: radial-gradient(120% 95% at 50% 46%, transparent 72%, rgba(0,0,0,.3)); }
  .hx-29 .ch-plate b { color: #ecd3a4; }"""

V['30'] = dict(V['27'])
V['30']['js'] = 'hero-v30.js'
V['30']['css'] = V['27']['css'].replace('hx-27', 'hx-30')

V['31'] = dict(V['27'])
V['31']['js'] = 'hero-v31.js'
V['31']['css'] = V['27']['css'].replace('hx-27', 'hx-31')

V['32'] = dict(V['28'])
V['32']['js'] = 'hero-v32.js'
V['32']['css'] = V['28']['css'].replace('hx-28', 'hx-32') + """
  /* 들여다보는 동안에는 메뉴 줄도 방 안처럼 어두워진다 (밝은 띠가 영상 위에 뜨지 않게) */
  body:has(.hx-32.peeking) .topbar { background: #120804; }
  body:has(.hx-32.peeking) .topbar .menu a, body:has(.hx-32.peeking) .topbar .my { color: #ead7b4; }
  body:has(.hx-32.peeking) .topbar .my { border-color: rgba(234,215,180,.45); }
  body:has(.hx-32.peeking) .topbar .logo img { filter: invert(1); }
  body:has(.hx-32.peeking) .topbar .my-n[data-zero] { color: rgba(234,215,180,.7); border-color: rgba(234,215,180,.35); }"""

V['33'] = dict(V['31'])
V['33']['js'] = 'hero-v33.js'
_h = V['31']['html']
_a = _h.index('<div class="ch-lintel">'); _b = _h.index('</div>', _a) + 6
_h = _h[:_a] + '<div class="ch-lintel"><p class="ch-title">문살 너머, 일곱 장인의 방</p><p class="ch-hint">한지를 눌러 장인의 방을 엿보세요</p></div>' + _h[_b:]
_a = _h.index('<div class="ch-sill">'); _b = _h.index('</div>', _a) + 6
_h = _h[:_a] + '<div class="ch-sill"><button type="button" id="ch-reset">한지 새로 바르기</button></div>' + _h[_b:]
V['33']['html'] = '<i id="ch-theme" data-theme="ref" hidden></i>' + _h
V['33']['css'] = V['31']['css'].replace('hx-31', 'hx-33') + """
  /* 한 화면: 처음 화면에서는 아래 구역 없이 창호만 화면을 채운다 */
  body[data-view="home"] main > :is(.intro, .crafted), body[data-view="home"] main > footer, body[data-view="home"] footer { display: none; }
  body[data-view="home"] { overflow: hidden; }
  body[data-view="home"] main.page { height: 100svh; display: flex; flex-direction: column; overflow: hidden; }
  body[data-view="home"] .hero.hx.hx-33 { flex: 1 1 0; height: auto; min-height: 0; }
  /* 메뉴 줄: 같은 나무 */
  .topbar, body.in-hall .topbar { background: #1d0f07; backdrop-filter: none; padding-top: 10px; padding-bottom: 10px; }
  .topbar .logo { height: 60px; }
  .topbar .menu a, .topbar .my { font-family: "Noto Serif KR", serif; font-weight: 500; letter-spacing: .06em; color: #ead7b4; }
  .topbar .menu a .mi { display: none; }
  .topbar .my, body.in-hall .topbar .my { border-color: rgba(234,215,180,.45); color: #ead7b4; }
  .topbar .menu a:hover, .topbar .menu a[aria-current] { border-bottom-color: #ead7b4; }
  .topbar .logo img { filter: invert(1); }
  .topbar .my-n[data-zero] { color: rgba(234,215,180,.7); border-color: rgba(234,215,180,.35); }
  .topbar .my:hover, .topbar .my:focus-visible { background: #ead7b4; color: #170c07; }
  /* 방 밖 벽: 어둑하고 따뜻한 나무 벽 */
  .hero.hx.hx-33 { background: radial-gradient(90% 80% at 50% 55%, #4a2b15, #2a160a 55%, #140a05); color: #f0d9ac; }
  .gate-hero.hx-33::after { background: radial-gradient(120% 100% at 50% 50%, transparent 62%, rgba(8,3,1,.55)); }
  .hx-33 .ch-lintel { height: auto; flex-direction: column; justify-content: center; gap: 6px; padding: clamp(14px, 2.6vh, 28px) 16px clamp(12px, 2vh, 22px); background: none; box-shadow: none; text-align: center; }
  .hx-33 .ch-lintel .ch-title { font-weight: 500; font-size: clamp(19px, 1.9vw, 28px); letter-spacing: .3em; text-indent: .3em; color: #f6e2b8; }
  .hx-33 .ch-lintel .ch-hint { font-size: clamp(13px, 1vw, 15px); letter-spacing: .16em; text-indent: .16em; color: rgba(240,217,172,.72); }
  /* 문틀: 문 일곱 짝을 두꺼운 나무 틀이 감싼다 */
  .hx-33 .ch-rail { margin: 0 clamp(14px, 5vw, 88px); padding: clamp(8px, 1vw, 14px); background: linear-gradient(#6a3f20, #45260f 12%, #3a200f 88%, #2a1508); box-shadow: 0 0 0 1px rgba(0,0,0,.5), 0 0 90px 10px rgba(246,190,110,.14), 0 26px 40px -8px rgba(0,0,0,.75); }
  .hx-33 .ch-plate b { color: #f0d9ac; }
  .hx-33 .ch-plate i { color: rgba(240,217,172,.55); }
  /* 마루: 문에서 새어 나온 불빛이 바닥에 비친다 */
  .hx-33 .ch-sill { height: clamp(48px, 9vh, 92px); justify-content: flex-end; box-shadow: none; background: radial-gradient(60% 130% at 50% 0%, rgba(246,186,104,.36), rgba(246,186,104,0) 72%), repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 118px, rgba(0,0,0,.28) 118px 120px), linear-gradient(#4a2a14, #1c0e06); }
  @media (max-width: 720px) { .hx-33 .ch-rail { margin: 0 8px; } .hx-33 .ch-lintel .ch-title { letter-spacing: .16em; text-indent: .16em; } }"""

V['34'] = dict(V['33'])
_x = '<p class="ch-hint">한지를 눌러 장인의 방을 엿보세요</p>'; assert _x in V['33']['html']
V['34']['html'] = V['33']['html'].replace(_x, '')
V['34']['css'] = V['33']['css'].replace('hx-33', 'hx-34')

V['35'] = dict(V['34'])
V['35']['js'] = 'hero-v35.js'
V['35']['three'] = True
_h = V['34']['html']
_x = '<p class="ch-title">문살 너머, 일곱 장인의 방</p>'; assert _x in _h
_h = _h.replace(_x, '<p class="ch-title">문살 너머,<br>일곱 장인의 방</p>')
_x = '<div class="ch-sill"><button type="button" id="ch-reset">'; assert _x in _h
_h = _h.replace(_x, '<div class="ch-sill"><nav class="g3-nav" id="g3-nav" aria-label="장인 고르기"></nav><button type="button" id="ch-reset">')
V['35']['html'] = '<canvas id="g3d" aria-hidden="true"></canvas><p class="g3-load">공방에 불을 켜는 중</p>' + _h
V['35']['css'] = V['34']['css'].replace('hx-34', 'hx-35') + """
  /* ===== v35: 3D 공방 거리 ===== */
  body[data-view="home"] main.page { position: relative; }
  body[data-view="home"] .topbar { position: absolute; left: 0; right: 0; top: 0; z-index: 12; background: linear-gradient(rgba(10,5,2,.78), rgba(10,5,2,0)); grid-template-columns: auto 1fr auto; column-gap: clamp(16px, 2.4vw, 40px); padding-top: 16px; padding-bottom: 22px; }
  body[data-view="home"] .topbar .logo { order: -1; height: 54px; }
  body[data-view="home"] .topbar .left { justify-self: end; }
  body[data-view="home"] .topbar .my { border-color: transparent; padding-left: 4px; padding-right: 4px; }
  .hero.hx.hx-35 { display: block; background: radial-gradient(70% 70% at 60% 50%, #ffd596, #d9984c 60%, #8a4e1f); }   /* 뚫린 구멍으로 비치는 방 안 불빛 */
  .gate-hero.hx-35::after { background: radial-gradient(130% 110% at 55% 45%, transparent 58%, rgba(6,2,1,.6)); z-index: 2; }
  .hx-35 #g3d { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 1; will-change: transform; }
  .g3-load { position: absolute; left: 0; right: 0; top: 48%; z-index: 3; margin: 0; text-align: center; font-size: 15px; letter-spacing: .3em; color: rgba(240,217,172,.7); transition: opacity .6s; pointer-events: none; }
  .g3-ready .g3-load { opacity: 0; }
  .hx-35 .ch-rail { position: absolute; z-index: 3; display: block; flex: none; margin: 0; padding: 0; background: none; box-shadow: none; opacity: 0; overflow: visible; }
  .hx-35 .ch-bay { position: absolute; inset: 0; min-width: 0; visibility: hidden; pointer-events: none; }
  .hx-35 .ch-bay.act { visibility: visible; pointer-events: auto; }
  .hx-35.flying .ch-rail, .hx-35:not(.g3-ready) .ch-rail { pointer-events: none; }
  .hx-35.flying .ch-bay.act { pointer-events: none; }
  .hx-35 .ch-lintel { position: absolute; left: clamp(20px, 4.6vw, 76px); top: clamp(92px, 15vh, 150px); z-index: 4; display: block; height: auto; padding: 0; background: none; text-align: left; pointer-events: none; transition: opacity .5s; }
  .hx-35 .ch-lintel .ch-title { margin: 0; font-weight: 500; font-size: clamp(30px, 3.7vw, 60px); line-height: 1.32; letter-spacing: .05em; text-indent: 0; color: #f8e8cc; text-shadow: 0 2px 26px rgba(0,0,0,.65); }
  .hx-35 .ch-sill { position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; height: clamp(64px, 10.5vh, 90px); padding: 0 clamp(12px, 5vw, 96px); display: flex; align-items: center; justify-content: center; box-shadow: none; border-top: 1px solid rgba(240,196,130,.18); background: linear-gradient(rgba(18,9,4,.55), rgba(14,7,3,.94)); transition: opacity .5s; }
  .g3-nav { flex: 1; display: flex; justify-content: space-between; gap: 4px; max-width: 1500px; }
  .g3-nav button { min-height: 44px; padding: 8px clamp(6px, 1.2vw, 18px) 9px; cursor: pointer; background: none; border: 0; border-bottom: 2px solid transparent; font-family: "Noto Serif KR", serif; font-weight: 400; font-size: clamp(15px, 1.4vw, 22px); letter-spacing: .24em; text-indent: .24em; color: rgba(240,217,172,.74); transition: color .25s, border-color .25s; }
  .g3-nav button:hover { color: #fff1d2; }
  .g3-nav button:focus-visible { outline: 2px solid #f0d9ac; outline-offset: 2px; }
  .g3-nav button[aria-current="true"] { color: #fff1d2; border-bottom-color: #e59a48; }
  .hx-35 #ch-reset { position: absolute; right: clamp(12px, 3vw, 48px); bottom: calc(100% + 14px); background: rgba(18,9,4,.7); }
  .hx-35.peeking .ch-sill, .hx-35.peeking .ch-lintel { opacity: 0; pointer-events: none; }
  @media (max-width: 720px) { .g3-nav { overflow-x: auto; justify-content: flex-start; scrollbar-width: none; } .g3-nav button { flex: none; letter-spacing: .1em; text-indent: .1em; } }
  @media (prefers-reduced-motion: reduce) { .hx-35 .ch-lintel, .hx-35 .ch-sill { transition: none; } }"""

V['36'] = dict(V['35'])
V['36']['js'] = 'hero-v36.js'
V['36']['css'] = V['35']['css'].replace('hx-35', 'hx-36')

V['37'] = dict(V['36'])
V['37']['js'] = 'hero-v37.js'
V['37']['css'] = V['35']['css'].replace('hx-35', 'hx-37')

V['38'] = dict(V['36'])
V['38']['js'] = 'hero-v38.js'
V['38']['css'] = V['35']['css'].replace('hx-35', 'hx-38')

V['39'] = dict(V['35'])
V['39']['js'] = 'hero-v39.js'
V['39']['css'] = V['35']['css'].replace('hx-35', 'hx-39')

V['40'] = dict(V['35'])
V['40']['js'] = 'hero-v40.js'
V['40']['css'] = V['35']['css'].replace('hx-35', 'hx-40') + """
  /* ===== v40: 회랑 — 문은 오른쪽에 비스듬히, 왼쪽은 빈 공간과 다리 ===== */
  .hero.hx.hx-40 { background: radial-gradient(46% 70% at 84% 52%, #ffd596, #d9984c 60%, #8a4e1f); }
  .gate-hero.hx-40::after { background: linear-gradient(100deg, rgba(8,3,1,.62), rgba(8,3,1,.28) 26%, transparent 46%), radial-gradient(120% 105% at 58% 46%, transparent 62%, rgba(6,2,1,.55)); }
  .hx-40 .ch-rail { left: 0; top: 0; will-change: transform; }
  .hx-40 .ch-sill { background: linear-gradient(rgba(16,8,4,.82), rgba(12,6,3,.97)); }
  .hx-40 #ch-reset { right: auto; left: clamp(20px, 4.6vw, 76px); }"""

V['42'] = dict(three=True, aria='공명 — 선으로 그린 한옥 한 채와 일곱 종목', js='hero-v42.js', html="""<canvas id="g3d" aria-hidden="true"></canvas><p class="w-load">선을 긋는 중</p>
      <div class="w-head"><p class="w-title">한 채의 집,<br>일곱 장인의 손</p><div class="w-cta"><a href="#/class">클래스 신청하기</a><a href="#/goods">굿즈 보러 가기</a><a href="#/mbti">MBTI 테스트 시작</a></div></div>
      <svg class="w-leads" id="w-leads" aria-hidden="true"></svg>
      <div class="w-tags" id="w-tags"></div>
      <div id="h3-labels"></div>""", css="""
  /* v42: 선으로 그린 모던 한옥 — 흰 바탕에 먹선만 */
  .hero.hx.hx-42 { background: #fff; color: #000; --ink: #000; cursor: default; }
  .hx-42 #g3d { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .w-load { position: absolute; left: 0; right: 0; top: 48%; margin: 0; text-align: center; font-size: 14px; letter-spacing: .3em; color: rgba(0,0,0,.45); transition: opacity .4s; }
  .hx-42.g3-ready .w-load { opacity: 0; }
  .w-head { position: absolute; z-index: 4; left: clamp(20px, 4.6vw, 76px); top: clamp(28px, 9vh, 96px); pointer-events: none; }
  .w-title { margin: 0; font-weight: 500; font-size: clamp(32px, 4.2vw, 68px); line-height: 1.28; letter-spacing: -.01em; }
  .w-cta { margin-top: clamp(18px, 3vh, 32px); display: flex; flex-direction: column; align-items: flex-start; gap: 8px; pointer-events: auto; }
  .w-cta a { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 22px; font-family: "Inter", "Pretendard", system-ui, sans-serif; font-size: clamp(15px, 1.05vw, 17px); font-weight: 500; text-decoration: none; color: #000; background: rgba(255,255,255,.9); border: 1px solid #000; transition: background .2s, color .2s; }
  .w-cta a:first-child, .w-cta a:hover, .w-cta a:focus-visible { background: #000; color: #fff; outline: none; }
  .w-cta a:first-child:hover { background: #333; }
  .w-cta a:focus-visible { outline: 2px solid #000; outline-offset: 3px; }
  .w-leads { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; opacity: 0; transition: opacity .9s; }
  .w-leads path { fill: none; stroke: #000; stroke-width: 1; } .w-leads circle { fill: #fff; stroke: #000; stroke-width: 1.2; }
  .w-tags { position: absolute; inset: 0; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .9s; }
  .hx-42.g3-tags .w-leads, .hx-42.g3-tags .w-tags { opacity: 1; }
  .w-tag { position: absolute; left: 0; top: 0; display: flex; align-items: baseline; gap: 7px; height: 34px; padding: 0 11px; line-height: 32px; white-space: nowrap; cursor: pointer; pointer-events: auto; color: #000; background: #fff; border: 1px solid #000; transition: background .18s, color .18s; will-change: transform; }
  .w-tag .hj { font-weight: 300; font-size: 13px; letter-spacing: .08em; color: rgba(0,0,0,.5); }
  .w-tag b { font-weight: 500; font-size: 16px; }
  .w-tag small { font-family: "Inter", "Pretendard", system-ui, sans-serif; font-size: 12px; color: rgba(0,0,0,.55); }
  .w-tag:hover, .w-tag:focus-visible { background: #000; color: #fff; outline: none; }
  .w-tag:hover small, .w-tag:focus-visible small, .w-tag:hover .hj, .w-tag:focus-visible .hj { color: rgba(255,255,255,.7); }
  .w-tag:focus-visible { outline: 2px solid #000; outline-offset: 3px; }
  .hx-42.no3d .w-load, .hx-42.no3d .w-leads { display: none; }
  .hx-42.no3d .w-tags { position: absolute; inset: auto 16px 20px; display: flex; flex-wrap: wrap; gap: 8px; opacity: 1; }
  .hx-42.no3d .w-tag { position: static; }
  @media (max-width: 720px) {
    .w-head { left: 16px; right: 16px; top: 18px; }
    .w-cta { position: absolute; top: calc(100svh - 300px); left: 0; right: 0; flex-direction: row; gap: 6px; }
    .w-cta a { flex: 1; min-height: 46px; padding: 0 4px; font-size: 13.5px; text-align: center; }
    .w-tag { height: 28px; line-height: 26px; padding: 0 7px; gap: 4px; } .w-tag .hj { display: none; } .w-tag b { font-size: 13.5px; } .w-tag small { font-size: 11px; }
  }""")

V['43'] = dict(V['42'])
V['43']['js'] = 'hero-v43.js'
V['43']['aria'] = '공명 — 선으로 그린 한옥 한 채'
V['43']['html'] = V['42']['html'].replace('<svg class="w-leads" id="w-leads" aria-hidden="true"></svg>\n      <div class="w-tags" id="w-tags"></div>\n', '')
V['43']['css'] = V['42']['css'].replace('hx-42', 'hx-43')

V['44'] = dict(V['43'])
V['44']['js'] = 'hero-v44.js'
V['44']['css'] = V['43']['css'].replace('hx-43', 'hx-44')

V['45'] = dict(V['43'])
V['45']['js'] = 'hero-v45.js'
V['45']['css'] = V['43']['css'].replace('hx-43', 'hx-45')

V['46'] = dict(V['43'])
V['46']['js'] = 'hero-v46.js'
V['46']['css'] = V['43']['css'].replace('hx-43', 'hx-46')

V['47'] = dict(V['43'])
V['47']['js'] = 'hero-v47.js'
V['47']['css'] = V['43']['css'].replace('hx-43', 'hx-47')

V['48'] = dict(V['43'])
V['48']['js'] = 'hero-v48.js'
V['48']['css'] = V['43']['css'].replace('hx-43', 'hx-48')

V['49'] = dict(V['43'])
V['49']['js'] = 'hero-v49.js'
V['49']['css'] = V['43']['css'].replace('hx-43', 'hx-49')

V['50'] = dict(V['43'])
V['50']['js'] = 'hero-v48.js'
V['50']['css'] = V['43']['css'].replace('hx-43', 'hx-50')

V['51'] = dict(V['43'])
V['51']['js'] = 'hero-v48.js'
V['51']['css'] = V['43']['css'].replace('hx-43', 'hx-51')

V['52'] = dict(V['43'])
V['52']['js'] = 'hero-v48.js'
V['52']['css'] = V['43']['css'].replace('hx-43', 'hx-52')

V['53'] = dict(V['43'])
V['53']['js'] = 'hero-v53.js'
V['53']['css'] = V['43']['css'].replace('hx-43', 'hx-53')

V['54'] = dict(V['40'])
V['54']['js'] = 'hero-v54.js'
_x = 'data-theme="ref"'; assert _x in V['40']['html']
V['54']['html'] = V['40']['html'].replace(_x, 'data-theme="mono"').replace('공방에 불을 켜는 중', '선을 긋는 중')
_c = V['40']['css'].replace('hx-40', 'hx-54')
_c = '\n'.join(l for l in _c.split('\n') if not l.strip().startswith('body[data-view="home"] .topbar'))     # v54: 윗줄은 v53처럼 흰 띠로 둔다
V['54']['css'] = _c

V['55'] = dict(V['54'])
V['55']['js'] = 'hero-v55.js'
V['55']['css'] = V['54']['css'].replace('hx-54', 'hx-55')

V['56'] = dict(V['54'])
V['56']['js'] = 'hero-v56.js'
V['56']['css'] = V['54']['css'].replace('hx-54', 'hx-56')

V['57'] = dict(V['54'])
V['57']['js'] = 'hero-v57.js'
V['57']['css'] = V['54']['css'].replace('hx-54', 'hx-57')

V['58'] = dict(V['54'])
V['58']['js'] = 'hero-v58.js'
V['58']['css'] = V['54']['css'].replace('hx-54', 'hx-58')

V['59'] = dict(V['54'])
V['59']['js'] = 'hero-v59.js'
V['59']['css'] = V['54']['css'].replace('hx-54', 'hx-59')

V['60'] = dict(V['54'])
V['60']['js'] = 'hero-v60.js'
V['60']['css'] = V['54']['css'].replace('hx-54', 'hx-60')

V['61'] = dict(V['54'])
V['61']['js'] = 'hero-v61.js'
V['61']['css'] = V['54']['css'].replace('hx-54', 'hx-61')

V['62'] = dict(V['54'])
V['62']['js'] = 'hero-v62.js'
V['62']['css'] = V['54']['css'].replace('hx-54', 'hx-62')

V['63'] = dict(V['54'])
V['63']['js'] = 'hero-v63.js'
V['63']['css'] = V['54']['css'].replace('hx-54', 'hx-63')

V['64'] = dict(V['54'])
V['64']['js'] = 'hero-v64.js'
V['64']['css'] = V['54']['css'].replace('hx-54', 'hx-64')

V['65'] = dict(V['54'])
V['65']['js'] = 'hero-v65.js'
V['65']['css'] = V['54']['css'].replace('hx-54', 'hx-65')

V['66'] = dict(V['54'])
V['66']['js'] = 'hero-v66.js'
V['66']['css'] = V['54']['css'].replace('hx-54', 'hx-66')

V['67'] = dict(V['54'])
V['67']['js'] = 'hero-v67.js'
V['67']['css'] = V['54']['css'].replace('hx-54', 'hx-67')

V['68'] = dict(V['54'])
V['68']['js'] = 'hero-v68.js'
V['68']['css'] = V['54']['css'].replace('hx-54', 'hx-68')

V['69'] = dict(V['54'])
V['69']['js'] = 'hero-v69.js'
V['69']['css'] = V['54']['css'].replace('hx-54', 'hx-69')

V['70'] = dict(V['54'])
V['70']['js'] = 'hero-v70.js'
V['70']['css'] = V['54']['css'].replace('hx-54', 'hx-70')

V['71'] = dict(V['54'])
V['71']['js'] = 'hero-v71.js'
V['71']['css'] = V['54']['css'].replace('hx-54', 'hx-71')

V['72'] = dict(V['54'])
V['72']['js'] = 'hero-v72.js'
V['72']['css'] = V['54']['css'].replace('hx-54', 'hx-72')

V['73'] = dict(V['54'])
V['73']['js'] = 'hero-v73.js'
V['73']['css'] = V['54']['css'].replace('hx-54', 'hx-73')

V['74'] = dict(V['54'])
V['74']['js'] = 'hero-v74.js'
V['74']['css'] = V['54']['css'].replace('hx-54', 'hx-74')

V['75'] = dict(V['54'])
V['75']['js'] = 'hero-v75.js'
V['75']['css'] = V['54']['css'].replace('hx-54', 'hx-75')

V['76'] = dict(V['54'])
V['76']['js'] = 'hero-v76.js'
V['76']['css'] = V['54']['css'].replace('hx-54', 'hx-76')

V['77'] = dict(V['54'])
V['77']['js'] = 'hero-v77.js'
V['77']['css'] = V['54']['css'].replace('hx-54', 'hx-77')

V['78'] = dict(V['54'])
V['78']['js'] = 'hero-v78.js'
V['78']['css'] = V['54']['css'].replace('hx-54', 'hx-78')

V['79'] = dict(V['54'])
V['79']['js'] = 'hero-v79.js'
V['79']['css'] = V['54']['css'].replace('hx-54', 'hx-79')

V['80'] = dict(V['54'])
V['80']['js'] = 'hero-v80.js'
V['80']['css'] = V['54']['css'].replace('hx-54', 'hx-80')

V['81'] = dict(V['54'])
V['81']['js'] = 'hero-v81.js'
V['81']['css'] = V['54']['css'].replace('hx-54', 'hx-81')

V['82'] = dict(V['54'])
V['82']['js'] = 'hero-v82.js'
V['82']['css'] = V['54']['css'].replace('hx-54', 'hx-82')

V['83'] = dict(V['54'])
V['83']['js'] = 'hero-v83.js'
V['83']['css'] = V['54']['css'].replace('hx-54', 'hx-83')

V['84'] = dict(V['54'])
V['84']['js'] = 'hero-v84.js'
V['84']['css'] = V['54']['css'].replace('hx-54', 'hx-84')

V['85'] = dict(V['54'])
V['85']['js'] = 'hero-v85.js'
V['85']['css'] = V['54']['css'].replace('hx-54', 'hx-85')

V['86'] = dict(V['54'])
V['86']['js'] = 'hero-v86.js'
V['86']['css'] = V['54']['css'].replace('hx-54', 'hx-86')

V['87'] = dict(V['54'])
V['87']['js'] = 'hero-v87.js'
V['87']['css'] = V['54']['css'].replace('hx-54', 'hx-87')

V['88'] = dict(V['54'])
V['88']['js'] = 'hero-v88.js'
V['88']['css'] = V['54']['css'].replace('hx-54', 'hx-88')

V['89'] = dict(V['54'])
V['89']['js'] = 'hero-v89.js'
V['89']['css'] = V['54']['css'].replace('hx-54', 'hx-89')

V['90'] = dict(V['54'])
V['90']['js'] = 'hero-v90.js'
V['90']['css'] = V['54']['css'].replace('hx-54', 'hx-90')

V['91'] = dict(V['54'])
V['91']['js'] = 'hero-v91.js'
V['91']['css'] = V['54']['css'].replace('hx-54', 'hx-91')

V['92'] = dict(V['54'])
V['92']['js'] = 'hero-v92.js'
V['92']['css'] = V['54']['css'].replace('hx-54', 'hx-92')

V['93'] = dict(V['54'])
V['93']['js'] = 'hero-v93.js'
V['93']['css'] = V['54']['css'].replace('hx-54', 'hx-93')

V['94'] = dict(V['54'])
V['94']['js'] = 'hero-v94.js'
V['94']['css'] = V['54']['css'].replace('hx-54', 'hx-94')

V['95'] = dict(V['54'])
V['95']['js'] = 'hero-v95.js'
V['95']['css'] = V['54']['css'].replace('hx-54', 'hx-95')

V['96'] = dict(V['54'])
V['96']['js'] = 'hero-v96.js'
V['96']['css'] = V['54']['css'].replace('hx-54', 'hx-96')

V['97'] = dict(V['54'])
V['97']['js'] = 'hero-v97.js'
V['97']['css'] = V['54']['css'].replace('hx-54', 'hx-97')

V['98'] = dict(V['54'])
V['98']['js'] = 'hero-v98.js'
V['98']['css'] = V['54']['css'].replace('hx-54', 'hx-98')

V['99'] = dict(V['54'])
V['99']['js'] = 'hero-v99.js'
V['99']['css'] = V['54']['css'].replace('hx-54', 'hx-99')

V['101'] = dict(V['54'])
V['101']['js'] = 'hero-v101.js'
V['101']['css'] = V['54']['css'].replace('hx-54', 'hx-101')

V['102'] = dict(V['54'])
V['102']['js'] = 'hero-v102.js'
V['102']['css'] = V['54']['css'].replace('hx-54', 'hx-102')

V['103'] = dict(V['54'])
V['103']['js'] = 'hero-v103.js'
V['103']['css'] = V['54']['css'].replace('hx-54', 'hx-103')

V['104'] = dict(V['54'])
V['104']['js'] = 'hero-v104.js'
V['104']['css'] = V['54']['css'].replace('hx-54', 'hx-104')

V['105'] = dict(V['54'])
V['105']['js'] = 'hero-v105.js'
V['105']['css'] = V['54']['css'].replace('hx-54', 'hx-105')

V['106'] = dict(V['54'])
V['106']['js'] = 'hero-v106.js'
V['106']['css'] = V['54']['css'].replace('hx-54', 'hx-106')

V['107'] = dict(V['54'])
V['107']['js'] = 'hero-v107.js'
V['107']['css'] = V['54']['css'].replace('hx-54', 'hx-107')

V['108'] = dict(V['54'])
V['108']['js'] = 'hero-v108.js'
V['108']['css'] = V['54']['css'].replace('hx-54', 'hx-108')

V['109'] = dict(V['54'])
V['109']['js'] = 'hero-v109.js'
V['109']['css'] = V['54']['css'].replace('hx-54', 'hx-109')

V['110'] = dict(V['54'])
V['110']['js'] = 'hero-v110.js'
V['110']['css'] = V['54']['css'].replace('hx-54', 'hx-110')

V['111'] = dict(V['54'])
V['111']['js'] = 'hero-v111.js'
V['111']['css'] = V['54']['css'].replace('hx-54', 'hx-111')

V['112'] = dict(V['54'])
V['112']['js'] = 'hero-v112.js'
V['112']['css'] = V['54']['css'].replace('hx-54', 'hx-112')

V['113'] = dict(V['54'])
V['113']['js'] = 'hero-v113.js'
V['113']['css'] = V['54']['css'].replace('hx-54', 'hx-113')

V['114'] = dict(V['54'])
V['114']['js'] = 'hero-v114.js'
V['114']['css'] = V['54']['css'].replace('hx-54', 'hx-114')

V['100'] = dict(V['35'])
V['100']['js'] = 'hero-v100.js'
V['100']['css'] = V['35']['css'].replace('hx-35', 'hx-100') + """
  /* v100: 문은 원근이 들어간 채로 겹친다 */
  .hx-100 .ch-rail { left: 0; top: 0; transform-origin: 0 0; }
  .gate-hero.hx-100::after { background: radial-gradient(130% 110% at 50% 45%, transparent 55%, rgba(6,2,1,.62)), linear-gradient(90deg, rgba(8,3,1,.5), rgba(8,3,1,0) 42%); }"""

for v, d in V.items():
    h = base
    a = h.index('    <section class="hero gate-hero"'); b = h.index('    </section>', a) + len('    </section>')
    h = h[:a] + f'    <section class="hero hx hx-{v}" id="gate-hero" aria-label="{d["aria"]}">{d["html"]}\n    </section>' + h[b:]
    h = h.replace('<script type="module" src="hall3d-v6.js"></script>', f'<script type="module" src="{d["js"]}"></script>')
    x = "document.body.classList.toggle('in-hall', r.bottom > 120);"; assert x in h
    if not d.get('dark'): h = h.replace(x, "document.body.classList.remove('in-hall');")
    # 3D 라이브러리를 쓰지 않으므로 importmap은 뺀다
    if not d.get('three'): h = re.sub(r'\s*<script type="importmap">.*?</script>', '', h, flags=re.S)
    h = h.replace('</head>', '<style>' + COMMON + d['css'] + '\n</style>\n</head>', 1)
    if v == '7':
        h = h.replace("document.getElementById('h3-labels').innerHTML = HALL.map(", "document.getElementById('bx-names').innerHTML = HALL.map((p) => `<button class=\"bx-name\" type=\"button\" aria-label=\"${p.name} 쓰기\">${p.name}</button>`).join('');\n    document.getElementById('h3-labels').innerHTML = HALL.map(", 1)
    open(f'공명v{v}.html', 'w', encoding='utf-8').write(h)
    print('v' + v, 'ok')
