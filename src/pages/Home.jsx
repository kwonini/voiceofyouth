import { useState } from 'react';
import { Link } from 'react-router';
import { API } from '../api.js';
import { BOARDS, CATS, STAGES, SUBMIT_TO, TILES } from '../constants.js';
import { useAuth, useData, useTitle } from '../hooks.jsx';
import { HeroArt, Icon, SproutArt } from '../Art.jsx';
import { Bar, Empty, HBar, Loaded, TopicCard, Verified } from '../components.jsx';
import { ago, CAPITAL, maxOf, monday, num, place, risingWords, sum } from '../utils.js';

const DAY = 864e5;

export default function Home() {
  useTitle('');
  const { user } = useAuth();
  const numbers = useData(['home'], async () => {
    const now = Date.now();
    const [regions, sigungu, categories, delivered, texts] = await Promise.all([
      API.regions(), API.sigungu(), API.categories(), API.deliveredCount(),
      API.texts(new Date(now - 35 * DAY).toISOString(), new Date(now).toISOString()),
    ]);
    return { regions, sigungu, categories, delivered, rising: risingWords(texts, new Date(now - 7 * DAY)) };
  });
  const topic = useData(['topic'], () => API.topic(monday()));
  const top = useData(['proposals', 'top'], () => API.proposals({ limit: 5 }));
  const posts = useData(['posts', 'home', user?.sido], () => API.posts({ sido: user?.sido, limit: 4 }));

  return (
    <Loaded of={[numbers, topic, top, posts]}>{(n, t, best, stories) => {
      const cats = Object.keys(CATS).map((k) => {
        const c = n.categories.find((x) => x.category === k);
        return { key: k, count: c?.proposal_count || 0, empathy: c?.empathy_count || 0 };
      }).sort((a, b) => b.count - a.count);
      return (
        <>
          <section className="hero">
            <div className="hero-text">
              <h1>전국 청년 목소리</h1>
              <p>전국 청년의 고민이 정책이 되는 곳.{' '}<br />지금 청년들이 어떤 정책을 원하는지 한눈에 보세요.</p>
              <div className="row"><Link className="btn p" to="/community/new">고민 나누기</Link><Link className="btn" to="/proposals/new">정책 제안하기</Link></div>
            </div>
            <HeroArt />
          </section>
          <TopicCard topic={t} withNote />
          <div className="g3">
            <Count icon="voice" label="모인 목소리" value={num(sum(n.regions.map((r) => r.voice_count)))} />
            <Count icon="idea" label="정책 제안" value={num(sum(cats.map((c) => c.count)))} />
            <Count icon="send" label="제출된 제안" value={num(n.delivered)} />
          </div>
          <Journey />
          <section className="card col">
            <div className="between"><h2>이번 주 급상승 키워드</h2><span className="small">최근 7일 글·제안을 지난 4주 평균과 비교</span></div>
            {n.rising.length
              ? <div className="row">{n.rising.map((w, i) => <span key={w.word} className="kw">{i + 1}. {w.word} <small>{w.count}회{w.isNew && ' · 새로 등장'}</small></span>)}</div>
              : <p className="small">글과 제안이 더 모이면 여기에 키워드가 나타나요.</p>}
          </section>
          <RegionMap regions={n.regions} sigungu={n.sigungu} initial={user?.sido || '서울'} />
          <div className="g2">
            <section className="card col">
              <div className="between"><h2>분야별 제안</h2><Link className="small" to="/proposals">전체 보기</Link></div>
              {cats.map((c) => (
                <Link key={c.key} className="cat" to={`/proposals?cat=${c.key}`}>
                  <Icon name={c.key} size={36} />
                  <div className="grow1"><div className="between f14"><span>{CATS[c.key]}</span><span className="small">제안 {num(c.count)} · 공감 {num(c.empathy)}</span></div>
                  <Bar value={c.count} max={maxOf(cats.map((x) => x.count))} /></div>
                </Link>
              ))}
            </section>
            <section className="card">
              <h2>공감 많은 제안</h2>
              {best.rows.map((p, i) => (
                <Link key={p.id} className="item" to={`/proposals/${p.id}`}>
                  <span className="meta"><span className="chip">{CATS[p.category]}</span><span>{STAGES[p.stage]}</span><span>{p.scope_sido || '전국'}</span></span>
                  <span className="ttl">{i + 1}. {p.title}</span><span className="small">공감 {p.empathy_count} / 100</span>
                </Link>
              ))}
              {!best.rows.length && <div className="blank"><SproutArt /><p>아직 제안이 없어요.<br /><Link className="under" to="/proposals/new">첫 제안을 남겨주세요.</Link></p></div>}
            </section>
          </div>
          <section className="card">
            <div className="between"><h2>{user?.sido || '전국'} 청년들의 이야기</h2><Link className="small" to="/community">커뮤니티</Link></div>
            {stories.rows.map((p) => (
              <Link key={p.id} className="item" to={`/community/${p.id}`}>
                <span className="ttl">{p.title}</span>
                <span className="meta"><span>{BOARDS[p.board]}</span><span>{place(p)}</span><Verified item={p} /><span>공감 {p.empathy_count}</span><span>{ago(p.created_at)}</span></span>
              </Link>
            ))}
            {!stories.rows.length && <Empty>아직 글이 없어요. <Link className="under" to="/community/new">첫 이야기를 남겨주세요.</Link></Empty>}
          </section>
        </>
      );
    }}</Loaded>
  );
}

