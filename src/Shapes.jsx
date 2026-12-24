/* 색 도형 조각 그림. 직접 만든 무늬라 외부 저작물이 없습니다. 꾸밈용이라 화면낭독기는 읽지 않습니다.

   조각 하나 = 세 글자: 모양 + 바탕색 + 도형색.  예) 'osb' → 하늘 바탕에 파란 원
   바탕색이 '-'면 배너 색이 비치고, '---'는 빈칸입니다. 여백이 많을수록 차분해 보입니다.
   한 화면 = 6칸 × 2줄. 조합을 바꾸려면 LAYOUTS만 고치면 됩니다. */

// 파스텔톤. 한 화면에는 비슷한 계열 두세 가지만 씁니다.
const COLORS = { b: '#c3d3f6', s: '#dde7fb', c: '#fbd3c6', y: '#fbe3a8', m: '#bfe6d9', w: '#ffffff', p: '#f8d3dc' };

// 한 칸은 60×60
const KINDS = {
  o: <circle cx="30" cy="30" r="20" />, // 원
  g: <circle cx="30" cy="30" r="17" fill="none" stroke="currentColor" strokeWidth="9" />, // 고리
  q: <path d="M0 0h60A60 60 0 0 1 0 60z" />, // 부채꼴 (왼쪽 위)
  r: <path d="M60 60H0A60 60 0 0 1 60 0z" />, // 부채꼴 (오른쪽 아래)
  h: <path d="M0 60a30 30 0 0 1 60 0z" />, // 반원 (아래)
  u: <path d="M0 0a30 30 0 0 0 60 0z" />, // 반원 (위)
  e: <path d="M0 0a60 60 0 0 1 60 60A60 60 0 0 1 0 0z" />, // 잎
  t: <path d="M0 60 60 0v60z" />, // 삼각형
  d: <>{[12, 30, 48].flatMap((x) => [12, 30, 48].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" />))}</>, // 점
  l: <path d="M0 6h60v9H0zM0 25h60v9H0zM0 44h60v9H0z" />, // 줄
  a: <path d="M7 38h12v22H7zM24 24h12v36H24zM41 9h12v51H41z" />, // 막대그래프
  v: <path d="M10 18q0-8 8-8h24q8 0 8 8v14q0 8-8 8H30L18 51V40q-8 0-8-8z" />, // 말풍선
  x: <path d="M23 9h14v14h14v14H37v14H23V37H9V23h14z" />, // 더하기
};

const LAYOUTS = {
  proposals: ['---', '---', 'o-y', '---', 'q-w', 'h-c', '---', 'd-y', '---', 'h-w', 'g-y', 'r-y'],
  community: ['---', '---', 'v-w', '---', 'o-m', 'q-w', '---', 'd-m', '---', 'e-m', '---', 'v-s'],
  report: ['---', '---', 'a-b', '---', 'g-w', 'q-b', '---', 'd-b', '---', 'h-w', 'a-b', 'o-m'],
  login: ['qsb', 'osw', 'ssw', 'esb', 'ssw', 'hsy', 'ssw', 'dsb', 'hsw', 'ssw', 'gsb', 'rsw'],
  notifications: ['---', '---', 'o-w', '---', 'h-c', 'q-w', '---', 'd-c', '---', 'g-w', '---', 'e-c'],
  me: ['---', '---', 'e-w', '---', 'o-p', 'h-w', '---', 'd-p', '---', 'q-p', '---', 'g-w'],
};
// 흰 카드 위(띠, 빈 화면)에 쓰는 바탕색과 도형색
const ON_CARD = { proposals: '#fff6dd', community: '#eaf7f2', report: '#edf2fd', login: COLORS.s, notifications: '#fff0eb', me: '#fdf0f3' };

function Tiles({ list, columns }) {
  return list.map((code, i) => (
    <svg key={i} x={(i % columns) * 60} y={Math.floor(i / columns) * 60} width="60" height="60" viewBox="0 0 60 60">
      {COLORS[code[1]] && <rect width="60" height="60" fill={COLORS[code[1]]} />}
      <g fill="currentColor" style={{ color: COLORS[code[2]] }}>{KINDS[code[0]]}</g>
    </svg>
  ));
}

/** 6칸 × 2줄 무늬. 자리에 맞춰 넘치는 부분은 잘립니다. */
export const Shapes = ({ art, className = '' }) => (
  <svg className={`shapes ${className}`} viewBox="0 0 360 120" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><Tiles list={LAYOUTS[art]} columns={6} /></svg>
);

/** 카드 위쪽에 붙는 얇은 띠: 작은 조각을 한 줄로 잇습니다. */
export const Strip = ({ art }) => (
  <svg className="shapes strip" style={{ background: ON_CARD[art] }} viewBox="0 0 1440 60" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><Tiles list={[...LAYOUTS[art], ...LAYOUTS[art]]} columns={24} /></svg>
);

/** 비어 있는 화면에 두는 작은 세 조각 */
export const Trio = ({ art }) => (
  <svg className="trio" style={{ background: ON_CARD[art] }} width="150" height="50" viewBox="0 0 180 60" aria-hidden="true"><Tiles list={LAYOUTS[art].filter((x) => !/[-w]$/.test(x)).slice(0, 3)} columns={3} /></svg>
);

/** 화면 첫머리. children에는 버튼 등을 넣습니다. */
export function Banner({ art, title, sub, children }) {
  return (
    <section className={`banner tone-${art}`}>
      <div className="banner-text"><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}{children}</div>
      <Shapes art={art} />
    </section>
  );
}
