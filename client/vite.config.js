import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: `/`,
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8000", // your backend API
        changeOrigin: true,
      },
      "/socket.io": {
        target: "http://localhost:8000", // socket.io backend
        ws: true,                        // enable websockets
        changeOrigin: true,
      },
    },
  },
});
