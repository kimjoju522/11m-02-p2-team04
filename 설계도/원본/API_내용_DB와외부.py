"""API 설계도 내용 2: 웹이 DB(Supabase)를 부르는 API, 외부 연계, 대표 호출 순서.
고칠 때는 이 파일을 고치고 API_설계서_만들기.py 를 실행한다. 예시의 이름, 번호, 주소는 모두 꾸며 낸 값이다."""
S, N, B, A, O = '글자', '숫자', '참/거짓', '목록', '묶음'
EMPTY = [('-', '-', '-', '빈 묶음 {}을 보냄')]
ONLY201 = [('-', '-', '-', '내용 없이 201만 받음')]
ONLY204 = [('-', '-', '-', '내용 없이 204만 받음')]
OUT = ('401', '로그인이 만료됨')
USER, MAN = '사용자 웹', '운영 매니저 웹'
ME = ('user_id', S, 'O', '로그인한 손님의 계정 번호')

DB_API = [
 ('D-01', '회원가입', 'POST', '/auth/v1/signup', USER, '누구나', '이메일로 가입한다. 인증 메일의 버튼을 눌러야 가입이 끝난다.',
  [('email', S, 'O', '이메일'), ('password', S, 'O', '비밀번호')], [('id, email', S, 'O', '계정 번호와 이메일'), ('identities', A, 'O', '새로 가입한 정보. 이미 가입한 이메일이면 빈 목록')],
  '{\n  "email": "guest@example.com",\n  "password": "비밀번호"\n}', '{\n  "id": "aaaaaaaa-...",\n  "email": "guest@example.com",\n  "identities": [{ "provider": "email" }]\n}', [('422', '이메일이나 비밀번호 형식이 맞지 않음'), ('429', '짧은 시간에 너무 많이 요청함')]),
 ('D-02', '로그인', 'POST', '/auth/v1/token?grant_type=password', '두 웹', '누구나', '손님과 직원이 같은 방식으로 로그인한다. 로그인이 만료되면 grant_type을 refresh_token으로 바꿔 새로 받는다.',
  [('email, password', S, '로그인', '이메일과 비밀번호'), ('refresh_token', S, '새로 받기', '로그인할 때 받은 값')], [('access_token', S, 'O', '로그인 토큰. 이후 요청에 붙임'), ('refresh_token', S, 'O', '만료됐을 때 새로 받는 데 쓰는 값'), ('user', O, 'O', '계정 번호와 이메일')],
  '{\n  "email": "guest@example.com",\n  "password": "비밀번호"\n}', '{\n  "access_token": "로그인 토큰",\n  "refresh_token": "새로 받기 토큰",\n  "user": { "id": "aaaaaaaa-..." }\n}', [('400', '이메일이나 비밀번호가 틀림, 이메일 인증을 하지 않음')]),
 ('D-03', '간편 로그인', 'GET', '/auth/v1/authorize', USER, '누구나', '카카오, 네이버, 구글 로그인 화면으로 이동한다. 마치면 사용자 웹으로 돌아온다. 취소하면 주소에 error가 붙어 돌아온다. 네이버 로그인은 개발 중 상태라서 미리 등록한 아이디만 쓸 수 있다.',
  [('provider', S, 'O', 'kakao, custom:naver, google'), ('redirect_to', S, 'O', '로그인한 뒤 돌아올 주소')], [('access_token, refresh_token', S, 'O', '돌아온 주소 뒤에 붙어 옴')],
  '/auth/v1/authorize\n  ?provider=kakao\n  &redirect_to=사용자 웹 주소', '로그인 화면으로 이동 (302)', []),
 ('D-04', '열린 클래스 목록 받기', 'GET', '/rest/v1/classes', USER, '누구나', '공개된 원데이 클래스를 날짜순으로 받는다. 목록과 상세 화면에서 함께 쓴다.',
  [('status', S, 'O', 'eq.published. 공개된 것만'), ('order', S, 'O', 'starts_at. 날짜순')], [('id, title, activity', S, 'O', '클래스 번호, 이름, 소개'), ('starts_at, place', S, '-', '날짜와 시간, 장소'), ('price, capacity', N, '-', '참가비, 정원'), ('detail', O, '-', '신청 상세페이지 글')],
  '/rest/v1/classes\n  ?status=eq.published\n  &select=*\n  &order=starts_at', '[{\n  "id": "gm-c1",\n  "title": "나만의 은반지 만들기",\n  "starts_at": "2026-12-27T05:00:00+00:00",\n  "place": "전수교육관",\n  "price": 40000,\n  "capacity": 8\n}]', []),
 ('D-05', '클래스 신청 인원 받기', 'POST', '/rest/v1/rpc/public_counts', USER, '누구나', '클래스마다 신청한 인원을 받아 남은 자리를 계산한다. 신청한 사람의 이름과 연락처는 나오지 않는다.',
  EMPTY, [('kind', S, 'O', '종류. 클래스는 class'), ('id', S, 'O', '클래스 번호'), ('n', N, 'O', '취소를 뺀 신청 인원')], '{}', '[{\n  "kind": "class",\n  "id": "gm-c1",\n  "n": 3\n}]', []),
 ('D-06', '원데이 클래스 신청하기', 'POST', '/rest/v1/applications', USER, '로그인한 손님', '신청을 ‘새 신청’ 상태로 저장한다. 결제는 하지 않고, 직원이 연락해 확정한다. 정원을 넘으면 DB가 막는다.',
  [('class_id', S, 'O', '클래스 번호'), ME, ('people', N, 'O', '인원 1~10명'), ('name', S, 'O', '이름 1~40자'), ('phone', S, 'O', '연락처 9~20자'), ('message', S, '-', '남길 말 500자까지')], ONLY201,
  '{\n  "class_id": "gm-c1",\n  "user_id": "aaaaaaaa-...",\n  "people": 2,\n  "name": "홍길동",\n  "phone": "010-0000-0000",\n  "message": null\n}', '201 Created', [('400', '정원이 다 참, 글자 수나 인원이 맞지 않음'), OUT, ('403', '공개되지 않은 클래스이거나 다른 사람의 계정 번호')]),
 ('D-07', '클래스 신청 취소하기', 'PATCH', '/rest/v1/applications?id=eq.{신청 번호}', USER, '신청한 손님', '손님이 마이페이지에서 자기 신청을 취소한다. 새 신청, 연락함, 확정 상태일 때만 된다.',
  [('status', S, 'O', 'canceled (취소)')], ONLY204, '{\n  "status": "canceled"\n}', '204 No Content', [OUT, ('403', '취소가 아닌 다른 상태로 바꾸려 함')]),
 ('D-08', '클래스 알림 신청하기', 'POST, DELETE', '/rest/v1/class_alerts', USER, '로그인한 손님', '‘클래스 열리면 알림 받기’를 누르면 저장하고, 다시 누르면 DELETE로 지운다. 알림은 자동으로 가지 않고 직원이 알린다.',
  [('item_id', S, 'O', '종목 번호'), ME], [('-', '-', '-', '내용 없이 상태 코드만 받음')], '{\n  "item_id": "jogakjang",\n  "user_id": "aaaaaaaa-..."\n}', '201 Created', [OUT]),
 ('D-09', '후기 남기기', 'POST', '/rest/v1/reviews', USER, '참여를 마친 손님', '‘참여 완료’가 된 클래스에 후기를 남긴다.',
  [('application_id', S, 'O', '신청 번호'), ME, ('body', S, 'O', '후기 1~300자')], ONLY201, '{\n  "application_id": "bbbbbbbb-...",\n  "user_id": "aaaaaaaa-...",\n  "body": "직접 새겨 보니 즐거웠어요"\n}', '201 Created', [('400', '글자 수가 맞지 않음'), ('403', '참여 완료가 아닌 신청')]),
 ('D-10', '굿즈 목록 받기', 'GET', '/rest/v1/products', '사용자 웹, 전생테스트', '누구나', '굿즈샵에 공개된 상품을 받는다. 목록과 상세 화면에서 함께 쓴다.',
  [('status', S, 'O', 'eq.published. 공개된 것만'), ('order', S, 'O', 'created_at.desc. 최근 것부터')], [('id, title', S, 'O', '상품 번호, 이름'), ('price, list_price', N, '-', '판매가, 할인 전 가격'), ('stock', N, '-', '남은 수량. 비어 있으면 수량을 세지 않음'), ('images', A, 'O', '사진 주소'), ('is_sample', B, 'O', '견본인지. 견본은 주문할 수 없음')],
  '/rest/v1/products\n  ?status=eq.published\n  &select=*\n  &order=created_at.desc', '[{\n  "id": "gm-p1",\n  "title": "단청 책갈피",\n  "price": 12000,\n  "stock": 30,\n  "images": ["https://example.com/a.jpg"],\n  "is_sample": false\n}]', []),
 ('D-11', '굿즈 주문하기', 'POST', '/rest/v1/orders', USER, '로그인한 손님', '주문을 먼저 저장하고 결제창을 연다. 금액은 화면이 보내지 않고 DB가 상품 가격으로 정한다. 재고도 이때 줄어든다.',
  [('product_id', S, 'O', '상품 번호'), ME, ('qty', N, 'O', '수량 1~10개'), ('receiver, phone', S, 'O', '받는 사람, 연락처'), ('zipcode, address', S, 'O', '우편번호, 주소'), ('memo', S, '-', '배송 메모 200자까지'), ('option_label', S, '-', '고른 구성. 구성이 있는 상품은 필수'), ('engrave_text', S, '-', '새길 글 8자까지'), ('option_agreed', B, '-', '각인 안내에 동의했는지')],
  [('id', S, 'O', '주문 번호'), ('amount', N, 'O', 'DB가 정한 상품 금액. 배송비는 뺀 값'), ('status', S, 'O', 'ordered (새 주문)')],
  '{\n  "product_id": "gm-p1",\n  "user_id": "aaaaaaaa-...",\n  "qty": 1,\n  "receiver": "홍길동",\n  "phone": "010-0000-0000",\n  "zipcode": "00000",\n  "address": "대구광역시 예시로 1"\n}', '[{\n  "id": "11111111-...",\n  "amount": 12000,\n  "status": "ordered",\n  "products": { "title": "단청 책갈피" }\n}]',
  [('400', '견본이거나 판매하지 않는 상품, 재고가 부족함, 구성을 고르지 않음, 성인 인증을 하지 않고 술을 주문함'), OUT]),
 ('D-12', '굿즈 주문 취소하기', 'POST', '/rest/v1/rpc/cancel_order', USER, '주문한 손님', '결제하기 전의 주문을 취소하고 재고를 돌려놓는다. 결제창을 닫거나 결제에 실패했을 때도 자동으로 부른다.',
  [('p_id', S, 'O', '주문 번호')], ONLY204, '{\n  "p_id": "11111111-..."\n}', '204 No Content', [('400', '결제한 주문이거나 다른 사람의 주문'), OUT]),
 ('D-13', '문의 남기기', 'POST', '/rest/v1/inquiries', USER, '로그인한 손님', '상품, 배송, 환불, 클래스에 대한 문의를 저장한다.',
  [ME, ('category', S, 'O', 'product 상품, shipping 배송, refund 환불, class 클래스, etc 기타'), ('body', S, 'O', '문의 내용 1~1,000자'), ('order_id', S, '-', '주문에 대한 문의일 때 주문 번호')], ONLY201,
  '{\n  "user_id": "aaaaaaaa-...",\n  "category": "class",\n  "body": "주차할 수 있나요?",\n  "order_id": null\n}', '201 Created', [('400', '글자 수나 종류가 맞지 않음'), OUT, ('403', '다른 사람의 주문 번호')]),
 ('D-14', '내 정보 저장하기', 'POST, PATCH', '/rest/v1/profiles', USER, '로그인한 손님', '처음이면 POST로 만들고, 다음부터는 PATCH로 고친다. 연락처와 주소는 동의했을 때만 저장한다.',
  [('nickname', S, 'O', '닉네임 1~20자'), ('phone', S, '-', '연락처'), ('zipcode, address, address_detail', S, '-', '우편번호, 주소, 상세 주소'), ('agreed_at', S, '-', '개인정보 저장에 동의한 시각')], [('nickname 등', S, 'O', '저장된 내 정보')],
  '{\n  "nickname": "공명이",\n  "phone": null,\n  "zipcode": null,\n  "address": null,\n  "address_detail": null,\n  "agreed_at": null\n}', '[{\n  "user_id": "aaaaaaaa-...",\n  "nickname": "공명이"\n}]', [('400', '글자 수나 형식이 맞지 않음'), OUT]),
 ('D-15', '전생테스트 결과 기록하기', 'POST', '/rest/v1/quiz_logs', '전생테스트', '누구나', '테스트를 마치면 나온 결과만 저장한다. 이름과 연락처는 받지 않는다. 저장하지 못해도 결과 화면은 그대로 보인다.',
  [('result_type', S, 'O', '결과로 나온 종목 번호')], ONLY201, '{\n  "result_type": "jogakjang"\n}', '201 Created', []),
 ('D-16', '직원 역할 확인', 'POST', '/rest/v1/rpc/my_role', '운영 매니저 웹과 서버', '로그인한 사람', '로그인한 사람이 직원인지, 어떤 역할인지 확인한다. 공개된 웹의 서버도 직원용 요청을 받을 때마다 이것으로 확인한다.',
  EMPTY, [('-', S, '-', 'admin 총괄 관리자, manager 운영 매니저, member 공명 테스팅 담당자. 직원이 아니면 null')], '{}', '"manager"', [OUT]),
 ('D-17', '원데이 클래스 올리기', 'POST', '/rest/v1/classes?on_conflict=id', MAN, '직원 전체', '승인한 클래스를 사용자 웹에 공개한다. 같은 번호가 있으면 새 내용으로 고친다. 내릴 때는 PATCH로 status를 draft로 바꾼다.',
  [('id, item_id', S, 'O', '클래스 번호, 종목 번호'), ('title, activity', S, 'O', '이름, 소개'), ('starts_at, place', S, '-', '날짜와 시간, 장소'), ('price, capacity', N, '-', '참가비, 정원'), ('duration_min', N, '-', '걸리는 시간(분)'), ('steps', A, '-', '진행 순서'), ('detail', O, '-', '신청 상세페이지 글'), ('status', S, 'O', 'published (공개)')], [('-', '-', '-', '내용 없이 상태 코드만 받음')],
  '{\n  "id": "gm-c1",\n  "item_id": "jogakjang",\n  "title": "나만의 은반지 만들기",\n  "activity": "은반지에 무늬를 새겨요",\n  "starts_at": "2026-12-27T14:00:00+09:00",\n  "price": 40000,\n  "capacity": 8,\n  "status": "published"\n}', '201 Created\n(이미 있던 클래스를 고치면 200 OK)', [('400', '금액이나 정원이 맞지 않음'), OUT, ('403', '직원이 아님')]),
 ('D-18', '굿즈 올리기', 'POST', '/rest/v1/products?on_conflict=id', MAN, '직원 전체', '굿즈를 굿즈샵에 공개한다. 사진은 D-21로 먼저 올리고 그 주소를 넣는다. 내릴 때는 PATCH로 status를 closed로 바꾼다.',
  [('id, item_id', S, 'O', '상품 번호, 종목 번호'), ('title, description', S, 'O', '이름, 설명'), ('price, stock', N, '-', '가격, 수량'), ('images', A, '-', '사진 주소'), ('is_sample', B, 'O', '견본인지'), ('status', S, 'O', 'published (공개)')], [('updated_at 등', S, '-', '저장된 상품')],
  '{\n  "id": "gm-p1",\n  "item_id": "dancheongjang",\n  "title": "단청 책갈피",\n  "description": "단청 무늬를 담은 책갈피",\n  "price": 12000,\n  "is_sample": false,\n  "status": "published"\n}', '[{\n  "id": "gm-p1",\n  "updated_at": "2026-12-16T03:00:00+00:00"\n}]', [('400', '형식이 맞지 않음'), OUT, ('403', '직원이 아님')]),
 ('D-19', '신청과 주문 상태 바꾸기', 'PATCH', '/rest/v1/applications, /rest/v1/orders', MAN, '직원 전체', '클래스 신청이나 굿즈 주문의 상태를 다음 단계로 바꾼다. 마지막으로 본 시각을 주소에 함께 보내, 다른 직원이 먼저 바꿨으면 덮어쓰지 않는다.',
  [('id, updated_at', S, 'O', '주소에 넣는 번호와, 내가 마지막으로 본 시각'), ('status', S, '-', '신청: contacted 연락함, confirmed 확정, attended 참여 완료, canceled 취소. 주문: paid 결제 확인, preparing 배송 준비, shipped 발송, delivered 배송 완료, canceled 취소, refunded 환불'), ('courier, tracking_no', S, '-', '주문의 택배사와 송장 번호')],
  [('status, updated_at', S, 'O', '바뀐 상태와 시각. 빈 목록이면 다른 직원이 먼저 바꾼 것')], '?id=eq.bbbbbbbb-...\n&updated_at=eq.마지막 시각\n\n{\n  "status": "confirmed"\n}', '[{\n  "id": "bbbbbbbb-...",\n  "status": "confirmed",\n  "updated_at": "2026-12-16T03:00:00+00:00"\n}]', [('400', '정원이나 재고가 부족해 취소를 되돌릴 수 없음'), OUT]),
 ('D-20', '문의에 답하기', 'PATCH', '/rest/v1/inquiries?id=eq.{문의 번호}', MAN, '직원 전체', '답변을 저장하면 손님의 문의 화면에 보인다. 다른 직원이 먼저 답했으면 저장하지 않는다.',
  [('answer', S, 'O', '답변 2,000자까지'), ('answered_at', S, 'O', '답한 시각')], [('answer', S, 'O', '저장된 답변. 빈 목록이면 다른 직원이 먼저 답한 것')],
  '{\n  "answer": "전수교육관 주차장을 이용해 주세요.",\n  "answered_at": "2026-12-16T03:00:00Z"\n}', '[{\n  "id": "cccccccc-...",\n  "answer": "전수교육관 주차장을 이용해 주세요."\n}]', [('400', '답변이 너무 김'), OUT]),
 ('D-21', '사진 올리기', 'POST', '/storage/v1/object/media/{파일 이름}', MAN, '직원 전체', '클래스와 굿즈 사진을 공개 보관함에 올린다. 올린 사진은 /storage/v1/object/public/media/ 뒤에 파일 이름을 붙인 주소로 누구나 볼 수 있다.',
  [('-', 'JPEG 파일', 'O', '사진 파일 그대로. 5MB까지')], [('Key', S, 'O', '저장된 파일 위치')], 'Content-Type: image/jpeg\n\n(사진 파일)', '{\n  "Key": "media/classes/예시.jpg"\n}', [('400', '파일이 너무 크거나 받을 수 없는 종류, 올릴 권한이 없음')]),
 ('D-22', '카드뉴스를 사용자 웹에 공개하기', 'POST', '/rest/v1/contents?on_conflict=id', MAN, '직원 전체', '게시 승인한 카드뉴스를 저장한다. 사용자 웹은 published_posts 함수로 공개된 것만 읽는다. 인스타그램에는 M-12부터 M-15까지로 따로 올린다.',
  [('id', S, 'O', '카드뉴스 번호 (UUID)'), ('kind', S, 'O', 'carousel (여러 장)'), ('status', S, 'O', 'published (공개). 내릴 때는 draft'), ('body', O, 'O', '제목, 카드별 글, 본문, 해시태그')], [('-', '-', '-', '내용 없이 상태 코드만 받음')],
  '{\n  "id": "dddddddd-...",\n  "kind": "carousel",\n  "status": "published",\n  "body": {\n    "type": "class",\n    "title": "은반지 클래스",\n    "slides": [{ "h": "제목", "t": "내용" }],\n    "post": "본문",\n    "tags": ["공명"]\n  }\n}', '201 Created', [OUT, ('403', '직원이 아님')]),
]

