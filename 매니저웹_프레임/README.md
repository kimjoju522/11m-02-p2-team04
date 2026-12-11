# 공명 매니저 웹 HTML 프레임 + 참고 레퍼런스

- 파일: `공명_매니저웹_프레임.html` (브라우저로 열면 바로 보임)
- 기준: 고객용 웹 레퍼런스 이미지(`참고이미지/`)의 색감·분위기(모던, 웜 그레이지·나무색·솔잎 올리브·먹색)를 유지해 같은 브랜드로 보이게 할 것. 누구나 보기 편하고 깔끔할 것.
- 출처: 2026-12-11 Aside 세션에서 조사·작성. 마지막 정리 답변은 크레딧 부족으로 끊겨 Claude Code에서 마무리함.

## 1. 프레임에 들어간 화면
| 메뉴 | 상태 |
|---|---|
| 홈 (오늘 할 일 배너, 대기 건수 카드 3개, 진행 중 기획안 표, 최근 알림) | 구현 |
| 확인·게시 (홍보물 미리보기 ↔ 사실 값 대조표, 입력과 다른 값 강조, 게시 승인/보류) | 구현 |
| 신청·주문 | 구현 |
| 클래스 마케팅, 굿즈샵, 테스트 홍보·통계, 일정·할 일, 7종목 관리 | "준비 중" 자리만 있음 |

## 2. 브랜드 톤 (고객 웹 이미지에서 추출)
| 토큰 | 색 | 쓰임 |
|---|---|---|
| 배경 | `#F2EFE7` 크림 그레이지 | 전체 바탕 |
| 카드 | `#FBFAF6` | 카드 면 |
| 사이드바 | `#E8E4D8` | 본문보다 살짝 어둡게 |
| 글자 | `#25231F` 먹색 | 본문·주요 버튼 |
| 포인트 | `#A5602B` 나무 호박색 | 강조색은 이것 하나만 |
| 상태 | 올리브 `#5E6A4C` / 안개청 `#5E7C88` / 흙빨강 `#9A4B3C` | 게시됨 / 장인 확인 / 보류·오류 |

글꼴: 제목·본문 모두 Pretendard(산세리프). 제목은 굵게(700), 자간을 살짝 좁혀 모던하게. 명조·세리프는 쓰지 않음. 카드 모서리 12px, 1px 테두리, 그림자는 거의 쓰지 않음.

## 3. 참고 링크
### 브랜드 톤 (웜 뉴트럴, 에디토리얼)
- [Aesop 디자인 스펙 (tastekit)](https://tastekit.dev/gallery/apps/aesop): 크림 배경, 먹색 글자, 1px 테두리, 평평한 면. 색 구성의 기준.
- [Aesop 디자인 시스템 (shadcn.io)](https://www.shadcn.io/design/aesop): 산세리프 본문 + 세리프는 제목에만 쓰는 2서체 구성.
- [Aesop 케이스 스터디 (Work & Co)](https://work.co/clients/aesop): 매장 분위기를 웹으로 옮긴 방식.
- [Kinfolk 디자인 시스템 (Refero)](https://styles.refero.design/style/ac9b040e-36aa-4881-ada5-72d4744947a4): 넉넉한 여백, 세리프 제목, 따뜻한 종이색 포인트 하나.
- [Organic Earthy 스타일 (Digital Heroes)](https://digitalheroesco.com/styles/organic-earthy): 크림 종이·흙색 팔레트 정리.
- [Japandi 스타일 (Digital Heroes)](https://digitalheroesco.com/styles/japandi-minimalism): 나무·여백·절제된 타이포. 전통 공예 느낌과 맞음.

### 대시보드 구조 (차분하고 깔끔한 관리 화면)
- [Refero 대시보드 스타일 모음](https://styles.refero.design/examples/dashboard-ui-design): "따뜻한 종이 위 세리프 분석 화면"(Steep, Seline) 사례. 공명 홈 톤과 가장 가까움.
- [Kinship – Calm Project Management Dashboard (Behance)](https://www.behance.net/gallery/241533021/Kinship-Calm-Project-Management-Saas-Dashboard): 차분한 프로젝트 관리 대시보드. 진행 중 기획안 표 참고.
- [Modern SaaS Dashboard Sidebar UI (Dribbble)](https://dribbble.com/shots/26688208-Modern-SaaS-Dashboard-Sidebar-UI): 사이드바 메뉴 묶음 구성.
- [Modern SaaS Dashboard – soft green (Dribbble)](https://dribbble.com/shots/27887739-Modern-SaaS-Dashboard-UI-Analytics-Project-Management): 부드러운 그린 톤 카드 대시보드.
- [SaaS Analytics Platform Dashboard (Dribbble, Zajno)](https://dribbble.com/shots/27663724-SaaS-Analytics-Platform-Dashboard): 정보가 많아도 위계로 정리하는 방식.
- [shadcn/ui 대시보드 예제](https://ui.shadcn.com/examples/dashboard), [shadcn/ui 블록](https://ui.shadcn.com/blocks): 숫자 카드 → 그래프 → 표 기본 틀. 실제 구현 출발점.

### 기능 구조 (앞선 조사에서 유지)
- [아임웹 대시보드 안내](https://imweb.me/faq?category=28&category2=32&idx=5931&mode=view): "오늘의 할일" 건수 카드.
- [카페24 대시보드](https://support.cafe24.com/hc/ko/articles/48207090772377-%EB%8C%80%EC%8B%9C%EB%B3%B4%EB%93%9C): 핵심 지표 요약.
- [Polaris 카드 레이아웃](https://polaris-react.shopify.com/patterns/card-layout): 카드 헤더·본문·푸터 구조.

> 링크는 검색 결과 텍스트로 존재와 내용을 확인한 것이고, 실제 화면 캡처는 열어보지 못했음. 시각 느낌은 직접 열어 확인 필요.
