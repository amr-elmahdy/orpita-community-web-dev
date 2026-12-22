import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,query,where,updateDoc,deleteDoc,writeBatch,increment,serverTimestamp} from 'firebase/firestore';
import fs from 'node:fs';
const env=await initializeTestEnvironment({projectId:'demo-orpita',firestore:{host:'127.0.0.1',port:8085,rules:fs.readFileSync(process.env.RULES_PATH||'firestore.rules','utf8')}});
const users=new Map(),db=u=>{if(!users.has(u))users.set(u,env.authenticatedContext(u).firestore());return users.get(u)};
const anon=env.unauthenticatedContext().firestore();let passed=0,failed=0;
async function T(n,expected,fn){try{await fn();if(!expected)throw Error('UNEXPECTED_ALLOW');if(expected){passed++;console.log('PASS',n);}}catch(e){if(!expected&&e.message!=='UNEXPECTED_ALLOW'){passed++;console.log('PASS',n)}else{failed++;console.log('FAIL',n,e.message)}}}
const R={fun:5,gameplay:2,creativity:4,audio:3,visuals:4};
async function rate(u,s,extra={},ag={}){const d=db(u),b=writeBatch(d);b.set(doc(d,'games',s,'votes',u),{...R,createdAt:serverTimestamp(),...extra});b.set(doc(d,'games',s),{c:increment(1),t_fun:increment(5),t_gameplay:increment(2),t_creativity:increment(4),t_audio:increment(3),t_visuals:increment(4),...ag},{merge:true});await b.commit()}
const SLUG={games:'catastrophe',articles:'gmtk-game-jam-2026'};
const cref=(d,k,u)=>doc(d,k,SLUG[k],'comments',u);
const C=u=>({uid:u,name:'Visitor',text:'Original',avatar:0,source:'web',likes:0,dislikes:0,r:.4,createdAt:serverTimestamp(),hidden:false,version:0});
const mref=(d,k,u)=>doc(d,k,SLUG[k],'commenters',u);
const cid=(u,n)=>n===1?u:u+'_'+n;
// A comment is written together with the visitor's marker. n=1 creates it, n>1 revives it after the previous one was hidden.
async function post(u,k='games',extra={},o={}){const d=db(u),n=o.n??1,id=o.id??cid(u,n),b=writeBatch(d);
 b.set(cref(d,k,id),{...C(u),...(k==='games'?{total:18}:{}),...extra});
 if(!o.noMarker){const m={cid:o.mcid??id,n,active:true,updatedAt:serverTimestamp(),...(o.mextra||{})};if(o.update)b.update(mref(d,k,u),m);else b.set(mref(d,k,u),m)}
 await b.commit()}
async function hide(u,k,id,o={}){const d=db(u),ref=cref(d,k,id);let old,marker;await env.withSecurityRulesDisabled(async c=>{old=(await getDoc(cref(c.firestore(),k,id))).data();const m=await getDoc(mref(c.firestore(),k,u));marker=m.exists()?m.data():null});
 const version=old.version+1,b=writeBatch(d);b.update(ref,{hidden:true,version,updatedAt:serverTimestamp()});b.set(doc(ref,'history',String(version)),{snapshot:old,savedAt:serverTimestamp()});
 if(!o.noMarker){const m={cid:id,n:marker?marker.n:1,active:false,updatedAt:serverTimestamp()};if(marker)b.update(mref(d,k,u),m);else b.set(mref(d,k,u),m)}
 await b.commit()}
