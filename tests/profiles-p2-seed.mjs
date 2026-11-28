// Seeds the Firestore emulator with Phase 2 test data via the REST API.
// "Authorization: Bearer owner" bypasses the rules on the emulator; run before the build.
const BASE = 'http://127.0.0.1:8085/v1/projects/demo-orpita/databases/(default)/documents';
const H = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' };

const put = async (path, fields) => {
  const r = await fetch(`${BASE}/${path}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields }) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
};

const s = (v) => ({ stringValue: v });
const ts = () => ({ timestampValue: new Date().toISOString() });
const arr = (xs) => ({ arrayValue: { values: xs.map(s) } });
const strMap = (o) => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, s(v)])) } });

const profile = async (uid, slug, data) => {
  await put(`profiles/${uid}`, { slug: s(slug), status: s('active'), createdAt: ts(), updatedAt: ts(), ...data });
  await put(`slugs/${slug}`, { uid: s(uid), createdAt: ts() });
};

await profile('alice', 'alice-fares', {
  displayName: s('Alice Fares'),
  headline: s('Gameplay programmer, jam regular'),
  specializations: arr(['game-dev', 'game-design']),
  bio: s('I build movement systems and weird little prototypes. Three jams with Orpita and counting.'),
  avatarUrl: s('https://i.imgur.com/alice.png'),
  links: strMap({ github: 'https://github.com/alice', linkedin: 'https://www.linkedin.com/in/alice', itch: 'https://alice.itch.io' }),
});

await profile('bob', 'bob-hakim', {
  displayName: s('Bob Hakim'),
  headline: s('2D artist and animator'),
  specializations: arr(['game-art']),
  bio: s('Pixel art, spine animation, and too many game jam thumbnails.'),
  links: strMap({ portfolio: 'https://bob.example.com' }),
});

await put('profiles/carol', {
  displayName: s('Carol Hidden'),
  slug: s('carol-hidden'),
  specializations: arr(['audio']),
  status: s('suspended'),
  createdAt: ts(),
  updatedAt: ts(),
});
await put('slugs/carol-hidden', { uid: s('carol'), createdAt: ts() });

await put('claims/alice', {
  role: s('Game Design Lead'),
  committee: s('game-design'),
  seasons: { arrayValue: { values: [{ integerValue: '2' }] } },
  note: s('Ran the design track in season 2.'),
  status: s('pending'),
  createdAt: ts(),
  updatedAt: ts(),
});

// works for bob (gallery render test)
await put('profiles/bob/works/pixel-pack', {
  title: s('Pixel Pack Vol. 1'),
  description: s('200 free sprites for jam games.'),
  link: s('https://bob.example.com/pixel-pack'),
  createdAt: ts(),
  updatedAt: ts(),
});

// eve: approved core member (About team cards test)
await put('profiles/eve', {
  displayName: s('Eve Nassar'),
  headline: s('Audio lead'),
  specializations: arr(['audio']),
  slug: s('eve-nassar'),
  status: s('active'),
  links: strMap({ linkedin: 'https://www.linkedin.com/in/eve' }),
  orpita: { mapValue: { fields: { role: s('Audio Lead'), committee: s('audio'), seasons: { arrayValue: { values: [{ integerValue: '1' }, { integerValue: '2' }] } } } } },
  createdAt: ts(),
  updatedAt: ts(),
});
await put('slugs/eve-nassar', { uid: s('eve'), createdAt: ts() });

// frank: pre-created auth user (batchCreate in the pipeline) + seeded profile,
// so the works editor test can sign in to an existing profile whose public page
// was statically generated at build time.
await profile('frankuid00000000000000000001', 'frank-hany', {
  displayName: s('Frank Hany'),
  headline: s('Composer and sound designer'),
  specializations: arr(['audio']),
});

console.log('seeded: alice (active+claim), bob (active+work), carol (suspended), eve (core member), frank (editor user)');
