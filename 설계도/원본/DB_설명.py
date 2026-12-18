"""DB 설계도에 들어가는 설명. 칸 이름·타입·필수·키는 DB_구조.json 에서 가져오고, 여기에는 사람이 쓴 뜻만 둔다.
표 하나: (한글 이름, 하는 일, 쓰는 웹, {칸: 뜻})"""

U, M, B = '사용자 웹', '운영 매니저 웹', '두 웹'
CREATED, UPDATED = '만든 때', '마지막으로 고친 때'

GROUPS = [
    ('무형유산 종목', ['heritage_items', 'heritage_steps']),
    ('원데이 클래스', ['classes', 'applications', 'reviews', 'class_alerts', 'oneday_costs']),
    ('굿즈와 문의', ['products', 'orders', 'inquiries', 'adult_verifications']),
    ('회원과 직원', ['profiles', 'staff', 'activity_log']),
    ('전생테스트', ['quiz_types', 'quiz_questions', 'quiz_logs', 'share_logs']),
    ('홍보와 운영', ['contents', 'manager_items', 'page_templates', 'sns_account', 'ulimi_messages', 'ref_benchmarks', 'ref_cases', 'policies']),
]

T = {
'heritage_items': ('무형유산 종목', '7종목의 소개, 무형유산 보유자, 사진과 출처를 저장한다. 클래스, 굿즈, 전생테스트가 모두 이 표의 종목을 가리킨다.', M, {
    'id': '종목 구분값. 예: jogakjang(조각장)', 'name': '종목 이름. 같은 이름을 두 번 넣을 수 없음', 'level': '지정 구분. national 국가무형유산, daegu 대구광역시 무형유산',
    'daegu_no': '대구광역시 무형유산 지정 번호', 'national_no': '국가무형유산 종목 번호', 'designated_year': '지정된 해', 'district': '활동 지역(구·군)',
    'summary': '한 줄 소개', 'image_path': '대표 사진 위치', 'image_license': '대표 사진의 공공누리 유형', 'sort_order': '화면에 보이는 순서',
    'detail_title': '소개 화면의 제목', 'description': '소개 글', 'image_caption': '대표 사진 설명', 'image_credit': '대표 사진 출처 이름', 'image_source_url': '대표 사진 원본 주소',
    'motif_image_path': '문양 사진 위치', 'motif_image_caption': '문양 사진 설명', 'motif_image_credit': '문양 사진 출처 이름', 'motif_image_source_url': '문양 사진 원본 주소', 'motif_image_license': '문양 사진의 이용 조건',
    'holder_name': '보유자 이름', 'holder_story': '보유자가 걸어온 길', 'work_example': '대표 작품 설명', 'work_example_image_path': '작품 사진 위치', 'work_example_image_caption': '작품 사진 설명',
    'work_example_image_credit': '작품 사진 출처 이름', 'work_example_image_source_url': '작품 사진 원본 주소', 'work_example_image_license': '작품 사진의 이용 조건', 'source_links': '소개 글의 근거 자료 목록',
    'video_url': '소개 영상 주소', 'video_label': '영상 제목', 'image_alt': '사진을 볼 수 없는 사람에게 읽어 주는 설명', 'motif_name': '대표 문양 이름', 'motif_meaning': '문양의 뜻', 'motif_source_url': '문양 뜻의 근거 주소',
    'status_note': '종목의 현재 상태 안내. 예: 하향주 재개 준비', 'is_sellable': '클래스와 굿즈 판매를 열지 여부'}),
'heritage_steps': ('만드는 과정', '종목마다 작품을 만드는 순서를 한 단계씩 저장한다. 종목과 단계 번호를 합쳐 한 줄을 구분한다.', B, {
    'item_id': '어느 종목의 과정인지', 'step_no': '몇 번째 단계인지', 'easy_title': '쉬운 말로 쓴 단계 이름. 예: 밑그림 그리기', 'term': '전통 용어. 예: 출초', 'body': '단계 설명',
    'image_path': '단계 사진 위치', 'image_alt': '사진을 볼 수 없는 사람에게 읽어 주는 설명', 'image_credit': '사진 출처 이름', 'image_source_url': '사진 원본 주소', 'image_license': '사진의 이용 조건', 'video_url': '단계 영상 주소', 'video_label': '영상 제목'}),
'classes': ('원데이 클래스', '클래스를 날짜별로 한 줄씩 저장한다. 같은 클래스를 다른 날에 또 열면 새 줄이 생긴다.', B, {
    'id': '클래스 구분값', 'item_id': '어느 종목의 클래스인지', 'title': '클래스 이름', 'activity': '무엇을 하는 클래스인지 알리는 소개', 'takeaway': '손님이 가져가는 완성품',
    'starts_at': '시작하는 날짜와 시간', 'duration_min': '걸리는 시간(분)', 'place': '여는 장소', 'price': '1인 참가비(원). 무료면 0', 'capacity': '정원(명)', 'seed_count': '시연용으로 미리 넣은 신청 인원. 정원을 셀 때 함께 셈',
    'note': '준비물, 안전, 환불 안내', 'status': '게시 상태. draft 초안, manager_check 매니저 확인, holder_check 보유자 확인, published 게시, closed 마감', 'published_at': '게시한 때. 게시하면 자동으로 적힘',
    'created_at': CREATED, 'updated_at': UPDATED, 'source_url': '내용의 근거 주소', 'level': '난이도. 예: 입문', 'target': '참여 대상. 예: 성인(만 19세 이상)', 'min_people': '클래스를 여는 최소 인원',
    'steps': '클래스 진행 순서', 'tools': '쓰는 도구', 'materials': '주최 측이 준비하는 재료', 'detail': '신청 상세페이지 내용과 사진'}),
'applications': ('클래스 신청', '손님이 원데이 클래스를 신청한 내용과 처리 상태를 저장한다.', B, {
    'id': '신청 구분값', 'class_id': '신청한 클래스', 'user_id': '신청한 회원. 탈퇴하면 빈 값이 됨', 'name': '신청자 이름', 'phone': '일정 안내를 받을 연락처', 'people': '참여 인원. 1~10명', 'message': '신청자가 남긴 말. 500자까지',
    'status': '처리 상태. applied 새 신청, contacted 연락함, confirmed 확정, attended 참여 완료, canceled 취소', 'is_demo': '시연용 신청인지 여부', 'created_at': '신청한 때', 'updated_at': UPDATED}),
'reviews': ('클래스 후기', '클래스에 다녀온 손님의 후기를 저장한다. 신청 한 건에 후기 하나만 쓸 수 있다.', U, {
    'id': '후기 구분값', 'application_id': '어느 신청의 후기인지. 참여 완료된 신청만 가능', 'user_id': '후기를 쓴 회원', 'body': '후기 글. 300자까지', 'created_at': '후기를 쓴 때'}),
'class_alerts': ('클래스 알림 신청', '열린 클래스가 없는 종목에 ‘클래스 열리면 알림 받기’를 누른 회원을 저장한다. 다음에 열 클래스를 고르는 근거가 된다.', U, {
    'id': '알림 신청 구분값', 'item_id': '알림을 받고 싶은 종목', 'user_id': '알림을 신청한 회원. 한 종목에 한 번만 신청 가능', 'created_at': '알림을 신청한 때'}),
'oneday_costs': ('클래스 비용', '클래스를 열 때 드는 재료비와 회당 비용을 저장한다. 개설 기획안의 정산 계산에 쓴다.', M, {
    'id': '비용 구분값. 예: oc-001', 'item_id': '어느 종목의 비용인지. 비어 있으면 모든 종목 공통', 'template_id': '어느 클래스 양식의 비용인지. 비어 있으면 종목 공통', 'scope': '계산 단위. per_person 1인당, per_session 1회당',
    'name': '비용 이름', 'amount': '계산에 쓰는 금액(원). 범위가 있으면 중간값', 'amount_low': '가장 낮은 금액(원)', 'amount_high': '가장 높은 금액(원)', 'qty_note': '1인 사용량', 'vendor': '파는 곳',
    'is_estimate': '계산으로 추정한 값인지 여부', 'basis': '금액의 근거', 'source_url': '근거 주소', 'check_status': '근거 확인 상태. 원문 확인, 미검증', 'note': '참고할 점', 'updated_at': UPDATED}),
'products': ('굿즈', '굿즈의 판매 정보와 상세페이지 내용을 저장한다. 값이 여러 개인 내용은 목록(jsonb)으로 한 칸에 담는다.', B, {
    'id': '굿즈 구분값', 'item_id': '어느 종목의 굿즈인지', 'title': '굿즈 이름. 60자까지', 'description': '굿즈 설명. 2,000자까지', 'price': '판매 가격(원). 비어 있으면 주문할 수 없음', 'images': '굿즈 사진 위치 목록',
    'is_sample': '견본인지 여부. 견본은 주문할 수 없음', 'status': '판매 상태. draft 초안, manager_check 매니저 확인, holder_check 보유자 확인, published 판매 중, closed 마감', 'published_at': '판매를 시작한 때. 자동으로 적힘', 'created_at': CREATED, 'updated_at': UPDATED,
    'subtitle': '이름 아래 한 줄 소개', 'hook': '상세페이지 첫 부분의 공감 글', 'product_type': '굿즈 종류. 전자, 조명, 금속, 술, 잡화', 'list_price': '할인하기 전 가격(원)', 'options': '고를 수 있는 구성과 추가 금액', 'stock_limit': '한정 판매 수량',
    'ship_fee': '배송비(원)', 'ship_type': '배송 방식. 재고, 주문 제작', 'lead_days': '보내기까지 걸리는 날 수', 'size_image': '크기를 보여 주는 그림 위치', 'intro_scene': '옛 쓰임을 떠올리게 하는 글', 'story_tradition': '전통의 의미를 알리는 글', 'story_maker': '만든 사람의 이야기',
    'motifs': '담긴 문양과 뜻', 'selling_points': '굿즈의 장점', 'process_steps': '만드는 순서', 'use_scenes': '쓰는 장면', 'recommend_for': '추천하는 사람', 'faq': '자주 묻는 질문과 답', 'product_details': '부분별 설명',
    'size': '크기', 'weight_g': '무게(g)', 'materials': '소재', 'package_items': '상자에 담기는 것', 'install_steps': '설치하거나 쓰는 방법', 'care': '관리 방법', 'maker': '만든 곳과 사람', 'origin_country': '만든 나라', 'warranty': '보증과 수리 안내', 'shipping_info': '배송 안내',
    'notice': '사기 전에 알아 둘 점', 'specs': '항목별 제품 정보', 'stock': '남은 수량. 비어 있으면 수량을 세지 않음', 'maker_photo': '만든 사람 사진 위치', 'maker_photo_credit': '만든 사람 사진의 출처', 'full_name': '줄이지 않은 굿즈 이름', 'box_contents': '구성품별 수량과 설명', 'page_extra': '상세페이지 칸의 제목과 추가 사진'}),
'orders': ('굿즈 주문', '손님의 굿즈 주문, 배송지, 결제 상태를 저장한다. 카드 번호는 저장하지 않는다.', B, {
    'id': '주문 구분값', 'user_id': '주문한 회원. 탈퇴하면 빈 값이 됨', 'product_id': '주문한 굿즈', 'qty': '주문 수량. 1~10개', 'unit_price': '1개 가격(원). 주문할 때 DB가 정함', 'amount': '굿즈 금액(원). 1개 가격 × 수량. 배송비는 빠져 있음',
    'receiver': '받는 사람 이름', 'phone': '받는 사람 연락처', 'zipcode': '우편번호', 'address': '배송 주소', 'memo': '배송 메모. 200자까지',
    'status': '주문 상태. ordered 새 주문, paid 결제 확인, preparing 배송 준비, shipped 발송, delivered 배송 완료, canceled 취소, refunded 환불', 'payment_ref': 'PortOne 결제 번호', 'paid_at': '결제를 확인한 때', 'courier': '택배사', 'tracking_no': '운송장 번호',
    'created_at': '주문한 때', 'updated_at': UPDATED, 'option_label': '고른 구성 이름', 'engrave_text': '새길 글자. 8자까지', 'option_agreed': '각인 안내에 동의했는지 여부', 'option_extra': '구성에 따른 추가 금액(원)'}),
'inquiries': ('문의', '손님이 남긴 질문과 직원의 답을 저장한다.', B, {
    'id': '문의 구분값', 'user_id': '문의한 회원. 탈퇴하면 빈 값이 됨', 'order_id': '어느 주문에 대한 문의인지. 없을 수 있음', 'category': '문의 종류. product 상품, shipping 배송, refund 환불·취소, class 원데이 클래스, etc 기타', 'body': '문의 글. 1,000자까지', 'answer': '직원의 답. 2,000자까지', 'answered_at': '답한 때', 'created_at': '문의한 때'}),
'adult_verifications': ('성인 인증', '술을 주문하려는 회원이 성인 인증을 마쳤는지 저장한다. 생년월일은 저장하지 않는다.', U, {
    'user_id': '인증한 회원. 한 회원에 한 줄', 'verification_id': 'PortOne 인증 번호. 같은 번호를 두 번 쓸 수 없음', 'verified_at': '인증한 때. 365일이 지나면 다시 인증해야 함'}),
'profiles': ('회원 정보', '손님의 별명과 배송지를 저장한다. 이메일과 비밀번호는 로그인 서비스(Supabase Auth)가 따로 보관한다.', U, {
    'user_id': '어느 회원의 정보인지. 한 회원에 한 줄', 'nickname': '화면에 보이는 별명. 20자까지', 'created_at': CREATED, 'phone': '연락처', 'zipcode': '우편번호 5자리', 'address': '기본 주소', 'address_detail': '상세 주소', 'agreed_at': '약관에 동의한 때', 'updated_at': UPDATED}),
'staff': ('직원', '운영 매니저 웹에 들어올 수 있는 사람과 역할을 저장한다. 이 표에 없으면 직원 기능을 쓸 수 없다.', M, {
    'user_id': '어느 계정이 직원인지', 'name': '직원 이름', 'role': '역할. admin 총괄 관리자, manager 운영 매니저, member 공명 테스팅 담당자', 'created_at': '직원으로 더한 때'}),
'activity_log': ('활동 기록', '직원이 언제 무엇을 바꿨는지 저장한다. 문제가 생겼을 때 총괄 관리자가 확인한다.', M, {
    'id': '기록 번호', 'user_id': '어느 직원이 했는지', 'name': '기록할 때의 직원 이름', 'role': '기록할 때의 역할', 'kind': '기록 종류. login 로그인, logout 로그아웃, change 변경, conflict 동시에 고침, error 오류', 'ref': '바꾼 대상. 예: order:주문 구분값', 'summary': '무엇을 했는지 한 줄로 적은 글', 'cid': '같은 작업을 묶는 값', 'created_at': '기록한 때'}),
'quiz_types': ('전생테스트 결과', '전생테스트의 결과 7가지를 저장한다. 종목 하나에 결과 하나가 연결된다.', B, {
    'id': '결과로 나오는 종목. 종목 구분값과 같음', 'ord': '순서. 점수가 같으면 앞 순서가 결과로 나옴', 'craft': '결과에 보이는 종목 이름', 'level_name': '국가 또는 대구시 지정 표시', 'modifier': '성격을 나타내는 말. 예: 맡기면 끝까지 하는 믿을맨', 'image': '결과 그림 위치', 'description': '결과 설명', 'lucky_color': '행운의 색', 'lucky_item': '행운의 물건',
    'story': '종목의 작업 장면을 그린 글', 'hook': '종목 소개로 이어 주는 질문', 'holders': '지금 활동하는 보유자 수', 'holder_label': '보유자 수 대신 보일 글', 'holders_source': '보유자 수의 근거', 'intro_only': '굿즈 없이 소개만 보일지 여부', 'goods_story': '굿즈로 이어 주는 한 줄', 'updated_at': UPDATED}),
'quiz_questions': ('전생테스트 문항', '전생테스트 질문 6개와 보기를 저장한다.', B, {
    'ord': '몇 번째 문항인지', 'question': '질문 글', 'mid': '문항 사이에 보여 주는 글', 'options': '보기 글과 점수를 받는 종목. 주 종목 2점, 보조 종목 1점', 'updated_at': UPDATED}),
'quiz_logs': ('전생테스트 참여 기록', '테스트 결과를 이름 없이 저장한다. 참여 수와 많이 나온 결과를 세는 데 쓴다.', B, {
    'id': '기록 번호', 'result_type': '결과로 나온 종목', 'created_at': '테스트를 마친 때', 'known_items': '참여자가 이미 알고 있다고 고른 종목'}),
'share_logs': ('결과 공유 기록', '전생테스트 결과를 공유한 횟수를 이름 없이 저장한다. 굿즈 찜은 이 표가 아니라 손님의 브라우저에 저장한다.', B, {
    'id': '기록 번호', 'kind': '행동 종류. share 결과 공유. 지금 웹은 이 값만 저장함. 쓰지 않는 값: card 이미지 저장, ai_story AI 이야기, like 굿즈 찜', 'item_id': '결과로 나온 종목', 'product_id': '찜한 굿즈를 적으려던 칸. 지금은 쓰지 않음', 'channel': '공유 방법. native 휴대폰 공유 창, copy 주소 복사', 'created_at': '행동한 때'}),
'contents': ('게시한 홍보물', '게시 승인된 카드뉴스와 글을 저장한다. 사용자 웹에는 이 표의 게시된 홍보물만 보인다.', B, {
    'id': '홍보물 구분값', 'request_id': '보유자 요청과의 연결. 옛 표를 가리키며 지금은 쓰지 않음', 'kind': '홍보물 종류. carousel 카드뉴스, post 글, class_plan 클래스 기획안, funding_plan 옛 펀딩 기획안', 'body': '홍보물의 글과 이미지 정보', 'checks': '사실 확인 결과', 'status': '게시 상태. draft 초안, manager_check 매니저 확인, holder_check 보유자 확인, published 게시', 'created_at': CREATED, 'updated_at': UPDATED}),
'manager_items': ('직원 공동 작업', '직원들이 함께 보는 할 일과 만들고 있는 초안을 저장한다. 다른 컴퓨터에서 이어서 일할 수 있게 한다.', M, {
    'kind': '항목 종류. task 할 일, content 홍보물과 기획안 초안, class 클래스 정보, product 굿즈 정보', 'id': '항목 구분값. 종류와 합쳐 한 줄을 구분', 'body': '화면에 보이는 항목 내용', 'deleted': '지운 항목인지 여부. 다른 컴퓨터에서도 지워지게 줄은 남겨 둠', 'updated_at': UPDATED, 'updated_by': '마지막으로 고친 직원'}),
'page_templates': ('상세페이지 양식', 'AI가 상세페이지 글을 쓸 때 따르는 양식을 저장한다. 총괄 관리자만 고친다.', M, {
    'kind': '양식 종류. goods 굿즈, class 클래스', 'body': '양식 글. 20,000자까지', 'updated_at': UPDATED, 'updated_by': '마지막으로 고친 직원'}),
'sns_account': ('인스타그램 연결', '카드뉴스를 올릴 인스타그램 계정의 연결 정보를 저장한다. 브라우저에서는 읽을 수 없고 서버만 읽는다.', B, {
    'id': '항상 1. 계정 하나만 연결', 'mode': '연결 방식. instagram 인스타그램 로그인, unified 통합 로그인', 'account_id': '인스타그램 계정 번호', 'username': '인스타그램 계정 이름', 'token': '게시할 때 쓰는 접속 토큰. 암호화해서 저장', 'expires_at': '토큰이 끝나는 때(숫자로 저장)', 'refreshed_at': '토큰을 새로 받은 때(숫자로 저장)', 'needs_reconnect': '다시 연결해야 하는지 여부', 'connected_by': '계정을 연결한 직원', 'updated_at': UPDATED}),
'ulimi_messages': ('울림이 대화', '직원이 도움 봇 울림이와 나눈 대화를 저장한다. 90일이 지난 대화는 자동으로 지운다.', M, {
    'id': '대화 번호', 'user_id': '대화한 직원', 'thread_id': '이어진 대화를 묶는 값', 'role': '말한 쪽. me 직원, bot 울림이', 'text': '대화 글. 2,000자까지', 'screen': '질문할 때 보던 화면', 'go': '울림이가 안내한 화면', 'via': '답을 만든 방법. AI 이름 또는 기본 안내', 'helpful': '도움이 됐는지 직원이 고른 값', 'feedback': '도움이 안 됐을 때 남긴 의견. 300자까지', 'created_at': '말한 때'}),
'ref_benchmarks': ('가격과 운영 참고값', '다른 클래스, 굿즈, 플랫폼의 가격과 시간, 정원을 저장한다. AI가 초안을 쓸 때 참고한다.', M, {
    'id': '참고값 구분값. 예: b-001', 'kind': '종류. class 클래스, goods 굿즈, platform 플랫폼', 'name': '사례, 상품, 플랫폼 이름', 'field': '분야. 예: 전통공예', 'region': '지역', 'price_min': '가장 낮은 가격(원)', 'price_max': '가장 높은 가격(원)', 'duration_min': '걸리는 시간(분)', 'capacity': '회당 인원(명)', 'fee_rate': '수수료율(%)',
    'takeaway': '완성품 또는 구성', 'basis': '가격의 기준 시점과 조건', 'source_url': '근거 주소', 'check_status': '근거 확인 상태. 원문 확인, 미검증', 'note': '참고할 점', 'updated_at': UPDATED, 'item_id': '관련 종목', 'tier': '조사할 때 나눈 사례 갈래. A~G', 'org': '운영하는 곳', 'instructor': '강사 구분', 'format': '운영 방식. 예: 행사, 상설유료', 'target_age': '참여 나이', 'use_for': '추천값 계산에 쓸 항목', 'unverified': '원문을 다시 확인해야 하는 항목'}),
'ref_cases': ('참고 사례', '무형유산 체험과 홍보의 국내외 사례를 저장한다. AI가 초안을 쓸 때 참고한다.', M, {
    'id': '사례 구분값. 예: r-001', 'case_code': '조사 문서의 사례 번호', 'name': '사례 이름', 'scope': '범위. 국내 오프라인, 국내 온라인, 해외, 소규모·지역', 'region': '지역', 'form': '형태. 예: 체험, 굿즈, 공연', 'what': '무엇을 했는지', 'result': '성과', 'pattern': '여러 사례에서 반복된 성공 방식', 'year': '진행한 해', 'source_url': '근거 주소', 'check_status': '근거 확인 상태. 원문 확인, 미검증', 'note': '참고할 점', 'updated_at': UPDATED}),
'policies': ('약관과 규정', '개인정보, 환불 같은 안내 글과 근거를 저장한다. 두 웹이 같은 글을 보여 준다.', B, {
    'id': '규정 구분값. 예: refund_class(클래스 환불)', 'title': '규정 제목', 'screen_text': '화면에 보이는 글', 'conclusion': '한 줄 결론', 'legal_basis': '근거 법 조항', 'source_url': '근거 주소', 'checked_at': '근거를 확인한 날', 'check_status': '근거 확인 상태. 원문 확인, 추정, 시연용 가상 값, 못 찾음', 'applies_to': '적용하는 곳. 주문, 신청, 굿즈', 'updated_at': UPDATED}),
}

