    // v98 — 04 장인 소개: 일곱 장인을 한 화면에 모아 보고, 누르면 그 장인의 방(자세히 보기)이 열린다
    function renderJangin() {
      const ORDER = ['조각장', '소목장', '창호장', '단청장', '대고장', '모필장', '하향주'];
      $('jangin-list').innerHTML = ORDER.map((name, i) => {
        const c = CLASSES.find((x) => x.h === name), d = (typeof CDET !== 'undefined' && CDET[name]) || {}, h = byName[name] || {}, m = d.maker || [];
        return `<li class="jg-card">
          <button type="button" class="jg-ph" data-room="${name}" aria-label="${name} 소개 보기">${m[0] ? `<img src="${m[0]}" alt="" loading="lazy">` : ''}</button>
          <div class="jg-tx">
            <p class="jg-k"><span>${String(i + 1).padStart(2, '0')}</span>${h.nat ? '국가무형유산' : '대구광역시 무형유산'}</p>
            <h3>${name}<small>${c ? c.who + ' 보유자' : ''}</small></h3>
            ${m[1] ? `<p class="jg-bio">${m[1]}</p>` : ''}
            <div class="jg-btns"><button type="button" class="cta" data-room="${name}">${name} 소개 보기</button>${c ? `<a class="cta line" href="#/class/${c.id}">원데이 클래스</a>` : ''}</div>
          </div></li>`;
      }).join('');
    }

