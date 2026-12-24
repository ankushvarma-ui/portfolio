import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the build run from any folder or sub-path (GitHub Pages, Vercel, Netlify).
export default defineConfig({ base: './', plugins: [react()] });
