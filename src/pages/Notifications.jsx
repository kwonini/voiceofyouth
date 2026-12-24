import { Link } from 'react-router';
import { API } from '../api.js';
import { NOTI } from '../constants.js';
import { useAction, useAuth, useData, useTitle } from '../hooks.jsx';
import { Empty, Loaded } from '../components.jsx';
import { Banner } from '../Shapes.jsx';
import { ago } from '../utils.js';

export default function Notifications() {
  useTitle('알림');
  const { uid } = useAuth();
  const { run } = useAction();
  const list = useData(['notifications'], () => API.notis(uid));
  const read = (n) => { if (!n.read_at) run(() => API.read(uid, n.id)); };
  return (
    <>
      <Banner art="notifications" title="알림" sub="내 글에 달린 댓글, 내 제안의 공감과 진행 소식을 모아 보여줘요.">
        {list.data?.some((n) => !n.read_at) && <button type="button" className="btn sm start" onClick={() => run(() => API.read(uid))}>모두 읽음</button>}
      </Banner>
      <Loaded of={list}>{(rows) => (
        <section className="card list">
          {rows.map((n) => (
            <div key={n.id} className={`noti ${n.read_at ? '' : 'new'}`}>
              <button type="button" onClick={() => read(n)}>
                <span className="meta"><span className="chip g">{NOTI[n.kind]}</span><span>{ago(n.created_at)}</span>{!n.read_at && <strong className="blue">새 알림</strong>}</span>
                <span className="f15">{n.message}</span>
              </button>
              <Link to={/^\/(?!\/)/.test(n.link) ? n.link : '/'} onClick={() => read(n)}>보기 →</Link>
            </div>
          ))}
          {!rows.length && <Empty art="notifications">아직 알림이 없어요.</Empty>}
        </section>
      )}</Loaded>
      <p className="small">알림을 누르면 읽음으로 바뀌어요. 댓글 알림에는 댓글을 단 사람의 이름을 넣지 않아요.</p>
    </>
  );
}
