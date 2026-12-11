/**
 * 로컬 개발용: `npm run dev` 할 때 Vite 개발 서버에 /api 경로를 붙인다.
 * 배포(Vercel)에서는 api/*.ts가 함수로 올라가므로 이 파일은 쓰이지 않는다.
 */
import type { Plugin } from 'vite';
import { handleHospitalDetail, handleHospitalList } from './handlers';

const ROUTES: Record<string, (request: Request) => Promise<Response>> = {
  '/api/hospitals': handleHospitalList,
  '/api/hospital': handleHospitalDetail,
};

export function apiDevServer(serverEnv: Record<string, string>): Plugin {
  return {
    name: 'night-opening-api-dev',
    configureServer(server) {
      // VITE_ 접두사가 없는 서버 전용 값은 브라우저 번들에 들어가지 않는다
      if (serverEnv.DATA_GO_KR_SERVICE_KEY) {
        process.env.DATA_GO_KR_SERVICE_KEY = serverEnv.DATA_GO_KR_SERVICE_KEY;
      }

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const handler = ROUTES[url.pathname];
        if (!handler || req.method !== 'GET') return next();

        try {
          const response = await handler(new Request(url, { method: 'GET' }));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