# 명세를 따로 쓰지 않는 호출: (부르는 곳, METHOD, 주소, 하는 일)
DB_SIMPLE = [
 (USER, 'GET', ['heritage_steps'], '종목별 만드는 과정 받기'), (USER, 'GET', ['policies'], '약관과 환불 안내 글 받기'),
 (USER, 'GET', ['applications', 'orders', 'reviews'], '마이페이지의 내 신청, 주문, 후기 받기'), (USER, 'GET', ['inquiries', 'profiles'], '내 문의와 답변, 내 정보 받기'),
 (USER, 'GET', ['adult_verifications'], '성인 인증을 했는지 확인'), (USER, 'GET', ['class_alerts'], '내가 알림을 신청한 종목 받기'), (USER, 'POST', ['rpc/published_posts'], '공개된 카드뉴스 받기'),
 (USER, 'GET, PUT', ['/auth/v1/user'], '로그인 확인, 비밀번호 바꾸기'), (USER, 'POST', ['/auth/v1/recover'], '비밀번호를 다시 정하는 메일 보내기'), (USER, 'GET', ['/auth/v1/settings'], '쓸 수 있는 간편 로그인 확인'),
 ('전생테스트', 'GET', ['quiz_types', 'quiz_questions'], '결과 7가지와 문항 6개 받기'), ('전생테스트', 'POST', ['share_logs'], '결과를 공유한 기록 저장'),
 ('두 웹', 'POST', ['rpc/class_alert_counts'], '종목별 알림 신청 수 받기'),
 (MAN, 'GET', ['classes', 'products', 'contents'], '올린 클래스와 굿즈의 현재 상태 확인'), (MAN, 'GET', ['orders', 'applications', 'inquiries'], '답할 주문, 신청, 문의 받기'),
 (MAN, 'GET', ['quiz_logs', 'share_logs'], '전생테스트 참여와 공유 통계 받기'), (MAN, 'GET', ['quiz_types', 'quiz_questions', 'policies', 'oneday_costs'], '테스트 내용, 규정, 클래스 비용 받기'),
 (MAN, 'GET, POST', ['manager_items'], '직원끼리 함께 보는 할 일과 초안'), (MAN, 'GET, POST', ['page_templates'], '상세페이지 양식 (저장은 총괄 관리자만)'),
 (MAN, 'GET, POST', ['activity_log'], '활동 기록 (보기는 총괄 관리자만)'), (MAN, '4가지 모두', ['ulimi_messages'], '울림이와 나눈 대화'),
 (MAN, 'GET', ['staff'], '로그인한 직원의 이름 받기'), (MAN, 'PUT', ['/auth/v1/user'], '직원이 자기 비밀번호 바꾸기'),
]

