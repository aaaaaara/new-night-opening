# 퇴근 후 병원 찾기 (Night Opeing) - Toy Project

퇴근 후에 급하게 병원을 가야하는 일이 생겼을 때, 지금 진료중인 병원만 보고 싶을 때 현재 나의 위치에서 제일 가까운 진료중인 병원을 찾아주는 서비스

## 프로젝트 소개

개발 기간 : 2024년 8월 4일 ~

## 시작 가이드

- Node.js 18.20.4 이상

```
cp .env.example .env.local   # 키 입력
yarn
yarn dev                     # 프론트 + /api 중계 서버가 함께 뜸
```

### 환경 변수

| 이름 | 용도 | 노출 |
|---|---|---|
| `DATA_GO_KR_SERVICE_KEY` | 공공데이터포털 인증키 (Decoding) | 서버 전용 |
| `VITE_APP_KAKAOMAP_API_KEY` | 카카오맵 JS 키 | 브라우저 (도메인 제한 필수) |

### API 구조

브라우저 → `/api/*` (자체 중계 서버) → 공공데이터포털.
공공 API 키는 서버에만 있고 브라우저 번들에 들어가지 않습니다.

- `GET /api/hospitals?type=&lat=&lng=&q=&status=&page=&size=` : 병원 목록 (진료상태·거리순 정렬, 20개씩)
- `GET /api/hospital?id=` : 병원 상세

로컬에서는 Vite 개발 서버가 `/api`를 처리하고(`api/_lib/devServer.ts`),
배포 시에는 `api/*.ts`가 Vercel 함수로 올라갑니다. 핵심 로직은 `api/_lib/handlers.ts`에 있습니다.

사용 공공 API: 국립중앙의료원_전국 병·의원 찾기 서비스 (HsptlAsembySearchService)

## 기술 스택

React 18 (vite, Typescript)
React-router-dom
Styled components

## 화면 구성

## 주요 기능

## 프로젝트 구조

- README ver 1.0 (24/8/4)
