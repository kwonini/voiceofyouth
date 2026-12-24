import { Link, useNavigate, useSearchParams } from 'react-router';
import { API } from '../api.js';
import { CATS, STAGES, SUBMIT_TO } from '../constants.js';
import { toast, useAuth, useData, useEnter, useTitle } from '../hooks.jsx';
import { Bar, Comments, Empty, Field, Form, LikeButton, Loaded, Manage, More, Pills, Select, StageChip, TopicCard } from '../components.jsx';
import { Icon } from '../Art.jsx';
import { Banner, Strip } from '../Shapes.jsx';
import Hidden from './Hidden.jsx';
import { ago, checkLength, monday, name, num, withQuery } from '../utils.js';

export function ProposalList() {
  useTitle('정책 제안');
  const navigate = useNavigate();
  const [q] = useSearchParams();
  const cat = CATS[q.get('cat')] ? q.get('cat') : '';
  const sort = q.get('sort') === 'new' ? 'new' : 'emp';
  const limit = Math.min(1000, Number(q.get('n')) || 30);
  const list = useData(['proposals', cat, sort, limit], () => API.proposals({ cat, sort, limit }), { keep: true });
  const topic = useData(['topic'], () => API.topic(monday()));
  const show = (next) => navigate(withQuery('/proposals', { cat, sort, ...next }), { replace: true });
  return (
    <>
      <Banner art="proposals" title="정책 제안" sub={`공감이 100개 모이면 운영자가 정리해 ${SUBMIT_TO}에 제출하고, 답변을 공개해요.`}>
        <Link className="btn p only-d start" to="/proposals/new">제안하기</Link>
      </Banner>
      <TopicCard topic={topic.data} />
      <Pills label="정책 분야" options={[['', '전체'], ...Object.entries(CATS)]} value={cat} onPick={(v) => show({ cat: v })} />
      <div className="between mid-align">
        <Pills label="정렬" options={[['emp', '공감 많은 순'], ['new', '최신순']]} value={sort} onPick={(v) => show({ sort: v })} />
        {list.data && <span className="small">제안 {num(list.data.count)}개</span>}
      </div>
      <Loaded of={list}>{(data) => (
        <>
          <section className="card list">
            {data.rows.map((p) => (
              <Link key={p.id} className="item" to={`/proposals/${p.id}`}>
                <span className="meta"><Icon name={p.category} size={26} /><span className="chip">{CATS[p.category]}</span><StageChip stage={p.stage} /><span>{p.scope_sido || '전국'}</span></span>
                <span className="ttl f17">{p.title}</span>
                <Bar value={p.empathy_count} max={100} />
                <span className="meta"><span>공감 {p.empathy_count} / 100</span><span>토론 {p.comment_count}</span><span>{name(p)}</span><span>{ago(p.created_at)}</span></span>
              </Link>
            ))}
            {!data.rows.length && <Empty art="proposals">{cat && '이 분야의 '}첫 제안을 남겨주세요.</Empty>}
          </section>
          <More data={data} onMore={(n) => show({ n })} />
        </>
      )}</Loaded>
      <Link className="btn p fab" to="/proposals/new">+ 제안하기</Link>
    </>
  );
}

