// Tests for firestore.profiles.rules. Run:
//   npx firebase emulators:exec --config firebase.dev.json --only firestore --project demo-orpita-dev "node tests/firestore-profiles-rules.mjs"
// (needs firebase-tools and @firebase/rules-unit-testing, both devDependencies)
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import fs from 'node:fs';

const env = await initializeTestEnvironment({
  projectId: 'demo-orpita-dev',
  firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync('firestore.profiles.rules', 'utf8') },
});
let bad = 0;
const ok = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) bad++; };
const T = async (n, p, expectOk) => { let r; try { await p(); r = true; } catch { r = false; } ok(n, r === expectOk); };

const ADMIN = 'yvfvLo3dovasLhfNzwYsZAtH9oh1';
const admin = env.authenticatedContext(ADMIN).firestore();
const alice = env.authenticatedContext('alice').firestore();
const bob = env.authenticatedContext('bob').firestore();
const anon = env.unauthenticatedContext().firestore();

const P = { displayName: 'Alice Dev', slug: 'alice-dev', specializations: ['game-dev'], status: 'active' };
const createProfile = (db, uid, over = {}, slugOver = {}) => {
  const slug = over.slug ?? P.slug;
  const b = writeBatch(db);
  b.set(doc(db, 'profiles', uid), { ...P, ...over, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  b.set(doc(db, 'slugs', slug), { uid, createdAt: serverTimestamp(), ...slugOver });
  return b.commit();
};
const CLAIM = { role: 'Game Designer', committee: 'game-design', seasons: [2], note: 'Designed Catastrophe.', status: 'pending' };
const createClaim = (db, uid, over = {}) =>
  setDoc(doc(db, 'claims', uid), { ...CLAIM, ...over, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });

// ---- profiles: create ----
await T('valid profile + slug batch succeeds', () => createProfile(alice, 'alice'), true);
await T('second user, another slug succeeds', () => createProfile(bob, 'bob', { slug: 'bob-art', specializations: ['game-art', 'audio'] }), true);
await T('unauthenticated create rejected', () => createProfile(anon, 'mallory', { slug: 'mallory' }), false);
await T('create for another uid rejected', () => createProfile(bob, 'alice2', { slug: 'alice2' }), false);
await T('create without slug doc rejected', () => setDoc(doc(env.authenticatedContext('c1').firestore(), 'profiles', 'c1'),
  { ...P, slug: 'c1-slug', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }), false);
await T('slug doc pointing at another uid rejected', () => createProfile(env.authenticatedContext('c2').firestore(), 'c2', { slug: 'c2-slug' }, { uid: 'someone-else' }), false);
await T('taken slug rejected', () => createProfile(env.authenticatedContext('c3').firestore(), 'c3', { slug: 'alice-dev' }), false);
await T('bad slug format rejected', () => createProfile(env.authenticatedContext('c4').firestore(), 'c4', { slug: 'Bad Slug!' }), false);
await T('extra field rejected', () => createProfile(env.authenticatedContext('c5').firestore(), 'c5', { slug: 'c5-slug', evil: 1 }), false);
await T('owner cannot set status suspended on create', () => createProfile(env.authenticatedContext('c6').firestore(), 'c6', { slug: 'c6-slug', status: 'suspended' }), false);
await T('owner cannot self-approve orpita mark', () => createProfile(env.authenticatedContext('c7').firestore(), 'c7',
  { slug: 'c7-slug', orpita: { role: 'Lead', committee: 'game-dev' } }), false);
await T('bad specialization rejected', () => createProfile(env.authenticatedContext('c8').firestore(), 'c8', { slug: 'c8-slug', specializations: ['chef'] }), false);
await T('five specializations rejected', () => createProfile(env.authenticatedContext('c9').firestore(), 'c9',
  { slug: 'c9-slug', specializations: ['game-dev', 'game-art', 'game-design', 'audio', 'hr'] }), false);
await T('blank display name rejected', () => createProfile(env.authenticatedContext('c10').firestore(), 'c10', { slug: 'c10-slug', displayName: '  ' }), false);
await T('non-allowlisted avatar host rejected', () => createProfile(env.authenticatedContext('c11').firestore(), 'c11',
  { slug: 'c11-slug', avatarUrl: 'https://evil.example.com/x.png' }), false);
await T('http avatar rejected', () => createProfile(env.authenticatedContext('c12').firestore(), 'c12', { slug: 'c12-slug', avatarUrl: 'http://i.imgur.com/x.png' }), false);
await T('allowlisted avatar host accepted', () => createProfile(env.authenticatedContext('c13').firestore(), 'c13',
  { slug: 'c13-slug', avatarUrl: 'https://i.imgur.com/x.png' }), true);
await T('non-https link rejected', () => createProfile(env.authenticatedContext('c14').firestore(), 'c14',
  { slug: 'c14-slug', links: { github: 'ftp://github.com/x' } }), false);
await T('valid links accepted', () => createProfile(env.authenticatedContext('c15').firestore(), 'c15',
  { slug: 'c15-slug', links: { github: 'https://github.com/x', itch: 'https://x.itch.io' } }), true);
await T('client-side timestamp rejected', () => {
  const b = writeBatch(env.authenticatedContext('c16').firestore());
  const db = env.authenticatedContext('c16').firestore();
  b.set(doc(db, 'profiles', 'c16'), { ...P, slug: 'c16-slug', createdAt: new Date('2020-01-01'), updatedAt: new Date('2020-01-01') });
  b.set(doc(db, 'slugs', 'c16-slug'), { uid: 'c16', createdAt: serverTimestamp() });
  return b.commit();
}, false);

// ---- profiles: update / delete / read ----
await T('owner updates own profile', () => updateDoc(doc(alice, 'profiles', 'alice'), { displayName: 'Alice Updated', updatedAt: serverTimestamp() }), true);
await T('stale updatedAt rejected', () => updateDoc(doc(alice, 'profiles', 'alice'), { displayName: 'Again', updatedAt: new Date('2020-01-01') }), false);
await T('owner cannot change slug', () => updateDoc(doc(alice, 'profiles', 'alice'), { slug: 'new-slug', updatedAt: serverTimestamp() }), false);
await T('owner cannot change status', () => updateDoc(doc(alice, 'profiles', 'alice'), { status: 'suspended', updatedAt: serverTimestamp() }), false);
await T('owner cannot add orpita mark', () => updateDoc(doc(alice, 'profiles', 'alice'), { orpita: { role: 'Lead', committee: 'game-dev' }, updatedAt: serverTimestamp() }), false);
await T('other user cannot update profile', () => updateDoc(doc(bob, 'profiles', 'alice'), { displayName: 'Hax', updatedAt: serverTimestamp() }), false);
await T('anonymous read of active profile succeeds', () => getDoc(doc(anon, 'profiles', 'alice')), true);
await T('public list with status filter succeeds', () => getDocs(query(collection(anon, 'profiles'), where('status', '==', 'active'))), true);
await T('public list without filter rejected', () => getDocs(collection(anon, 'profiles')), false);
await T('admin sets orpita mark + status', () => updateDoc(doc(admin, 'profiles', 'alice'),
  { orpita: { role: 'Lead Game Developer', committee: 'game-dev', seasons: [1, 2] }, updatedAt: serverTimestamp() }), true);
await T('admin cannot edit member content', () => updateDoc(doc(admin, 'profiles', 'alice'), { displayName: 'Admin Edit', updatedAt: serverTimestamp() }), false);
await T('slug doc update rejected', () => updateDoc(doc(alice, 'slugs', 'alice-dev'), { uid: 'bob' }), false);
await T('delete profile without slug delete rejected', () => deleteDoc(doc(alice, 'profiles', 'alice')), false);
await T('batch delete profile + slug succeeds', () => {
  const b = writeBatch(alice);
  b.delete(doc(alice, 'profiles', 'alice'));
  b.delete(doc(alice, 'slugs', 'alice-dev'));
  return b.commit();
}, true);
await T('slug reusable after delete', () => createProfile(alice, 'alice'), true);

// ---- private contact ----
await T('owner writes private contact email', () => setDoc(doc(alice, 'profiles', 'alice', 'private', 'contact'), { email: 'alice@example.com' }), true);
await T('invalid email rejected', () => setDoc(doc(alice, 'profiles', 'alice', 'private', 'contact'), { email: 'not-an-email' }), false);
await T('other user cannot read private contact', () => getDoc(doc(bob, 'profiles', 'alice', 'private', 'contact')), false);
await T('owner reads private contact', () => getDoc(doc(alice, 'profiles', 'alice', 'private', 'contact')), true);

// ---- claims ----
await T('owner creates claim', () => createClaim(alice, 'alice'), true);
await T('claim starting approved rejected', () => createClaim(bob, 'bob', { status: 'approved' }), false);
await T('owner updates pending claim', () => updateDoc(doc(alice, 'claims', 'alice'), { note: 'Also helped on Rewind.', updatedAt: serverTimestamp() }), true);
await T('owner cannot approve own claim', () => updateDoc(doc(alice, 'claims', 'alice'), { status: 'approved', updatedAt: serverTimestamp() }), false);
await T('other user cannot read claim', () => getDoc(doc(bob, 'claims', 'alice')), false);
await T('anonymous cannot read claim', () => getDoc(doc(anon, 'claims', 'alice')), false);
await T('owner reads own claim', () => getDoc(doc(alice, 'claims', 'alice')), true);
await T('admin approve without orpita mark rejected', () => updateDoc(doc(admin, 'claims', 'alice'),
  { status: 'approved', reviewedBy: ADMIN, updatedAt: serverTimestamp() }), false);
await T('admin approve + orpita mark batch succeeds', () => {
  const b = writeBatch(admin);
  b.update(doc(admin, 'claims', 'alice'), { status: 'approved', reviewedBy: ADMIN, updatedAt: serverTimestamp() });
  b.update(doc(admin, 'profiles', 'alice'), { orpita: { role: 'Game Designer', committee: 'game-design', seasons: [2] }, updatedAt: serverTimestamp() });
  return b.commit();
}, true);
await T('admin lists claims', () => getDocs(collection(admin, 'claims')), true);
await T('owner creates then withdraws (delete) pending claim', async () => {
  await createClaim(bob, 'bob');
  await deleteDoc(doc(bob, 'claims', 'bob'));
}, true);

// ---- reports ----
await T('report with deterministic id succeeds', () => setDoc(doc(bob, 'reports', 'bob_alice'),
  { targetUid: 'alice', kind: 'impersonation', details: 'Not the real Alice.', status: 'open', createdAt: serverTimestamp() }), true);
await T('report with wrong id rejected', () => setDoc(doc(bob, 'reports', 'anything'),
  { targetUid: 'alice', kind: 'other', details: 'x', status: 'open', createdAt: serverTimestamp() }), false);
await T('reporter cannot read own report', () => getDoc(doc(bob, 'reports', 'bob_alice')), false);
await T('admin reads report', () => getDoc(doc(admin, 'reports', 'bob_alice')), true);
await T('admin resolves report', () => updateDoc(doc(admin, 'reports', 'bob_alice'), { status: 'resolved', updatedAt: serverTimestamp() }), true);
await T('reporter cannot update report', () => updateDoc(doc(bob, 'reports', 'bob_alice'), { status: 'dismissed', updatedAt: serverTimestamp() }), false);

// ---- default deny ----
await T('random collection write rejected', () => setDoc(doc(alice, 'whatever', 'x'), { a: 1 }), false);
await T('random collection read rejected', () => getDoc(doc(anon, 'whatever', 'x')), false);

console.log(bad === 0 ? '\nALL PASS' : `\n${bad} FAILURES`);
process.exit(bad === 0 ? 0 : 1);
