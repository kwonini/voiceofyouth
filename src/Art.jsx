/* 이 서비스를 위해 직접 그린 SVG 그림. 외부 이미지나 아이콘 세트를 쓰지 않았습니다.
   모두 꾸밈용이라 화면낭독기에서는 읽지 않습니다. */

// 파스텔톤. text는 말풍선 글자처럼 또렷해야 하는 곳에 씁니다.
const C = { blue: '#9db5ec', navy: '#7d94cf', sky: '#cbd8f7', coral: '#f8b9a8', yellow: '#fbdf9a', mint: '#a9dccb', ink: '#4a4f68', text: '#33406b', white: '#fff' };

/* ---------- 첫머리 장면 ---------- */
function Bubble({ x, y, w, text, fill, color = C.white, tail = 0, delay }) {
  return (
    <g transform={`translate(${x} ${y})`}><g className="bob" style={{ animationDelay: delay }}>
      <path d={`M${tail - 8} 14l${8} 18 10-18z`} fill={fill} />
      <rect x={-w / 2} y="-18" width={w} height="36" rx="18" fill={fill} />
      <text y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill={color}>{text}</text>
    </g></g>
  );
}
const Heart = ({ x, y, s = 1, fill, delay }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path className="bob" style={{ animationDelay: delay }} d="M0 9C-16-2-9-13 0-6 9-13 16-2 0 9z" fill={fill} /></g>
);

const Drop = ({ x, y, s = 1, delay }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path className="drop" style={{ animationDelay: delay }} d="M0-13C5-5 9 1 9 6A9 9 0 0 1-9 6C-9 1-5-5 0-13z" fill={C.blue} /></g>
);
const Leaf = ({ x, y, turn, s = 1, fill }) => <path transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} d="M0 0C4-16 20-22 34-18 34-4 18 6 0 0z" fill={fill} />;

/** 청년의 이야기(말풍선)가 물방울이 되어 화분의 새싹을 나무로 키웁니다. */
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 480 300" aria-hidden="true">
      <circle cx="444" cy="46" r="26" fill={C.yellow} opacity=".8" />
      <path d="M0 300v-34q120-24 240-10t240-8v52z" fill="#cdebdf" /><path d="M0 300v-14q140-18 270-6t210-6v26z" fill={C.mint} />

      {/* 1. 화분의 새싹 */}
      <g className="grow" style={{ animationDelay: '.6s' }}>
        <path d="M78 252V222" stroke="#7fc2ad" strokeWidth="4" strokeLinecap="round" />
        <Leaf x={78} y={232} turn={-18} s={0.75} fill="#95cfbc" /><g transform="translate(78 226) scale(-1 1)"><Leaf x={0} y={0} turn={-18} s={0.75} fill={C.mint} /></g>
        <path d="M54 254h48l-6 28q-1 5-6 5H66q-5 0-6-5z" fill={C.coral} /><rect x="49" y="247" width="58" height="11" rx="5" fill="#f0a390" />
      </g>
      {/* 2. 땅에 뿌리내린 어린나무 */}
      <g className="grow" style={{ animationDelay: '1.4s' }}>
        <path d="M188 276q-3-40 0-84" fill="none" stroke="#cdb49e" strokeWidth="6" strokeLinecap="round" />
        <Leaf x={187} y={244} turn={-12} fill="#95cfbc" /><Leaf x={187} y={216} turn={-24} fill={C.mint} />
        <g transform="translate(187 232) scale(-1 1)"><Leaf x={0} y={0} turn={-14} fill={C.mint} /><Leaf x={0} y={-26} turn={-26} s={0.9} fill="#95cfbc" /></g>
        <Leaf x={187} y={198} turn={-62} s={0.9} fill="#c3e8dc" />
      </g>
      {/* 3. 큰 나무 */}
      <g className="grow" style={{ animationDelay: '2.2s' }}>
        <path d="M330 284q14-46 10-110h26q-4 64 12 110z" fill="#cdb49e" /><path d="M350 214q-22-10-32-34M358 204q20-8 30-32" fill="none" stroke="#cdb49e" strokeWidth="9" strokeLinecap="round" />
        <g fill="#95cfbc"><circle cx="294" cy="150" r="38" /><circle cx="414" cy="148" r="38" /><circle cx="352" cy="160" r="44" /></g>
        <g fill={C.mint}><circle cx="318" cy="112" r="42" /><circle cx="388" cy="108" r="42" /></g>
        <circle cx="352" cy="82" r="40" fill="#c3e8dc" />
        <g fill={C.white} opacity=".9"><path d="M334 72q0-6 6-6h24q6 0 6 6v12q0 6-6 6h-14l-8 8v-8q-8 0-8-6z" /><path d="M288 134q0-5 5-5h20q5 0 5 5v10q0 5-5 5h-11l-7 7v-7q-7 0-7-5z" /></g>
      </g>
      <Heart x={392} y={118} s={1.2} fill={C.coral} delay="3s" /><Heart x={414} y={156} s={0.8} fill={C.yellow} delay="3.1s" /><Heart x={342} y={138} s={0.9} fill={C.coral} delay="3s" />

      {/* 이야기 → 물방울 */}
      <Bubble x={52} y={92} w={72} text="월세" fill={C.white} color={C.text} delay="0s" />
      <Bubble x={128} y={42} w={72} text="취업" fill={C.coral} color="#5a2a1c" delay=".2s" />
      <Bubble x={214} y={84} w={72} text="마음" fill={C.sky} color={C.text} delay=".4s" />
      <Drop x={58} y={150} s={0.9} delay=".2s" /><Drop x={78} y={184} s={1.1} delay=".5s" />
      <Drop x={130} y={104} s={0.9} delay=".3s" /><Drop x={140} y={148} s={1.1} delay=".6s" />
      <Drop x={212} y={136} s={0.9} delay=".5s" /><Drop x={196} y={164} s={0.7} delay=".8s" />
    </svg>
  );
}

