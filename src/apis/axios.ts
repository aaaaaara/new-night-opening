import axios, { AxiosInstance } from 'axios';

/**
 * 자체 중계 서버(/api)를 호출한다.
 * - 로컬: Vite 개발 서버가 /api를 처리 (api/_lib/devServer.ts)
 * - 배포: Vercel 함수 (api/*.ts)
 * 공공 API 키는 서버에만 있고 브라우저로는 내려오지 않는다.
 */
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 20_000,
});
