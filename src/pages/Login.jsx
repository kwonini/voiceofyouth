import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { API } from '../api.js';
import { takeNext, toast, useAction, useAuth, useTitle } from '../hooks.jsx';
import { Field, Form, Pills, RegionFields, Select } from '../components.jsx';
import { Shapes, Strip } from '../Shapes.jsx';
import { checkEmail, checkLength, checkPassword } from '../utils.js';

/** 이미 로그인했다면 가입 화면이나 보던 화면으로 보냅니다. */
function Continue() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    navigate(user ? takeNext() : '/join', { replace: true });
  }, [user, navigate]);
  return null;
}

const Email = () => <Field label="이메일" id="email"><input className="in" id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" /></Field>;
const TITLE = { join: '보이스 오브 청년 시작하기', login: '다시 만나 반가워요', forgot: '비밀번호를 잊었나요?' };

export function Login() {
  useTitle('로그인');
  const { uid, refresh } = useAuth();
  const [mode, setMode] = useState('join'); // join(가입) / login / forgot
  const [sentTo, setSentTo] = useState('');
  if (uid) return <Continue />;

  const back = `${window.location.origin}/`;
  const join = async (f) => {
    const wrong = checkEmail(f.email) || checkPassword(f.password);
    if (wrong) return wrong;
    if (await API.signUp(f.email, f.password, back)) await refresh();
    else setSentTo(f.email); // Supabase에서 메일 확인을 켜 둔 경우
  };
  const login = async (f) => {
    const wrong = checkEmail(f.email) || (f.password ? '' : '비밀번호를 써주세요.');
    if (wrong) return wrong;
    await API.signIn(f.email, f.password);
    await refresh();
  };
  const forgot = async (f) => {
    const wrong = checkEmail(f.email);
    if (wrong) return wrong;
    await API.sendMail(f.email, back);
    setSentTo(f.email);
  };

  if (sentTo) {
    return (
      <div className="card col gap18 login">
        <Shapes art="login" className="strip tall" />
        <div><h1>메일을 확인해 주세요</h1><p className="sub"><strong>{sentTo}</strong>로 메일을 보냈어요. 메일의 링크를 누르면 로그인돼요.</p></div>
        {mode === 'forgot' && <p className="small">로그인한 뒤 「내 정보」에서 새 비밀번호를 정해주세요.</p>}
        <p className="small">메일이 안 보이면 스팸함도 확인해 주세요.</p>
        <button type="button" className="txt under start" onClick={() => setSentTo('')}>돌아가기</button>
      </div>
    );
  }
  return (
    <div className="card col gap18 login">
      <Shapes art="login" className="strip tall" />
      <div><h1>{TITLE[mode]}</h1><p className="sub">{mode === 'forgot' ? '가입한 메일로 로그인 링크를 보내드려요.' : '전국 청년의 고민이 정책이 되는 곳'}</p></div>
      {mode !== 'forgot' && <Pills label="가입 또는 로그인" options={[['join', '처음이에요'], ['login', '이미 가입했어요']]} value={mode} onPick={setMode} />}
      {mode === 'join' && (
        <Form key="join" className="col" onSubmit={join} footer={(busy) => <button className="btn p wide" disabled={busy}>가입하기</button>}>
          <Email />
          <Field label="비밀번호" id="password" hint="8자 이상으로 정해주세요."><input className="in" id="password" name="password" type="password" autoComplete="new-password" /></Field>
        </Form>
      )}
      {mode === 'login' && (
        <Form key="login" className="col" onSubmit={login} footer={(busy) => <button className="btn p wide" disabled={busy}>로그인</button>}>
          <Email />
          <Field label="비밀번호" id="password"><input className="in" id="password" name="password" type="password" autoComplete="current-password" /></Field>
        </Form>
      )}
      {mode === 'forgot' && (
        <Form key="forgot" className="col" onSubmit={forgot} footer={(busy) => <button className="btn p wide" disabled={busy}>로그인 링크 받기</button>}>
          <Email />
        </Form>
      )}
      {mode === 'join' && <p className="small">메일 주소를 정확히 써주세요. 비밀번호를 잊었을 때 이 주소로 로그인 링크를 보내요. 이메일은 다른 사람에게 보이지 않아요.</p>}
      {mode === 'login' && <button type="button" className="txt under start" onClick={() => setMode('forgot')}>비밀번호를 잊었어요</button>}
      {mode === 'forgot' && <button type="button" className="txt under start" onClick={() => setMode('login')}>로그인으로 돌아가기</button>}
    </div>
  );
}

const AGES = { '19-24': '19-24세', '25-29': '25-29세', '30-34': '30-34세', '35-39': '35-39세' };
export function Join() {
  useTitle('가입');
  const { uid, user, refresh } = useAuth();
  const navigate = useNavigate();
  const { run } = useAction();
  useEffect(() => { if (!uid) navigate('/login', { replace: true }); }, [uid, navigate]);
  if (!uid) return null;
  if (user) return <Continue />;

  const submit = async (f) => {
    const wrong = checkLength(f.nick, 2, 12, '닉네임은');
    if (wrong) return wrong;
    if (!f.age) return '연령대를 골라주세요.';
    if (!f.sido || !f.sgg) return '사는 지역을 골라주세요.';
    if (!f.agree1 || !f.agree2) return '필수 항목에 동의해 주세요.';
    try {
      await API.join(uid, f);
    } catch (e) {
      if (e.code !== '23505') throw e;
      if (/nickname/.test(e.message)) return '이미 쓰고 있는 닉네임이에요.';
      // 그 밖의 중복은 이미 가입을 마친 경우라 그대로 진행합니다.
    }
    toast(`${f.nick}님, 환영해요!`);
    await refresh();
  };
  const logout = () => run(async () => { await API.logout(); await refresh(); });
  return (
    <Form className="card col gap16" onSubmit={submit} footer={(busy) => (
      <><button className="btn p wide" disabled={busy}>시작하기</button><button type="button" className="txt" onClick={logout}>로그아웃</button></>
    )}>
      <Strip art="login" />
      <div><h1>반가워요! 몇 가지만 알려주세요</h1><p className="sub">지역과 연령대는 우리 동네 글을 보여주고, 전국 청년 목소리를 지역별로 모으는 데 쓰여요.</p></div>
      <Field label="닉네임" id="nick" hint="실명이나 연락처가 드러나지 않는 이름을 써주세요."><input className="in" id="nick" name="nick" placeholder="2~12자" maxLength={12} autoComplete="off" /></Field>
      <Field label="연령대" id="age" hint="만 19세 이상 39세 이하 청년이 가입할 수 있어요."><Select id="age" options={AGES} /></Field>
      <RegionFields />
      <label className="check"><input type="checkbox" name="agree1" /><span>(필수) 이메일·닉네임·연령대·지역을 수집하는 데 동의해요.</span></label>
      <label className="check"><input type="checkbox" name="agree2" /><span>(필수) 커뮤니티 규칙을 지킬게요. <span className="small">비방·광고·정당 홍보·개인정보 노출은 가려질 수 있어요.</span></span></label>
    </Form>
  );
}
