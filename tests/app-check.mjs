import ts from 'typescript';
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const source = ts.transpileModule(fs.readFileSync('lib/app-check.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
let passed = 0;
function run({ key, host = 'localhost', mode = 'development', debug, emulator, ssr = false, fail = false } = {}) {
  const calls = [], warnings = [];
  const context = { exports: {}, process: { env: { NODE_ENV: mode, NEXT_PUBLIC_APPCHECK_SITE_KEY: key, NEXT_PUBLIC_APPCHECK_DEBUG: debug, NEXT_PUBLIC_FIREBASE_EMULATOR: emulator } }, console: { warn: x => warnings.push(x) }, require: () => ({ ReCaptchaEnterpriseProvider: class { constructor(k) { this.key = k; } }, initializeAppCheck: (app, options) => { calls.push({ app, options }); if (fail) throw Error('unavailable'); } }) };
  if (!ssr) context.window = { location: { hostname: host } };
  vm.runInNewContext(source, context);
  context.exports.setupAppCheck({ name: 'catastrophe' });
  context.exports.setupAppCheck({ name: 'catastrophe' });
  return { calls, warnings, debugToken: context.FIREBASE_APPCHECK_DEBUG_TOKEN };
}
const check = (name, f) => { f(); passed++; console.log('PASS', name); };
check('no site key: no initialization', () => assert.equal(run().calls.length, 0));
check('SSR safe', () => assert.equal(run({key:'public-test',ssr:true}).calls.length,0));
check('initializes once with Enterprise key and auto refresh', () => { const r=run({key:'public-test'}); assert.equal(r.calls.length,1); assert.equal(r.calls[0].options.provider.key,'public-test'); assert.equal(r.calls[0].options.isTokenAutoRefreshEnabled,true); });
check('local debug opt-in uses generated token, never a supplied secret', () => assert.equal(run({key:'public-test',debug:'true'}).debugToken,true));
check('debug not enabled by default', () => assert.equal(run({key:'public-test'}).debugToken,undefined));
check('production build refuses debug mode', () => assert.equal(run({key:'public-test',debug:'true',mode:'production'}).debugToken,undefined));
check('remote host refuses debug mode', () => assert.equal(run({key:'public-test',debug:'true',host:'preview.example'}).debugToken,undefined));
check('emulators skip attestation', () => assert.equal(run({key:'public-test',emulator:'1'}).calls.length,0));
check('initialization failure does not throw', () => assert.equal(run({key:'public-test',fail:true}).warnings.length,2));
const firebaseApp=fs.readFileSync('lib/firebase-app.ts','utf8');
check('App Check setup precedes emulator/Auth/Firestore setup', () => assert.ok(firebaseApp.indexOf('setupAppCheck(a)') < firebaseApp.indexOf('connectAuthEmulator(authOf(a)')));
console.log(`${passed} checks passed`);
