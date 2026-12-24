import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const { API_ORIGIN } = loadEnv(mode, '.', 'API_');

  return {
    plugins: [react()],
    server: {
      proxy: API_ORIGIN ? { '/api': { target: API_ORIGIN, changeOrigin: true } } : undefined,
    },
    test: {
      environment: 'jsdom',
      setupFiles: 'src/test/setup.ts',
    },
  };
});
