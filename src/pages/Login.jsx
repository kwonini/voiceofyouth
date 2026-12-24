import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { API } from '../api.js';
import { takeNext, toast, useAction, useAuth, useTitle } from '../hooks.jsx';
import { Field, Form, RegionFields, Select } from '../components.jsx';
import { Shapes, Strip } from '../Shapes.jsx';
import { checkLength } from '../utils.js';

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

export function Login() {
  useTitle('로그인');
  const { uid, refresh } = useAuth();
  const [sentTo, setSentTo] = useState('');
  if (uid) return <Continue />;

  const send = async (f) => {
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return '메일 주소를 다시 확인해 주세요.';
    await API.sendMail(f.email, `${window.location.origin}/`);
    setSentTo(f.email);
  };
  const verify = async (f) => {
    if (!/^\d{6,10}$/.test(f.code)) return '메일에 있는 숫자 코드를 써주세요.';
    await API.verifyCode(sentTo, f.code);
    await refresh();
  };
  return (
    <div className="card col gap18 login">
      <Shapes art="login" className="strip tall" />
      {sentTo ? (
        <>
          <div><h1>메일을 확인해 주세요</h1><p className="sub"><strong>{sentTo}</strong>로 로그인 메일을 보냈어요. 메일의 링크를 누르면 로그인돼요.</p></div>
          <Form key="code" className="col" onSubmit={verify} footer={(busy) => <button className="btn wide" disabled={busy}>코드로 로그인</button>}>
            <Field label="메일에 숫자 코드가 있다면" id="code"><input className="in code" id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} /></Field>
          </Form>
          <p className="small">메일이 안 보이면 스팸함도 확인해 주세요.</p>
          <button type="button" className="txt under start" onClick={() => setSentTo('')}>다른 주소로 받기</button>
        </>
      ) : (
        <>
          <div><h1>보이스 오브 청년 시작하기</h1><p className="sub">전국 청년의 고민이 정책이 되는 곳</p></div>
          <Form key="email" className="col" onSubmit={send} footer={(busy) => <button className="btn p wide" disabled={busy}>로그인 메일 받기</button>}>
            <Field label="이메일" id="email"><input className="in" id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" /></Field>
          </Form>
          <p className="small">비밀번호 없이 메일로 로그인해요. 처음이라면 바로 가입으로 이어져요. 로그인은 공감과 글이 한 사람당 한 번씩만 반영되도록 하기 위해서예요. 이메일은 로그인에만 쓰고 다른 사람에게 보이지 않아요.</p>
        </>
      )}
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
