import { Link, useNavigate, useSearchParams } from 'react-router';
import { API } from '../api.js';
import { BOARDS, CATS, STAGES, SUBMIT_TO, TILES, WORDS } from '../constants.js';
import { useData, useTitle } from '../hooks.jsx';
import { Empty, HBar, Loaded, Pills, Stat } from '../components.jsx';
import { Banner } from '../Shapes.jsx';
import { CAPITAL, num, postText, proposalText, quarterOf, quarters, sum, wordCounts, ymd } from '../utils.js';

function countBy(list, key) {
  const out = {};
  for (const x of list) out[key(x)] = (out[key(x)] || 0) + 1;
  return out;
}

/** 원본 목록에서 리포트에 쓸 숫자를 만듭니다. */
function summarize({ posts, proposals }) {
  const byCat = countBy(proposals, (p) => p.category);
  const bySido = countBy([...posts.map((p) => p.sido), ...proposals.map((p) => p.author_sido)], String);
  const regions = TILES.map(([s]) => [s, bySido[s] || 0]).sort((a, b) => b[1] - a[1]);
  const total = sum(regions.map((r) => r[1]));
  const capital = sum(regions.filter(([s]) => CAPITAL.includes(s)).map((r) => r[1]));
  const share = (n) => `${num(n)}건${total ? ` (${Math.round((n / total) * 100)}%)` : ''}`;
  const topCat = (inCapital) => {
    const best = Object.entries(countBy(proposals.filter((p) => CAPITAL.includes(p.author_sido) === inCapital), (p) => p.category)).sort((a, b) => b[1] - a[1])[0];
    return best ? `${CATS[best[0]]} (${best[1]}건)` : '아직 없어요';
  };
  return {
    regions, total,
    capital: share(capital), local: share(total - capital), capitalTop: topCat(true), localTop: topCat(false),
    cats: Object.keys(CATS).map((k) => ({ key: k, count: byCat[k] || 0, empathy: sum(proposals.filter((p) => p.category === k).map((p) => p.empathy_count)) })).sort((a, b) => b.count - a.count),
    boards: countBy(posts, (p) => p.board),
    words: Object.entries(wordCounts([...posts.map(postText), ...proposals.map(proposalText)])).sort((a, b) => b[1] - a[1]).slice(0, 10),
    top: [...proposals].sort((a, b) => b.empathy_count - a.empathy_count).slice(0, 5),
  };
}

