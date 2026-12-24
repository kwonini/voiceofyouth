import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 3000번: Supabase 로그인 메일의 기본 복귀 주소(http://localhost:3000)와 맞춥니다.
const server = { port: 3000, strictPort: true };

export default defineConfig({ plugins: [react()], server, preview: server });
