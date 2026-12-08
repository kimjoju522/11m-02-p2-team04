# 공명

> 구분: 규칙 · 기본 지침: CONTRIBUTING 8장 · 진행: 초안 v3 · 최종 수정: 2026-12-08 23:00 · 최종 수정자: Minji

## 협업 규칙

작업하기 전에 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽는다.

## 이 브랜치 (`Minji`)

신민지의 개인 브랜치다. 맡은 일은 **2030 타깃 수요 조사**와 **카테고리·MVP 선정 근거**이고, 문서는 모두 `research/`에 있고, 2030 수요조사는 `research/target_2030/`에 모았다. 자세한 목록은 [research/README.md](research/README.md)에 있다.

```
Minji
├── README.md            지금 보는 안내
├── CONTRIBUTING.md      팀 협업 규칙
├── CLAUDE.md            Claude Code가 협업 규칙을 따르게 하는 설정
└── research/                조사 문서 (목차: research/README.md)
    ├── 카테고리_MVP_선정_근거.md    19종 목소리·몸·손 분류, MVP '손' 근거 (팀 확정 전)
    └── target_2030/             2030 타깃 수요 (목차: target_2030/README.md)
        ├── 2030_전통문화예술_수요조사.md      ① 공연·방문·인식, KOSIS 연령별 관람률, 설문 초안
        ├── 2030_원데이클래스_선호도조사.md    ② 원데이클래스 선호, 새로운 경험 관심
        ├── 2030_전통굿즈_수요조사.md          ③ 뮷즈·텀블벅·와디즈 등 전통 굿즈 수요
        ├── 2030_공방체험_수요조사.md          ④ 공방 체험, 공예 참여 공식 통계(표 1-3)
        └── notes/               ①~④를 쓸 때 모은 근거 노트 4개 (세부값·조회 방법)
```

### 작업물 정리표

최신 작업이 위로 오게 쓴다. `진행`은 [CONTRIBUTING 8장](CONTRIBUTING.md#8-문서-작성)의 초안·검토·확정을 쓴다.

| 날짜 | 작업물 | 위치 | 진행 |
|---|---|---|---|
| 2026-12-08 | 카테고리·MVP 선정 근거 | [research/](research/카테고리_MVP_선정_근거.md) | 초안 (팀 확정 전) |
| 2026-12-08 | 2030 수요조사 근거 노트 4개 | [research/target_2030/notes/](research/target_2030/notes/README.md) | 초안 |
| 2026-12-08 | 2030 타깃 수요조사 4개 | [research/target_2030/](research/target_2030/README.md) | 초안 |

## 변경 기록

| 버전 | 날짜 | 작성자 | 변경 내용과 이유 |
|---|---|---|---|
| v1 | 2026-12-08 | - | 처음 작성: 협업 규칙 안내 |
| v2 | 2026-12-08 | Minji | 팀 README 틀은 그대로 두고 '이 브랜치' 절(파일 지도, 작업물 정리표) 추가: 내 브랜치에 무엇이 있는지 한눈에 보이게 |
| v3 | 2026-12-08 | Minji | 파일 지도·정리표를 새 폴더 구조(`research/target_2030/`, `notes/`)에 맞춤 |