export default function Report() {
  useTitle('분기 리포트');
  const navigate = useNavigate();
  const [q] = useSearchParams();
  const all = quarters();
  const key = all.includes(q.get('q')) ? q.get('q') : all[0];
  const year = Number(key.slice(0, 4));
  const n = Number(key.slice(-1));
  const report = useData(['report', key], async () => {
    const from = new Date(year, n * 3 - 3, 1);
    const to = new Date(year, n * 3, 1);
    const [activity, texts, deliveries] = await Promise.all([
      API.activity(from.toISOString(), to.toISOString()), API.texts(from.toISOString(), to.toISOString()), API.deliveries(ymd(from), ymd(to)),
    ]);
    return { activity, deliveries, ...summarize(texts) };
  }, { keep: true });

  return (
    <>
      <div className="between mid-align no-print">
        <Pills label="분기 선택" options={all.map((k) => [k, k.replace('-', ' ')])} value={key} onPick={(k) => navigate(`/report?q=${k}`, { replace: true })} />
        <button type="button" className="btn" onClick={() => window.print()}>인쇄 · PDF로 저장</button>
      </div>
      <Banner art="report" title="보이스 오브 청년 분기 리포트" sub={`${year}년 ${n}분기 (${n * 3 - 2}~${n * 3}월)${key === quarterOf(new Date()) ? ' · 진행 중인 분기라 숫자가 계속 바뀌어요' : ''}`} />
      <Loaded of={report}>{(r) => (
        <>
          <div className="g3">
            <Stat label="새로 가입한 청년" value={num(r.activity.members)} />
            <Stat label="정책 제안" value={num(r.activity.proposals)} />
            <Stat label="커뮤니티 글" value={num(r.activity.posts)} />
            <Stat label="댓글·토론" value={num(r.activity.comments)} />
            <Stat label="공감" value={num(r.activity.empathies)} />
            <Stat label="제출 · 답변" value={`${r.deliveries.length} · ${r.deliveries.filter((d) => d.answer).length}`} />
          </div>
          <section className="card col">
            <h2>분야별 제안</h2><p className="small">제2차 청년정책 기본계획 5대 분야와 플랫폼 추가 분야 2개 기준</p>
            {r.cats.map((c) => <HBar key={c.key} label={CATS[c.key]} width={108} value={c.count} max={r.cats[0].count} valueWidth={130}>제안 {num(c.count)} · 공감 {num(c.empathy)}</HBar>)}
          </section>
          <div className="g2">
            <section className="card col gap8">
              <h2>지역별 목소리</h2><p className="small">글과 제안 합계 {num(r.total)}건 · 많은 순</p>
              {r.regions.map(([s, c]) => <HBar key={s} label={s} width={36} value={c} max={r.regions[0][1]} />)}
            </section>
            <div className="col gap16">
              <section className="card col">
                <h2>수도권과 비수도권</h2>
                <div className="g2 keep gap12">
                  <div className="box bg"><strong>수도권</strong><div className="big">{r.capital}</div><div className="small">가장 많은 제안 분야<br />{r.capitalTop}</div></div>
                  <div className="box b"><strong>비수도권</strong><div className="big">{r.local}</div><div className="f13">가장 많은 제안 분야<br />{r.localTop}</div></div>
                </div>
              </section>
              <section className="card col gap8">
                <h2>커뮤니티 게시판</h2>
                {Object.entries(BOARDS).map(([k, text]) => <div key={k} className="between f14"><span>{text}</span><span className="small">{num(r.boards[k])}건</span></div>)}
              </section>
              <section className="card col">
                <h2>많이 나온 키워드</h2>
                {r.words.length ? <div className="row">{r.words.map(([w, c]) => <span key={w} className="kw">{w} <small>{c}</small></span>)}</div> : <p className="small">아직 집계할 글이 없어요.</p>}
                <p className="small">미리 정한 정책 관련 단어 {WORDS.length}개가 나온 글의 수예요. 흐름을 보는 참고용으로 써주세요.</p>
              </section>
            </div>
          </div>
          <section className="card col">
            <h2>공감 많은 제안</h2>
            {r.top.length ? (
              <ol className="col ranks">{r.top.map((p) => (
                <li key={p.id}><Link className="ttl" to={`/proposals/${p.id}`}>{p.title}</Link><div className="meta"><span>{CATS[p.category]}</span><span>{p.scope_sido || '전국'}</span><span>공감 {p.empathy_count}</span><span>{STAGES[p.stage]}</span></div></li>
              ))}</ol>
            ) : <Empty>이 분기에 올라온 제안이 아직 없어요.</Empty>}
          </section>
          <section className="card">
            <h2>{SUBMIT_TO} 제출과 답변</h2>
            {r.deliveries.map((d) => (
              <div key={d.id} className="item"><Link className="ttl" to={`/proposals/${d.id}`}>{d.title}</Link><span className="meta"><span>{d.agency}</span><span>{d.delivered_at}</span><span className="chip">{STAGES[d.stage]}</span></span><span className="sub pre f14">{d.answer || '답변을 기다리고 있어요.'}</span></div>
            ))}
            {!r.deliveries.length && <Empty>이 분기에 제출된 제안이 아직 없어요.</Empty>}
          </section>
          <p className="small">개인을 알아볼 수 있는 정보 없이, 공개된 글과 제안의 숫자만 모은 리포트예요.</p>
        </>
      )}</Loaded>
    </>
  );
}
