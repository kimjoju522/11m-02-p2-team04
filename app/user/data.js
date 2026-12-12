/* 사용자 웹 데이터. Supabase 를 연결하면 이 파일 대신 게시된 행을 읽는다.
   확인되지 않은 가격·일정·지정 연도는 넣지 않는다.
   전생 테스트 문항·결과는 past-life/ 와 Supabase quiz_types·quiz_questions 에 있다. */
window.DATA = {
  items: [
    { id: 'jogakjang', name: '조각장', one: '금속에 무늬를 새기는 사람',
      keep: '각인 키링·명함 케이스',
      desc: '조각장은 한 점 한 점 두드리고 새겨 금속에 무늬를 만들어요.',
      kind: "국가무형유산", gu: "수성구", nat: 35, tech: ["평각 — 쪼아서 새기기", "투각 — 오려 내기", "상감입사 — 금·은실 박기", "재료: 주로 은"], about: "금속 그릇과 물건의 겉면에 정으로 무늬를 새기는 기술과 그 장인입니다. 쪼아서 새기는 평각, 무늬만 남기고 오려 내는 투각, 홈을 파고 금·은실을 박아 넣는 상감입사 같은 기법이 있고, 재료로는 주로 은을 씁니다.", who: "김용운", say: ["아직도 저는 작업을 할 때가 가장 행복하고 작업하지 않고 있는 시간이 오히려 힘이 듭니다.", "영남일보 인터뷰, 2018"],
      glyph: '彫', color: '#6b7280' },
    { id: 'somokjang', name: '소목장', one: '나무를 짜 맞춰 가구와 소품을 만드는 사람',
      keep: '짜맞춤 미니 함·트레이',
      desc: '소목장은 나무의 결을 읽고 치수를 맞춰 하나씩 짜 맞춰요.',
      kind: "국가무형유산", gu: "동구", nat: 55, tech: ["나뭇결 그대로 살리기", "못 없이 짜 맞추기", "장롱·궤·경대·문갑"], about: "창호와 장롱·궤·경대·문갑 같은 나무 가구를 짜는 목수와 그 기술입니다. 고려 때부터 쓰인 이름이며, 무늬 있는 나뭇결을 그대로 살려 자연스러운 아름다움을 드러내는 전통 목공예 기법입니다.", who: "엄태조", say: ["나무를 다루는 것은 지독한 인내를 필요로 한다.", "매일신문, 2017"],
      glyph: '木', color: '#8a5a33' },
    { id: 'changhojang', name: '창호장', one: '한옥의 문과 창을 짜는 사람',
      keep: '문살 조명',
      desc: '창호장은 나무 살을 엮어 빛과 바람이 드나드는 문과 창을 만들어요.',
      kind: "대구광역시 무형유산", gu: "동구", no: 17, tech: ["정밀한 이음과 맞춤", "정확한 비례", "전통 건축의 문과 창"], about: "전통 건축의 문과 창을 짜는 장인입니다. 정밀한 이음과 맞춤, 정확한 비례로 건축의 완성도를 높이며, 전국에 몇 남지 않아 전승 기반이 약한 분야입니다.", who: "이종한", say: ["아름다운 전통 창호들이 사라지게 해서는 안 됩니다.", "영남일보, 2006"],
      glyph: '窓', color: '#9a6f12' },
    { id: 'dancheongjang', name: '단청장', one: '건물과 물건에 색과 무늬를 그려 입히는 사람',
      keep: '단청 키링·파우치',
      desc: '단청장은 여러 색을 겹쳐 건물과 물건에 무늬를 그려요.',
      kind: "대구광역시 무형유산", gu: "수성구", no: 14, tech: ["청·적·황·백·흑 다섯 색", "선만 긋는 긋기단청", "화려한 금단청"], about: "청·적·황·백·흑 다섯 색으로 건물과 공예품에 무늬와 그림을 그리는 기술과 그 장인입니다. 선만 긋는 긋기단청부터 오색으로 화려하게 칠하는 금단청까지 여러 종류가 있습니다.", who: "전연호", say: ["윗대의 작업을 이어가지만 오늘의 시대를 반영해 나가는 것이 저의 역할이기도 합니다.", "대경일보, 2019"],
      glyph: '彩', color: '#2f7a52' },
    { id: 'daegojang', name: '대고장', one: '가죽을 씌워 큰 북을 만드는 사람',
      keep: '북 모양 스피커',
      desc: '대고장은 나무 통에 가죽을 팽팽히 씌워 큰 북을 만들어요.',
      kind: "대구광역시 무형유산", gu: "북구", no: 12, tech: ["생가죽 불리기", "털 뽑기", "두께 맞추기", "북통 짜기 — 오동·육송", "칠과 단청"], about: "큰북을 만드는 기술과 그 장인입니다. 소금에 절인 생가죽을 불리고 털을 뽑아 두께를 맞추고, 오동이나 육송으로 북통을 짜서 칠과 단청을 올려 완성합니다.", who: "김종문", say: ["하나하나 안되면 다시 뜯어서 만들고 그렇지 그냥 내보내지 않습니다.", "YTN, 2006"],
      glyph: '鼓', color: '#b8332a' },
    { id: 'mopiljang', name: '모필장', one: '동물의 털로 붓을 만드는 사람',
      keep: '합격 붓 키트',
      desc: '모필장은 털을 고르고 다듬어 붓 한 자루를 매요.',
      kind: "대구광역시 무형유산", gu: "달서구", no: 15, tech: ["황모붓 — 족제비 꼬리털", "장액붓 — 노루 겨드랑이털", "3대에 걸친 가업"], about: "붓을 만드는 기술과 그 장인입니다. 족제비 꼬리털로 만든 황모붓, 노루 겨드랑이털로 만든 장액붓 등 3대에 걸친 가업으로 이어 온 제작 기법이 특징입니다.", who: "이인훈", say: ["캘리그라피를 통해 젊은 세대가 붓을 잊지않고 찾아주니 기쁩니다.", "대경일보 문답 인터뷰, 2019"],
      glyph: '筆', color: '#2f5f9e' },
    { id: 'hahyangju', name: '하향주', one: '연꽃 향의 이름을 가진 전통 술',
      keep: '연꽃 컵받침',
      desc: '하향주는 시간을 들여 빚는 대구의 전통 술이에요.',
      kind: "대구광역시 무형유산", gu: "달성군", no: 11, tech: ["국화·찹쌀·누룩", "비슬산 물", "시어머니에서 며느리로"], about: "국화·찹쌀·누룩과 비슬산 물로 빚어 연꽃 향이 난다는 술입니다. 신라 때 도성암을 다시 지으며 빚기 시작했다고 전하며, 유가 음동 밀양 박씨 종가에서 시어머니와 며느리로 이어 빚어 왔습니다.", status: "지금은 맛볼 수 없어요. 하향주는 2020년 봄 생산을 멈췄고, 2022년 7월 양조장이 문을 닫았어요. 공명은 하향주의 이야기와 빚는 법만 소개해요.", who: "박환희", say: ["하향주는 전통주에 대한 조상의 지혜와 고집의 결정체", "세계일보, 2014"],
      glyph: '香', color: '#7a5aa6', alcohol: true }
  ],

  /* 원데이 클래스: 현희(HYUNHEE) one-day-class 기획안 seed 7개 (2026-12-11 초안, 2026-12-13 옮김).
     날짜·참가비·정원은 임시값이다(창호장·대고장 참가비는 팀 결정 전 임시값). example: true 는 '예시'로 보이고 신청을 받지 않는다.
     매니저 웹에서 게시한 클래스(DB)가 있으면 같은 종목의 예시 대신 그것이 보인다. 조각장(c-jogak)은 DB 시연 클래스 값과 맞춤 */
  classes: [
    { id: 'ex-jogakjang', item: 'jogakjang', example: true, name: "나만의 은반지 만들기", intro: "작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.", takeaway: "은반지 1개", startsAt: '2027-01-17T14:00:00+09:00', minutes: 120, place: "대구무형유산전수교육관", price: 50000, capacity: 6, minPeople: 3, level: "입문", target: "만 13세 이상", steps: [{"stage": "도입", "minutes": "10~20", "content": "디자인 고르기, 반지 호수 재기, 공정 설명"}, {"stage": "시연", "minutes": "10~20", "content": "은판 재단·줄질, 각인 방법 시연(땜은 무형유산 보유자가 토치로 진행)"}, {"stage": "실습", "minutes": "50~60", "content": "평평한 상태에서 각인, 반지봉에 대고 성형"}, {"stage": "실습", "minutes": "30~40", "content": "줄·사포 다듬기와 광내기"}, {"stage": "마무리", "minutes": "10", "content": "완성품 확인, 정리, 사진"}], tools: ["작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다", "줄과 사포로 은판 가장자리를 갈아낸다", "각인기를 망치로 쳐서 이니셜을 새긴다", "반지봉에 은판을 대고 둥글게 구부린다"], give: ["재단된 은판", "반지봉·거치대", "각인기·작은 망치", "줄·사포", "마감 코팅제"], bring: ["마스크(선택, 금속 가루가 날릴 수 있어요)"], points: [] },
    { id: 'ex-somokjang', item: 'somokjang', example: true, name: "소목장과 함께 만드는 나무 도마", intro: "톱과 끌, 사포로 나무 도마 하나를 만들어요.", takeaway: "나무 도마 1개", startsAt: '2027-01-16T14:00:00+09:00', minutes: 120, place: "대구무형유산전수교육관 기능교육실 104호", price: 65000, capacity: 10, minPeople: 3, level: "입문", target: "학생 및 일반인", steps: [{"stage": "도입", "minutes": "10~20", "content": "앞치마 착용과 안전 설명, 나무(수종·결) 소개, 판재 고르기"}, {"stage": "시연", "minutes": "10~15", "content": "전통 수공구(톱·대패·끌) 쓰는 법과 재단 시연"}, {"stage": "실습", "minutes": "25~35", "content": "밑그림을 그리고 톱으로 형태 따기, 끌로 모서리와 손잡이 다듬기"}, {"stage": "실습", "minutes": "35~45", "content": "거친 사포에서 고운 사포 순으로 면 다듬기"}, {"stage": "실습", "minutes": "10", "content": "오일 바르고 닦아 내기"}, {"stage": "마무리", "minutes": "10", "content": "관리법 안내, 포장, 사진"}], tools: ["톱으로 나무를 자른다", "끌과 방망이로 모서리와 손잡이 부분을 다듬는다", "사포로 면을 매끄럽게 한다", "식품에 닿는 면은 오일로 마감한다(식용 가능한 오일 종류 확인 필요)"], give: ["재단된 판재", "끌·방망이", "사포", "식용 가능한 마감 오일", "작업용 장갑"], bring: [], points: [] },
    { id: 'ex-changhojang', item: 'changhojang', example: true, name: "창살 무늬 냄비받침 만들기", intro: "살대를 못 없이 끼워 맞춰 창살 무늬 냄비받침을 만들어요.", takeaway: "창살 냄비받침 1개", startsAt: '2027-01-20T18:30:00+09:00', minutes: 60, place: "대구무형유산전수교육관 기능교육실 104호", price: 30000, capacity: 10, minPeople: 3, level: "입문", target: "전 연령", steps: [{"stage": "도입", "minutes": "10~15", "content": "전통 창호와 문양(아자살·빗살 등)의 뜻 설명"}, {"stage": "시연", "minutes": "5~10", "content": "살대를 못 없이 끼워 맞추는 방법 시연"}, {"stage": "실습", "minutes": "25~30", "content": "미리 가공한 살대를 순서대로 끼워 맞춰 조립"}, {"stage": "실습", "minutes": "5~10", "content": "이음 부분 접착과 사포 마감"}, {"stage": "마무리", "minutes": "5", "content": "완성품 확인, 장인과 질의응답, 사진"}], tools: ["미리 재단한 살대를 손으로 끼워 맞춘다", "목공용 본드로 이음 부분을 붙인다"], give: ["재단된 창살 살대", "목공용 본드", "앞치마"], bring: [], points: [] },
    { id: 'ex-dancheongjang', item: 'dancheongjang', example: true, name: "단청 문양 컵받침 채색", intro: "컵받침에 단청 문양을 옮기고 색을 올려요.", takeaway: "단청 문양 컵받침 1개", startsAt: '2027-01-19T18:30:00+09:00', minutes: 90, place: "대구무형유산전수교육관 기능교육실 106호", price: 29000, capacity: 9, minPeople: 3, level: "입문", target: "전 연령", steps: [{"stage": "도입", "minutes": "15~20", "content": "단청의 뜻과 목적, 오방색, 안료와 채색 순서 설명"}, {"stage": "시연", "minutes": "5~10", "content": "밑그림 옮기기(타분)와 채색, 선 긋기 시연"}, {"stage": "실습", "minutes": "40~45", "content": "연한 색부터 문양 채색, 두세 번 덧칠"}, {"stage": "실습", "minutes": "10~15", "content": "테두리 먹선·흰 선 긋기"}, {"stage": "마무리", "minutes": "10", "content": "말리기, 포장, 사진"}], tools: ["붓으로 안료를 덜어 문양 안에 색을 칠한다", "안료는 색별 작은 병에 담아 칸 팔레트에 덜어 쓴다"], give: ["컵받침 바탕", "붓", "안료", "팔레트", "물컵", "물티슈", "테이블 보호 비닐"], bring: ["물감이 묻어도 되는 옷"], points: [] },
    { id: 'ex-daegojang', item: 'daegojang', example: true, name: "미니 장구 만들기", intro: "통에 가죽을 대고 줄을 조여 미니 장구를 만들고, 기본 장단도 쳐 봐요.", takeaway: "미니 장구 1개", startsAt: '2027-01-24T14:00:00+09:00', minutes: 90, place: "대구무형유산전수교육관 기능교육실 201호", price: 40000, capacity: 10, minPeople: 3, level: "입문", target: "전 연령", steps: [{"stage": "도입", "minutes": "15~20", "content": "장구의 구조와 재료(통·가죽·줄), 가죽 다루는 과정 설명"}, {"stage": "시연", "minutes": "10~15", "content": "가죽 올리기, 줄 꿰기와 조이기, 조율 시연"}, {"stage": "실습", "minutes": "20~25", "content": "통에 가죽을 대고 줄을 꿰어 연결"}, {"stage": "실습", "minutes": "15~20", "content": "줄을 당겨 조이고 매듭 짓기(마지막 조이기는 강사가 확인)"}, {"stage": "실습", "minutes": "15~20", "content": "채 잡는 법을 배우고 기본 장단 쳐 보기"}, {"stage": "마무리", "minutes": "5~10", "content": "소리 확인, 관리법 안내, 사진"}], tools: ["장구통 양쪽에 북면(가죽)을 대고 끈을 꿰어 조인다", "끈의 매듭을 지어 마무리한다"], give: ["미니 장구 키트(오동나무 통·소가죽 북면·조임 끈·열채)"], bring: [], points: [] },
    { id: 'ex-mopiljang', item: 'mopiljang', example: true, name: "나만의 붓 만들기", intro: "털을 빗고 묶어 붓대에 끼워 붓 한 자루를 만들어요.", takeaway: "붓 1자루", startsAt: '2027-01-21T18:30:00+09:00', minutes: 60, place: "대구무형유산전수교육관 기능교육실 105호", price: 40000, capacity: 8, minPeople: 3, level: "입문", target: "전 연령", steps: [{"stage": "도입", "minutes": "10", "content": "붓의 구조와 털 종류, 전체 공정 설명"}, {"stage": "시연", "minutes": "5~10", "content": "장인의 털 고르기·정렬 시범"}, {"stage": "실습", "minutes": "15~20", "content": "미리 준비된 털을 정렬하고 쇠빗으로 빗기"}, {"stage": "실습", "minutes": "15", "content": "실로 묶고 붓대에 결합한 뒤 풀 먹이기"}, {"stage": "마무리", "minutes": "10", "content": "써 보기, 말리는 방법과 관리법 안내, 사진"}], tools: ["털을 쇠빗으로 빗어 고른다", "종이띠로 털을 말아 실로 묶는다", "접착제로 붓대에 붙인다", "달군 송곳으로 붓대에 구멍을 낸다(대구 체험에서 쓰는지 확인 필요)"], give: ["붓털", "종이띠", "실", "접착제", "붓대"], bring: [], points: [] },
    { id: 'ex-hahyangju', item: 'hahyangju', example: true, name: "하향주 술빚기 체험", intro: "고두밥에 누룩과 물을 버무려 술을 빚어요. 만 19세 이상만 신청할 수 있어요.", takeaway: "직접 빚은 술(집에서 익힘)", startsAt: '2027-01-22T18:30:00+09:00', minutes: 90, place: "대구무형유산전수교육관", price: 28000, capacity: 8, minPeople: 3, level: "입문", target: "성인(만 19세 이상)", steps: [{"stage": "도입", "minutes": "15~20", "content": "하향주의 유래와 술이 익는 원리 설명"}, {"stage": "시연", "minutes": "10", "content": "누룩 불리기와 버무리기 시범"}, {"stage": "실습", "minutes": "30~35", "content": "미리 쪄서 식힌 고두밥에 누룩과 물을 넣어 버무리기"}, {"stage": "실습", "minutes": "10", "content": "용기에 담고 이름표 붙이기"}, {"stage": "마무리", "minutes": "15~20", "content": "집에서 익히는 방법(젓는 횟수, 거르는 시기) 안내, 포장"}], tools: ["주최 측이 미리 쪄서 식힌 고두밥을 쓴다", "누룩·물과 고두밥을 손으로 섞어 용기에 담는다", "용기를 밀봉해 집에서 익힌다"], give: ["고두밥", "누룩", "물", "발효 용기", "앞치마", "일회용 장갑"], bring: [], points: [] }
  ],

  /* 신청과 환불 (현희 B_class 확정, 2026-12-13): DB 클래스 note 에 '환불:' 줄이 있으면 그 글이 먼저 */
  refund: '수업 시작 전까지 취소하면 전액 환불해요. 수업이 시작된 뒤 취소하거나 연락 없이 불참하면 환불되지 않아요. 최소 인원 3명이 안 되면 수업 2일 전까지 알려 드리고 전액 환불해요.',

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
