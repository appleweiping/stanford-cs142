import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = 'http://localhost:3000';

// RegExp proxy keys: match the API paths exactly so client routes such as
// /users/:id (plural) are NOT proxied to the /user (singular) API.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '^/admin(/.*)?$': backend,
      '^/user(/.*)?$': backend,
      '^/photosOfUser(/.*)?$': backend,
      '^/photos(/.*)?$': backend,
      '^/commentsOfPhoto(/.*)?$': backend,
      '^/images(/.*)?$': backend,
      '^/api(/.*)?$': backend,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    css: false,
  },
});