# 화면이 아니라 서버가 부르는 Supabase: (부르는 API, METHOD, 주소, 하는 일)
DB_SERVER = [
 ('U-02, U-03', 'GET', ['/auth/v1/user'], '요청한 손님이 누구인지 확인'),
 ('U-02', 'GET, PATCH', ['orders'], '주문 금액을 확인하고 결제 상태 저장'), ('U-03', 'POST', ['adult_verifications'], '성인 인증을 마친 기록 저장'),
 ('M-01', 'GET', ['heritage_items', 'heritage_steps', 'products'], 'AI가 쓸 종목, 만드는 과정, 문양의 근거 받기'),
 ('M-01', 'GET', ['ref_cases', 'ref_benchmarks'], 'AI가 참고할 사례와 가격 받기'),
 ('M-06', 'GET, POST, DELETE', ['staff'], '직원 목록 받기, 더하기, 빼기'), ('M-06', 'GET, POST, PUT', ['/auth/v1/admin/users'], '직원 계정을 만들고 비밀번호 정하기'),
 ('U-04, M-08 ~ M-15', '4가지 모두', ['sns_account'], '연결된 인스타그램 계정과 토큰 관리'),
 ('M-12, M-15, M-16', 'POST, DELETE', ['/storage/v1/object/sns-temp'], '인스타그램에 올릴 이미지를 잠시 두고 지우기'),
]

