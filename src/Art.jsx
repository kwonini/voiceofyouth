/* 이 서비스를 위해 직접 그린 SVG 그림. 외부 이미지나 아이콘 세트를 쓰지 않았습니다.
   모두 꾸밈용이라 화면낭독기에서는 읽지 않습니다. */

// 파스텔톤. text는 말풍선 글자처럼 또렷해야 하는 곳에 씁니다.
const C = { blue: '#9db5ec', navy: '#7d94cf', sky: '#cbd8f7', coral: '#f8b9a8', yellow: '#fbdf9a', mint: '#a9dccb', ink: '#4a4f68', text: '#33406b', white: '#fff' };

/* ---------- 첫머리 장면 ---------- */
/** 상반신 인물. 머리 가운데가 (0,0)입니다. */
function Person({ x, y, skin, hair, top, style, arm, glasses, flip }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}>
      {style === 'long' && <path d="M-27 0a27 27 0 0 1 54 0v34q0 10-10 10h-34q-10 0-10-10z" fill={hair} />}
      <path d="M-44 120V74q0-30 30-32h28q30 2 30 32v46z" fill={top} />
      <path d="M-9 14h18v26q-9 10-18 0z" fill={skin} />
      <path d="M-9 25q9 8 18 0v5q-9 8-18 0z" fill="#000" opacity=".1" />
      <circle r="23" fill={skin} />
      {style === 'short' && <path d="M-25 2q-4-30 24-31 30-1 26 31-3-13-12-16-16 6-31 1-6 5-7 15z" fill={hair} />}
      {style === 'long' && <path d="M-25 4q-3-32 25-32t25 32q-4-14-14-20-12 12-30 9-5 4-6 11z" fill={hair} />}
      {style === 'bun' && <><circle cy="-31" r="11" fill={hair} /><path d="M-25 1q-2-29 25-29t25 29q-9-17-25-17T-25 1z" fill={hair} /></>}
      {style === 'curly' && <g fill={hair}><circle cx="-19" cy="-12" r="10" /><circle cx="-8" cy="-22" r="11" /><circle cx="8" cy="-22" r="11" /><circle cx="19" cy="-12" r="10" /><circle cx="0" cy="-16" r="10" /></g>}
      <g fill={C.ink}><circle cx="-8" cy="2" r="2.4" /><circle cx="8" cy="2" r="2.4" /></g>
      {glasses && <g fill="none" stroke={C.ink} strokeWidth="1.8"><circle cx="-8" cy="2" r="6.5" /><circle cx="8" cy="2" r="6.5" /><path d="M-1.5 2h3" /></g>}
      <g fill={C.coral} opacity=".35"><circle cx="-14" cy="9" r="3.6" /><circle cx="14" cy="9" r="3.6" /></g>
      <path d="M-6 9q6 7 12 0" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
      {arm === 'up' && <><path d="M34 74q20-14 21-44" fill="none" stroke={top} strokeWidth="17" strokeLinecap="round" /><circle cx="55" cy="22" r="9" fill={skin} /></>}
      {arm === 'horn' && (
        <>
          <path d="M-34 78q-22-10-24-36" fill="none" stroke={top} strokeWidth="17" strokeLinecap="round" /><circle cx="-57" cy="35" r="9" fill={skin} />
          <path d="M-50 20l-34-17v42l34-15z" fill={C.yellow} /><rect x="-52" y="17" width="14" height="16" rx="4" fill={C.coral} /><ellipse cx="-84" cy="24" rx="5" ry="21" fill="#f3cd78" />
        </>
      )}
    </g>
  );
}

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

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 480 300" aria-hidden="true">
      <circle cx="398" cy="66" r="34" fill={C.yellow} />
      <g fill={C.white}><path d="M40 78h70a15 15 0 0 0-6-29 24 24 0 0 0-45-5 18 18 0 0 0-19 34z" /><path d="M318 104h50a11 11 0 0 0-3-21 18 18 0 0 0-34-3 13 13 0 0 0-13 24z" opacity=".8" /></g>
      {/* 마을과 청사 */}
      <g fill="#d3dff8">
        <rect x="18" y="150" width="54" height="150" rx="6" /><rect x="80" y="122" width="44" height="178" rx="6" /><rect x="362" y="138" width="46" height="162" rx="6" /><rect x="414" y="168" width="50" height="132" rx="6" />
        <path d="M168 148l72-40 72 40z" /><rect x="178" y="154" width="124" height="146" />
      </g>
      <g fill={C.white} opacity=".75">
        {[164, 188, 212].map((y) => <g key={y}><rect x="29" y={y} width="12" height="12" rx="2" /><rect x="49" y={y} width="12" height="12" rx="2" /><rect x="425" y={y + 18} width="12" height="12" rx="2" /><rect x="443" y={y + 18} width="12" height="12" rx="2" /></g>)}
        {[138, 162].map((y) => <g key={y}><rect x="90" y={y} width="9" height="12" rx="2" /><rect x="106" y={y} width="9" height="12" rx="2" /><rect x="373" y={y + 16} width="9" height="12" rx="2" /><rect x="389" y={y + 16} width="9" height="12" rx="2" /></g>)}
        {[190, 216, 242, 268].map((x) => <rect key={x} x={x} y="162" width="12" height="80" rx="3" />)}
      </g>
      <path d="M240 108V80" stroke={C.navy} strokeWidth="3" strokeLinecap="round" /><path d="M241 80q12-6 22 0v15q-10-6-22 0z" fill={C.coral} />
      <path d="M0 300v-26q120-26 240-10t240-6v42z" fill={C.mint} />
      <Person x={88} y={206} skin="#fbdcc4" hair="#8a7470" top={C.mint} style="bun" />
      <Person x={392} y={204} skin="#f2cfb3" hair="#a88670" top={C.navy} style="short" arm="horn" flip glasses />
      <Person x={184} y={192} skin="#ffe6d2" hair="#6f7391" top={C.coral} style="long" />
      <Person x={296} y={194} skin="#e6bd9d" hair="#7a6d80" top={C.blue} style="curly" arm="up" />
      <Bubble x={74} y={138} w={76} text="월세" fill={C.white} color={C.text} tail={8} delay="0s" />
      <Bubble x={180} y={122} w={76} text="취업" fill={C.coral} color="#5a2a1c" tail={2} delay=".3s" />
      <Bubble x={318} y={126} w={76} text="마음" fill={C.sky} color={C.text} tail={-8} delay=".6s" />
      <Heart x={132} y={92} s={1.1} fill={C.coral} delay=".5s" /><Heart x={440} y={140} s={1.3} fill={C.coral} delay=".2s" /><Heart x={262} y={138} s={0.8} fill={C.yellow} delay=".8s" />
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
