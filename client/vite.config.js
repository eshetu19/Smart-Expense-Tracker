import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

if (
  process.env.VERCEL_ENV === 'production' &&
  process.env.VITE_FILE_STORAGE_PROVIDER !== 'blob'
) {
  throw new Error('VITE_FILE_STORAGE_PROVIDER must be blob for production deployments');
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