SDK = '화면 도구'
EXT = [
 ('X-01', 'PortOne 결제창', '사용자 웹 화면', SDK, 'cdn.portone.io /v2/browser-sdk.js', '결제 번호, 상품 이름, 금액, 주문자', '결제 결과', '공개 값'),
 ('X-02', 'PortOne 결제 조회', 'U-02', 'GET', 'api.portone.io /payments/{결제 번호}', '결제 번호', '상태, 금액, 상점 번호', 'PORTONE_API_SECRET'),
 ('X-03', 'PortOne 본인인증 창', '사용자 웹 화면', SDK, 'cdn.portone.io /v2/browser-sdk.js', '인증 번호', '인증 결과', '공개 값'),
 ('X-04', 'PortOne 본인인증 조회', 'U-03', 'GET', 'api.portone.io /identity-verifications/{인증 번호}', '인증 번호', '상태, 인증 시각, 생년월일', 'PORTONE_API_SECRET'),
 ('X-05', '카카오, 네이버, 구글 로그인', 'D-03', '화면 이동', '각 회사의 로그인 화면', '로그인 요청', '계정 정보', 'Supabase에 보관'),
 ('X-06', '인스타그램 계정 연결', 'M-09, M-10', 'GET', 'www.facebook.com /dialog/oauth, graph.facebook.com /v27.0', '앱 번호, 서명', '접속 토큰, 계정 이름', 'IG_APP_ID, IG_APP_SECRET, IG_CONFIG_ID'),
 ('X-07', '인스타그램 게시', 'M-12 ~ M-15', 'GET, POST', 'graph.facebook.com /v27.0/{계정}/media, /media_publish', '이미지 주소, 본문', '처리 상태, 게시물 주소', '저장한 접속 토큰'),
 ('X-08', '인스타그램 게시물 조회', 'U-04', 'GET', 'graph.facebook.com /v27.0/{계정}/media', '받을 칸, 개수', '게시물 주소, 사진, 글', '저장한 접속 토큰'),
 ('X-09', 'Gemini', 'M-01', 'POST', 'generativelanguage.googleapis.com /v1beta/models/{모델} :generateContent', '지시문, 직원이 넣은 값', '정해진 형식의 글', 'GEMINI_API_KEY'),
 ('X-10', 'Groq', 'M-01', 'POST', 'api.groq.com /openai/v1/chat/completions', '지시문, 직원이 넣은 값', '정해진 형식의 글', 'GROQ_API_KEY'),
 ('X-11', 'Cloudflare Workers AI', 'M-02', 'POST', 'api.cloudflare.com /client/v4/accounts/{계정} /ai/run/{모델}', '정해 둔 그림 설명', '그림 1장', 'CF_ACCOUNT_ID, CF_API_TOKEN'),
 ('X-12', '국가유산청', 'M-01', 'GET', 'www.khs.go.kr /cha/SearchKindOpenapiList.do, /cha/SearchKindOpenapiDt.do', '종목 이름', '종목 설명 (XML)', '필요 없음'),
 ('X-13', '위키백과', 'M-01', 'GET', 'ko.wikipedia.org /w/api.php', '문양 이름', '문양 설명', '필요 없음'),
 ('X-14', 'Daum 우편번호', '사용자 웹 화면', SDK, 't1.daumcdn.net /mapjsapi/…/ postcode.v2.js', '손님이 검색한 주소', '우편번호, 주소', '필요 없음'),
 ('X-15', 'Google 번역', '사용자 웹 화면', SDK, 'translate.google.com /translate_a/element.js', '화면의 글', '영어, 일본어, 중국어 글', '필요 없음'),
 ('X-16', '유튜브', '사용자 웹 화면', SDK, 'www.youtube.com /iframe_api', '영상 번호, 시작 위치', '재생할 영상', '필요 없음'),
]

