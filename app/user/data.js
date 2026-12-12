/* 사용자 웹 데이터. Supabase 를 연결하면 이 파일 대신 게시된 행을 읽는다.
   확인되지 않은 가격·일정·지정 연도는 넣지 않는다.
   전생 테스트의 성향(who·line·story·words)과 종목의 연결은 재미로 붙인 이야기다. 전통에서 정해진 뜻이 아니며 공명인 확인이 필요하다. */
window.DATA = {
  items: [
    { id: 'jogakjang', name: '조각장', one: '금속에 무늬를 새기는 사람',
      who: '조각장', line: '한 번 새긴 건 끝까지 지키는 사람', keep: '각인 키링·명함 케이스',
      story: '전생에 금속 위에 한 점 한 점 무늬를 새기던 조각장이었어요. 작은 흠도 그냥 넘기지 않고, 한번 마음먹은 건 오래 지켜요.',
      words: ['섬세', '끈기', '지킴'], desc: '조각장은 한 점 한 점 두드리고 새겨 금속에 무늬를 만들어요.',
      glyph: '彫', color: '#6b7280' },
    { id: 'somokjang', name: '소목장', one: '나무를 짜 맞춰 가구와 소품을 만드는 사람',
      who: '소목장', line: '치수부터 재고 차곡차곡 쌓는 사람', keep: '짜맞춤 미니 함·트레이',
      story: '전생에 나무 결을 읽고 꼭 맞게 짜 맞추던 소목장이었어요. 계획을 세우고 하나씩 맞춰 가는 게 편하고, 들어온 것을 허투루 흘리지 않아요.',
      words: ['계획', '알뜰', '꼼꼼'], desc: '소목장은 나무의 결을 읽고 치수를 맞춰 하나씩 짜 맞춰요.',
      glyph: '木', color: '#8a5a33' },
    { id: 'changhojang', name: '창호장', one: '한옥의 문과 창을 짜는 사람',
      who: '창호장', line: '닫힌 곳에 빛 들 틈을 내는 사람', keep: '문살 조명',
      story: '전생에 나무 살을 엮어 빛과 바람이 드나드는 창을 짜던 창호장이었어요. 막힌 상황에서도 다른 길을 찾아내고, 변화를 반기는 편이에요.',
      words: ['변화', '균형', '기회'], desc: '창호장은 나무 살을 엮어 빛과 바람이 드나드는 문과 창을 만들어요.',
      glyph: '窓', color: '#9a6f12' },
    { id: 'dancheongjang', name: '단청장', one: '건물과 물건에 색과 무늬를 그려 입히는 사람',
      who: '단청장', line: '어디서든 자기 색이 보이는 사람', keep: '단청 키링·파우치',
      story: '전생에 건물에 색을 겹겹이 올리던 단청장이었어요. 감각이 좋고 표현하는 걸 좋아해서, 어디에 있어도 당신만의 색이 드러나요.',
      words: ['감각', '표현', '매력'], desc: '단청장은 여러 색을 겹쳐 건물과 물건에 무늬를 그려요.',
      glyph: '彩', color: '#2f7a52' },
    { id: 'daegojang', name: '대고장', one: '가죽을 씌워 큰 북을 만드는 사람',
      who: '대고장', line: '먼저 북을 울리고 시작하는 사람', keep: '북 모양 스피커',
      story: '전생에 가죽을 팽팽히 메워 큰 북을 만들던 대고장이었어요. 생각보다 몸이 먼저 움직이고, 당신이 시작하면 주변도 함께 들썩여요.',
      words: ['시작', '추진', '활기'], desc: '대고장은 나무 통에 가죽을 팽팽히 씌워 큰 북을 만들어요.',
      glyph: '鼓', color: '#b8332a' },
    { id: 'mopiljang', name: '모필장', one: '동물의 털로 붓을 만드는 사람',
      who: '모필장', line: '한 올씩 모아 끝내 해내는 사람', keep: '합격 붓 키트',
      story: '전생에 털을 한 올씩 골라 붓을 매던 모필장이었어요. 조용히 꾸준하게 쌓아 가다가, 결국 원하는 걸 이뤄 내는 편이에요.',
      words: ['집중', '꾸준', '성실'], desc: '모필장은 털을 고르고 다듬어 붓 한 자루를 매요.',
      glyph: '筆', color: '#2f5f9e' },
    { id: 'hahyangju', name: '하향주', one: '연꽃 향의 이름을 가진 전통 술',
      who: '하향주 장인', line: '천천히 익어 오래 남는 사람', keep: '연꽃 컵받침',
      story: '전생에 시간을 들여 하향주를 빚던 장인이었어요. 서두르지 않고 사람을 대해서, 한번 맺은 인연이 오래 가요.',
      words: ['인연', '여유', '다정'], desc: '하향주는 시간을 들여 빚는 대구의 전통 술이에요.',
      glyph: '香', color: '#7a5aa6', alcohol: true }
  ],

  /* example: true 는 화면에 '예시' 로 표시한다. 매니저 웹에서 게시한 클래스로 바뀐다. */
  classes: [
    { id: 'ex-jogakjang', item: 'jogakjang', example: true, name: '조각장 원데이 클래스 · 내 글자 새기기',
      intro: '작은 금속판에 지키고 싶은 글자나 무늬를 새겨 보는 체험이에요.',
      points: ['처음 해 보는 분도 참여할 수 있게', '새긴 결과물은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-somokjang', item: 'somokjang', example: true, name: '소목장 원데이 클래스 · 짜맞춤 미니 함 만들기',
      intro: '나무 조각을 짜 맞춰 작은 함을 만드는 체험이에요.',
      points: ['도구 쓰는 법부터 차근차근', '만든 함은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-changhojang', item: 'changhojang', example: true, name: '창호장 원데이 클래스 · 작은 문살 짜기',
      intro: '나무 살을 하나씩 맞춰 손바닥만 한 문살을 만드는 체험이에요.',
      points: ['도구 쓰는 법부터 차근차근', '만든 문살은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-dancheongjang', item: 'dancheongjang', example: true, name: '단청장 원데이 클래스 · 단청 색 입히기',
      intro: '밑그림 위에 색을 하나씩 올려 보는 체험이에요. 그림에 자신 없어도 괜찮아요.',
      points: ['색 고르는 법부터 차근차근', '색 입힌 결과물은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-daegojang', item: 'daegojang', example: true, name: '대고장 원데이 클래스 · 미니 북 만들기',
      intro: '작은 통에 가죽을 씌워 손 위에 올라가는 북을 만드는 체험이에요.',
      points: ['가죽 당기는 법부터 차근차근', '만든 북은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-mopiljang', item: 'mopiljang', example: true, name: '모필장 원데이 클래스 · 내 붓 매기',
      intro: '털을 고르고 묶어 나만의 작은 붓을 만드는 체험이에요.',
      points: ['털 고르는 법부터 차근차근', '만든 붓은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-hahyangju', item: 'hahyangju', example: true, name: '하향주 원데이 클래스 · 빚는 이야기 (성인)',
      intro: '술을 빚고 익히는 과정을 이야기로 만나는 시간이에요. 성인만 참여해요.',
      points: ['성인만 참여', '마시지 않아도 참여할 수 있게', '공명인 이야기 함께 듣기'] }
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
    { id: 'cardcase', item: 'jogakjang', name: '새김 SAEGIM', hook: '국가무형유산 조각장의 대나무·매화 금속 명함케이스', desc: '', images: ['goods/jogakjang_cardcase.webp', 'goods/jogakjang_cardcase_hand.webp'] },
    { id: 'window-lamp', item: 'changhojang', name: '살빛 SALBIT', hook: '대구 창호장이 손으로 짠 팔각 창살 벽 무드등', desc: '', images: ['goods/changhojang_lamp.webp', 'goods/changhojang_lamp_room.webp', 'goods/changhojang_lamp_wall.webp'] },
    { id: 'drum-speaker', item: 'daegojang', name: '둥 DOONG', hook: '큰북의 울림을 손바닥 위에', desc: '', images: ['goods/daegojang_speaker.webp', 'goods/daegojang_speaker_front.webp', 'goods/daegojang_speaker_angles.webp'] },
    { id: 'hahyang-set', item: 'hahyangju', name: '하향주 연꽃 선물세트', hook: '연꽃 향을 품은 대구의 전통 약주, 잔 두 개와 함께', desc: '', adult: true, images: ['goods/hahyangju_set.png', 'goods/hahyangju_gift_box.png'] }
  ],

  /* 선택지의 s: 점수를 받는 종목 (앞이 2점, 뒤가 1점) */
  questions: [
    { q: '2027년 달력에 제일 먼저 적고 싶은 것은?', a: [
      { t: '시험·이직·자격증 날짜', s: ['mopiljang', 'somokjang'] },
      { t: '모으고 싶은 금액', s: ['somokjang', 'jogakjang'] },
      { t: '처음 해 볼 일 하나', s: ['daegojang', 'changhojang'] },
      { t: '같이 놀러 갈 사람 이름', s: ['hahyangju', 'dancheongjang'] }] },
    { q: '요즘 내가 자주 하는 말은?', a: [
      { t: '“제발 별일 없기를”', s: ['jogakjang', 'mopiljang'] },
      { t: '“돈이 다 어디 갔지?”', s: ['somokjang', 'daegojang'] },
      { t: '“뭔가 바뀌었으면”', s: ['changhojang', 'daegojang'] },
      { t: '“나 좀 알아봐 줬으면”', s: ['dancheongjang', 'hahyangju'] }] },
    { q: '올해 가장 아쉬웠던 것은?', a: [
      { t: '생각만 하다 못 시작했어요', s: ['daegojang', 'somokjang'] },
      { t: '준비한 만큼 결과가 안 나왔어요', s: ['mopiljang', 'jogakjang'] },
      { t: '괜히 꼬이는 일이 많았어요', s: ['jogakjang', 'changhojang'] },
      { t: '가까운 사람과 서먹해졌어요', s: ['hahyangju', 'dancheongjang'] }] },
    { q: '가방에 하나만 단다면?', a: [
      { t: '나를 지켜 줄 작은 금속 장식', s: ['jogakjang', 'changhojang'] },
      { t: '손때 묻을수록 좋은 나무 장식', s: ['somokjang', 'jogakjang'] },
      { t: '눈에 확 띄는 색 키링', s: ['dancheongjang', 'daegojang'] },
      { t: '딱 붙으라는 합격 장식', s: ['mopiljang', 'somokjang'] }] },
    { q: '새해 첫 토요일에 하고 싶은 것은?', a: [
      { t: '안 가 본 동네 가 보기', s: ['changhojang', 'dancheongjang'] },
      { t: '책상 정리하고 계획 세우기', s: ['mopiljang', 'somokjang'] },
      { t: '땀 나게 몸 움직이기', s: ['daegojang', 'changhojang'] },
      { t: '좋아하는 사람과 밥 먹기', s: ['hahyangju', 'somokjang'] }] },
    { q: '2027년에 듣고 싶은 말은?', a: [
      { t: '“너 요즘 분위기 달라졌다”', s: ['dancheongjang', 'changhojang'] },
      { t: '“진짜 해냈네”', s: ['mopiljang', 'daegojang'] },
      { t: '“너랑 있으면 편해”', s: ['hahyangju', 'daegojang'] },
      { t: '“알뜰하게 모았더라”', s: ['somokjang', 'mopiljang'] }] },
    { q: '일이 막혔을 때 나는?', a: [
      { t: '더 나빠질 구멍부터 막아요', s: ['jogakjang', 'daegojang'] },
      { t: '다른 길이 있는지 찾아요', s: ['changhojang', 'jogakjang'] },
      { t: '일단 크게 한번 부딪쳐요', s: ['daegojang', 'dancheongjang'] },
      { t: '믿는 사람에게 전화해요', s: ['hahyangju', 'changhojang'] }] },
    { q: '딱 하나만 이루어진다면?', a: [
      { t: '나쁜 일 없이 무사히', s: ['jogakjang', 'hahyangju'] },
      { t: '원하던 곳에 합격', s: ['mopiljang', 'somokjang'] },
      { t: '새로운 기회 하나', s: ['changhojang', 'dancheongjang'] },
      { t: '어디서든 빛나는 나', s: ['dancheongjang', 'hahyangju'] }] }
  ]
};
