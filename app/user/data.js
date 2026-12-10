/* 사용자 웹 데이터. Supabase 를 연결하면 이 파일 대신 게시된 행을 읽는다.
   확인되지 않은 가격·일정·지정 연도는 넣지 않는다. */
window.DATA = {
  items: [
    { id: 'jogakjang', name: '조각장', one: '금속에 무늬를 새기는 사람', type: '작은 틈까지 보는 관찰가',
      words: ['섬세', '몰입'], desc: '한 점 한 점 두드리고 새겨 무늬를 만드는 일이에요. 작은 차이를 알아보는 눈이 필요해요.',
      glyph: '彫', color: '#6b7280' },
    { id: 'somokjang', name: '소목장', one: '나무를 짜 맞춰 가구와 소품을 만드는 사람', type: '단정한 설계자',
      words: ['계획', '정리'], desc: '나무의 결을 읽고 치수를 맞춰 하나씩 짜 맞추는 일이에요. 순서를 세우는 힘이 필요해요.',
      glyph: '木', color: '#8a5a33' },
    { id: 'changhojang', name: '창호장', one: '한옥의 문과 창을 짜는 사람', type: '빛이 드는 길을 만드는 사람',
      words: ['배려', '균형'], desc: '살을 엮어 문과 창을 만드는 일이에요. 안과 밖 사이에 빛과 바람이 드나들 길을 내요.',
      glyph: '窓', color: '#9a6f12' },
    { id: 'dancheongjang', name: '단청장', one: '건물과 물건에 색과 무늬를 그려 입히는 사람', type: '색으로 말하는 표현가',
      words: ['감각', '표현'], desc: '여러 색을 겹쳐 무늬를 그리는 일이에요. 색이 만나는 자리를 알아보는 감각이 필요해요.',
      glyph: '彩', color: '#2f7a52' },
    { id: 'daegojang', name: '대고장', one: '가죽을 씌워 큰 북을 만드는 사람', type: '판을 울리는 에너자이저',
      words: ['활기', '추진'], desc: '나무 통에 가죽을 팽팽히 씌워 소리를 만드는 일이에요. 힘과 끈기가 함께 필요해요.',
      glyph: '鼓', color: '#b8332a' },
    { id: 'mopiljang', name: '모필장', one: '동물의 털로 붓을 만드는 사람', type: '천천히 기록하는 사람',
      words: ['차분', '꾸준'], desc: '털을 고르고 다듬어 붓 한 자루를 매는 일이에요. 서두르지 않는 손이 필요해요.',
      glyph: '筆', color: '#2f5f9e' },
    { id: 'hahyangju', name: '하향주', one: '연꽃 향의 이름을 가진 전통 술', type: '기다림을 아는 분위기 지기',
      words: ['여유', '다정'], desc: '시간을 들여 빚는 전통 술이에요. 익기를 기다리는 마음이 필요해요.',
      glyph: '香', color: '#7a5aa6', alcohol: true }
  ],

  /* example: true 는 화면에 '예시' 로 표시한다. 매니저 웹에서 게시한 클래스로 바뀐다. */
  classes: [
    { id: 'ex-jogakjang', item: 'jogakjang', example: true, name: '조각장 원데이 클래스 · 금속에 무늬 새기기',
      intro: '처음이어도 괜찮아요. 작은 금속판에 나만의 무늬를 새겨 보는 체험이에요.',
      points: ['처음 해 보는 분도 참여할 수 있게', '만든 결과물은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-changhojang', item: 'changhojang', example: true, name: '창호장 원데이 클래스 · 작은 문살 짜 보기',
      intro: '나무 살을 하나씩 맞춰 손바닥만 한 문살을 만드는 체험이에요.',
      points: ['도구 쓰는 법부터 차근차근', '만든 문살은 가져가기', '공명인 이야기 함께 듣기'] }
  ],

  /* 대구무형유산전수교육관 2026 토요 기능 체험 (무료). 출처: research/대구_장인_체험판매_현황.md */
  past: [
    { item: 'jogakjang', date: '2026-04-25' }, { item: 'daegojang', date: '2026-06-27' },
    { item: 'changhojang', date: '2026-07-25' }, { item: 'dancheongjang', date: '2026-09-19' },
    { item: 'mopiljang', date: '2026-10-31' }
  ],
  pastSource: 'https://www.dgmh.co.kr/~work01/view?article_id=1349',

  /* 모두 시안이다. 가격·재고·판매자가 정해지기 전에는 팔지 않는다. */
  products: [
    { id: 'cardcase', item: 'jogakjang', name: '무늬 새김 명함 케이스', desc: '은빛 케이스에 대나무와 꽃 무늬를 새긴 모습을 그린 시안이에요.',
      images: ['images/jogakjang_cardcase_in_hands.jpg'] },
    { id: 'window-lamp', item: 'changhojang', name: '문살 벽 조명', desc: '문살 사이로 빛이 새어 나오는 벽 조명 시안이에요.',
      images: ['images/changhojang_window_lamp_closeup.jpg', 'images/changhojang_window_lamp_wall.jpg', 'images/changhojang_window_lamp_interior.jpg'] },
    { id: 'drum-speaker', item: 'daegojang', name: '북 모양 휴대 스피커', desc: '손에 올라가는 작은 북 모양의 스피커 시안이에요.',
      images: ['images/daegojang_speaker_single.jpg', 'images/daegojang_speaker_on_hand.jpg', 'images/daegojang_speaker_two_views.jpg'] }
  ],

  /* 선택지의 s: 점수를 받는 종목 (앞이 2점, 뒤가 1점) */
  questions: [
    { q: '갑자기 3시간이 비었다면?', a: [
      { t: '작은 소품을 만지작거리며 놀기', s: ['jogakjang', 'mopiljang'] },
      { t: '방 구조를 싹 바꾸기', s: ['changhojang', 'somokjang'] },
      { t: '친구 불러서 놀기', s: ['hahyangju', 'daegojang'] },
      { t: '색감 좋은 곳 구경 가기', s: ['dancheongjang', 'changhojang'] }] },
    { q: '여행 계획을 세울 때 나는?', a: [
      { t: '시간표까지 짜야 마음이 편해요', s: ['somokjang', 'jogakjang'] },
      { t: '일단 가서 정해요', s: ['dancheongjang', 'daegojang'] },
      { t: '같이 가는 사람 취향부터 물어봐요', s: ['hahyangju', 'changhojang'] },
      { t: '한 곳에 오래 머무는 게 좋아요', s: ['hahyangju', 'mopiljang'] }] },
    { q: '친구들이 말하는 나는?', a: [
      { t: '꼼꼼하다', s: ['somokjang', 'jogakjang'] },
      { t: '분위기 메이커', s: ['daegojang', 'dancheongjang'] },
      { t: '잘 챙겨 준다', s: ['changhojang', 'hahyangju'] },
      { t: '꾸준하다', s: ['mopiljang', 'somokjang'] }] },
    { q: '새 취미를 고른다면?', a: [
      { t: '컬러링, 그림', s: ['dancheongjang', 'mopiljang'] },
      { t: '목공, 가구 조립', s: ['somokjang', 'changhojang'] },
      { t: '드럼, 댄스', s: ['daegojang', 'dancheongjang'] },
      { t: '베이킹, 발효', s: ['jogakjang', 'hahyangju'] }] },
    { q: '일이 꼬였을 때 나는?', a: [
      { t: '어디서 틀렸는지 하나씩 뜯어봐요', s: ['jogakjang', 'somokjang'] },
      { t: '일단 부딪쳐서 풀어요', s: ['daegojang', 'dancheongjang'] },
      { t: '사람들과 이야기해서 맞춰 가요', s: ['hahyangju', 'changhojang'] },
      { t: '잠깐 두었다가 차분히 다시 해요', s: ['mopiljang', 'hahyangju'] }] },
    { q: '선물을 고를 때 중요한 건?', a: [
      { t: '디테일이 살아 있는 것', s: ['dancheongjang', 'jogakjang'] },
      { t: '오래 쓸 수 있는 것', s: ['somokjang', 'mopiljang'] },
      { t: '그 사람의 공간에 어울리는 것', s: ['changhojang', 'somokjang'] },
      { t: '같이 즐길 수 있는 것', s: ['daegojang', 'hahyangju'] }] },
    { q: '내 방에 하나 들인다면?', a: [
      { t: '무늬 있는 작은 금속 소품', s: ['jogakjang', 'mopiljang'] },
      { t: '은은한 조명', s: ['hahyangju', 'changhojang'] },
      { t: '눈에 확 들어오는 색의 오브제', s: ['dancheongjang', 'daegojang'] },
      { t: '필기구가 놓인 책상', s: ['mopiljang', 'somokjang'] }] },
    { q: '하루를 마칠 때 듣고 싶은 말은?', a: [
      { t: '“역시 꼼꼼해”', s: ['jogakjang', 'mopiljang'] },
      { t: '“너 덕분에 편했어”', s: ['changhojang', 'hahyangju'] },
      { t: '“너 덕분에 신났어”', s: ['daegojang', 'dancheongjang'] },
      { t: '“끝까지 해냈네”', s: ['mopiljang', 'somokjang'] }] }
  ]
};
