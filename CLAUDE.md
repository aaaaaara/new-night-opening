# 퇴근 후 병원 찾기 (Night Opening)

퇴근 후 급히 병원에 가야 할 때, **지금 진료 중이고 가까운 병원**을 진료과목별로 찾아주는 모바일 웹.
개인 포트폴리오 프로젝트(원래 프론트·백엔드·디자인 3인 팀 → 현재 프론트 1인이 백엔드까지 대체).

> 현재 진행 중인 작업 상태와 다음 할 일은 `HANDOFF.md`를 먼저 읽을 것.

## 명령어

```bash
yarn            # 의존성 설치 (패키지 매니저는 yarn. package-lock.json도 있지만 yarn.lock 기준)
yarn dev        # 프론트 + /api 중계 서버 동시 실행 (Vite 미들웨어)
yarn build      # tsc -b && vite build — 커밋 전 반드시 통과
yarn lint
```

## 기술 스택

React 18 · TypeScript · Vite 5 · styled-components 6 · react-router-dom 6 · TanStack Query 5 · zustand · axios · dayjs · FontAwesome · 카카오맵 JS SDK(index.html에서 로드)

## 구조

```
api/                      # 중계 서버 (배포 시 Vercel Functions)
  hospitals.ts            # GET /api/hospitals  (얇은 래퍼)
  hospital.ts             # GET /api/hospital?id=
  _lib/                   # '_' 접두사 → Vercel이 함수로 배포하지 않음
    handlers.ts           # 핵심 로직 (Request → Response). 정렬·필터·페이지네이션
    nmc.ts                # 국립중앙의료원 API 호출, 지역 판별, 캐시 키
    xml.ts                # 공공 API XML 파서 (의존성 없이 정규식)
    cache.ts              # 메모리 TTL 캐시 (일일 호출 한도 절약)
    devServer.ts          # 로컬 전용: Vite 개발 서버에 /api 라우트 연결
src/
  shared/                 # 서버·프론트 공용 (api/에서도 import함)
    hours.ts              # 진료시간/진료상태 계산 (KST 기준)
    hospitalTypes.ts      # 병원타입 20개 + 공공 API 조회 코드(QD/QZ)
    api.ts                # /api 응답 타입 (HospitalSummary, HospitalDetail …)
  apis/                   # axios 클라이언트 (baseURL: /api)
  stores/                 # zustand (headerTitle, userLocation)
  views/{Main,List,Detail,Error}/  # 페이지별 화면 + components/
  components/             # 공통 컴포넌트 (StatusMessage = 빈 화면/에러/404)
  pages/routes/           # 라우팅: / , /hospitals?hospitalType= , /hospital/:id , *
```

경로 별칭: `@apis @components @const @hooks @pages @shared @stores @styles @types @utils @views` (vite.config.ts, tsconfig.app.json 둘 다 정의).
`tsconfig.node.json`이 `vite.config.ts`, `api/`, `src/shared/`를 검사한다 — `api/`에서 브라우저 전용 API를 쓰지 말 것.

## 데이터 흐름 / 아키텍처

브라우저 → `/api/*` (자체 중계 서버) → 공공데이터포털.

- 공공 API: **국립중앙의료원_전국 병·의원 찾기 서비스** (`https://apis.data.go.kr/B552657/HsptlAsembySearchService`)
  - `getHsptlMdcncLcinfoInqire` (좌표 → 가까운 기관): 사용자 위치의 시도/시군구 판별용
  - `getHsptlMdcncListInfoInqire` (Q0 시도, Q1 시군구, QD 진료과목, QZ 기관구분): 목록 + 요일별 진료시간(`dutyTime1s~8c`, 1=월…7=일, 8=공휴일)
  - `getHsptlBassInfoInqire` (HPID): 상세 (진료과목 `dgidIdName` 포함)
- 심평원 API(병원정보서비스·의료기관별상세정보서비스)도 신청돼 있지만 **목록에 진료시간이 없어** 병원마다 상세 호출이 필요(페이지당 20회) → 개발계정 일일 한도 때문에 채택하지 않음.
- 목록은 (지역, 과목) 단위로 전부 받아 캐시(10분) → 서버에서 거리 계산·상태 계산·정렬·페이지네이션.

## 도메인 규칙 (기획서 v1.3 기준)

- 진료상태: `OPEN 진료중` / `CLOSING_SOON 곧마감` (종료 60분 전부터) / `CLOSED 진료마감`. 계산은 `src/shared/hours.ts` 하나만 사용.
- 시간 계산은 항상 **KST**(`getKstNow`). 서버 지역과 무관해야 함. 종료 < 시작이면 자정 넘김 진료.
- 기본 정렬: 진료중 → 곧마감 → 진료마감, 같은 상태끼리는 가까운 순.
- 위치 미동의: 기본 지역(서울특별시 중구) + 진료 종료가 늦은 순, 화면에 안내 문구.
- 리스트 20개씩 무한 스크롤, 병원명 검색, 상태 라벨 필터(같은 라벨 재클릭 시 해제).
- 병원타입은 고정 데이터라 API가 아니라 `HOSPITAL_TYPES` 상수.

## 보안 규칙 (반드시 지킬 것)

- `.env.local`의 값은 **절대 출력·로그·커밋하지 말 것**. 확인이 필요하면 존재 여부만 (`grep -c '^KEY=.\+' .env.local`).
- `DATA_GO_KR_SERVICE_KEY`는 서버 전용. `VITE_` 접두사를 붙이면 브라우저 번들에 들어가므로 금지.
- 공공 API 요청 URL에는 키가 들어간다 → URL 전체를 `console.log` 하지 말 것 (nmc.ts는 결과 코드만 로그).
- 빌드 후 키 유출 점검: `grep -r "<키 앞 6자리>" dist` 결과가 없어야 함.
- 카카오맵 JS 키(`VITE_APP_KAKAOMAP_API_KEY`)는 브라우저 노출이 정상인 키. 대신 카카오 콘솔에서 허용 도메인 제한 필수.

## 디자인 / 기획 참고

- 기획서(노션): https://dolomite-cast-327.notion.site/v1-3-75cdc91afb6e4e738a811e40358e488f
  - 하위 페이지: 메인 / 리스트 / 디테일 / 공통(에러 페이지)
- 피그마: fileKey `w86DwKFQqKCQNgilLzpD3t` (페이지 `0:1` "병원 찾기", 모바일 360×780)
  - 메인 `0:18`, 메인(병원찾기 버튼 없음, 최신) `93:44`, 메뉴바 `0:331`
  - 리스트 `93:307`(최신) / `0:682`, 검색 `0:889`, 정렬 `0:1124`, 상세 `0:1362`
  - 검색결과 없음 `100:58`, Error Page `100:294`, 페이지를 찾을 수 없음 `104:66`
  - 메뉴바의 로그인/회원가입은 기획 범위 밖 (구현하지 않음)

## 코드 컨벤션

- 컴포넌트: `Component/Component.tsx` + `Component.styles.tsx`, styled-components transient props는 `$` 접두사.
- 주석·UI 문구는 한국어. 기획서 항목과 연결되는 로직엔 근거(예: "기획 v1.2")를 주석으로.
- 커밋 메시지: `feat: …`, `fix: …`, `chore: …` (한국어 설명).