async function edit(u,k,cid,changes={},options={}){const d=db(u),ref=cref(d,k,cid);let old;await env.withSecurityRulesDisabled(async c=>old=(await getDoc(cref(c.firestore(),k,cid))).data());const version=old.version+1,b=writeBatch(d);b.update(ref,{...changes,version,updatedAt:serverTimestamp()});if(!options.noHistory)b.set(doc(ref,'history',String(version)),{snapshot:options.fake?{...old,text:'fake'}:old,savedAt:serverTimestamp(),...(options.extra||{})});await b.commit()}
async function react(u,k,cid,prev,next,delta=0){const d=db(u),ref=cref(d,k,cid),vr=doc(ref,'votes',u),b=writeBatch(d);if(!prev)b.set(vr,{v:next,createdAt:serverTimestamp()});else if(!next)b.delete(vr);else b.update(vr,{v:next});const dl=(next===1?1:0)-(prev===1?1:0),dd=(next===-1?1:0)-(prev===-1?1:0);b.update(ref,{...(dl?{likes:increment(dl+delta)}:{}),...(dd?{dislikes:increment(dd)}:{})});await b.commit()}
await T('valid atomic rating',true,()=>rate('alice','catastrophe'));
await T('duplicate rating',false,()=>rate('alice','catastrophe'));
await T('guard alone rejected',false,()=>setDoc(doc(db('bob'),'games','catastrophe','votes','bob'),{...R,createdAt:serverTimestamp()}));
await T('aggregate alone rejected',false,()=>setDoc(doc(db('bob'),'games','bad'),{c:1}));
for(const [n,x]of [['float',{fun:2.5}],['too high',{fun:6}],['extra',{bad:1}],['old time',{createdAt:new Date(0)}]])await T('rating '+n,false,()=>rate('bad'+n.replaceAll(' ',''),'final-notice',x));
await T('unknown slug rejected',false,()=>rate('ghost','made-up-game'));
await env.withSecurityRulesDisabled(async c=>setDoc(doc(c.firestore(),'games','rewind'),{n:7,s_fun:30}));
await T('legacy retained',true,()=>rate('leg','rewind'));
await T('legacy alteration rejected',false,()=>rate('leg2','rewind',{}, {n:99}));
await T('game comment accepted',true,()=>post('alice'));
await T('duplicate comment denied',false,()=>post('alice'));
await T('comment without marker denied',false,()=>post('alice2','games',{},{noMarker:true}));
await T('marker pointing to another id denied',false,()=>post('alice3','games',{},{mcid:'someoneelse'}));
await T('comment id not matching visitor denied',false,()=>post('alice3','games',{},{id:'other-id',mcid:'other-id'}));
await T('nonrater denied',false,()=>post('bob'));
await rate('bob','catastrophe');
for(const [n,x]of [['long text',{text:'x'.repeat(401)}],['long name',{name:'x'.repeat(41)}],['blank',{text:'   '}],['avatar',{avatar:8}],['total',{total:25}],['source',{source:'itch_page'}],['hidden',{hidden:true}],['version',{version:1}],['extra',{secret:1}]])await T('comment '+n,false,()=>post('bob','games',x));
for(const k of ['games','articles']){
 const owner=k==='games'?'alice':'reader';if(k==='articles')await T('article no rating needed',true,()=>post(owner,k));
 await T(k+' public visible query',true,()=>getDocs(query(collection(anon,k,SLUG[k],'comments'),where('hidden','==',false))));
 await T(k+' unfiltered query rejected',false,()=>getDocs(collection(anon,k,SLUG[k],'comments')));
 await T(k+' vote guard alone denied',false,()=>setDoc(doc(cref(db('stranded'),k,owner),'votes','stranded'),{v:1,createdAt:serverTimestamp()}));
 await T(k+' like',true,()=>react('voter',k,owner,0,1));
 await T(k+' duplicate like',false,()=>react('voter',k,owner,0,1));
 await T(k+' switch',true,()=>react('voter',k,owner,1,-1));
 await T(k+' undo',true,()=>react('voter',k,owner,-1,0));
 await T(k+' dislike again',true,()=>react('voter',k,owner,0,-1));
 await T(k+' inflated counter rejected',false,()=>react('other',k,owner,0,1,8));
 await T(k+' counter alone denied',false,()=>updateDoc(cref(db('other'),k,owner),{likes:increment(1)}));
 await T(k+' edit no history denied',false,()=>edit(owner,k,owner,{text:'Edited'},{noHistory:true}));
 await T(k+' forged history denied',false,()=>edit(owner,k,owner,{text:'Edited'},{fake:true}));
 await T(k+' history extra field denied',false,()=>edit(owner,k,owner,{text:'Edited'},{extra:{bad:1}}));
 await T(k+' other owner edit denied',false,()=>edit('bob',k,owner,{text:'Hacked'}));
 await T(k+' edit with snapshot',true,()=>edit(owner,k,owner,{text:'Edited'}));
 await T(k+' second edit with snapshot',true,()=>edit(owner,k,owner,{name:'New name'}));
 await T(k+' history private to clients even owner',false,()=>getDoc(doc(cref(db(owner),k,owner),'history','1')));
 await T(k+' history immutable',false,()=>updateDoc(doc(cref(db(owner),k,owner),'history','1'),{savedAt:serverTimestamp()}));
 await T(k+' hard delete denied',false,()=>deleteDoc(cref(db(owner),k,owner)));
 await T(k+' hide without marker denied',false,()=>hide(owner,k,owner,{noMarker:true}));
 await T(k+' soft delete with snapshot and marker',true,()=>hide(owner,k,owner));
 await T(k+' owner can read hidden',true,()=>getDoc(cref(db(owner),k,owner)));
 await T(k+' public hidden direct read denied',false,()=>getDoc(cref(anon,k,owner)));
 await T(k+' other authenticated hidden read denied',false,()=>getDoc(cref(db('bob'),k,owner)));
 await T(k+' react hidden denied',false,()=>react('another',k,owner,0,1));
 await T(k+' recreate over tombstone denied',false,()=>post(owner,k));
 await T(k+' unhide denied',false,()=>edit(owner,k,owner,{hidden:false}));
 await T(k+' other user cannot take over marker',false,()=>post('bob',k,{},{n:2,id:owner+'_2',update:true}));
 await T(k+' marker flipped alone denied',false,()=>updateDoc(mref(db(owner),k,owner),{active:true,n:2,cid:owner+'_2',updatedAt:serverTimestamp()}));
 await T(k+' new comment with wrong number denied',false,()=>post(owner,k,{},{n:3,update:true}));
 await T(k+' new comment with mismatched id denied',false,()=>post(owner,k,{},{n:2,id:owner+'_9',mcid:owner+'_2',update:true}));
 await T(k+' new comment after hide (fresh id)',true,()=>post(owner,k,{},{n:2,update:true}));
 await T(k+' new comment starts at 0/0 and is public',true,async()=>{const s=await getDocs(query(collection(anon,k,SLUG[k],'comments'),where('hidden','==',false)));const d=s.docs.find(x=>x.id===owner+'_2');if(!d||d.data().likes!==0||d.data().dislikes!==0)throw Error('bad')});
 await T(k+' old hidden comment still not public',false,()=>getDoc(cref(anon,k,owner)));
 await T(k+' second visible comment denied',false,()=>post(owner,k,{},{n:3,update:true}));
 await T(k+' reaction on new comment ignores old reactions',true,()=>react('another',k,owner+'_2',0,1));
 await T(k+' edit new comment',true,()=>edit(owner,k,owner+'_2',{text:'Fresh edit'}));
 await T(k+' hide new comment',true,()=>hide(owner,k,owner+'_2'));
 await T(k+' third comment',true,()=>post(owner,k,{},{n:3,update:true}));
 await T(k+' hard delete of new comment denied',false,()=>deleteDoc(cref(db(owner),k,owner+'_3')));
 await T(k+' marker hard delete denied',false,()=>deleteDoc(mref(db(owner),k,owner)));
 await T(k+' marker read by other denied',false,()=>getDoc(mref(db('bob'),k,owner)));
 await T(k+' marker read by owner',true,()=>getDoc(mref(db(owner),k,owner)));
 await env.withSecurityRulesDisabled(async c=>{const d=c.firestore(),one=(await getDoc(doc(cref(d,k,owner),'history','1'))).data(),two=(await getDoc(doc(cref(d,k,owner),'history','2'))).data(),three=(await getDoc(doc(cref(d,k,owner),'history','3'))).data();if(one.snapshot.text!=='Original'||two.snapshot.text!=='Edited'||three.snapshot.name!=='New name')throw Error('bad snapshots')});
}

