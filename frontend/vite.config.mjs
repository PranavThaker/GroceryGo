import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    // Port 3000 is the origin the backend allows (CLIENT_ORIGIN)
    server: { port: 3000, strictPort: true },
    preview: { port: 3000, strictPort: true },
    build: { outDir: 'build' }
});
