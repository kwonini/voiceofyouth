import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { API } from './api.js';
import { CATS, REASONS, REGIONS, STAGES, STANCES } from './constants.js';
import { toast, useAction, useAuth, useEnter } from './hooks.jsx';
import { Trio } from './Shapes.jsx';
import { ago, errorText, isCrisis, name, num } from './utils.js';

/* ---------- 작은 조각 ---------- */
export const Bar = ({ value, max }) => (
  <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.round((value / (max || 1)) * 100))}%` }} /></div>
);
export const StageChip = ({ stage }) => <span className={`chip ${stage === 'collecting' ? 'g' : 'ok'}`}>{STAGES[stage]}</span>;
export const Verified = ({ item }) => (item.author_verified ? <span className="chip ok">동네 인증</span> : null);
/** art를 주면 도형 그림과 함께 가운데에 보여줍니다. */
export const Empty = ({ art, children }) => (art ? <div className="blank"><Trio art={art} /><p>{children}</p></div> : <p className="empty">{children}</p>);
export const Stat = ({ label, value }) => <div className="card"><div className="stat-l">{label}</div><div className="stat">{value}</div></div>;
export const Help109 = () => (
  <div className="box b"><strong>혼자 견디지 않아도 괜찮아요.</strong> 지금 많이 힘들다면 자살예방 상담전화 <a className="under" href="tel:109"><strong>109</strong></a>에서 24시간 이야기를 들어줘요.</div>
);
export const HBar = ({ label, width, value, max, children, valueWidth }) => (
  <div className="hbar"><span style={{ width }}>{label}</span><Bar value={value} max={max} /><span style={{ width: valueWidth }}>{children ?? num(value)}</span></div>
);

/** 여러 개의 읽기 결과를 받아 불러오는 중·오류를 처리합니다. */
export function Loaded({ of, children }) {
  const list = [].concat(of);
  const failed = list.find((q) => q.isError && q.data === undefined);
  if (failed) {
    return (
      <>
        <h1>불러오지 못했어요</h1>
        <p className="sub">{errorText(failed.error)}</p>
        <button type="button" className="btn start" onClick={() => list.forEach((q) => q.refetch())}>다시 시도</button>
      </>
    );
  }
  if (list.some((q) => q.data === undefined)) return <p className="small" role="status">불러오는 중이에요…</p>;
  return children(...list.map((q) => q.data));
}

export function Notice({ title, text, to, label }) {
  return <><Trio art="notifications" /><h1>{title}</h1><p className="sub">{text}</p><Link className="btn start" to={to}>{label}</Link></>;
}

export function TopicCard({ topic, withNote }) {
  if (!topic) return null;
  const { p, note } = topic;
  return (
    <Link to={`/proposals/${p.id}`} className="card topic">
      <span className="k">이번 주 토론 주제 · {CATS[p.category]}</span><b>{p.title}</b>
      {withNote && note && <span className="sub f14">{note}</span>}
      <span className="meta"><span>공감 {p.empathy_count}</span><span>토론 {p.comment_count}</span><span className="k">의견 남기러 가기 →</span></span>
    </Link>
  );
}

/** 하나만 고르는 필터. options: [[값, 이름], ...] */
export function Pills({ label, options, value, onPick }) {
  return (
    <div role="group" aria-label={label} className="row scroll pills">
      {options.map(([v, text]) => (
        <button key={v} type="button" className="pill" aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  );
}
export function More({ data, onMore }) {
  const left = data.count - data.rows.length;
  return left > 0 ? <button type="button" className="btn center" onClick={() => onMore(data.rows.length + 30)}>더 보기 ({num(left)}개 남음)</button> : null;
}

/* ---------- 폼 ---------- */
/** onSubmit(값, 폼)이 문자열을 돌려주면 안내 문구로 보여줍니다. */
export function Form({ onSubmit, footer, children, ...props }) {
  const { act, busy } = useAction();
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = {};
    new FormData(form).forEach((v, k) => { values[k] = String(v).trim(); });
    try {
      setError((await act(() => onSubmit(values, form))) || '');
    } catch (err) {
      console.error(err);
      setError(errorText(err));
    }
  };
  return (
    <form noValidate onSubmit={submit} onInput={() => setError('')} {...props}>
      {children}
      <div className="err" role="alert">{error}</div>
      {footer(busy)}
    </form>
  );
}
export function Field({ label, id, hint, children }) {
  return <div><label className="lbl" htmlFor={id}>{label}</label>{children}{hint && <div className="small">{hint}</div>}</div>;
}
/** options: 배열 또는 { 값: 이름 } */
export function Select({ id, options, placeholder = '선택하세요', ...props }) {
  const list = Array.isArray(options) ? options.map((v) => [v, v]) : Object.entries(options);
  return (
    <select className="in" id={id} name={id} {...props}>
      {placeholder !== null && <option value="">{placeholder}</option>}
      {list.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}
export function RegionFields({ user }) {
  const [sido, setSido] = useState(user?.sido || '');
  const [sgg, setSgg] = useState(user?.sigungu || '');
  return (
    <div className="g2 keep gap12">
      <Field label="시·도" id="sido"><Select id="sido" options={Object.keys(REGIONS)} value={sido} onChange={(e) => { setSido(e.target.value); setSgg(''); }} /></Field>
      <Field label="시·군·구" id="sgg"><Select id="sgg" options={REGIONS[sido] || []} placeholder={sido ? undefined : '시·도 먼저 선택'} value={sgg} onChange={(e) => setSgg(e.target.value)} /></Field>
    </div>
  );
}

/* ---------- 공감, 신고, 지우기 ---------- */
export function LikeButton({ kind, item, liked }) {
  const { uid } = useAuth();
  const enter = useEnter();
  const { run, busy } = useAction();
  const click = () => enter() && run(async () => {
    try { await API.like(uid, kind, item.id, !liked); } catch (e) { if (e.code !== '23505') throw e; } // 이미 공감한 상태
  });
  return <button type="button" className="btn like" aria-pressed={liked} aria-disabled={busy} onClick={click}>{liked ? '공감했어요' : '공감해요'} · {item.empathy_count}</button>;
}

/** 내 것이면 지우기, 남의 것이면 신고 */
export function Manage({ kind, item }) {
  const enter = useEnter();
  const navigate = useNavigate();
  const { run } = useAction();
  const [open, setOpen] = useState(false);

  if (!item.is_mine) {
    return (
      <>
        <button type="button" className="txt" onClick={() => enter() && setOpen(true)}>신고</button>
        {open && <ReportDialog kind={kind} id={item.id} onClose={() => setOpen(false)} />}
      </>
    );
  }
  // 검토가 시작된 제안은 작성자도 지울 수 없습니다 (DB 규칙과 같음).
  if (kind === 'proposal' && item.stage !== 'collecting') return null;
  const remove = () => {
    if (!confirm('지우면 되돌릴 수 없어요. 지울까요?')) return;
    run(async () => {
      await API.remove(kind, item.id);
      toast('지웠어요.');
      if (kind !== 'comment') navigate(kind === 'post' ? '/community' : '/proposals', { replace: true });
    });
  };
  return <button type="button" className="txt" onClick={remove}>지우기</button>;
}

function ReportDialog({ kind, id, onClose }) {
  const { uid } = useAuth();
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  const submit = async (f) => {
    if (!f.reason) return '신고하는 이유를 골라주세요.';
    try {
      await API.report(uid, kind, id, f.reason);
    } catch (e) {
      if (e.code === '23505') return '이미 신고했어요. 운영자가 확인하고 있어요.';
      throw e;
    }
    toast('신고했어요. 운영자가 확인할게요.');
    onClose();
  };
  return (
    <dialog ref={ref} aria-labelledby="report-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <Form className="col" onSubmit={submit} footer={(busy) => (
        <div className="row"><button className="btn p" disabled={busy}>신고</button><button type="button" className="btn" onClick={onClose}>취소</button></div>
      )}>
        <h2 id="report-title">신고하기</h2>
        <p className="small">신고한 사람은 다른 이용자에게 공개되지 않아요. 서로 다른 3명이 신고하면 운영자가 확인할 때까지 가려져요.</p>
        <div className="col gap6">{REASONS.map((r) => <label key={r} className="check"><input type="radio" name="reason" value={r} /><span>{r}</span></label>)}</div>
      </Form>
    </dialog>
  );
}

/* ---------- 댓글·토론 ---------- */
const STANCE_CLASS = { agree: 'ok', improve: '', concern: 'g' };
export function Comments({ kind, id, list }) {
  const { user } = useAuth();
  const enter = useEnter();
  const title = kind === 'post' ? '댓글' : '토론';
  return (
    <section className="card col" aria-label={title}>
      <h2>{title} {list.length}</h2>
      {kind === 'proposal' && <p className="small">찬성·보완·우려 중 하나를 고르고 의견을 남겨주세요. 제안을 더 좋게 만드는 의견을 환영해요.</p>}
      <div>
        {list.map((c) => (
          <div key={c.id} className="item">
            <div className="between">
              <div className="meta">{c.stance && <span className={`chip ${STANCE_CLASS[c.stance]}`}>{STANCES[c.stance]}</span>}<span>{name(c)}</span><span>{ago(c.created_at)}</span></div>
              <Manage kind="comment" item={c} />
            </div>
            <div className="pre">{c.body}</div>
            {isCrisis(c) && <Help109 />}
          </div>
        ))}
        {!list.length && <Empty>아직 의견이 없어요. 첫 의견을 남겨주세요.</Empty>}
      </div>
      {user ? <CommentForm kind={kind} id={id} /> : <button type="button" className="btn start" onClick={enter}>로그인하고 의견 남기기</button>}
    </section>
  );
}
function CommentForm({ kind, id }) {
  const { uid } = useAuth();
  const [stance, setStance] = useState('');
  const post = kind === 'post';
  const submit = async (f, form) => {
    if (!post && !stance) return '찬성·보완·우려 중 하나를 골라주세요.';
    if (!f.body) return post ? '댓글을 써주세요.' : '의견을 써주세요.';
    await API.addComment(uid, kind, id, { ...f, s: stance });
    form.reset();
    setStance('');
    toast('등록했어요.');
  };
  return (
    <Form className="col" onSubmit={submit} footer={(busy) => (
      <div className="between mid-align"><label className="check"><input type="checkbox" name="anon" /><span>익명으로</span></label><button className="btn p" disabled={busy}>등록</button></div>
    )}>
      {!post && (
        <fieldset className="plain"><legend className="lbl">의견 종류</legend><div className="row">
          {Object.entries(STANCES).map(([k, text]) => <button key={k} type="button" className="btn pick" aria-pressed={stance === k} onClick={() => setStance(k)}>{text}</button>)}
        </div></fieldset>
      )}
      <label className={post ? 'sr' : 'lbl m0'} htmlFor="reply">{post ? '댓글 내용' : '의견'}</label>
      <textarea className="in" id="reply" name="body" rows="3" maxLength={1000} placeholder="따뜻한 한마디가 큰 힘이 돼요" />
    </Form>
  );
}
