import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { API } from './api.js';
import { errorText } from './utils.js';

/* ---------- 로그인 상태 ---------- */
const AuthContext = createContext(null);
export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }) {
  // uid: 로그인한 계정, user: 가입을 마친 프로필
  const [state, setState] = useState({ ready: false, uid: null, user: null });
  const current = useRef(undefined);

  const refresh = useCallback(async () => {
    const uid = await API.uid();
    const user = uid ? await API.profile(uid) : null;
    current.current = uid;
    setState({ ready: true, uid, user });
  }, []);

  useEffect(() => {
    const load = () => refresh().catch((e) => {
      console.error(e);
      setState((s) => ({ ...s, ready: true }));
    });
    load();
    // 메일 링크, 다른 탭의 로그인·로그아웃을 따라갑니다.
    const sub = API.onAuth((id) => { if (id !== current.current) load(); });
    return () => sub.unsubscribe();
  }, [refresh]);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

/* 로그인·가입을 마치면 돌아올 주소 */
const NEXT = 'yv-next';
export function rememberNext(path) {
  try { localStorage.setItem(NEXT, path); } catch { /* 저장 못 하면 홈으로 */ }
}
export function takeNext() {
  let next = null;
  try { next = localStorage.getItem(NEXT); localStorage.removeItem(NEXT); } catch { /* 무시 */ }
  return next && /^\/(?!\/|login|join)/.test(next) ? next : '/';
}

/** 참여 전에 부르는 확인. 로그인이나 가입이 필요하면 그 화면으로 보내고 false를 돌려줍니다. */
export function useEnter() {
  const { uid, user } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return () => {
    if (user) return true;
    rememberNext(pathname + search);
    navigate(uid ? '/join' : '/login');
    return false;
  };
}

/* ---------- 데이터 ---------- */
/** 읽기. 로그인한 사람마다 결과(내 글 표시 등)가 달라 uid를 키에 넣습니다. */
export function useData(key, fn, { keep = false, ...options } = {}) {
  const { uid } = useAuth();
  return useQuery({ queryKey: [uid, ...key], queryFn: fn, placeholderData: keep ? keepPreviousData : undefined, ...options });
}
/** 쓰기. 끝나면 화면의 데이터를 새로 읽고, 두 번 눌러도 한 번만 실행합니다. */
export function useAction() {
  const client = useQueryClient();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const act = async (fn) => {
    if (lock.current) return undefined;
    lock.current = true;
    setBusy(true);
    try {
      const result = await fn();
      client.invalidateQueries();
      return result;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  /** 버튼용: 오류를 화면 아래 알림으로 보여줍니다. */
  const run = (fn) => act(fn).catch((e) => { console.error(e); toast(errorText(e)); });
  return { act, run, busy };
}

/* ---------- 화면 아래 알림 ---------- */
let message = '';
let timer;
const listeners = new Set();
const emit = (m) => { message = m; listeners.forEach((f) => f()); };
export function toast(m) {
  emit(m);
  clearTimeout(timer);
  timer = setTimeout(() => emit(''), 5000);
}
export function Toast() {
  const text = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => message);
  return <div id="toast" role="status" aria-live="polite">{text}</div>;
}

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} · 보이스 오브 청년` : '보이스 오브 청년'; }, [title]);
}
