import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, getDoc, writeBatch, increment, serverTimestamp } from 'firebase/firestore';
import fs from 'node:fs';
const env=await initializeTestEnvironment({projectId:'demo-orpita',firestore:{host:'127.0.0.1',port:8085,rules:fs.readFileSync(process.env.RULES_PATH || 'firestore.rules','utf8')}});
let pass=0,fail=0;
const db=u=>env.authenticatedContext(u).firestore();
const R={fun:5,gameplay:2,creativity:4,audio:3,visuals:4};
const A={c:increment(1),t_fun:increment(5),t_gameplay:increment(2),t_creativity:increment(4),t_audio:increment(3),t_visuals:increment(4)};
async function attempt(name,expected,fn){let allowed;try{await fn();allowed=true;}catch{allowed=false;}console.log(allowed===expected?'PASS':'FAIL',name,allowed?'ALLOWED':'DENIED');allowed===expected?pass++:fail++;}
async function rating(uid,slug,extra={},agg={}){const d=db(uid),b=writeBatch(d);b.set(doc(d,'games',slug,'votes',uid),{...R,createdAt:serverTimestamp(),...extra});b.set(doc(d,'games',slug),{...A,...agg},{merge:true});await b.commit();}
// A comment is created with its commenters marker and the lifecycle fields the deployed rules
// require: validComment wants hidden and version, and the create rule wants markerStamped plus an
// active marker for this visitor.
const comment=(uid,extra={})=>{const d=db(uid),b=writeBatch(d);
b.set(doc(d,'games','catastrophe','comments',uid),{uid,name:'Visitor',text:'Test',avatar:0,source:'web',total:18,likes:0,dislikes:0,r:0.4,hidden:false,version:0,createdAt:serverTimestamp(),...extra});
b.set(doc(d,'games','catastrophe','commenters',uid),{cid:uid,n:1,active:true,updatedAt:serverTimestamp()});
return b.commit();};
await attempt('valid atomic rating',true,()=>rating('alice','catastrophe'));
await attempt('duplicate rating',false,()=>rating('alice','catastrophe'));
await attempt('extra rating field',false,()=>rating('bob','catastrophe',{evil:1}));
await attempt('rating over range',false,()=>rating('bob','catastrophe',{fun:6}));
await attempt('rating float',false,()=>rating('bob','catastrophe',{fun:1.5}));
await attempt('aggregate without guard',false,()=>setDoc(doc(db('eve'),'games','badagg'),{c:1,t_fun:5,t_gameplay:2,t_creativity:4,t_audio:3,t_visuals:4}));
await attempt('valid comment',true,()=>comment('alice'));
await attempt('comment duplicate',false,()=>comment('alice'));
await attempt('comment non-rater',false,()=>comment('bob'));
await rating('bob','catastrophe');
for(const [name,extra]of [['long text',{text:'x'.repeat(401)}],['long name',{name:'x'.repeat(41)}],['blank text',{text:'   '}],['blank name',{name:'   '}],['invalid avatar',{avatar:8}],['imported source',{source:'itch_page'}],['forged uid',{uid:'alice'}],['forged total',{total:25}],['extra field',{fingerprint:'forged'}]])await attempt(name,false,()=>comment('bob',extra));
await attempt('edit comment text',false,()=>updateDoc(doc(db('alice'),'games','catastrophe','comments','alice'),{text:'Changed'}));
// The three gaps this file used to document are closed by the deployed rules, so each assertion is
// flipped to DENIED and named as closed: a vote without the aggregate, a rating that moves legacy
// aggregate fields, and a comment vote without the counter move are all refused now.
await attempt('gap closed: rating guard alone is denied',false,()=>setDoc(doc(db('guard-only'),'games','catastrophe','votes','guard-only'),{...R,createdAt:serverTimestamp()}));
await attempt('gap closed: legacy aggregate fields are denied',false,()=>rating('legacy-editor','catastrophe',{}, {n:999,s_fun:-123}));
// An article comment ships in the shape a game comment does, minus the total: validComment allows
// the same keys and then refuses a total on an article, and the visitor's commenters marker has to
// be stamped in the same batch. The assertion here used to be named "GAP article comment has no
// matching rules" and wrote a comment with no marker and no hidden/version, so it was denied for
// skipping the marker and the name claimed a gap that never existed. It now writes the shipped
// shape and is named for what it checks: the suite fails if that shape stops being allowed.
const articleComment=(uid,extra={})=>{const d=db(uid),b=writeBatch(d);
b.set(doc(d,'articles','fcai-gd-club-jam-3','comments',uid),{uid,name:'Reader',text:'Hi',avatar:0,source:'web',likes:0,dislikes:0,r:0.4,hidden:false,version:0,createdAt:serverTimestamp(),...extra});
b.set(doc(d,'articles','fcai-gd-club-jam-3','commenters',uid),{cid:uid,n:1,active:true,updatedAt:serverTimestamp()});
return b.commit();};
await attempt('valid article comment, no total field',true,()=>articleComment('article-user'));
await attempt('article comment carrying a total is denied',false,()=>articleComment('gmtk-game-jam-2025',{total:18}));
const vote=(u)=>doc(db(u),'games','catastrophe','comments','alice','votes',u);
await attempt('gap closed: comment vote alone is denied',false,()=>setDoc(vote('vote-only'),{v:1,createdAt:serverTimestamp()}));
const d=db('voter'),batch=writeBatch(d);batch.set(doc(d,'games','catastrophe','comments','alice','votes','voter'),{v:1,createdAt:serverTimestamp()});batch.update(doc(d,'games','catastrophe','comments','alice'),{likes:increment(1)});
await attempt('valid atomic like',true,()=>batch.commit());
const undo=writeBatch(d);undo.delete(doc(d,'games','catastrophe','comments','alice','votes','voter'));undo.update(doc(d,'games','catastrophe','comments','alice'),{likes:increment(-1)});
await attempt('UI undo of a like is allowed by the current rules',true,()=>undo.commit());
await env.cleanup();console.log({pass,fail});process.exit(fail?1:0);