FLOWS = [
 ('원데이 클래스 신청', [('D-04, D-05', '손님이 클래스와 남은 자리를 본다'), ('D-02 또는 D-03', '손님이 로그인한다'), ('D-06', '신청을 저장한다. 정원을 넘으면 여기서 막힌다'), ('D-19', '직원이 접수를 알리면 ‘연락함’, 보유자의 확인을 받으면 ‘확정’으로 바꾼다'), ('D-09', '참여를 마친 손님이 후기를 남긴다')],
  '클래스 온라인 결제는 예정 기능이다. 지금 웹은 신청 후 담당자가 연락해 확정한다.'),
 ('굿즈 주문과 카드 결제', [('D-11', '주문을 저장하고 DB가 정한 금액을 받는다'), ('X-01', '손님이 PortOne 결제창에서 카드로 결제한다'), ('U-02', '화면이 주문 번호만 서버에 보낸다'), ('X-02', '서버가 PortOne에 실제 결제 금액을 묻는다'), ('U-02', '금액이 같으면 주문을 ‘결제 확인’으로 바꾼다')],
  '결제창을 닫거나 결제에 실패하면 D-12로 주문을 취소하고 재고를 돌려놓는다. 견본 상품은 주문서까지만 볼 수 있고 주문은 저장하지 않는다.'),
 ('카드뉴스를 만들어 인스타그램에 올리기', [('M-01', 'AI가 카드별 글과 본문을 쓰고 사실을 확인한다'), ('D-22', '직원이 게시를 승인하면 사용자 웹에 공개한다'), ('M-08', '연결된 인스타그램 계정을 확인한다'), ('M-12', '카드를 한 장씩 올린다'), ('M-13', '이미지 처리가 끝날 때까지 5초마다 묻는다'), ('M-14', '두 장 이상이면 한 게시물로 묶고, M-13으로 다시 확인한다'), ('M-15', '게시하고 게시물 주소를 받는다')],
  '원데이 클래스와 굿즈 카드뉴스는 만들 때마다 무형유산 보유자의 확인을 받은 뒤 게시를 승인한다. 중간에 실패하면 M-16으로 임시 이미지를 지운다.'),
]