// Comments written before markers existed: id = visitor id, no marker.
for(const k of ['games','articles']){
 const seed=(u,h)=>env.withSecurityRulesDisabled(async c=>{await setDoc(cref(c.firestore(),k,u),{...C(u),createdAt:new Date(),hidden:h,version:h?1:0,...(k==='games'?{total:18}:{})})});
 await seed('old-visible',false);await seed('old-hidden',true);if(k==='games')for(const u of ['old-visible','old-hidden'])await env.withSecurityRulesDisabled(async c=>setDoc(doc(c.firestore(),'games',SLUG.games,'votes',u),{...R,createdAt:new Date()}));
 await T(k+' legacy visible comment: public read',true,()=>getDoc(cref(anon,k,'old-visible')));
 await T(k+' legacy visible: edit',true,()=>edit('old-visible',k,'old-visible',{text:'Legacy edit'}));
 await T(k+' legacy visible: second comment denied',false,()=>post('old-visible',k,{},{n:2,update:false}));
 await T(k+' legacy visible: first-comment recreate denied',false,()=>post('old-visible',k));
 await T(k+' legacy visible: hide creates marker',true,()=>hide('old-visible',k,'old-visible'));
 await T(k+' legacy visible: new comment after hide',true,()=>post('old-visible',k,{},{n:2,update:true}));
 await T(k+' legacy hidden (before markers): public cannot read',false,()=>getDoc(cref(anon,k,'old-hidden')));
 await T(k+' legacy hidden: owner can read',true,()=>getDoc(cref(db('old-hidden'),k,'old-hidden')));
 await T(k+' legacy hidden: wrong number denied',false,()=>post('old-hidden',k,{},{n:3}));
 await T(k+' legacy hidden: first-comment recreate denied',false,()=>post('old-hidden',k));
 await T(k+' legacy hidden: new comment allowed (number 2)',true,()=>post('old-hidden',k,{},{n:2}));
 await T(k+' legacy hidden: second new comment denied',false,()=>post('old-hidden',k,{},{n:3,update:true}));
 await T(k+' imported comment (not web) cannot be hidden by visitor',false,async()=>{await env.withSecurityRulesDisabled(async c=>setDoc(cref(c.firestore(),k,'imp1'),{uid:'imp1',name:'Imported',text:'From itch',avatar:0,source:'itch_page',likes:0,dislikes:0,r:.2,hidden:false,version:0}));await hide('imp1',k,'imp1')});
}
await env.cleanup();console.log({passed,failed});process.exit(failed?1:0);
