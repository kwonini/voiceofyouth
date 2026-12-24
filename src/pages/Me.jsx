import { Link } from 'react-router';
import { API } from '../api.js';
import { CATS } from '../constants.js';
import { toast, useAction, useAuth, useData, useTitle } from '../hooks.jsx';
import { Empty, Field, Form, Loaded, RegionFields, StageChip } from '../components.jsx';
import { Banner } from '../Shapes.jsx';
import { checkPassword, ymd } from '../utils.js';

export default function Me() {
  useTitle('내 정보');
  const { uid, user, refresh } = useAuth();
  const { run } = useAction();
  const mine = useData(['mine'], async () => {
    const [proposals, posts, hidden] = await Promise.all([API.proposals({ mine: true, sort: 'new', limit: 100 }), API.posts({ mine: true, limit: 100 }), API.myHidden(uid)]);
    return { proposals: proposals.rows, posts: posts.rows, hidden };
  });

  // 로그인이 풀리면 App의 Page가 홈으로 보냅니다.
  const signOut = async (message) => { await API.logout(); await refresh(); toast(message); };
  const logout = () => run(() => signOut('로그아웃했어요.'));
  const move = async (f) => {
    if (!f.sido || !f.sgg) return '사는 지역을 골라주세요.';
    if (f.sido === user.sido && f.sgg === user.sigungu) return '지금 지역과 같아요.';
    await API.moveRegion(uid, f.sido, f.sgg);
    await refresh();
    toast('사는 지역을 바꿨어요.');
  };
  const changePassword = async (f, form) => {
    const wrong = checkPassword(f.password);
    if (wrong) return wrong;
    await API.setPassword(f.password);
    form.reset();
    toast('비밀번호를 바꿨어요.');
  };
  const leave = async (f) => {
    if (!f.ok) return '모두 지워지는 것을 확인했는지 체크해 주세요.';
    await API.leave();
    await signOut('탈퇴했어요. 내 정보와 쓴 글을 모두 지웠어요.');
  };
  return (
    <>
      <Banner art="me" title={`${user.nickname}님`} sub={`${user.age_band}세 · ${user.sido} ${user.sigungu}`}><button type="button" className="btn sm start" onClick={logout}>로그아웃</button></Banner>
      <nav className="card row only-m" aria-label="더 보기">
        <Link className="btn sm" to="/notifications">알림</Link><Link className="btn sm" to="/report">분기 리포트</Link>{user.is_admin && <Link className="btn sm" to="/admin">운영</Link>}
      </nav>
      <section className="card col">
        <h2>동네 인증</h2>
        {user.region_verified_at
          ? <p>지금 <strong>{user.sido} {user.sigungu}</strong> 동네 인증이 되어 있어요. ({ymd(new Date(user.region_verified_at))})</p>
          : <p className="small">위치로 사는 동네를 확인하고 글에 <span className="chip ok">동네 인증</span> 표시를 붙이는 기능을 준비하고 있어요.</p>}
      </section>
      <Loaded of={mine}>{({ proposals, posts, hidden }) => (
        <>
          <section className="card">
            <h2>내 제안</h2>
            {proposals.map((p) => <Link key={p.id} className="item" to={`/proposals/${p.id}`}><span className="ttl">{p.title}</span><span className="meta"><span>{CATS[p.category]}</span><StageChip stage={p.stage} /><span>공감 {p.empathy_count}</span></span></Link>)}
            <HiddenItems items={hidden.proposals} base="/proposals" />
            {!proposals.length && !hidden.proposals.length && <Empty>아직 올린 제안이 없어요.</Empty>}
          </section>
          <section className="card">
            <h2>내 글</h2>
            {posts.map((p) => <Link key={p.id} className="item" to={`/community/${p.id}`}><span>{p.title}</span></Link>)}
            <HiddenItems items={hidden.posts} base="/community" />
            {!posts.length && !hidden.posts.length && <Empty>아직 쓴 글이 없어요.</Empty>}
          </section>
        </>
      )}</Loaded>
      <Form className="card col" onSubmit={move} footer={(busy) => <div><button className="btn" disabled={busy}>저장</button></div>}>
        <h2>사는 지역 바꾸기</h2><p className="small">이사했다면 바꿔주세요. 이미 쓴 글의 지역은 그대로 남아요.</p>
        <RegionFields user={user} />
      </Form>
      <Form className="card col" onSubmit={changePassword} footer={(busy) => <div><button className="btn" disabled={busy}>비밀번호 저장</button></div>}>
        <h2>비밀번호 바꾸기</h2>
        <Field label="새 비밀번호" id="password" hint="8자 이상으로 정해주세요."><input className="in" id="password" name="password" type="password" autoComplete="new-password" /></Field>
      </Form>
      <Form className="card col" onSubmit={leave} footer={(busy) => <div><button className="btn danger" disabled={busy}>탈퇴</button></div>}>
        <h2>탈퇴하기</h2><p className="small">탈퇴하면 로그인 계정과 프로필, 내가 쓴 글, 제안, 댓글, 공감이 모두 지워지고 되돌릴 수 없어요.</p>
        <label className="check"><input type="checkbox" name="ok" /><span>모두 지워지는 것을 확인했어요</span></label>
      </Form>
    </>
  );
}

const HiddenItems = ({ items, base }) => items.map((x) => (
  <Link key={x.id} className="item" to={`${base}/${x.id}`}><span>{x.title}</span><span className="meta"><span className="chip w">신고로 가려짐</span></span></Link>
));
