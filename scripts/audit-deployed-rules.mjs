// Read-only source-of-truth audit using the existing service account.
import { GoogleAuth } from 'google-auth-library';
import { createHash } from 'node:crypto';
const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform.read-only'] });
const { token } = await (await auth.getClient()).getAccessToken();
async function read(url) {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`Read failed: ${r.status} ${url}`);
  return r.json();
}
const base = 'https://firebaserules.googleapis.com/v1/';
const release = await read(`${base}projects/orpita-community/releases/cloud.firestore`);
const ruleset = await read(base + release.rulesetName);
console.log('ACTIVE_RELEASE', release.name, 'RULESET', release.rulesetName);
for (const file of ruleset.source.files) {
  console.log('FILE', file.name, 'SHA256', createHash('sha256').update(file.content).digest('hex'));
  console.log('BEGIN_DEPLOYED_RULES');
  console.log(file.content);
  console.log('END_DEPLOYED_RULES');
}
