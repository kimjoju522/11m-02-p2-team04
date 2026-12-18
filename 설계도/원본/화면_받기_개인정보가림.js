/* 화면에 보이는 내용만 글자로 옮긴다. 스크립트와 저장된 로그인 정보는 빼고, 이름·연락처·주소는 여기서 먼저 가린다 */
const SER = () => {
  const root = document.documentElement.cloneNode(true);
  const a = [...document.querySelectorAll('input,textarea,select')], b = [...root.querySelectorAll('input,textarea,select')];
  const FAKE = { name: '홍길동', receiver: '홍길동', phone: '010-0000-0000', nickname: '공명이', zipcode: '00000', address: '대구광역시 (예시 주소)', address_detail: '101호', detail: '101호', email: 'example@gongmyeong.kr', memo: '' };
  /* 매니저 웹에서는 '이름' 칸이 클래스·굿즈 이름일 때가 많아 수료서 창에서만 사람 이름으로 본다 */
  if (/manager/.test(location.host) && !/수료서/.test(document.querySelector('.modal h2,.modal h3,[role=dialog] h2,[role=dialog] h3')?.textContent || '')) { delete FAKE.name; delete FAKE.detail; }
  const ca = [...document.querySelectorAll('canvas')], cb = [...root.querySelectorAll('canvas')];
  ca.forEach((c, i) => { try { const im = document.createElement('img'); im.src = c.toDataURL('image/jpeg', .8); im.className = c.className; im.setAttribute('style', (c.getAttribute('style') || '') + ';width:' + c.clientWidth + 'px;height:' + c.clientHeight + 'px'); cb[i].replaceWith(im); } catch (e) {} });
  a.forEach((e, i) => { const c = b[i]; let v = e.value; const n = e.name || e.id || '';
    if (e.type === 'password') v = ''; else if (v && n in FAKE && !e.closest('[data-form="cls"]')) v = FAKE[n]; else if (v && /addr|zip|phone|tel|mail/i.test(n + e.autocomplete)) v = '예시';
    if (e.tagName === 'SELECT') [...c.options].forEach((o, j) => o.toggleAttribute('selected', j === e.selectedIndex));
    else if (e.tagName === 'TEXTAREA') c.textContent = v; else if (/checkbox|radio/.test(e.type)) c.toggleAttribute('checked', e.checked); else c.setAttribute('value', v); });
  root.querySelectorAll('table').forEach((t) => { const h = [...(t.querySelector('tr')?.children || [])].map((x) => x.textContent.trim());
    if (!h.some((x) => /연락처|주소|신청자|주문자/.test(x))) return; [...t.querySelectorAll('tr')].slice(1).forEach((r) => [...r.children].forEach((d, i) => { if (/^(신청자|주문자|받는 분|이름|고객|손님)$/.test(h[i] || '')) d.textContent = '홍길동'; if (/주소/.test(h[i] || '')) d.textContent = '대구광역시 (예시 주소)'; if (/남긴 말/.test(h[i] || '') && d.textContent.trim()) d.textContent = '(예시) 처음인데 참여할 수 있나요?'; })); });
  root.querySelectorAll('script,noscript,iframe,link[rel=modulepreload]').forEach((x) => x.remove());
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const KEEP = /^(손|고객|선생|보유자|회원|장인|분|스승|담당자|매니저|관리자|직원)$/;
  while (w.nextNode()) { const n = w.currentNode; if (n.parentNode.nodeName === 'STYLE') continue;
    n.data = n.data.replace(/01[016789][- ]?\d{3,4}[- ]?\d{4}/g, '010-0000-0000').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, 'example@gongmyeong.kr').replace(/원현희/g, '홍길동').replace(/([가-힣]{2,4})님/g, (m, x) => KEEP.test(x) ? m : '홍길동님'); }
  if (!root.querySelector('base')) { const s = document.createElement('base'); s.setAttribute('href', location.origin + '/'); root.querySelector('head').prepend(s); }
  root.querySelectorAll('dialog[open]').forEach((d) => d.setAttribute('data-was-open', ''));
  return '<!doctype html>' + root.outerHTML;
};
const OUT = async (name) => { const h = await page.evaluate(SER); const z = Buffer.from(h, 'utf8').toString('base64'); console.log('##BEGIN ' + name + ' ' + z.length); for (let i = 0; i < z.length; i += 8000) console.log('##' + z.slice(i, i + 8000)); console.log('##END ' + name); };
