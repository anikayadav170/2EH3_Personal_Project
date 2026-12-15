import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the built site work from any folder or host
// (Vercel, Netlify, GitHub Pages) without extra configuration.
export default defineConfig({
  plugins: [react()],
  base: './',
});
