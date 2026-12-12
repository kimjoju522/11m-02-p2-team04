/* 사용자 웹 데이터. Supabase 를 연결하면 이 파일 대신 게시된 행을 읽는다.
   확인되지 않은 가격·일정·지정 연도는 넣지 않는다.
   전생 테스트 문항·결과는 past-life/ 와 Supabase quiz_types·quiz_questions 에 있다. */
window.DATA = {
  items: [
    { id: 'jogakjang', name: '조각장', one: '금속에 무늬를 새기는 사람',
      keep: '각인 키링·명함 케이스',
      desc: '조각장은 한 점 한 점 두드리고 새겨 금속에 무늬를 만들어요.',
      glyph: '彫', color: '#6b7280' },
    { id: 'somokjang', name: '소목장', one: '나무를 짜 맞춰 가구와 소품을 만드는 사람',
      keep: '짜맞춤 미니 함·트레이',
      desc: '소목장은 나무의 결을 읽고 치수를 맞춰 하나씩 짜 맞춰요.',
      glyph: '木', color: '#8a5a33' },
    { id: 'changhojang', name: '창호장', one: '한옥의 문과 창을 짜는 사람',
      keep: '문살 조명',
      desc: '창호장은 나무 살을 엮어 빛과 바람이 드나드는 문과 창을 만들어요.',
      glyph: '窓', color: '#9a6f12' },
    { id: 'dancheongjang', name: '단청장', one: '건물과 물건에 색과 무늬를 그려 입히는 사람',
      keep: '단청 키링·파우치',
      desc: '단청장은 여러 색을 겹쳐 건물과 물건에 무늬를 그려요.',
      glyph: '彩', color: '#2f7a52' },
    { id: 'daegojang', name: '대고장', one: '가죽을 씌워 큰 북을 만드는 사람',
      keep: '북 모양 스피커',
      desc: '대고장은 나무 통에 가죽을 팽팽히 씌워 큰 북을 만들어요.',
      glyph: '鼓', color: '#b8332a' },
    { id: 'mopiljang', name: '모필장', one: '동물의 털로 붓을 만드는 사람',
      keep: '합격 붓 키트',
      desc: '모필장은 털을 고르고 다듬어 붓 한 자루를 매요.',
      glyph: '筆', color: '#2f5f9e' },
    { id: 'hahyangju', name: '하향주', one: '연꽃 향의 이름을 가진 전통 술',
      keep: '연꽃 컵받침',
      desc: '하향주는 시간을 들여 빚는 대구의 전통 술이에요.',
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

  /* 홈 '장인이 걸어온 길' (킹 브랜치 v84 시안, 양유현). 내용은 국가유산포털·대구무형유산전수교육관·언론 보도에 공개된 것.
     chain: [이름, 설명, 종류]와 선 종류('s' 이어짐 / 'd' 아직 안 이어짐 / 'g:글' 비어 있던 때)를 번갈아 적는다. me = 지금 보유자, none = 아직 없는 자리.
     시안이라 실제로 올리기 전에 당사자와 전수교육관 확인이 필요하다. 장인 사진은 사용 허락이 없어 넣지 않는다 */
  story: [
    { item: 'mopiljang', kind: '대구광역시 무형유산', who: '이인훈',
      big: '붓 한 자루에 백오십 번 넘게 손이 갑니다. 할아버지가 하던 일을, 이제 아들이 받고 있습니다.',
      chain: [['이달호', '할아버지'], 's', ['이상재', '아버지'], 's', ['이인훈', '열여섯에 시작', 'me'], 's', ['이석현', '아들 · 전승교육사']],
      num: '150여 번', cap: '붓 한 자루에 가는 손길',
      say: ['붓은 만들수록 더 어려워져요.', '이인훈 · 매일신문 2010.08.12'],
      src: ['매일신문 2010.08.12', 'https://www.imaeil.com/page/view/2010081209500832074'] },
    { item: 'jogakjang', kind: '국가무형유산', who: '김용운',
      big: '금속에 무늬 하나를 새겨 넣는 데, 짧으면 한두 달, 길면 한 해가 넘게 걸립니다.',
      chain: [['송재환', '스승'], 's', ['김용운', '1973년 입문', 'me'], 's', ['두 자녀', '곁에서 기술을 받는 중']],
      num: '1~3점', cap: '한 해에 완성하는 작품',
      src: ['매일신문 2020.10.11', 'https://www.imaeil.com/page/view/2020101115413319072'] },
    { item: 'somokjang', kind: '국가무형유산', who: '엄태조',
      big: '먹감나무는 개흙에 삼 년을 묻고, 다시 사오 년을 말린 뒤에야 가구가 됩니다.',
      chain: [['강대규', '스승'], 's', ['엄태조', '1944년생', 'me'], 's', ['엄동환', '아들 · 이수자']],
      num: '7~8년', cap: '나무가 쓰이기까지 기다리는 시간',
      src: ['월간원광 2021.10.13', 'http://www.m-wonkwang.org/news/articleView.html?idxno=5120'] },
    { item: 'daegojang', kind: '대구광역시 무형유산', who: '김종문',
      big: '북통이 될 나무는 두 해 넘게 볕에 말립니다. 그 북을 만드는 사람은 아흔을 넘겼습니다.',
      chain: [['이수봉', ''], 's', ['이원석', '스승'], 's', ['김종문', '1947년 입문', 'me'], 's', ['김기웅 · 권태숙', '아들과 며느리 · 전승교육사']],
      num: '1947년', cap: '북 만드는 일을 시작한 해',
      src: ['대구무형유산전수교육관', 'https://dgmh.co.kr/~daegojang'] },
    { item: 'dancheongjang', kind: '대구광역시 무형유산', who: '전연호',
      big: '앞선 보유자가 세상을 떠난 뒤, 이 자리는 여덟 해 동안 비어 있었습니다.',
      chain: [['조정우', '2012년 별세'], 'g:8년 동안 보유자 없음', ['전연호', '2020년 보유자 인정', 'me'], 's', ['박현수', '전승교육사']],
      num: '8년', cap: '보유자 자리가 비어 있던 시간',
      src: ['국가유산포털 전승자 정보', 'https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=22&ccjuAsno=0000140000000&ccjuCtcd=22'] },
    { item: 'changhojang', kind: '대구광역시 무형유산', who: '이종한',
      big: '열두세 살에 잡은 나무를 예순 해 가까이 놓지 않았습니다. 그 뒤를 맡을 사람은 아직 정해지지 않았습니다.',
      chain: [['백상운', '스승 · 15년을 배움'], 's', ['이종한', '1963년 입문', 'me'], 'd', ['전승교육사 없음', '이수자 1명 · 전수생 3명', 'none']],
      num: '0명', cap: '뒤를 이을 전승교육사',
      src: ['대구무형유산전수교육관', 'https://dgmh.co.kr/~changhojang'] },
    { item: 'hahyangju', kind: '대구광역시 무형유산', who: '박환희',
      big: '한 병이 나오기까지 넉 달이 걸리는 술입니다. 2020년부터는 빚어지지 않고 있습니다.',
      chain: [['김필순', '어머니 · 2008년 작고'], 's', ['박환희', '2010년 보유자 인정', 'me'], 'g:2020년 생산 중단 · 2022년 제조장 매각', ['다시 빚을 자리', '고령에서 준비 중', 'none']],
      num: '120~130일', cap: '술 한 병이 나오는 데',
      src: ['영남일보 2022.07.05', 'https://www.yeongnam.com/web/view.php?key=20220705010000510'] }
  ]
};
