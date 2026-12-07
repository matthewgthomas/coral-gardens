import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.BASE_URL || '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core.js')) {
            return 'three-core';
          }
          if (id.includes('/node_modules/three/')) {
            return 'three';
          }
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (id.includes('/src/content/')) {
            return 'corpus';
          }
          return undefined;
        },
      },
    },
  },
});
