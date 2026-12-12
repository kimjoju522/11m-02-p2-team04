  // v72 — (사진 넣음) "길을 따라 내려가기": 가운데 세로선이 스크롤만큼 그어지고, 그 양옆으로 일곱 장인의 사진 자리와 걸어온 길이 번갈아 나타난다.
  const root = document.getElementById('path'); if (!root) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = STORY.length, two = (i) => String(i + 1).padStart(2, '0');
  const chain = (s) => `<ol class="pc" aria-label="${s.h}이 이어져 온 길">${s.chain.map((c) => typeof c === 'string'
    ? `<li class="lk${c[0] === 'd' ? ' dash' : c[0] === 'g' ? ' gap' : ''}"${c[0] === 's' ? ' aria-hidden="true"' : ''}>${c[0] === 'g' ? `<i>${esc(c.slice(2))}</i>` : c[0] === 'd' ? '<i>아직 이어지지 않음</i>' : ''}</li>`
    : `<li class="nd${c[2] ? ' ' + c[2] : ''}"><b>${esc(c[0])}</b>${c[1] ? `<small>${esc(c[1])}</small>` : ''}</li>`).join('')}</ol>`;
  root.innerHTML = `<div class="pt-line" aria-hidden="true"><i></i></div>` + STORY.map((s, i) => `
    <article class="pt${i % 2 ? ' r' : ''}">
      ${PHOTO[s.h] ? `<figure class="pt-ph has"><img src="${PHOTO[s.h]}" alt="${s.h} 보유자 ${s.who}" loading="lazy"><figcaption>${s.who} ${s.h} 보유자 · 사진: 대구무형유산전수교육관</figcaption></figure>`
        : `<figure class="pt-ph"><span class="hj" aria-hidden="true">${s.hj}</span><figcaption><b>${s.who} 장인 사진 자리</b>본인 확인을 거친 사진을 이 자리에 싣습니다</figcaption></figure>`}
      <div class="pt-mid" aria-hidden="true"><span class="pt-dot"></span><span class="pt-no">${two(i)}</span></div>
      <div class="pt-tx">
        <p class="pt-k">${s.kind}</p>
        <h3>${s.h}<small>${s.who}</small></h3>
        <p class="pt-big">${esc(s.big)}</p>
        ${chain(s)}
        <div class="pt-foot">
          <p class="pt-num"><b>${esc(s.num)}</b><span>${esc(s.cap)}</span></p>
          ${s.say ? `<blockquote class="pt-say"><p>“${esc(s.say[0])}”</p><cite>${esc(s.say[1])}</cite></blockquote>` : ''}
        </div>
        <p class="pt-more"><button type="button" data-room="${s.h}">${s.h} 소개 보기</button><a href="${s.src[1]}" target="_blank" rel="noopener">출처: ${esc(s.src[0])}</a></p>
      </div>
    </article>`).join('');
  const fill = root.querySelector('.pt-line i'), items = [...root.querySelectorAll('.pt')], dots = items.map((el) => el.querySelector('.pt-dot'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18 });
  items.forEach((el) => io.observe(el));
  let tick = false;
  function measure() {                                              // 선은 화면 가운데 조금 아래까지 그어진다. 선이 지나간 점은 채워진다
    tick = false;
    const r = root.getBoundingClientRect(), y = innerHeight * 0.6, p = Math.max(0, Math.min(1, (y - r.top) / r.height));
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    dots.forEach((d, i) => items[i].classList.toggle('hit', d.getBoundingClientRect().top < y));
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(measure); } }, { passive: true });
  addEventListener('resize', measure);
  measure();
  window.GM = window.GM || {}; GM.pathTick = measure;
})();
