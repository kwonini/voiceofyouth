import { Link, useNavigate, useSearchParams } from 'react-router';
import { API } from '../api.js';
import { BOARDS } from '../constants.js';
import { toast, useAuth, useData, useTitle } from '../hooks.jsx';
import { Comments, Empty, Field, Form, Help109, LikeButton, Loaded, Manage, More, Pills, Select, Verified } from '../components.jsx';
import { Icon } from '../Art.jsx';
import { Banner, Strip } from '../Shapes.jsx';
import Hidden from './Hidden.jsx';
import { ago, checkLength, isCrisis, name, place, withQuery } from '../utils.js';

const BOARD_ICON = { career: 'jobs', housing: 'housing', mind: 'mind', local: 'local' };

export function PostList() {
  useTitle('커뮤니티');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q] = useSearchParams();
  const scope = user && q.get('scope') !== 'all' ? 'local' : 'all';
  const board = BOARDS[q.get('board')] ? q.get('board') : '';
  const limit = Math.min(1000, Number(q.get('n')) || 30);
  const near = scope === 'local' ? { sido: user.sido, sgg: user.sigungu } : {};
  const list = useData(['posts', near, board, limit], () => API.posts({ ...near, board, limit }), { keep: true });
  const show = (next) => navigate(withQuery('/community', { scope, board, ...next }), { replace: true });
  return (
    <>
      <Banner art="community" title="커뮤니티" sub="같은 처지의 청년끼리 편하게 고민을 나눠요. 공감이 모인 고민은 정책 제안이 될 수 있어요.">
        <Link className="btn p only-d start" to="/community/new">글쓰기</Link>
      </Banner>
      {user && <Pills label="범위" options={[['local', `우리 동네 (${user.sigungu})`], ['all', '전국']]} value={scope} onPick={(v) => show({ scope: v })} />}
      <Pills label="게시판" options={[['', '전체'], ...Object.entries(BOARDS)]} value={board} onPick={(v) => show({ board: v })} />
      <Loaded of={list}>{(data) => (
        <>
          <section className="card list">
            {data.rows.map((p) => (
              <Link key={p.id} className="item" to={`/community/${p.id}`}>
                <span className="ttl">{p.title}</span><span className="clip">{p.body}</span>
                <span className="meta"><Icon name={BOARD_ICON[p.board]} size={24} /><span className="chip g">{BOARDS[p.board]}</span><span>{place(p)}</span><Verified item={p} /><span>{name(p)}</span><span>공감 {p.empathy_count}</span><span>댓글 {p.comment_count}</span><span>{ago(p.created_at)}</span></span>
              </Link>
            ))}
            {!data.rows.length && <Empty art="community">아직 글이 없어요. 첫 이야기를 남겨주세요.</Empty>}
          </section>
          <More data={data} onMore={(n) => show({ n })} />
        </>
      )}</Loaded>
      <Link className="btn p fab" to="/community/new">+ 글쓰기</Link>
    </>
  );
}

export function PostDetail({ id }) {
  const { uid, user } = useAuth();
  const page = useData(['post', id], async () => {
    const p = await API.post(id);
    if (!p) return null;
    const [comments, liked, made] = await Promise.all([
      API.comments('post', id), user ? API.liked(uid, 'post', id) : false, API.proposals({ from: id, limit: 5 }),
    ]);
    return { p, comments, liked, made: made.rows };
  });
  useTitle(page.data?.p.title || '커뮤니티');
  return (
    <Loaded of={page}>{(data) => {
      if (!data) return <Hidden kind="post" id={id} />;
      const { p, comments, liked, made } = data;
      return (
        <>
          <Link className="back" to={`/community?scope=all&board=${p.board}`}>← {BOARDS[p.board]}</Link>
          <article className="card col gap16">
            <Strip art="community" />
            <div><h1>{p.title}</h1><div className="meta mt6"><span>{name(p)}</span><span>{place(p)}</span><Verified item={p} /><span>{ago(p.created_at)}</span></div></div>
            <p className="pre">{p.body}</p>
            {isCrisis(p) && <Help109 />}
            <div className="between mid-align">
              <div className="row"><LikeButton kind="post" item={p} liked={liked} /><Link className="btn" to={`/proposals/new?from=${p.id}`}>정책 제안으로 바꾸기</Link></div>
              <Manage kind="post" item={p} />
            </div>
            {made.map((x) => <div key={x.id} className="small">이 고민에서 나온 정책 제안: <Link className="under" to={`/proposals/${x.id}`}>{x.title}</Link></div>)}
          </article>
          <Comments kind="post" id={id} list={comments} />
        </>
      );
    }}</Loaded>
  );
}

export function PostNew() {
  useTitle('글쓰기');
  const { uid, user } = useAuth();
  const navigate = useNavigate();
  const submit = async (f) => {
    if (!f.board) return '게시판을 골라주세요.';
    const wrong = checkLength(f.title, 2, 80, '제목은') || checkLength(f.body, 2, 5000, '내용은');
    if (wrong) return wrong;
    const { id } = await API.addPost(uid, f);
    toast('글을 올렸어요.');
    navigate(`/community/${id}`, { replace: true });
  };
  return (
    <>
      <Link className="back" to="/community">← 커뮤니티</Link>
      <Banner art="community" title="글쓰기" sub={`${user.sido} ${user.sigungu} 청년으로 글을 남겨요.`} />
      <Form className="card col" onSubmit={submit} footer={(busy) => <button className="btn p wide" disabled={busy}>글 올리기</button>}>
        <Field label="게시판" id="board"><Select id="board" options={BOARDS} /></Field>
        <Field label="제목" id="title"><input className="in" id="title" name="title" maxLength={80} /></Field>
        <Field label="내용" id="body"><textarea className="in" id="body" name="body" rows="8" maxLength={5000} /></Field>
        <label className="check"><input type="checkbox" name="anon" /><span>익명으로 올리기 <span className="small">(닉네임 대신 ‘익명’으로 보이고, 지역은 그대로 보여요)</span></span></label>
      </Form>
    </>
  );
}