const Count = ({ icon, label, value }) => (
  <div className="card count"><Icon name={icon} size={48} /><div><div className="stat-l">{label}</div><div className="stat">{value}</div></div></div>
);

/** 고민이 정책이 되는 과정 */
const STEPS = [
  ['voice', '고민 나누기', '커뮤니티에 편하게 이야기해요'],
  ['idea', '정책 제안', '고민을 제안으로 다듬어요'],
  ['heart', '공감 100개', '모이면 운영자가 검토해요'],
  ['send', `${SUBMIT_TO}에 제출`, '모인 제안을 정리해 제출해요'],
  ['reply', '답변 공개', '받은 답변을 모두에게 알려요'],
];
function Journey() {
  return (
    <section className="card col">
      <h2>고민이 정책이 되기까지</h2>
      <ol className="journey">
        {STEPS.map(([icon, title, text], i) => (
          <li key={icon}><span className="orb"><Icon name={icon} size={44} /></span><div><b>{i + 1}. {title}</b><span className="small">{text}</span></div></li>
        ))}
      </ol>
    </section>
  );
}

function RegionMap({ regions, sigungu, initial }) {
  const [picked, setPicked] = useState(null);
  const selected = picked || initial;
  const count = Object.fromEntries(regions.map((r) => [r.sido, r.voice_count]));
  const total = sum(regions.map((r) => r.voice_count));
  const capital = sum(CAPITAL.map((s) => count[s] || 0));
  const max = maxOf(regions.map((r) => r.voice_count));
  const here = count[selected] || 0;
  const rows = sigungu.filter((x) => x.sido === selected).slice(0, 8);
  const rest = here - sum(rows.map((x) => x.voice_count));
  return (
    <div className="g2 region">
      <section className="card col">
        <h2>지역별 목소리</h2>
        <p className="small">수도권 {num(capital)} · 비수도권 {num(total - capital)}<span className="only-d inline"> · 칸을 눌러 시·군·구를 보세요</span></p>
        <div className="map">
          {TILES.map(([sido, x, y]) => {
            const n = count[sido] || 0;
            const shade = n ? Math.min(4, 1 + Math.floor((n / max) * 3.999)) : 0;
            return (
              <button key={sido} type="button" className={`tile s${shade}`} style={{ gridArea: `${y + 1} / ${x + 1}` }} aria-pressed={sido === selected} aria-label={`${sido} ${n}건`} onClick={() => setPicked(sido)}>
                <b>{sido}</b><span>{n}</span>
              </button>
            );
          })}
        </div>
        <div className="scale only-d" aria-hidden="true">적음 {[0, 1, 2, 3, 4].map((s) => <i key={s} className={`s${s}`} />)} 많음</div>
      </section>
      <section className="card col">
        <h2>{selected} 시·군·구별</h2>
        <p className="small">{selected} 전체 {num(here)}건. 5건 미만인 시·군·구는 누군가 드러나지 않도록 따로 표시하지 않아요.</p>
        {rows.map((x) => <HBar key={x.sigungu} label={x.sigungu} width={76} value={x.voice_count} max={rows[0].voice_count} />)}
        {!here && <div className="blank only-d"><SproutArt /><p>{selected}의 첫 목소리를 기다리고 있어요.</p></div>}
        {rest > 0 && <p className="small">그 밖의 시·군·구 합계 {num(rest)}건</p>}
        <Link className="small" to="/community">커뮤니티에서 글 보기 →</Link>
      </section>
    </div>
  );
}