# 2장 목록에 쓰는 한 줄 설명
SHORT = {
    'heritage_items': '7종목의 소개, 보유자, 사진', 'heritage_steps': '종목별 작품을 만드는 순서', 'classes': '날짜별로 여는 클래스', 'applications': '클래스 신청과 처리 상태', 'reviews': '클래스에 다녀온 후기', 'class_alerts': '클래스 열리면 알림 받기', 'oneday_costs': '클래스를 열 때 드는 비용',
    'products': '굿즈 판매 정보와 상세페이지', 'orders': '굿즈 주문, 배송지, 결제 상태', 'inquiries': '손님의 질문과 직원의 답', 'adult_verifications': '술 주문에 필요한 인증 결과', 'profiles': '손님의 별명과 배송지', 'staff': '직원 이름과 역할', 'activity_log': '직원이 무엇을 바꿨는지 기록',
    'quiz_types': '테스트 결과 7가지', 'quiz_questions': '테스트 질문 6개와 보기', 'quiz_logs': '나온 결과. 이름은 저장 안 함', 'share_logs': '전생테스트 결과를 공유한 횟수', 'contents': '게시한 카드뉴스와 글', 'manager_items': '함께 보는 할 일과 초안', 'page_templates': 'AI가 따르는 상세페이지 양식', 'sns_account': '카드뉴스를 올릴 계정 정보',
    'ulimi_messages': '도움 봇과 나눈 대화', 'ref_benchmarks': '다른 클래스와 굿즈의 가격', 'ref_cases': '국내외 체험과 홍보 사례', 'policies': '개인정보, 환불 안내 글',
}

