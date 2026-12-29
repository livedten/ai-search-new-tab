// Downloaded packs are treated only as text. No execution, cookies, or redirect following.
export const githubOrigin='https://raw.githubusercontent.com/*';
export const packDownloadLimit=4*1024*1024;
export const maxPackItems=100;
export const maxPreviewItems=3000;
export function canonicalGithubUrl(value){
 if(typeof value!=='string'||value.length>500)throw Error('URL');
 const parsed=new URL(value.trim());
 if(parsed.protocol!=='https:'||parsed.port||parsed.username||parsed.password||parsed.search||parsed.hash||!/^\/[A-Za-z0-9._/-]+$/.test(parsed.pathname))throw Error('URL');
 const parts=parsed.pathname.split('/').slice(1);
 if(parts.some(p=>!p||p==='.'||p==='..'))throw Error('URL');
 if(parsed.hostname==='github.com'&&parts[2]==='blob'&&parts.length>=5)parts.splice(2,1);
 else if(parsed.hostname!=='raw.githubusercontent.com')throw Error('URL');
 if(parts.length<4||!/\.(json|csv|md|txt)$/i.test(parts.at(-1)))throw Error('URL');
 return 'https://raw.githubusercontent.com/'+parts.join('/');
}
function validItem(item){
 return item&&typeof item.id==='string'&&/^[-_a-zA-Z0-9]{1,80}$/.test(item.id)&&typeof item.title==='string'&&item.title.trim()&&item.title.length<=100&&typeof item.body==='string'&&item.body.trim()&&item.body.length<=4000&&typeof item.category==='string'&&item.category.length<=60;
}
function stableId(title){
 let hash=2166136261;
 for(const c of title){hash^=c.codePointAt(0);hash=Math.imul(hash,16777619);}
 return 't-'+(hash>>>0).toString(16);
}
export function csvRows(text){
 if(typeof text!=='string'||new Blob([text]).size>packDownloadLimit)throw Error('size');
 const rows=[];let row=[],cell='',quoted=false,closed=false;
 const pushCell=()=>{row.push(cell);cell='';closed=false;if(row.length>100)throw Error('columns');};
 const pushRow=()=>{pushCell();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>maxPreviewItems+1)throw Error('rows');};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;
  }else if(c==='"'&&!cell&&!closed)quoted=true;
  else if(c===',')pushCell();
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;pushRow();}
  else{if(closed||c==='"')throw Error('CSV syntax');cell+=c;}
 }
 if(quoted)throw Error('CSV quote');if(row.length||cell||closed)pushRow();return rows;
}
export function parsePack(raw,{filename='pack.json',source=''}={}){
 if(typeof raw!=='string'||new Blob([raw]).size>packDownloadLimit)throw Error('size');
 raw=raw.replace(/^\uFEFF/,'');if(source)source=canonicalGithubUrl(source);
 const name=filename.replace(/\.[^.]+$/,'').slice(0,100)||'Prompt pack';
 let pack;
 if(/\.json$/i.test(filename)){
  const obj=JSON.parse(raw);
  if(!obj||obj.format!=='ai-search-prompt-pack'||obj.version!==1||typeof obj.name!=='string'||!obj.name.trim()||obj.name.length>100||typeof obj.revision!=='string'||obj.revision.length>80||typeof obj.license!=='string'||obj.license.length>100||!Array.isArray(obj.items)||!obj.items.length||obj.items.length>maxPreviewItems)throw Error('format');
  const ids=new Set();
  for(const item of obj.items){if(!validItem(item)||ids.has(item.id))throw Error('invalid item');ids.add(item.id);}
  pack={name:obj.name.trim(),revision:obj.revision,license:obj.license,items:obj.items.map(({id,title,body,category})=>({id,title,body,category}))};
 }else if(/\.csv$/i.test(filename)){
  const [header,...rows]=csvRows(raw);
  if(!header)throw Error('empty');
  const names=header.map(x=>x.trim().toLowerCase());const ti=names.findIndex(x=>['act','title','name'].includes(x)),bi=names.findIndex(x=>['prompt','body'].includes(x));
  if(ti<0||bi<0)throw Error('columns');
  const items=[],ids=new Set();let skipped=0;
  for(const row of rows){
   const title=row[ti]?.trim(),body=row[bi];
   if(!title||title.length>100||!body?.trim()||body.length>4000){skipped++;continue;}
   let id=stableId(title),n=1;while(ids.has(id))id=stableId(title)+'-'+(++n);
   ids.add(id);items.push({id,title,body,category:'imported'});
  }
  if(!items.length)throw Error('empty');pack={name,revision:'',license:'',items,skipped};
 }else if(/\.(md|txt)$/i.test(filename)){
  const item={id:stableId(name),title:name,body:raw,category:'imported'};
  if(!validItem(item))throw Error('text limit');pack={name,revision:'',license:'',items:[item]};
 }else throw Error('format');
 return {...pack,source};
}
export function installPack(state,draft,chosen,storageId,normalize){
 const items=draft.items.filter(i=>chosen.has(i.id));
 if(!items.length||items.length>maxPackItems||items.length!==chosen.size)throw Error('selection');
 const packs=state.packs||[];
 const existing=packs.find(p=>p.id===storageId);
 if(existing&&existing.source!==draft.source)throw Error('source changed');
 if(!existing&&draft.source&&packs.some(p=>p.source===draft.source))throw Error('duplicate source');
 const record={id:storageId,name:draft.name,revision:draft.revision,license:draft.license,source:draft.source,items};
 const next={...state,packs:existing?packs.map(p=>p.id===storageId?record:p):[...packs,record]};
 const normalized=normalize(next);
 const installed=normalized.packs.find(p=>p.id===storageId);
 if(normalized.packs.length!==next.packs.length||!installed||installed.items.length!==items.length)throw Error('storage limit');
 return normalized;
}
export async function fetchPack(source,{fetcher=fetch,timeout=15000}={}){
 const url=canonicalGithubUrl(source);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeout);
 let reader;
 try{
  const response=await fetcher(url,{credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok||response.redirected||response.url&&response.url!==url||!response.body)throw Error('response');
  const header=response.headers.get('content-length');if(header&&Number(header)>packDownloadLimit)throw Error('size');
  reader=response.body.getReader();const decoder=new TextDecoder('utf-8',{fatal:true});let raw='',size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>packDownloadLimit)throw Error('size');raw+=decoder.decode(value,{stream:true});}
  raw+=decoder.decode();
  return parsePack(raw,{filename:url.split('/').at(-1),source:url});
 }finally{clearTimeout(timer);if(reader){try{await reader.cancel();}catch{}reader.releaseLock();}}
}
