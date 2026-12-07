// Run with the Firestore emulator: firebase emulators:exec --only firestore --project demo-orpita "node tests/firestore-rules.mjs" (needs firebase-tools and @firebase/rules-unit-testing; rules at ./firestore.rules)
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, writeBatch, increment, serverTimestamp, updateDoc, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';
import fs from 'node:fs';
const env = await initializeTestEnvironment({ projectId: 'demo-orpita', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync('firestore.rules', 'utf8') } });
let bad = 0; const ok = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) bad++; };
const T = async (n, p, expectOk) => { let r; try { await p(); r = true; } catch { r = false; } ok(n, r === expectOk); };
const alice = env.authenticatedContext('alice').firestore(), bob = env.authenticatedContext('bob').firestore(), anon = env.unauthenticatedContext().firestore();
const submit = (db, uid, slug, r, aggExtra = {}) => { const b = writeBatch(db);
  b.set(doc(db, 'games', slug, 'votes', uid), { ...r, createdAt: serverTimestamp() });
  b.set(doc(db, 'games', slug), { c: increment(1), t_fun: increment(r.fun), t_gameplay: increment(r.gameplay), t_creativity: increment(r.creativity), t_audio: increment(r.audio), t_visuals: increment(r.visuals), ...aggExtra }, { merge: true }); return b.commit(); };
const R = { fun: 5, gameplay: 2, creativity: 4, audio: 3, visuals: 4 };
await T('client-supplied time rejected', () => { const db = env.authenticatedContext('t1').firestore(); const b = writeBatch(db);
  b.set(doc(db, 'games', 'gt', 'votes', 't1'), { ...R, createdAt: new Date('2020-01-01') });
  b.set(doc(db, 'games', 'gt'), { c: increment(1), t_fun: increment(5), t_gameplay: increment(2), t_creativity: increment(4), t_audio: increment(3), t_visuals: increment(4) }, { merge: true }); return b.commit(); }, false);
await T('missing time rejected', () => setDoc(doc(env.authenticatedContext('t2').firestore(), 'games', 'gt', 'votes', 't2'), { fun: 5, gameplay: 2, creativity: 4, audio: 3, visuals: 4 }), false);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'games', 'old'), { n: 3, n_story: 1, s_fun: 12, s_story: 4, s_creativity: 12, s_audio: 9, s_art: 12 }); await setDoc(doc(c.firestore(), 'games', 'old', 'ratings', 'alice'), { fun: 4, art: 4, story: 3, creativity: 4, audio: 3 }); });
await T('legacy aggregate: old rater can vote again, count starts at 1', () => submit(alice, 'alice', 'old', R), true);
let old; await env.withSecurityRulesDisabled(async c => { old = (await getDoc(doc(c.firestore(), 'games', 'old'))).data(); });
ok('legacy fields kept, new fields start fresh', old.n === 3 && old.c === 1 && old.t_fun === 5);
await T('first rating creates aggregate', () => submit(alice, 'alice', 'g1', R), true);
let agg; await env.withSecurityRulesDisabled(async c => { agg = (await getDoc(doc(c.firestore(), 'games', 'g1'))).data(); });
let rd; await env.withSecurityRulesDisabled(async c => { rd = (await getDoc(doc(c.firestore(), 'games', 'g1', 'votes', 'alice'))).data(); });
ok('rating stores server timestamp', rd.createdAt && typeof rd.createdAt.toDate === 'function' && Math.abs(Date.now() - rd.createdAt.toDate().getTime()) < 60000);
ok('aggregate values', agg.c === 1 && agg.t_fun === 5 && agg.t_gameplay === 2);
await T('second visitor', () => submit(bob, 'bob', 'g1', { fun: 3, gameplay: 3, creativity: 3, audio: 3, visuals: 3 }), true);
let agg2; await env.withSecurityRulesDisabled(async c => { agg2 = (await getDoc(doc(c.firestore(), 'games', 'g1'))).data(); });
ok('aggregate after 2', agg2.c === 2 && agg2.t_fun === 8 && agg2.t_visuals === 7);
await T('same visitor rates again', () => submit(alice, 'alice', 'g1', R), false);
await T('anonymous (no auth) cannot rate', () => submit(anon, 'x', 'g2', R), false);
await T('rating under another uid', () => submit(bob, 'alice', 'g3', R), false);
await T('value 6 rejected', () => submit(env.authenticatedContext('c1').firestore(), 'c1', 'g4', { ...R, fun: 6 }), false);
await T('value 0 rejected', () => submit(env.authenticatedContext('c2').firestore(), 'c2', 'g4', { ...R, visuals: 0 }), false);
await T('float rejected', () => submit(env.authenticatedContext('c3').firestore(), 'c3', 'g4', { ...R, visuals: 4.5 }), false);
await T('inflated aggregate (+50) rejected', () => { const db = env.authenticatedContext('c4').firestore(); const b = writeBatch(db);
  b.set(doc(db, 'games', 'g5', 'votes', 'c4'), { ...R, createdAt: serverTimestamp() });
  b.set(doc(db, 'games', 'g5'), { c: increment(1), t_fun: increment(50), t_gameplay: increment(2), t_creativity: increment(4), t_audio: increment(3), t_visuals: increment(4) }, { merge: true }); return b.commit(); }, false);