# 두 웹이 부르지 않는 표
UNUSED = [
    ('자료와 기록용', [
        ('artisans', '종목별로 함께하는 사람의 이름과 역할'), ('oneday_templates', '원데이 클래스 양식'), ('oneday_template_steps', '클래스 양식의 진행 순서'), ('oneday_template_notes', '클래스 양식의 참고 글'),
        ('oneday_settings', '수수료율 같은 클래스 기본 설정'), ('holder_quotes', '기사와 자료에 실린 보유자의 말과 출처'), ('research_sources', '조사한 값의 출처'), ('decisions', '팀이 결정한 내용과 이유'),
        ('chatbot_glossary', '챗봇이 쓸 통일된 용어'), ('ulimi_guides', '울림이가 답할 안내 문답'), ('measurements', '작업 시간을 잰 기록')]),
    ('예전 기획에서 남은 표', [
        ('fundings', '펀딩 상품'), ('pledges', '펀딩 참여'), ('game_logs', '미니게임 결과'), ('holder_calls', '보유자와 통화한 메모'), ('requests', '보유자의 요청'), ('tasks', '옛 할 일 목록')]),
]

# 접근 규칙: 표, 로그인하지 않은 손님, 로그인한 손님, 직원
ACCESS = [
    ('heritage_items, heritage_steps', '읽기', '읽기', '읽기'),
    ('policies, quiz_types, quiz_questions', '읽기', '읽기', '읽기'),
    ('classes, products', '게시된 것 읽기', '게시된 것 읽기', '모두 읽기, 넣기, 고치기, 지우기'),
    ('applications', '-', '넣기, 내 신청 읽기와 취소', '읽기, 고치기'),
    ('reviews', '-', '내 후기 읽기와 고치기. 쓰기는 다녀온 클래스만', '읽기'),
    ('class_alerts', '-', '내 알림 읽기, 넣기, 지우기', '읽기'),
    ('orders', '-', '내 주문 읽기, 넣기. 취소는 함수로만', '읽기, 고치기'),
    ('inquiries', '-', '내 문의 읽기, 넣기', '읽기, 답하기'),
    ('adult_verifications', '-', '내 인증 읽기', '-'),
    ('profiles', '-', '내 정보 읽기, 넣기, 고치기', '-'),
    ('quiz_logs, share_logs', '넣기', '넣기', '읽기'),
    ('staff', '-', '-', '내 역할 읽기. 총괄 관리자만 모두 관리'),
    ('activity_log', '-', '-', '넣기. 읽기는 총괄 관리자만'),
    ('contents', '함수로 게시된 것만 읽기', '함수로 게시된 것만 읽기', '모두 읽기, 넣기, 고치기, 지우기'),
    ('manager_items', '-', '-', '읽기, 넣기, 고치기'),
    ('page_templates', '-', '-', '읽기. 고치기는 총괄 관리자만'),
    ('ulimi_messages', '-', '-', '내 대화 읽기, 넣기, 지우기. 울림이의 답이 도움이 됐는지 표시하기. 총괄 관리자는 모두 읽기'),
    ('oneday_costs, ref_benchmarks, ref_cases', '-', '-', '읽기'),
    ('sns_account', '-', '-', '- (서버만 읽고 씀)'),
]

