import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { apiDevServer } from './api/_lib/devServer';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 세 번째 인자 ''로 VITE_ 접두사 없는 값도 읽는다 (서버 전용, 번들에는 안 들어감)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), apiDevServer(env)],
    resolve: {
      alias: [
        { find: '@', replacement: path.resolve(__dirname, 'src') },
        { find: '@apis', replacement: path.resolve(__dirname, 'src/apis') },
        {
          find: '@components',
          replacement: path.resolve(__dirname, 'src/components'),
        },
        { find: '@const', replacement: path.resolve(__dirname, 'src/const') },
        { find: '@hooks', replacement: path.resolve(__dirname, 'src/hooks') },
        { find: '@pages', replacement: path.resolve(__dirname, 'src/pages') },
        { find: '@shared', replacement: path.resolve(__dirname, 'src/shared') },
        { find: '@stores', replacement: path.resolve(__dirname, 'src/stores') },
        { find: '@styles', replacement: path.resolve(__dirname, 'src/styles') },
        { find: '@types', replacement: path.resolve(__dirname, 'src/types') },
        { find: '@utils', replacement: path.resolve(__dirname, 'src/utils') },
        { find: '@views', replacement: path.resolve(__dirname, 'src/views') },
      ],
    },
  };
});
