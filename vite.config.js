import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // 相对路径，兼容 GitHub Pages 子目录部署
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 3000,
    open: true,
  },
});