export function ProposalDetail({ id }) {
  const { uid, user } = useAuth();
  const enter = useEnter();
  const page = useData(['proposal', id], async () => {
    const p = await API.proposal(id);
    if (!p) return null;
    const [comments, liked, source] = await Promise.all([
      API.comments('proposal', id), user ? API.liked(uid, 'proposal', id) : false, p.source_post_id ? API.post(p.source_post_id) : null,
    ]);
    return { p, comments, liked, source };
  });
  useTitle(page.data?.p.title || '정책 제안');
  const reply = () => {
    const t = document.getElementById('reply');
    if (!t) return enter();
    t.scrollIntoView({ block: 'center' });
    t.focus({ preventScroll: true });
  };
  return (
    <Loaded of={page}>{(data) => {
      if (!data) return <Hidden kind="proposal" id={id} />;
      const { p, comments, liked, source } = data;
      const stages = Object.keys(STAGES);
      const at = stages.indexOf(p.stage);
      return (
        <>
          <Link className="back" to={`/proposals?cat=${p.category}`}>← {CATS[p.category]} 제안</Link>
          <article className="card col gap18">
            <Strip art="proposals" />
            <div className="meta"><Icon name={p.category} size={32} /><span className="chip">{CATS[p.category]}</span><span>대상: {p.scope_sido || '전국'}</span><span>{name(p)} · {p.author_sido}</span><span>{ago(p.created_at)}</span></div>
            <h1>{p.title}</h1>
            <ol className="steps" aria-label="진행 단계">
              {stages.map((s, i) => <li key={s} className={`chip ${i <= at ? 'ok' : 'g'}`} aria-current={i === at ? 'step' : undefined}>{i + 1}. {STAGES[s]}</li>)}
            </ol>
            <section><h2>지금 겪는 문제</h2><p className="pre">{p.problem}</p></section>
            <section><h2>바라는 변화</h2><p className="pre">{p.wish}</p></section>
            {source && <Link className="small under" to={`/community/${source.id}`}>이 제안이 시작된 커뮤니티 글</Link>}
            <div className="col gap8">
              <div className="between"><strong>공감 {p.empathy_count} / 100</strong><span className="small">{at ? STAGES[p.stage] : `검토까지 ${Math.max(0, 100 - p.empathy_count)}개 남았어요`}</span></div>
              <Bar value={p.empathy_count} max={100} />
            </div>
            {p.agency && (
              <div className="box ok">
                <strong>제출 기록</strong><div>{p.delivered_at}에 {p.agency}에 제출했어요.{!p.answer && ' 답변을 기다리고 있어요.'}</div>
                {p.answer && <div className="mt8"><strong>받은 답변</strong><div className="pre">{p.answer}</div></div>}
              </div>
            )}
            <div className="between mid-align"><span className="only-d"><LikeButton kind="proposal" item={p} liked={liked} /></span><Manage kind="proposal" item={p} /></div>
          </article>
          <Comments kind="proposal" id={id} list={comments} />
          <div className="sticky"><LikeButton kind="proposal" item={p} liked={liked} /><button type="button" className="btn p" onClick={reply}>의견 남기기</button></div>
        </>
      );
    }}</Loaded>
  );
}

export function ProposalNew() {
  useTitle('정책 제안하기');
  const { uid, user } = useAuth();
  const navigate = useNavigate();
  const [q] = useSearchParams();
  const fromId = /^\d{1,15}$/.test(q.get('from') || '') ? Number(q.get('from')) : null;
  const source = useData(['post-source', fromId], () => (fromId ? API.post(fromId) : null));
  const submit = async (f) => {
    if (!f.cat) return '정책 분야를 골라주세요.';
    const wrong = checkLength(f.title, 4, 80, '제목은') || checkLength(f.problem, 10, 3000, '지금 겪는 문제는') || checkLength(f.wish, 10, 3000, '바라는 변화는');
    if (wrong) return wrong;
    const { id } = await API.addProposal(uid, f);
    toast('제안을 올렸어요.');
    navigate(`/proposals/${id}`, { replace: true });
  };
  return (
    <Loaded of={source}>{(from) => (
      <>
        <Link className="back" to={from ? `/community/${from.id}` : '/proposals'}>← 돌아가기</Link>
        <Banner art="proposals" title="정책 제안하기" sub="겪고 있는 문제와 바라는 변화를 적어주세요. 공감이 100개 모이면 검토를 시작해요." />
        <Form className="card col" onSubmit={submit} footer={(busy) => <button className="btn p wide" disabled={busy}>제안 올리기</button>}>
          {from && (
            <div className="box b">
              「{from.title}」 글에서 시작하는 제안이에요. 제안 문장으로 다듬어 주세요.
              {from.is_mine && from.is_anonymous && <strong> 제안에는 닉네임이 보이고 이 글이 연결돼서, 익명으로 쓴 글의 작성자가 짐작될 수 있어요.</strong>}
              <input type="hidden" name="from" value={from.id} />
            </div>
          )}
          <div className="g2 keep gap12">
            <Field label="정책 분야" id="cat"><Select id="cat" options={CATS} /></Field>
            <Field label="대상 지역" id="scope"><Select id="scope" options={[user.sido]} placeholder="전국" defaultValue={user.sido} /></Field>
          </div>
          <Field label="제목" id="title"><input className="in" id="title" name="title" maxLength={80} placeholder="예: ○○을 △△해 주세요" /></Field>
          <Field label="지금 겪는 문제" id="problem"><textarea className="in" id="problem" name="problem" rows="5" maxLength={3000} defaultValue={from?.body.slice(0, 3000)} /></Field>
          <Field label="바라는 변화" id="wish"><textarea className="in" id="wish" name="wish" rows="4" maxLength={3000} /></Field>
          <p className="small">닉네임과 시·도가 함께 공개돼요. 이름이나 연락처는 쓰지 말아 주세요.</p>
        </Form>
      </>
    )}</Loaded>
  );
}
