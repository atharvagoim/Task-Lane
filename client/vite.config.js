import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Only scripts from the site itself may run. Left out while developing, because Vite needs inline scripts.
const contentPolicy = {
  name: 'content-policy',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head-prepend',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'self'; base-uri 'self'; font-src 'self' data:; form-action 'self'; img-src 'self' data:; object-src 'none'; style-src 'self' 'unsafe-inline'",
    },
  }],
};

export default defineConfig({
  plugins: [react(), contentPolicy],
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
