import { Link } from 'react-router';
import { API } from '../api.js';
import { useAuth, useData } from '../hooks.jsx';
import { Loaded, Notice } from '../components.jsx';

/** 목록에 없는 글·제안. 신고로 가려진 것이면 작성자와 운영자에게만 내용이 읽힙니다. */
export default function Hidden({ kind, id }) {
  const { user } = useAuth();
  const raw = useData(['raw', kind, id], () => (user ? API.raw(kind, id) : null));
  return (
    <Loaded of={raw}>{(x) => (!x
      ? <Notice title="볼 수 없는 글이에요" text="지워졌거나 신고로 가려졌어요." to={kind === 'post' ? '/community' : '/proposals'} label="목록으로" />
      : (
        <>
          <div className="box w">신고로 가려진 {kind === 'post' ? '글' : '제안'}이에요. 작성자와 운영자에게만 보여요.</div>
          <article className="card col">
            <h1>{x.title}</h1><p className="pre">{x.body || `${x.problem}\n\n${x.wish}`}</p>
            {user.is_admin && <div><Link className="btn sm" to="/admin">운영 화면에서 처리하기</Link></div>}
          </article>
        </>
      )
    )}</Loaded>
  );
}
