import { WORDS, FIRST_QUARTER } from './constants.js';

export const CAPITAL = ['서울', '경기', '인천'];
export const num = (n) => Number(n || 0).toLocaleString('ko-KR');
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const maxOf = (list) => Math.max(1, ...list);
export const name = (x) => x.author_nickname || '익명';
export const place = (x) => [x.sido, x.sigungu].filter(Boolean).join(' ');

/** 값이 있는 것만 주소 뒤에 붙입니다. */
export function withQuery(path, params) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return q ? `${path}?${q}` : path;
}

/* 날짜 */
export function ymd(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function ago(iso) {
  const t = new Date(iso);
  const m = Math.floor((Date.now() - t) / 60000);
  const d = Math.floor(m / 1440);
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  if (d < 1) return `${Math.floor(m / 60)}시간 전`;
  if (d < 2) return '어제';
  if (d < 14) return `${d}일 전`;
  if (d < 60) return `${Math.floor(d / 7)}주 전`;
  return ymd(t);
}
export function monday() {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
}
export const quarterOf = (d) => `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;
/** 첫 분기부터 지금까지, 최근 8개 분기를 최신순으로 */
export function quarters() {
  const list = [];
  const d = new Date();
  d.setDate(1);
  while (list.length < 8 && quarterOf(d) >= FIRST_QUARTER) {
    list.push(quarterOf(d));
    d.setMonth(d.getMonth() - 3);
  }
  return list.length ? list : [quarterOf(new Date())];
}

/* 키워드: 글마다 단어를 한 번씩 셉니다. */
export const postText = (p) => `${p.title} ${p.body}`;
export const proposalText = (p) => `${p.title} ${p.problem} ${p.wish}`;
export function wordCounts(texts) {
  const count = {};
  for (const t of texts) for (const w of WORDS) if (t.includes(w)) count[w] = (count[w] || 0) + 1;
  return count;
}
/** 최근 7일이 지난 4주 평균보다 많은 단어 */
export function risingWords({ posts, proposals }, since) {
  const docs = [...posts.map((p) => [p.created_at, postText(p)]), ...proposals.map((p) => [p.created_at, proposalText(p)])];
  const texts = (recent) => docs.filter(([at]) => new Date(at) >= since === recent).map(([, t]) => t);
  const now = wordCounts(texts(true));
  const before = wordCounts(texts(false));
  const gain = (w) => now[w] - (before[w] || 0) / 4;
  return Object.keys(now)
    .filter((w) => now[w] >= 2 && gain(w) > 0)
    .sort((a, b) => gain(b) - gain(a))
    .slice(0, 6)
    .map((w) => ({ word: w, count: now[w], isNew: !before[w] }));
}

/* 위기 표현: 글은 DB가 표시(crisis_flag)하고, 화면에서도 한 번 더 살핍니다. */
const CRISIS = /자살|자해|죽고\s*싶|죽을래|살기\s*싫|살고\s*싶지\s*않|사라지고\s*싶|다\s*그만두고\s*싶|극단적\s*선택/;
export const isCrisis = (x) => x.crisis_flag || CRISIS.test(`${x.title || ''} ${x.body}`);

/* 입력 확인: 문제가 있으면 안내 문구, 없으면 '' */
export function checkLength(s, min, max, label) {
  if (s.length < min) return `${label} ${min}자 이상 써주세요.`;
  if (s.length > max) return `${label} ${max}자까지 쓸 수 있어요.`;
  return '';
}

export function checkEmail(s) {
  return /^\S+@\S+\.\S+$/.test(s) ? '' : '메일 주소를 다시 확인해 주세요.';
}
export function checkPassword(s) {
  if (s.length < 8) return '비밀번호는 8자 이상 써주세요.';
  return new TextEncoder().encode(s).length > 72 ? '비밀번호가 너무 길어요.' : '';
}

export function errorText(e) {
  const m = String(e?.message || '');
  const c = e?.code || e?.error_code || '';
  const all = m + c;
  if (/rate limit|over_email_send|security purposes/i.test(all)) return '메일을 너무 자주 요청했어요. 잠시 뒤에 다시 해주세요.';
  if (/not authorized|email_address_not_authorized/i.test(all)) return '아직 이 메일 주소로는 보낼 수 없어요. 운영자에게 알려주세요.';
  if (/invalid.*credentials/i.test(all)) return '이메일이나 비밀번호가 맞지 않아요.';
  if (/already registered|user_already_exists/i.test(all)) return '이미 가입한 메일이에요. 로그인해 주세요.';
  if (/email.not.confirmed/i.test(all)) return '아직 메일 확인이 끝나지 않았어요. 받은 메일의 링크를 눌러주세요.';
  if (/signups not allowed for otp/i.test(all)) return '가입한 적이 없는 메일이에요. 주소를 확인하거나 새로 가입해 주세요.';
  if (/same_password|different from the old/i.test(all)) return '지금 비밀번호와 다른 비밀번호를 써주세요.';
  if (/weak_password|password should/i.test(all)) return '비밀번호가 너무 쉬워요. 더 길거나 복잡하게 써주세요.';
  if (/otp|token.*(expired|invalid)/i.test(all)) return '코드가 맞지 않거나 시간이 지났어요. 메일을 다시 받아주세요.';
  if (/invalid.*email|email.*invalid/i.test(all)) return '메일 주소를 다시 확인해 주세요.';
  if (/failed to fetch|network/i.test(m)) return '인터넷 연결을 확인하고 다시 해주세요.';
  if (c === '42501' || /admin only|jwt/i.test(m)) return '권한이 없거나 로그인이 풀렸어요. 다시 로그인해 주세요.';
  return '처리하지 못했어요. 잠시 뒤에 다시 해주세요.';
}