# 자동 처리: 언제, 무엇을, 왜, 이름
AUTO = [
    ('굿즈 주문을 넣을 때', '판매 중인지 확인하고, 금액을 계산하고, 재고를 줄인다', '화면에서 보낸 금액을 믿지 않으려고', 'fill_order'),
    ('술을 주문할 때', '365일 안에 성인 인증을 했는지 확인한다', '미성년자의 주문을 막으려고', 'order_adult_check'),
    ('주문을 취소하거나 환불할 때', '줄였던 재고를 다시 늘린다', '남은 수량을 맞추려고', 'order_stock'),
    ('클래스를 신청할 때', '정원이 남았는지 세고, 넘으면 받지 않는다', '동시에 신청해도 정원을 넘지 않게 하려고', 'guard_class_capacity'),
    ('클래스나 굿즈를 게시할 때', '게시한 때를 적는다', '직원이 따로 적지 않게 하려고', 'stamp_published'),
    ('클래스, 신청, 굿즈, 주문, 홍보물을 고칠 때', '마지막으로 고친 때를 적는다', '먼저 바꾼 사람이 있는지 알려고', 'touch_updated_at'),
    ('직원 공동 작업이나 상세페이지 양식을 고칠 때', '고친 때와 고친 직원을 적는다', '누가 마지막에 고쳤는지 알려고', 'manager_items_stamp, page_templates_stamp'),
    ('직원이 굿즈, 주문, 문의를 바꿀 때', '활동 기록에 한 줄 남긴다', '누가 바꿨는지 확인하려고', 'log_shop_change'),
    ('활동 기록을 넣을 때', '직원 이름과 역할을 DB가 채운다', '다른 사람 이름으로 남기지 못하게 하려고', 'fill_activity'),
    ('직원을 빼거나 역할을 바꿀 때', '마지막 총괄 관리자면 막는다', '관리할 사람이 없어지지 않게 하려고', 'keep_one_admin'),
    ('울림이 대화를 넣을 때', '90일이 지난 대화를 지운다', '오래된 대화를 쌓아 두지 않으려고', 'ulimi_purge'),
]
FUNCS = [
    ('my_role', M, '로그인한 사람의 직원 역할을 알려 준다. 직원이 아니면 빈 값을 준다. 서버도 직원인지 확인할 때 부른다'),
    ('cancel_order', U, '손님이 결제 전 주문을 취소한다'),
    ('public_counts', U, '클래스마다 신청한 인원을 센다. 신청자 정보는 보여 주지 않는다'),
    ('class_alert_counts', B, '종목마다 알림을 신청한 사람 수를 센다'),
    ('published_posts', U, '게시된 카드뉴스와 글을 최근 것부터 30개 보여 준다'),
]
