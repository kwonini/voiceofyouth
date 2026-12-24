import { Link } from 'react-router';
import { API } from '../api.js';
import { BOARDS, STAGES } from '../constants.js';
import { toast, useAction, useData, useTitle } from '../hooks.jsx';
import { Empty, Field, Form, Loaded, StageChip } from '../components.jsx';
import { ago, monday, name } from '../utils.js';

export default function Admin() {
  useTitle('운영');
  const topic = useData(['topic'], () => API.topic(monday()));
  const candidates = useData(['proposals', 'candidates'], () => API.proposals({ stage: 'collecting', limit: 4 }));
  const reports = useData(['reports'], () => API.reports());
  const crisis = useData(['crisis'], () => API.crisisPosts());
  const working = useData(['working'], () => API.working());
  return (
    <>
      <h1>운영</h1>
      <Loaded of={[topic, candidates, reports, crisis, working]}>{(t, c, r, risky, work) => (
        <>
          <Topic topic={t} candidates={c.rows} />
          <Reports list={r} />
          <section className="card">
            <h2>위기 단어가 들어간 글</h2><p className="small">글에는 109 상담전화 안내가 자동으로 붙어요. 하루 한 번 이상 확인하고, 필요하면 운영 원칙에 따라 대응하세요.</p>
            {risky.map((p) => (
              <Link key={p.id} className="item" to={`/community/${p.id}`}><span className="ttl">{p.title}</span><span className="meta"><span>{BOARDS[p.board]} · {name(p)}</span><span>{ago(p.created_at)}</span><span className="chip">109 안내 표시됨</span></span></Link>
            ))}
            {!risky.length && <Empty>해당하는 글이 없어요.</Empty>}
          </section>
          <Deliveries list={work} />
        </>
      )}</Loaded>
    </>
  );
}

function Topic({ topic, candidates }) {
  const { run } = useAction();
  const clear = () => run(async () => { await API.clearTopic(topic.id); toast('이번 주 주제를 내렸어요.'); });
  const choose = (id) => async (f) => { await API.setTopic(monday(), id, f.note); toast('이번 주 토론 주제를 정했어요. 작성자에게 알림이 갔어요.'); };
  return (
    <section className="card col">
      <h2>이번 주 토론 주제 ({monday()} 주)</h2>
      {topic
        ? <div className="box b between mid-align"><span>지금 주제: <strong>{topic.p.title}</strong></span><button type="button" className="btn sm" onClick={clear}>주제 내리기</button></div>
        : <p className="small">이번 주 주제가 아직 없어요. 아래 후보에서 하나 골라주세요. 고르면 제안 작성자에게 알림이 가요.</p>}
      <div>
        {candidates.map((p) => (
          <div key={p.id} className="item">
            <Link className="ttl" to={`/proposals/${p.id}`}>{p.title}</Link>
            <span className="meta"><span>공감 {p.empathy_count}</span><span>토론 {p.comment_count}</span><span>{ago(p.created_at)}</span></span>
            <Form className="row" onSubmit={choose(p.id)} footer={(busy) => <button className={`btn sm ${topic ? '' : 'p'}`} disabled={!!topic || busy}>이번 주 주제로</button>}>
              <label className="sr" htmlFor={`note-${p.id}`}>한 줄 소개</label>
              <input className="in grow" id={`note-${p.id}`} name="note" maxLength={300} placeholder="한 줄 소개 (선택)" disabled={!!topic} />
            </Form>
          </div>
        ))}
        {!candidates.length && <Empty>공감을 모으고 있는 제안이 없어요.</Empty>}
      </div>
    </section>
  );
}

const KIND = { post: '글', proposal: '제안', comment: '댓글' };
function linkOf({ kind, id, target }) {
  if (kind === 'post') return `/community/${id}`;
  if (kind === 'proposal') return `/proposals/${id}`;
  return target.post_id ? `/community/${target.post_id}` : `/proposals/${target.proposal_id}`;
}
function Reports({ list }) {
  const { run, busy } = useAction();
  const decide = (x, hide) => run(async () => { await API.setHidden(x.kind, x.id, hide); toast(hide ? '가렸어요.' : '보이게 두고 신고를 닫았어요.'); });
  return (
    <section className="card">
      <h2>처리 안 된 신고 {list.length}건</h2><p className="small">서로 다른 3명이 신고하면 자동으로 가려져요. 확인 후 가리기 또는 보이게 두기를 골라주세요.</p>
      {list.map((x) => (
        <div key={x.key} className="item">
          <span className="meta"><span className="chip g">{KIND[x.kind]}</span><span>{x.reasons.join(', ')}</span><span>신고 {x.count}건</span><span>{ago(x.at)}</span>{x.target.hidden && <span className="chip w">가려짐</span>}</span>
          <span className="f15">“{[x.target.title, x.target.body || x.target.problem].filter(Boolean).join('. ').slice(0, 120)}”</span>
          <div className="row">
            <Link className="btn sm" to={linkOf(x)}>보기</Link>
            <button type="button" className="btn sm" disabled={busy} onClick={() => decide(x, true)}>가리기</button>
            <button type="button" className="btn sm" disabled={busy} onClick={() => decide(x, false)}>보이게 두기</button>
          </div>
        </div>
      ))}
      {!list.length && <Empty>처리할 신고가 없어요.</Empty>}
    </section>
  );
}

const ORDER = Object.keys(STAGES);
function Deliveries({ list }) {
  const save = (id) => async (f) => {
    if (!f.agency) return '전달한 기관을 써주세요.';
    if (!f.date) return '전달한 날을 골라주세요.';
    await API.deliver(id, f);
    toast('전달 기록을 저장했어요.');
  };
  return (
    <section className="card">
      <h2>검토·전달할 제안</h2>
      {[...list].sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage)).map((p) => (
        <div key={p.id} className="item">
          <Link className="ttl" to={`/proposals/${p.id}`}>{p.title}</Link>
          <span className="meta"><StageChip stage={p.stage} /><span>공감 {p.empathy_count}</span><span>{p.agency ? `${p.agency} · ${p.delivered_at}` : p.scope_sido || '전국'}</span></span>
          <Form className="col mt6" onSubmit={save(p.id)} footer={(busy) => <div className="row"><button className="btn sm p" disabled={busy}>전달 기록 저장</button><span className="small">답변을 적으면 「답변 도착」 단계가 돼요.</span></div>}>
            <div className="g2 gap12">
              <Field label="전달한 기관" id={`ag-${p.id}`}><input className="in" id={`ag-${p.id}`} name="agency" maxLength={60} defaultValue={p.agency || ''} placeholder="예: 창원시 청년정책담당관" /></Field>
              <Field label="전달한 날" id={`dt-${p.id}`}><input className="in" id={`dt-${p.id}`} name="date" type="date" defaultValue={p.delivered_at || ''} /></Field>
            </div>
            <Field label="받은 답변 (있으면)" id={`an-${p.id}`}><textarea className="in" id={`an-${p.id}`} name="answer" rows="2" maxLength={3000} defaultValue={p.answer || ''} /></Field>
          </Form>
        </div>
      ))}
      {!list.length && <Empty>검토할 제안이 없어요. 공감이 100개 모이면 여기에 나타나요.</Empty>}
    </section>
  );
}