await T('aggregate write without rating rejected', () => setDoc(doc(env.authenticatedContext('c5').firestore(), 'games', 'g6'), { c: 1, t_fun: 1, t_gameplay: 1, t_creativity: 1, t_audio: 1, t_visuals: 1 }), false);
await T('direct aggregate edit rejected', () => updateDoc(doc(alice, 'games', 'g1'), { t_fun: 999 }), false);
await T('extra field rejected', () => submit(env.authenticatedContext('c6').firestore(), 'c6', 'g7', { ...R, evil: 1 }), false);
await T('update rating rejected', () => updateDoc(doc(alice, 'games', 'g1', 'votes', 'alice'), { fun: 1 }), false);
await T('delete rating rejected', () => deleteDoc(doc(alice, 'games', 'g1', 'votes', 'alice')), false);
await T('anyone reads aggregate', () => getDoc(doc(anon, 'games', 'g1')), true);
await T('own rating readable', () => getDoc(doc(alice, 'games', 'g1', 'votes', 'alice')), true);
await T("other's rating not readable", () => getDoc(doc(bob, 'games', 'g1', 'votes', 'alice')), false);
await T('list ratings rejected', () => getDocs(collection(alice, 'games', 'g1', 'votes')), false);
await T('bad slug rejected', () => submit(env.authenticatedContext('c7').firestore(), 'c7', 'BAD SLUG', R), false);

// ---- Comments ----
const C = { name: 'Sam', text: 'Loved the lantern.\nSecond line.', avatar: 3 };
// A comment is created together with its commenters marker: the rules accept a new comment only
// when the marker says this is the visitor's current one (markerStamped + active == true), and the
// payload carries the lifecycle fields (hidden, version) the deployed rules require.
const comment = (db, uid, slug, over = {}, extra = {}) => { const b = writeBatch(db);
  b.set(doc(db, 'games', slug, 'comments', uid), { uid, ...C, source: 'web', total: 18, likes: 0, dislikes: 0, r: 0.42, hidden: false, version: 0, createdAt: serverTimestamp(), ...over });
  b.set(doc(db, 'games', slug, 'commenters', uid), { cid: uid, n: 1, active: true, updatedAt: serverTimestamp() });
  return b.commit(); };
