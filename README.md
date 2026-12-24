# 보이스 오브 청년 (React)

Vite + React + React Router + TanStack Query + Supabase

- 개발: `npm install` 후 `npm run dev` → http://localhost:3000
- 배포용 빌드: `npm run build` → `dist` 폴더

`/proposals/1` 같은 주소를 쓰므로 없는 경로를 `index.html`로 보내야 합니다. Vercel은 `vercel.json`에 설정해 두었습니다.

Vercel 환경 변수에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`를 넣어야 앱이 열립니다.

| 파일 | 내용 |
|---|---|
| `src/api.js` | Supabase 통신 전부 |
| `src/hooks.jsx` | 로그인 상태, 데이터 읽기·쓰기, 알림 문구 |
| `src/components.jsx` | 여러 화면이 같이 쓰는 부품 |
| `src/pages/` | 화면 |
| `src/constants.js` | 지역, 분야, 게시판, 키워드 목록 |
| `.env` | Supabase 주소와 공개용 키 |
| `.env.example` | `.env` 작성 예시. 새 PC에서는 복사해 `.env`로 만들고 값을 채웁니다 |
