// Owner-approved rollout, fixed to orpita-community. No deletions or test comments.
import {GoogleAuth} from 'google-auth-library';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const auth=new GoogleAuth({scopes:['https://www.googleapis.com/auth/cloud-platform']});
const client=await auth.getClient();const {token}=await client.getAccessToken();
const base='https://firestore.googleapis.com/v1/projects/orpita-community/databases/(default)';
const headers={Authorization:`Bearer ${token}`,'Content-Type':'application/json'};
async function call(url,method='GET',body){const r=await fetch(url,{method,headers,body:body?JSON.stringify(body):undefined});const text=await r.text();let d;try{d=JSON.parse(text)}catch{d={text}}if(!r.ok)throw Error(`${method} ${url}: ${r.status} ${JSON.stringify(d)}`);return d}
const mode=process.argv[2];
if(!['prepare','status','rules'].includes(mode))throw Error('Invalid mode');
async function comments(){const r=await call(base+'/documents:runQuery','POST',{structuredQuery:{from:[{collectionId:'comments',allDescendants:true}]}});return r.filter(x=>x.document).map(x=>x.document).filter(x=>/^projects\/orpita-community\/databases\/\(default\)\/documents\/(games|articles)\/[^/]+\/comments\/[^/]+$/.test(x.name))}
if(mode==='prepare'){
 const before=await comments();let changed=0,hidden=0;
 console.log('INVENTORY',JSON.stringify({comments:before.length,missingHidden:before.filter(x=>!('hidden'in x.fields)).length,missingVersion:before.filter(x=>!('version'in x.fields)).length,alreadyHidden:before.filter(x=>x.fields.hidden?.booleanValue===true).length}));
 for(const d of before){const fields={};if(!('hidden'in d.fields))fields.hidden={booleanValue:false};if(!('version'in d.fields))fields.version={integerValue:'0'};if(d.fields.hidden?.booleanValue===true)hidden++;
  if(Object.keys(fields).length){const params=new URLSearchParams();for(const k of Object.keys(fields))params.append('updateMask.fieldPaths',k);params.set('currentDocument.updateTime',d.updateTime);const next=await call('https://firestore.googleapis.com/v1/'+d.name+'?'+params,'PATCH',{fields});
   for(const [k,v]of Object.entries(d.fields))if(JSON.stringify(next.fields[k])!==JSON.stringify(v))throw Error('Existing field changed: '+d.name+' '+k);changed++;
  }
 }
 const after=await comments();if(after.length!==before.length||after.some(x=>!('hidden'in x.fields)||!('version'in x.fields)))throw Error('Backfill incomplete');
 for(const d of after){if(typeof d.fields.hidden.booleanValue!=='boolean'||!('integerValue'in d.fields.version))throw Error('Invalid existing metadata: '+d.name)}
 console.log('BACKFILL_VERIFIED',JSON.stringify({comments:after.length,patched:changed,hiddenPreserved:hidden,deleted:0}));
 const desired=JSON.parse(readFileSync(process.env.GITHUB_WORKSPACE+'/firestore.indexes.json','utf8')).indexes;
 const url=base+'/collectionGroups/comments/indexes';const existing=await call(url);for(const spec of desired){const fields=[...spec.fields,{fieldPath:'__name__',order:spec.fields.at(-1).order}];const found=(existing.indexes||[]).find(x=>x.queryScope===spec.queryScope&&JSON.stringify(x.fields)===JSON.stringify(fields));if(found)console.log('INDEX_EXISTING',found.name,found.state);else{const op=await call(url,'POST',{queryScope:spec.queryScope,fields:spec.fields});console.log('INDEX_CREATE',op.name)}}
}
if(mode==='status'||mode==='rules'){
 const desired=JSON.parse(readFileSync(process.env.GITHUB_WORKSPACE+'/firestore.indexes.json','utf8')).indexes;
 const got=await call(base+'/collectionGroups/comments/indexes');let ready=0;
 for(const spec of desired){const fields=[...spec.fields,{fieldPath:'__name__',order:spec.fields.at(-1).order}];const x=(got.indexes||[]).find(x=>x.queryScope===spec.queryScope&&JSON.stringify(x.fields)===JSON.stringify(fields));console.log('INDEX_STATUS',JSON.stringify({fields:spec.fields,state:x?.state||'MISSING',name:x?.name}));if(x?.state==='READY')ready++}
 console.log('INDEX_READY',ready,'OF',desired.length);
 if(mode==='rules'){
  if(ready!==desired.length)throw Error('Indexes not ready');const docs=await comments();if(docs.some(x=>!('hidden'in x.fields)||!('version'in x.fields)))throw Error('Backfill not ready');
  const content=readFileSync(process.env.GITHUB_WORKSPACE+'/firestore.rules','utf8');const rb='https://firebaserules.googleapis.com/v1/projects/orpita-community';
  const rs=await call(rb+'/rulesets','POST',{source:{files:[{name:'firestore.rules',content}]}});
  await call(rb+'/releases/cloud.firestore','PATCH',{release:{name:'projects/orpita-community/releases/cloud.firestore',rulesetName:rs.name}});
  const active=await call(rb+'/releases/cloud.firestore');const saved=await call('https://firebaserules.googleapis.com/v1/'+active.rulesetName);
  if(saved.source.files[0].content!==content)throw Error('Rules verification mismatch');console.log('RULES_RELEASE_VERIFIED',active.rulesetName,createHash('sha256').update(content).digest('hex'));
 }
}
