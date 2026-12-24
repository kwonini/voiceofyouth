import { createClient } from '@supabase/supabase-js';

/* Supabase와 주고받는 부분만 모은 파일. 화면은 API.* 함수만 부릅니다. */

const db = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY, { auth: { flowType: 'implicit', detectSessionInUrl: true } });

// { data, error, count } → 값. 오류는 던집니다.
function run(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data; }); }
function counted(q) { return q.then(function (r) { if (r.error) throw r.error; return { rows: r.data || [], count: r.count || 0 }; }); }
// 한 번에 1000줄씩, 최대 10000줄까지 이어서 읽습니다.
async function all(make) {
  let out = [];
  for (let from = 0; from < 10000; from += 1000) {
    let part = await run(make().range(from, from + 999));
    out = out.concat(part);
    if (part.length < 1000) break;
  }
  return out;
}
const P = 'proposals_view', C = 'posts_view';

export const API = {
  db: db,

  /* 계정 */
  uid: async function () { let r = await db.auth.getSession(); if (r.error) throw r.error; return r.data.session ? r.data.session.user.id : null; },
  profile: function (uid) { return run(db.from('profiles').select('*').eq('id', uid).maybeSingle()); },
  onAuth: function (fn) { return db.auth.onAuthStateChange(function (e, s) { setTimeout(function () { fn(s ? s.user.id : null); }, 0); }).data.subscription; },
  // 가입. Supabase에서 "Confirm email"을 끄면 바로 로그인되고(session 있음), 켜져 있으면 확인 메일이 갑니다.
  signUp: async function (email, password, back) {
    let r = await run(db.auth.signUp({ email: email, password: password, options: { emailRedirectTo: back } }));
    return !!r.session;
  },
  signIn: function (email, password) { return run(db.auth.signInWithPassword({ email: email, password: password })); },
  setPassword: function (password) { return run(db.auth.updateUser({ password: password })); },
  // 비밀번호를 잊었을 때: 이미 가입한 사람에게만 로그인 메일을 보냅니다.
  sendMail: function (email, back) { return run(db.auth.signInWithOtp({ email: email, options: { emailRedirectTo: back, shouldCreateUser: false } })); },
  logout: function () { return db.auth.signOut({ scope: 'local' }); },
  join: function (uid, f) { return run(db.from('profiles').insert({ id: uid, nickname: f.nick, age_band: f.age, sido: f.sido, sigungu: f.sgg })); },
  moveRegion: function (uid, sido, sgg) { return run(db.from('profiles').update({ sido: sido, sigungu: sgg }).eq('id', uid)); },
  leave: function () { return run(db.rpc('delete_my_account')); },

  /* 대시보드 */
  regions: function () { return run(db.from('region_stats').select('*')); },
  sigungu: function () { return run(db.from('sigungu_stats').select('*').order('voice_count', { ascending: false })); },
  categories: function () { return run(db.from('category_stats').select('*')); },
  deliveredCount: async function () { return (await counted(db.from(P).select('id', { count: 'exact', head: true }).in('stage', ['delivered', 'answered']))).count; },
  texts: async function (from, to) {
    let r = await Promise.all([
      all(function () { return db.from(C).select('id,title,body,board,sido,created_at').gte('created_at', from).lt('created_at', to).order('id'); }),
      all(function () { return db.from(P).select('id,title,problem,wish,category,author_sido,scope_sido,stage,empathy_count,created_at').gte('created_at', from).lt('created_at', to).order('id'); })
    ]);
    return { posts: r[0], proposals: r[1] };
  },
  activity: async function (from, to) { return (await run(db.rpc('activity_counts', { from_ts: from, to_ts: to })))[0]; },
  deliveries: async function (from, to) {
    let rows = await run(db.from(P).select('id,title,stage,agency,delivered_at,answer').gte('delivered_at', from).lt('delivered_at', to).order('delivered_at', { ascending: false }));
    return rows;
  },
  topic: async function (week) {
    let t = await run(db.from('weekly_topics').select('*').eq('week_start', week).maybeSingle());
    if (!t) return null;
    let p = await run(db.from(P).select('*').eq('id', t.proposal_id).maybeSingle());
    return p ? { id: t.id, note: t.note, p: p } : null;
  },

  /* 제안 */
  proposals: function (o) {
    let q = db.from(P).select('*', { count: 'exact' });
    if (o.cat) q = q.eq('category', o.cat);
    if (o.stage) q = q.eq('stage', o.stage);
    if (o.mine) q = q.eq('is_mine', true);
    if (o.from) q = q.eq('source_post_id', o.from);
    if (o.sort !== 'new') q = q.order('empathy_count', { ascending: false });
    return counted(q.order('created_at', { ascending: false }).limit(o.limit || 30));
  },
  proposal: function (id) { return run(db.from(P).select('*').eq('id', id).maybeSingle()); },
  addProposal: function (uid, f) {
    return run(db.from('proposals').insert({ author_id: uid, category: f.cat, scope_sido: f.scope || null, title: f.title, problem: f.problem, wish: f.wish, source_post_id: f.from ? Number(f.from) : null }).select('id').single());
  },

  /* 커뮤니티 */
  posts: function (o) {
    let q = db.from(C).select('*', { count: 'exact' });
    if (o.board) q = q.eq('board', o.board);
    if (o.sido) q = q.eq('sido', o.sido);
    if (o.sgg) q = q.eq('sigungu', o.sgg);
    if (o.mine) q = q.eq('is_mine', true);
    return counted(q.order('created_at', { ascending: false }).limit(o.limit || 30));
  },
  post: function (id) { return run(db.from(C).select('*').eq('id', id).maybeSingle()); },
  addPost: function (uid, f) { return run(db.from('posts').insert({ author_id: uid, board: f.board, title: f.title, body: f.body, is_anonymous: !!f.anon }).select('id').single()); },

  /* 공통: kind는 post / proposal / comment */
  raw: function (kind, id) { return run(db.from(kind + 's').select('*').eq('id', id).maybeSingle()); }, // 본인 또는 운영자만 읽힘 (가려진 것 포함)
  remove: function (kind, id) { return run(db.from(kind + 's').delete().eq('id', id).select('id')).then(function (r) { if (!r.length) throw new Error('not deleted'); }); },
  myHidden: async function (uid) {
    let get = function (t) { return run(db.from(t).select('id,title').eq('author_id', uid).eq('hidden', true)); };
    let r = await Promise.all([get('posts'), get('proposals')]);
    return { posts: r[0], proposals: r[1] };
  },
  comments: function (kind, id) { return all(function () { return db.from('comments_view').select('*').eq(kind + '_id', id).order('created_at').order('id'); }); },
  addComment: function (uid, kind, id, f) {
    let row = { author_id: uid, body: f.body, is_anonymous: !!f.anon };
    row[kind + '_id'] = id;
    if (kind === 'proposal') row.stance = f.s;
    return run(db.from('comments').insert(row));
  },
  liked: async function (uid, kind, id) { return !!(await run(db.from('empathies').select('target_id').eq('user_id', uid).eq('target_type', kind).eq('target_id', id).maybeSingle())); },
  like: function (uid, kind, id, on) {
    return on ? run(db.from('empathies').insert({ user_id: uid, target_type: kind, target_id: id }))
      : run(db.from('empathies').delete().eq('user_id', uid).eq('target_type', kind).eq('target_id', id));
  },
  report: function (uid, kind, id, reason) { return run(db.from('reports').insert({ reporter_id: uid, target_type: kind, target_id: id, reason: reason })); },

  /* 알림 */
  unread: async function (uid) { return (await counted(db.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('read_at', null))).count; },
  notis: function (uid) { return run(db.from('notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(100)); },
  read: function (uid, id) {
    let q = db.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', uid).is('read_at', null);
    return run(id ? q.eq('id', id) : q);
  },

  /* 운영 (DB가 운영자인지 다시 확인합니다) */
  reports: async function () {
    let rows = await run(db.from('reports').select('*').eq('resolved', false).order('created_at', { ascending: false }).limit(500)), map = {};
    rows.forEach(function (r) {
      let k = r.target_type + ':' + r.target_id;
      (map[k] = map[k] || { key: k, kind: r.target_type, id: r.target_id, at: r.created_at, reasons: [], count: 0 }).count++;
      if (map[k].reasons.indexOf(r.reason) < 0) map[k].reasons.push(r.reason);
    });
    let list = Object.keys(map).map(function (k) { return map[k]; });
    await Promise.all(['post', 'proposal', 'comment'].map(async function (kind) {
      let ids = list.filter(function (x) { return x.kind === kind; }).map(function (x) { return x.id; });
      if (!ids.length) return;
      (await run(db.from(kind + 's').select('*').in('id', ids))).forEach(function (t) { map[kind + ':' + t.id].target = t; });
    }));
    return list.filter(function (x) { return x.target; });
  },
  crisisPosts: function () { return run(db.from(C).select('*').eq('crisis_flag', true).order('created_at', { ascending: false }).limit(50)); },
  setHidden: function (kind, id, on) { return run(db.rpc('admin_set_hidden', { t: kind, tid: id, h: on })); },
  working: function () { return run(db.from(P).select('*').neq('stage', 'collecting').order('created_at', { ascending: false }).limit(200)); },
  deliver: function (id, f) { return run(db.rpc('admin_save_delivery', { pid: id, p_agency: f.agency, p_date: f.date, p_answer: f.answer })); },
  setTopic: function (week, id, note) { return run(db.from('weekly_topics').insert({ week_start: week, proposal_id: id, note: note || null })); },
  clearTopic: function (id) { return run(db.from('weekly_topics').delete().eq('id', id)); }
};
