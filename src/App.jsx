import { useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from 'react-router';
import { API } from './api.js';
import { Notice } from './components.jsx';
import { rememberNext, toast, useAuth, useData, useTitle } from './hooks.jsx';
import Home from './pages/Home.jsx';
import { ProposalDetail, ProposalList, ProposalNew } from './pages/Proposals.jsx';
import { PostDetail, PostList, PostNew } from './pages/Community.jsx';
import Report from './pages/Report.jsx';
import { Join, Login } from './pages/Login.jsx';
import Notifications from './pages/Notifications.jsx';
import Me from './pages/Me.jsx';
import Admin from './pages/Admin.jsx';

// 메일 링크로 들어온 주소(#access_token=…, #error=…). Supabase가 지우기 전에 기억해 둡니다.
const landing = window.location.hash;

export default function App() {
  const { ready, uid, user } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (!ready || handled.current) return;
    handled.current = true;
    if (/error/.test(landing)) {
      toast('로그인 링크가 만료됐거나 이미 쓴 링크예요. 메일을 다시 받아주세요.');
      navigate('/login', { replace: true });
    } else if (/access_token=/.test(landing) && uid) {
      navigate('/login', { replace: true }); // 로그인 화면이 다음 갈 곳(가입 또는 보던 화면)을 정합니다.
    }
  }, [ready, uid, navigate]);

  if (!ready) return <main><p className="small" role="status">불러오는 중이에요…</p></main>;

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>본문으로 건너뛰기</a>
      <Header />
      <Routes>
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/proposals" element={<Page><ProposalList /></Page>} />
        <Route path="/proposals/new" element={<Page size="form" member><ProposalNew /></Page>} />
        <Route path="/proposals/:id" element={<Page size="mid"><ById of={ProposalDetail} /></Page>} />
        <Route path="/community" element={<Page><PostList /></Page>} />
        <Route path="/community/new" element={<Page size="form" member><PostNew /></Page>} />
        <Route path="/community/:id" element={<Page size="narrow"><ById of={PostDetail} /></Page>} />
        <Route path="/report" element={<Page><Report /></Page>} />
        <Route path="/login" element={<Page size="form"><Login /></Page>} />
        <Route path="/join" element={<Page size="form"><Join /></Page>} />
        <Route path="/notifications" element={<Page size="narrow" member><Notifications /></Page>} />
        <Route path="/me" element={<Page size="narrow" member><Me /></Page>} />
        <Route path="/admin" element={<Page member>{user?.is_admin ? <Admin /> : <Notice title="운영자만 볼 수 있어요" text="운영 권한이 있는 계정으로 로그인해 주세요." to="/" label="대시보드로" />}</Page>} />
        <Route path="*" element={<Page size="narrow"><NotFound /></Page>} />
      </Routes>
      <Tabs />
    </>
  );
}

function NotFound() {
  useTitle('없는 화면');
  return <Notice title="없는 화면이에요" text="주소를 다시 확인해 주세요." to="/" label="대시보드로" />;
}
// 주소의 번호를 확인하고, 다른 글로 옮기면 입력 중이던 내용을 비웁니다.
function ById({ of: Detail }) {
  const { id } = useParams();
  return /^\d{1,15}$/.test(id) ? <Detail key={id} id={Number(id)} /> : <NotFound />;
}

/** 본문 틀. member: 가입한 사람만 볼 수 있는 화면 */
function Page({ size = '', member, children }) {
  const { uid, user } = useAuth();
  const { pathname, search } = useLocation();
  const type = useNavigationType();
  const navigate = useNavigate();
  const ref = useRef(null);
  const blocked = member && !user;
  const wasMember = useRef(false);

  useEffect(() => {
    if (!blocked) return;
    if (wasMember.current) { // 이 화면에서 로그아웃하거나 탈퇴한 경우
      navigate('/', { replace: true });
      return;
    }
    rememberNext(pathname + search);
    navigate(uid ? '/join' : '/login', { replace: true });
    // 막힌 순간에만 옮깁니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocked]);
  useEffect(() => { wasMember.current = !!user; }, [user]);

  // 새 화면으로 옮기면 맨 위로, 초점은 본문으로. 뒤로 가기는 브라우저가 위치를 되살립니다.
  useEffect(() => {
    if (type === 'POP') return;
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return <main id="main" tabIndex={-1} ref={ref} className={size}>{blocked ? null : children}</main>;
}

/* ---------- 머리말과 하단 메뉴 ---------- */
const MENU = [['/', '대시보드'], ['/proposals', '정책 제안'], ['/community', '커뮤니티'], ['/report', '분기 리포트']];
function useCurrent() {
  const { pathname } = useLocation();
  return (to) => ((to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)) ? 'page' : undefined);
}

function Header() {
  const { uid, user } = useAuth();
  const current = useCurrent();
  const { data: unread } = useData(['unread'], () => API.unread(uid), { enabled: !!user, refetchInterval: 60_000 });
  const menu = user?.is_admin ? [...MENU, ['/admin', '운영']] : MENU;
  return (
    <header className="top"><div>
      <Link className="logo" to="/">보이스 오브 청년</Link>
      <nav className="nav" aria-label="주요 메뉴">{menu.map(([to, text]) => <Link key={to} to={to} aria-current={current(to)}>{text}</Link>)}</nav>
      <div className="who">
        {user && <>
          <Link to="/notifications" aria-current={current('/notifications')}>알림{unread > 0 && <> <span className="badge">{unread}<span className="sr">개 안 읽음</span></span></>}</Link>
          <Link to="/me" aria-current={current('/me')}>{user.sigungu} · {user.nickname}</Link>
        </>}
        {!user && (uid ? <Link to="/join">가입 마치기</Link> : <Link to="/login" aria-current={current('/login')}>로그인</Link>)}
      </div>
    </div></header>
  );
}

const ICONS = {
  '/': <path d="M3 10.5 12 3l9 7.5V21H3z" />,
  '/proposals': <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  '/community': <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12z" />,
  '/me': <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
};
function Tabs() {
  const current = useCurrent();
  return (
    <nav className="tabs" aria-label="하단 메뉴">
      {[...MENU.slice(0, 3), ['/me', '내 정보']].map(([to, text]) => (
        <Link key={to} to={to} aria-current={current(to)}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[to]}</svg>{text}
        </Link>
      ))}
    </nav>
  );
}