/* ---------- 아이콘 (48×48) ---------- */
const ICONS = {
  voice: <><path d="M6 12q0-6 6-6h18q6 0 6 6v10q0 6-6 6H18l-8 7v-7q-4-1-4-6z" fill={C.blue} /><path d="M18 33h14l7 6v-6q4-1 4-5V19q0-4-4-4v7q0 9-9 9H20z" fill={C.sky} /><g fill={C.white}><circle cx="14" cy="17" r="2.3" /><circle cx="21" cy="17" r="2.3" /><circle cx="28" cy="17" r="2.3" /></g></>,
  idea: <><path d="M24 5a14 14 0 0 0-8 25q2 2 2 5h12q0-3 2-5a14 14 0 0 0-8-25z" fill={C.yellow} /><path d="M19 38h10M21 42h6" stroke={C.navy} strokeWidth="3" strokeLinecap="round" /><path d="M24 34V22m-5-4 5 4 5-4" fill="none" stroke="#c99a45" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></>,
  heart: <><path d="M24 41C2 26 8 8 18 9q4 0 6 5 2-5 6-5c10-1 16 17-6 32z" fill={C.coral} /><path d="M14 18q1-4 5-4" fill="none" stroke={C.white} strokeWidth="3" strokeLinecap="round" /></>,
  send: <><path d="M5 23 43 7 32 41 22 30z" fill={C.mint} /><path d="M43 7 22 30v11l5-6z" fill="#7fc2ad" /></>,
  reply: <><path d="M8 20 24 8l16 12v19q0 3-3 3H11q-3 0-3-3z" fill={C.sky} /><rect x="13" y="12" width="22" height="22" rx="3" fill={C.white} /><path d="m18 21 4 4 8-8" fill="none" stroke={C.mint} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><path d="m8 21 16 12 16-12v18q0 3-3 3H11q-3 0-3-3z" fill={C.blue} /></>,
  jobs: <><path d="M18 14v-4q0-2 2-2h8q2 0 2 2v4" fill="none" stroke={C.navy} strokeWidth="3.4" /><rect x="6" y="14" width="36" height="26" rx="5" fill={C.blue} /><path d="M6 25h36" stroke={C.sky} strokeWidth="3" /><rect x="20" y="21" width="8" height="8" rx="2" fill={C.yellow} /></>,
  education: <><path d="M24 14Q16 8 5 10v27q11-2 19 4 8-6 19-4V10q-11-2-19 4z" fill={C.mint} /><path d="M24 14v27" stroke={C.white} strokeWidth="2.6" /><path d="M11 18q5 0 8 2M11 25q5 0 8 2M37 18q-5 0-8 2M37 25q-5 0-8 2" fill="none" stroke={C.white} strokeWidth="2.2" strokeLinecap="round" /></>,
  housing: <><rect x="32" y="9" width="6" height="12" fill="#e59a86" /><path d="M10 22h28v17q0 3-3 3H13q-3 0-3-3z" fill={C.yellow} /><path d="M24 6 5 23q3 4 6 1l13-11 13 11q3 3 6-1z" fill={C.coral} /><path d="M20 42V31q0-2 2-2h4q2 0 2 2v11z" fill={C.navy} /></>,
  welfare: <><path d="M8 24q0-12 17-12 5-5 9-4l-1 6q4 3 5 7h4v9h-5q-2 3-5 5v6h-6v-4h-7v4h-6v-6q-5-4-5-11z" fill="#fbc7b8" /><circle cx="33" cy="22" r="2" fill={C.ink} /><circle cx="20" cy="8" r="6" fill={C.yellow} /><path d="M17 17h8" stroke="#e08f79" strokeWidth="2.6" strokeLinecap="round" /></>,
  participation: <><circle cx="14" cy="16" r="7" fill={C.sky} /><path d="M3 38q0-13 11-13t11 13z" fill={C.sky} /><circle cx="34" cy="16" r="7" fill={C.yellow} /><path d="M23 38q0-13 11-13t11 13z" fill={C.yellow} /><circle cx="24" cy="20" r="8" fill={C.coral} /><path d="M11 43q0-14 13-14t13 14z" fill={C.coral} /></>,
  local: <><path d="M4 36q20-9 40 0v6H4z" fill={C.mint} /><path d="M24 4a13 13 0 0 0-13 13c0 9 13 21 13 21s13-12 13-21A13 13 0 0 0 24 4z" fill={C.blue} /><circle cx="24" cy="17" r="5.5" fill={C.white} /></>,
  mind: <><path d="M24 42C6 30 9 14 17 14q5 0 7 5 2-5 7-5c8 0 11 16-7 28z" fill="#f7bccb" /><path d="M24 17q-1-8 5-12" fill="none" stroke={C.mint} strokeWidth="3" strokeLinecap="round" /><path d="M29 5q8-3 10 4-8 3-10-4z" fill={C.mint} /><path d="M18 27q6 6 12 0" fill="none" stroke={C.white} strokeWidth="2.8" strokeLinecap="round" /></>,
};
export const Icon = ({ name, size = 40 }) => <svg className="art-icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">{ICONS[name]}</svg>;

/* ---------- 비어 있을 때 ---------- */
export function SproutArt() {
  return (
    <svg className="sprout" width="180" height="120" viewBox="0 0 180 120" aria-hidden="true">
      <ellipse cx="90" cy="108" rx="66" ry="9" fill="#eff3fc" />
      <path d="M66 74h48l-6 30q-1 5-6 5H78q-5 0-6-5z" fill={C.coral} /><rect x="61" y="68" width="58" height="11" rx="5" fill="#f0a390" />
      <path d="M90 68V38" stroke="#7fc2ad" strokeWidth="4" strokeLinecap="round" />
      <path d="M90 48q-24 2-26-18 24-2 26 18z" fill={C.mint} /><path d="M90 40q2-24 26-20 0 22-26 20z" fill="#c3e8dc" />
      <g transform="translate(142 34)"><g className="bob"><path d="M-8 10l-8 13 18-11z" fill={C.blue} /><rect x="-23" y="-14" width="46" height="28" rx="14" fill={C.blue} /><g fill={C.white}><circle cx="-10" r="2.6" /><circle r="2.6" /><circle cx="10" r="2.6" /></g></g></g>
      <Heart x={34} y={44} s={1.1} fill={C.yellow} delay=".4s" />
    </svg>
  );
}
