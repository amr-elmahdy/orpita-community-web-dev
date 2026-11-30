import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,query,where,updateDoc,deleteDoc,writeBatch,increment,serverTimestamp} from 'firebase/firestore';
import fs from 'node:fs';
const env=await initializeTestEnvironment({projectId:'demo-orpita',firestore:{host:'127.0.0.1',port:8085,rules:fs.readFileSync(process.env.RULES_PATH||'firestore.rules','utf8')}});
const users=new Map(),db=u=>{if(!users.has(u))users.set(u,env.authenticatedContext(u).firestore());return users.get(u)};
const anon=env.unauthenticatedContext().firestore();let passed=0,failed=0;
async function T(n,expected,fn){try{await fn();if(!expected)throw Error('UNEXPECTED_ALLOW');if(expected){passed++;console.log('PASS',n);}}catch(e){if(!expected&&e.message!=='UNEXPECTED_ALLOW'){passed++;console.log('PASS',n)}else{failed++;console.log('FAIL',n,e.message)}}}
const R={fun:5,gameplay:2,creativity:4,audio:3,visuals:4};
async function rate(u,s,extra={},ag={}){const d=db(u),b=writeBatch(d);b.set(doc(d,'games',s,'votes',u),{...R,createdAt:serverTimestamp(),...extra});b.set(doc(d,'games',s),{c:increment(1),t_fun:increment(5),t_gameplay:increment(2),t_creativity:increment(4),t_audio:increment(3),t_visuals:increment(4),...ag},{merge:true});await b.commit()}
const cref=(d,k,u)=>doc(d,k,'test','comments',u);
const C=u=>({uid:u,name:'Visitor',text:'Original',avatar:0,source:'web',likes:0,dislikes:0,r:.4,createdAt:serverTimestamp(),hidden:false,version:0});
const post=(u,k='games',extra={})=>setDoc(cref(db(u),k,u),{...C(u),...(k==='games'?{total:18}:{}),...extra});
async function edit(u,k,cid,changes={},options={}){const d=db(u),ref=cref(d,k,cid);let old;await env.withSecurityRulesDisabled(async c=>old=(await getDoc(cref(c.firestore(),k,cid))).data());const version=old.version+1,b=writeBatch(d);b.update(ref,{...changes,version,updatedAt:serverTimestamp()});if(!options.noHistory)b.set(doc(ref,'history',String(version)),{snapshot:options.fake?{...old,text:'fake'}:old,savedAt:serverTimestamp(),...(options.extra||{})});await b.commit()}
async function react(u,k,cid,prev,next,delta=0){const d=db(u),ref=cref(d,k,cid),vr=doc(ref,'votes',u),b=writeBatch(d);if(!prev)b.set(vr,{v:next,createdAt:serverTimestamp()});else if(!next)b.delete(vr);else b.update(vr,{v:next});const dl=(next===1?1:0)-(prev===1?1:0),dd=(next===-1?1:0)-(prev===-1?1:0);b.update(ref,{...(dl?{likes:increment(dl+delta)}:{}),...(dd?{dislikes:increment(dd)}:{})});await b.commit()}
await T('valid atomic rating',true,()=>rate('alice','test'));
await T('duplicate rating',false,()=>rate('alice','test'));
await T('guard alone rejected',false,()=>setDoc(doc(db('bob'),'games','test','votes','bob'),{...R,createdAt:serverTimestamp()}));
await T('aggregate alone rejected',false,()=>setDoc(doc(db('bob'),'games','bad'),{c:1}));
for(const [n,x]of [['float',{fun:2.5}],['too high',{fun:6}],['extra',{bad:1}],['old time',{createdAt:new Date(0)}]])await T('rating '+n,false,()=>rate('bad'+n.replaceAll(' ',''),'other',x));
await env.withSecurityRulesDisabled(async c=>setDoc(doc(c.firestore(),'games','legacy'),{n:7,s_fun:30}));
await T('legacy retained',true,()=>rate('leg','legacy'));
await T('legacy alteration rejected',false,()=>rate('leg2','legacy',{}, {n:99}));
await T('game comment accepted',true,()=>post('alice'));
await T('duplicate comment denied',false,()=>post('alice'));
await T('nonrater denied',false,()=>post('bob'));
await rate('bob','test');
for(const [n,x]of [['long text',{text:'x'.repeat(401)}],['long name',{name:'x'.repeat(41)}],['blank',{text:'   '}],['avatar',{avatar:8}],['total',{total:25}],['source',{source:'itch_page'}],['hidden',{hidden:true}],['version',{version:1}],['extra',{secret:1}]])await T('comment '+n,false,()=>post('bob','games',x));
for(const k of ['games','articles']){
 const owner=k==='games'?'alice':'reader';if(k==='articles')await T('article no rating needed',true,()=>post(owner,k));
 await T(k+' public visible query',true,()=>getDocs(query(collection(anon,k,'test','comments'),where('hidden','==',false))));
 await T(k+' unfiltered query rejected',false,()=>getDocs(collection(anon,k,'test','comments')));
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
 await T(k+' soft delete with snapshot',true,()=>edit(owner,k,owner,{hidden:true}));
 await T(k+' owner can read hidden',true,()=>getDoc(cref(db(owner),k,owner)));
 await T(k+' public hidden direct read denied',false,()=>getDoc(cref(anon,k,owner)));
 await T(k+' other authenticated hidden read denied',false,()=>getDoc(cref(db('bob'),k,owner)));
 await T(k+' react hidden denied',false,()=>react('another',k,owner,0,1));
 await T(k+' recreate tombstone denied',false,()=>post(owner,k));
 await T(k+' unhide denied',false,()=>edit(owner,k,owner,{hidden:false}));
 await env.withSecurityRulesDisabled(async c=>{const d=c.firestore(),one=(await getDoc(doc(cref(d,k,owner),'history','1'))).data(),two=(await getDoc(doc(cref(d,k,owner),'history','2'))).data(),three=(await getDoc(doc(cref(d,k,owner),'history','3'))).data();if(one.snapshot.text!=='Original'||two.snapshot.text!=='Edited'||three.snapshot.name!=='New name')throw Error('bad snapshots')});
}
await env.cleanup();console.log({passed,failed});process.exit(failed?1:0);