// alice rated g1 with R (5+2+4+3+4 = 18)
await T('comment by rater accepted (multi-line text)', () => comment(alice, 'alice', 'g1'), true);
await T('second comment by same visitor rejected', () => comment(alice, 'alice', 'g1', { text: 'again' }), false);
await T('comment without rating rejected', () => comment(env.authenticatedContext('nr').firestore(), 'nr', 'g1', { total: 18 }), false);
await T('forged total rejected', () => comment(bob, 'bob', 'g1', { total: 25 }), false);
await T('bad avatar rejected', () => comment(bob, 'bob', 'g1', { total: 15, avatar: 9 }), false);
await T('long text rejected', () => comment(bob, 'bob', 'g1', { total: 15, text: 'x'.repeat(401) }), false);
await T('blank name rejected', () => comment(bob, 'bob', 'g1', { total: 15, name: '   ' }), false);
await T('pre-set likes rejected', () => comment(bob, 'bob', 'g1', { total: 15, likes: 50 }), false);
await T('imported source from client rejected', () => comment(bob, 'bob', 'g1', { total: 15, source: 'itch_page' }), false);
await T('r out of range rejected', () => comment(bob, 'bob', 'g1', { total: 15, r: 1.5 }), false);
await T('comment under another uid rejected', () => comment(bob, 'alice', 'g1', { total: 15 }), false);
await T('bob posts valid comment', () => comment(bob, 'bob', 'g1', { total: 15, name: 'Bob' }), true);
// The list rule reads resource.data.hidden, so the query must filter on it; an unfiltered query cannot be proven.
await T('anyone reads comments', () => getDocs(query(collection(anon, 'games', 'g1', 'comments'), where('hidden', '==', false))), true);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'games', 'g1', 'comments', 'itch-1'), { name: 'Imp', text: 'hi', avatar: 'a.webp', source: 'itch_page', likes: 2, dislikes: 0, r: 0.9, hidden: false, version: 0, createdAt: new Date() }); });
const cv = (db, uid, cid, v, field) => { const b = writeBatch(db); b.set(doc(db, 'games', 'g1', 'comments', cid, 'votes', uid), { v, createdAt: serverTimestamp() }); b.update(doc(db, 'games', 'g1', 'comments', cid), { [field]: increment(field === 'likes' ? (v === 1 ? 1 : 9) : 1) }); return b.commit(); };
const carol = env.authenticatedContext('carol').firestore();
await T('like an imported comment', () => cv(carol, 'carol', 'itch-1', 1, 'likes'), true);
await T('like twice rejected', () => cv(carol, 'carol', 'itch-1', 1, 'likes'), false);
await T('dislike with like-vote rejected', () => cv(env.authenticatedContext('d1').firestore(), 'd1', 'itch-1', 1, 'dislikes'), false);
await T('dislike works', () => cv(env.authenticatedContext('d2').firestore(), 'd2', 'itch-1', -1, 'dislikes'), true);
await T('+9 likes rejected', () => cv(env.authenticatedContext('d3').firestore(), 'd3', 'itch-1', -1, 'likes'), false);
await T('like without vote doc rejected', () => updateDoc(doc(env.authenticatedContext('d4').firestore(), 'games', 'g1', 'comments', 'itch-1'), { likes: increment(1) }), false);
await T('edit comment text rejected', () => updateDoc(doc(alice, 'games', 'g1', 'comments', 'alice'), { text: 'edited' }), false);
await T('delete comment rejected', () => deleteDoc(doc(alice, 'games', 'g1', 'comments', 'alice')), false);
await T('read own comment vote only', () => getDoc(doc(bob, 'games', 'g1', 'comments', 'itch-1', 'votes', 'carol')), false);

// Undo and switch of comment votes. Counter changes must equal the vote change exactly.
const vref = (db, uid) => doc(db, 'games', 'g1', 'comments', 'itch-1', 'votes', uid);
const cref = (db) => doc(db, 'games', 'g1', 'comments', 'itch-1');
const mk = (db, uid, op, v, dl, dd) => { const b = writeBatch(db); if (op === 'set') b.set(vref(db, uid), { v, createdAt: serverTimestamp() }); if (op === 'upd') b.update(vref(db, uid), { v }); if (op === 'del') b.delete(vref(db, uid)); const u = {}; if (dl) u.likes = increment(dl); if (dd) u.dislikes = increment(dd); if (Object.keys(u).length) b.update(cref(db), u); return b.commit(); };
const eve = env.authenticatedContext('eve').firestore();
await T('undo like with matching counter', () => mk(carol, 'carol', 'del', 0, -1, 0), true);
await T('like again after undo', () => mk(carol, 'carol', 'set', 1, 1, 0), true);
await T('switch like to dislike exact', () => mk(carol, 'carol', 'upd', -1, -1, 1), true);
await T('switch dislike back to like exact', () => mk(carol, 'carol', 'upd', 1, 1, -1), true);
await T('undo with wrong counter (-2) rejected', () => mk(carol, 'carol', 'del', 0, -2, 0), false);
await T('undo without counter change rejected', () => mk(carol, 'carol', 'del', 0, 0, 0), false);
await T('undo hitting the wrong field rejected', () => mk(carol, 'carol', 'del', 0, 0, -1), false);
await T('switch changing only likes rejected', () => mk(carol, 'carol', 'upd', -1, -1, 0), false);
await T('switch to same value rejected', () => mk(carol, 'carol', 'upd', 1, 0, 0), false);
await T('switch with a double dislike bump rejected', () => mk(carol, 'carol', 'upd', -1, -1, 2), false);
await T('counter-only likes -1 without vote change rejected', () => updateDoc(cref(carol), { likes: increment(-1) }), false);
await T('vote delete without counter rejected', () => deleteDoc(vref(carol, 'carol')), false);
await T('delete someone elses vote rejected', () => mk(eve, 'carol', 'del', 0, -1, 0), false);
await T('eve cannot unlike a like she never made', () => mk(eve, 'eve', 'del', 0, -1, 0), false);
await T('undo then like again cannot inflate (like twice in a row)', async () => { await mk(carol, 'carol', 'del', 0, -1, 0); await mk(carol, 'carol', 'set', 1, 1, 0); await mk(carol, 'carol', 'set', 1, 1, 0); }, false);
await T('after that sequence the like count is exact', async () => { const d = await getDoc(cref(carol)); if (d.data().likes !== 3) throw new Error('likes=' + d.data().likes); }, true);
await env.cleanup(); console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
