const catalog=[{"name":"Google","url":"https://www.google.com/search?q=%s","direct":true,"icon":"assets/logos/google-brand-color.svg"},{"name":"Google AI","url":"https://www.google.com/search?q=%s&udm=50","direct":true,"icon":"assets/logos/google-color.svg"},{"name":"DeepSeek","url":"https://chat.deepseek.com/","direct":false,"icon":"assets/logos/deepseek-color.svg"},{"name":"ChatGPT","url":"https://chatgpt.com/?q=%s","direct":true,"icon":"assets/logos/openai.svg"},{"name":"Gemini","url":"https://gemini.google.com/app","direct":false,"icon":"assets/logos/gemini-color.svg"},{"name":"Claude","url":"https://claude.ai/new","direct":false,"icon":"assets/logos/claude-color.svg"},{"name":"Grok","url":"https://grok.com/","direct":false,"icon":"assets/logos/grok.svg"},{"name":"Perplexity","url":"https://www.perplexity.ai/search?q=%s","direct":true,"icon":"assets/logos/perplexity-color.svg"},{"name":"Copilot","url":"https://copilot.microsoft.com/","direct":false,"icon":"assets/logos/copilot-color.svg"},{"name":"Le Chat","url":"https://chat.mistral.ai/","direct":false,"icon":"assets/logos/mistral-color.svg"},{"name":"Qwen","url":"https://chat.qwen.ai/","direct":false,"icon":"assets/logos/qwen-color.svg"},{"name":"Kimi","url":"https://www.kimi.com/","direct":false,"icon":"assets/logos/kimi-color.svg"},{"name":"Meta AI","url":"https://www.meta.ai/","direct":false,"icon":"assets/logos/meta-color.svg"},{"name":"Poe","url":"https://poe.com/","direct":false,"icon":"assets/logos/poe-color.svg"},{"name":"HuggingChat","url":"https://huggingface.co/chat/","direct":false,"icon":"assets/logos/huggingface-color.svg"},{"name":"You.com","url":"https://you.com/","direct":false,"icon":""},{"name":"Phind","url":"https://www.phind.com/","direct":false,"icon":"assets/logos/phind.svg"},{"name":"DuckDuckGo","url":"https://duckduckgo.com/?q=%s","direct":true,"icon":"assets/logos/duckduckgo.svg"},{"name":"Bing","url":"https://www.bing.com/search?q=%s","direct":true,"icon":"assets/logos/bing-color.svg"},{"name":"Brave Search","url":"https://search.brave.com/search?q=%s","direct":true,"icon":"assets/logos/brave-color.svg"}];
const defaults={order:catalog.map((_,i)=>i),hidden:catalog.map((_,i)=>i).slice(6),opacity:92,logoSize:80,motion:true,blur:0,width:670,typing:true,rotate:false,gradientAngle:170,wallpaperOrder:'random',wallpaperTimer:false,wallpaperMinutes:15,backgroundMode:'image',backgroundColor:'#403047',backgroundColor2:'#efa04c',backgroundFit:'cover',backgroundX:50,backgroundY:50,backgroundBrightness:100,backgroundDim:0,layout:'vertical',theme:'auto',spacing:16,radius:28,showLogo:true,showLogoText:true,logoMode:'browser',iconMode:'color',iconSize:28,glowColors:{},openModes:{},fieldSurface:'default',fieldHeight:52,fontSize:16,textColor:'',fieldBlur:0,topOffset:10,glowSpeed:3,glowWidth:2,glowIntensity:33,activeOnly:true,disabledMotion:[],language:'auto',autofocus:false,shortcuts:true,newTab:false,custom:[],selected:0,promptEnabled:true,promptState:{custom:[],favorites:[],packs:[]},workspace:{enabled:false,profiles:[],links:[]}};
function safeService(s){try{return s!==null&&typeof s==='object'&&typeof s.name==='string'&&s.name.trim()&&s.name.length<=80&&typeof s.url==='string'&&s.url.length<=2000&&['https:','http:'].includes(new URL(s.url.replace('%s','test')).protocol);}catch{return false;}}
function normalize(s){if(!s||typeof s!=='object'||Array.isArray(s))s={};const p=structuredClone(defaults);for(const k of Object.keys(defaults))if(Object.hasOwn(s,k))p[k]=s[k];for(const k of ['autofocus','shortcuts','wallpaperTimer','activeOnly','motion','typing','rotate','showLogo','showLogoText','newTab','promptEnabled'])if(typeof p[k]!=='boolean')p[k]=defaults[k];const mapping=new Map(catalog.map((_,i)=>[i,i]));const custom=[];if(Array.isArray(p.custom))p.custom.forEach((x,i)=>{if(custom.length>=100||!safeService(x))return;mapping.set(catalog.length+i,catalog.length+custom.length);custom.push({name:x.name.trim(),url:x.url.trim(),direct:x.url.includes('%s'),icon:typeof x.icon==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(x.icon)&&x.icon.length<400000?x.icon:''});});p.custom=custom;const remap=list=>Array.isArray(list)?list.filter(i=>mapping.has(i)).map(i=>mapping.get(i)):[];p.order=remap(p.order);p.hidden=remap(p.hidden);p.disabledMotion=remap(p.disabledMotion);p.selected=mapping.get(p.selected);for(const k of ['openModes','glowColors'])p[k]=Object.fromEntries(Object.entries(p[k]&&typeof p[k]==='object'?p[k]:{}).filter(([id])=>/^(0|[1-9]\d*)$/.test(id)&&mapping.has(Number(id))).map(([id,v])=>[mapping.get(Number(id)),v]));const ids=Array.from({length:catalog.length+p.custom.length},(_,i)=>i);const old=Array.isArray(p.order)?p.order.filter(i=>ids.includes(i)):[];p.order=[...new Set([...old,...ids])];p.hidden=[...new Set([...(Array.isArray(p.hidden)?p.hidden.filter(i=>ids.includes(i)):[]),...ids.filter(i=>i>=6&&!old.includes(i))])];for(const [k,min,max] of [['gradientAngle',0,360],['wallpaperMinutes',1,120],['backgroundX',0,100],['backgroundY',0,100],['backgroundBrightness',20,150],['backgroundDim',0,90],['opacity',30,100],['logoSize',32,160],['iconSize',16,48],['fieldHeight',40,90],['fontSize',12,24],['fieldBlur',0,30],['topOffset',0,40],['glowSpeed',1,12],['glowWidth',1,6],['glowIntensity',0,100],['blur',0,30],['width',400,1400],['spacing',4,40],['radius',0,40]])p[k]=Math.max(min,Math.min(max,((typeof p[k]==='number'||(typeof p[k]==='string'&&p[k].trim()!==''))&&Number.isFinite(Number(p[k]))?Number(p[k]):defaults[k])));for(const k of ['backgroundColor','backgroundColor2'])if(typeof p[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(p[k]))p[k]=defaults[k];if(!['auto','ru','en'].includes(p.language))p.language='auto';if(!['random','sequential'].includes(p.wallpaperOrder))p.wallpaperOrder='random';if(!['image','solid','gradient'].includes(p.backgroundMode))p.backgroundMode='image';if(!['cover','contain','stretch'].includes(p.backgroundFit))p.backgroundFit='cover';if(!['vertical','columns','compact'].includes(p.layout))p.layout='vertical';if(!['default','glass','oled','neon'].includes(p.fieldSurface))p.fieldSurface='default';if(typeof p.textColor!=='string'||!/^#[0-9a-f]{6}$/i.test(p.textColor))p.textColor='';p.disabledMotion=Array.isArray(p.disabledMotion)?[...new Set(p.disabledMotion.filter(i=>ids.includes(i)))]:[];p.openModes=Object.fromEntries(Object.entries(p.openModes&&typeof p.openModes==='object'?p.openModes:{}).filter(([k,v])=>ids.includes(Number(k))&&['default','current','new'].includes(v)));p.glowColors=Object.fromEntries(Object.entries(p.glowColors&&typeof p.glowColors==='object'?p.glowColors:{}).filter(([k,v])=>ids.includes(Number(k))&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)));if(!['color','mono'].includes(p.iconMode))p.iconMode='color';if(!['browser','mono','custom'].includes(p.logoMode))p.logoMode='browser';if(!['auto','light','dark'].includes(p.theme))p.theme='auto';p.promptState=normalizePromptState(p.promptState);p.workspace=normalizeWorkspaceState(p.workspace);if(!ids.includes(p.selected)||p.hidden.includes(p.selected))p.selected=p.order.find(i=>!p.hidden.includes(i))??0;return p;}
const backupLimit=100*1024*1024;
const imageTypes=['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp'];
const maxImagePixels=40_000_000;
function validateImageDimensions(width,height){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height)||width*height>maxImagePixels)throw Error('image dimensions');
}
async function validateImageBlob(blob){
 if(!blob||!Number.isSafeInteger(blob.size)||blob.size<=0)throw Error('image size');
 let bitmap;
 try{bitmap=await createImageBitmap(blob);validateImageDimensions(bitmap.width,bitmap.height);}
 catch(error){throw Error('image decode or dimensions',{cause:error});}
 finally{if(bitmap&&typeof bitmap.close==='function')bitmap.close();}
 return blob;
}
function decodeBackupImage(data){if(typeof data!=='string')throw Error('image');const m=/^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(data);if(!m||!imageTypes.includes(m[1]))throw Error('image type');const raw=atob(m[2]);return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:m[1]});}
function wallpaperId(file){return JSON.stringify([file.name,file.size,file.lastModified,file.type]);}
async function parseBackup(b){
 if(!b||b.format!=='ai-search-backup'||b.version!==1||!Array.isArray(b.wallpapers)||!b.settings||!Array.isArray(b.settings.order))throw Error('format');
 if(b.wallpapers.length>200)throw Error('collection limit');
 const next=normalize(b.settings);
 const images=b.wallpapers.map(w=>{if(!w||typeof w.name!=='string'||w.name.length>1024||!Number.isSafeInteger(w.lastModified))throw Error('metadata');const blob=decodeBackupImage(w.data);if(blob.size>20*1024*1024||!blob.size)throw Error('image size');return new File([blob],w.name,{lastModified:w.lastModified,type:blob.type});});
 if(images.reduce((n,f)=>n+f.size,0)>60*1024*1024)throw Error('collection limit');
 const background=b.background??null,logo=b.logo??null;
 const imageBlobs=[...images];if(background!==null&&background!==''){const img=decodeBackupImage(background);if(!img.size||img.size>20*1024*1024)throw Error('background size');imageBlobs.push(img);}if(logo!==null&&logo!==''){const img=decodeBackupImage(logo);if(img.type!=='image/png'||!img.size||img.size>2000000)throw Error('logo');imageBlobs.push(img);}
 if(b.selected!=null&&typeof b.selected!=='string')throw Error('selection');
 for(const blob of imageBlobs)await validateImageBlob(blob);
 await validateSettingsIcons(next);
 const chosen=images.find(f=>wallpaperId(f)===b.selected);
 return {next,images,background:background||null,logo:logo||null,chosen,selected:chosen?wallpaperId(chosen):null};
}

async function validateSettingsIcons(settings){
 for(const service of settings.custom){
  if(service.icon)await validateImageBlob(decodeBackupImage(service.icon));
 }
}
async function restoreBackupStorage(collection,storage,images,entries){
 // Snapshot all persistent values before the first write.
 const old=await collection()||[];
 const previous=entries.map(([key])=>[key,storage.getItem(key)]);
 const write=(key,value)=>value===null?storage.removeItem(key):storage.setItem(key,value);
 try{
  await collection(images);
  for(const [key,value] of entries)write(key,value);
 }catch(cause){
  let rollbackIncomplete=false;
  try{await collection(old);}catch{rollbackIncomplete=true;}
  for(const [key,value] of previous){
   try{write(key,value);}catch{rollbackIncomplete=true;}
  }
  const error=new Error('backup storage restore failed',{cause});
  error.rollbackIncomplete=rollbackIncomplete;
  throw error;
 }
}

// Web Locks serialize read/modify/write operations across extension tabs when supported.
function withWallpaperLock(locks,task){
 return locks&&typeof locks.request==='function'?locks.request('ai-search-wallpapers',task):Promise.resolve().then(task);
}

const promptCounts={general:10,research:10,code:15,engineering:15,documents:10,learning:10,languages:5,design:10,data:5,life:10};
function normalizePromptState(input){
 const custom=[],favorites=[],packs=[],ids=new Set();let total=0;
 if(input&&Array.isArray(input.custom))for(const item of input.custom.slice(0,200)){
  if(custom.length>=100)break;
  if(!item||typeof item.id!=='string'||!/^u-[a-zA-Z0-9-]{1,60}$/.test(item.id)||ids.has(item.id)||typeof item.title!=='string'||!item.title.trim()||item.title.length>100||typeof item.body!=='string'||!item.body.trim()||item.body.length>4000||typeof item.category!=='string'||item.category.length>60)continue;
  const size=item.title.length+item.body.length+item.category.length;
  if(total+size>200000)continue;
  total+=size;ids.add(item.id);custom.push({id:item.id,title:item.title.trim(),body:item.body,category:item.category.trim()||'custom'});
 }
 let packCount=0,packText=0;
 const packIds=new Set(),sources=new Set();
 if(input&&Array.isArray(input.packs))for(const pack of input.packs.slice(0,10)){
  if(packs.length>=5||!pack||typeof pack.id!=='string'||!/^p-[a-zA-Z0-9-]{1,60}$/.test(pack.id)||packIds.has(pack.id)||typeof pack.name!=='string'||!pack.name.trim()||pack.name.length>100||typeof pack.revision!=='string'||pack.revision.length>80||typeof pack.license!=='string'||pack.license.length>100||typeof pack.source!=='string'||pack.source.length>500||!Array.isArray(pack.items)||pack.items.length>100)continue;
  if(pack.source){try{const u=new URL(pack.source);if(u.origin!=='https://raw.githubusercontent.com'||u.username||u.password||u.search||u.hash||!/^\/[A-Za-z0-9._/-]+$/.test(u.pathname)||sources.has(u.href))continue;}catch{continue;}}
  if(!pack.items.length||packCount+pack.items.length>200)continue;
  const items=[],seen=new Set();let chars=0;
  for(const item of pack.items){
   if(!item||typeof item.id!=='string'||!/^[-_a-zA-Z0-9]{1,80}$/.test(item.id)||seen.has(item.id)||typeof item.title!=='string'||!item.title.trim()||item.title.length>100||typeof item.body!=='string'||!item.body.trim()||item.body.length>4000||typeof item.category!=='string'||item.category.length>60)break;
   seen.add(item.id);chars+=item.title.length+item.body.length+item.category.length;
   items.push({id:item.id,title:item.title.trim(),body:item.body,category:item.category.trim()||'pack'});
  }
  if(items.length!==pack.items.length||packText+chars>300000)continue;
  packIds.add(pack.id);if(pack.source)sources.add(pack.source);packText+=chars;packCount+=items.length;
  for(const item of items)ids.add(pack.id+'/'+item.id);
  packs.push({id:pack.id,name:pack.name.trim(),revision:pack.revision,license:pack.license,source:pack.source,items});
 }
 for(const [category,count] of Object.entries(promptCounts))for(let i=1;i<=count;i++)ids.add(category+'-'+String(i).padStart(2,'0'));
 if(input&&Array.isArray(input.favorites))for(const id of input.favorites.slice(0,400))if(typeof id==='string'&&ids.has(id)&&!favorites.includes(id))favorites.push(id);
 return {custom,favorites,packs};
}

// Local settings search: all words must match; exact/prefix matches rank first.
function searchSettingEntries(entries,query){
 const fold=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim();
 const q=fold(query);if(!q)return [];
 const words=q.split(/\s+/);
 return entries.map((entry,index)=>{
  const title=fold(entry.title),other=fold(entry.terms);
  const hay=title+' '+other;
  if(!words.every(w=>hay.includes(w)))return null;
  const score=title===q?0:title.startsWith(q)?1:title.includes(q)?2:3;
  return {entry,index,score};
 }).filter(Boolean).sort((a,b)=>a.score-b.score||a.index-b.index).slice(0,30).map(x=>x.entry);
}
function formatSettingValue(id,value,english){
 const units={opacity:'%',topOffset:'%',backgroundX:'%',backgroundY:'%',backgroundBrightness:'%',backgroundDim:'%',glowIntensity:'%',gradientAngle:'°',glowSpeed:english?' s':' с',wallpaperMinutes:english?' min':' мин'};
 const unit=Object.hasOwn(units,id)?units[id]:english?' px':' пкс';
 return String(value)+unit;
}

// A single cancellable timer. During the idle/hold phases no polling is needed.
function createTypingCycle({schedule,cancel,candidates,render,reset}){
 let timer=null,round=0;
 function stop(){round++;if(timer!==null){cancel(timer);timer=null;}reset();}
 function sync(){
  stop();
  if(!candidates().length)return;
  const generation=round;
  const later=(fn,delay)=>{timer=schedule(()=>{if(round!==generation)return;timer=null;fn();},delay);};
  const begin=()=>{
   const entries=candidates();if(!entries.length){stop();return;}
   const max=Math.max(...entries.map(e=>e.hint.length));let position=0;
   function step(){
    const active=candidates();if(!active.length){stop();return;}
    position++;render(active,position);
    if(position<max)later(step,100);
    else later(()=>{reset();later(begin,3000);},Math.max(1000,7000-max*100));
   }
   step();
  };
  later(begin,3000);
 }
 return {sync,stop,isScheduled:()=>timer!==null};
}
function needsWallpaperRead({backgroundMode,rotate,selected}){
 return !!selected||(backgroundMode==='image'&&!!rotate);
}

// Workspace state is bounded and included in both existing backup formats.
// A profile stores service identities, not mutable indexes or copies of user images.
const workspaceLimits=Object.freeze({profiles:8,links:20,services:120,referenceBudget:300000});
const profileEnums={layout:['vertical','columns','compact'],theme:['auto','light','dark'],fieldSurface:['default','glass','oled','neon'],iconMode:['color','mono']};
const profileNumbers={opacity:[30,100],width:[400,1400],radius:[0,40],spacing:[4,40],fieldHeight:[40,90],fontSize:[12,24],fieldBlur:[0,30],topOffset:[0,40],iconSize:[16,48],logoSize:[32,160],glowSpeed:[1,12],glowWidth:[1,6],glowIntensity:[0,100]};
const profileBooleans=['motion','typing','activeOnly','showLogo','showLogoText','autofocus','newTab','promptEnabled'];
function profileAppearance(input){
 const out={};if(!input||typeof input!=='object')return out;
 for(const [k,allowed] of Object.entries(profileEnums))if(allowed.includes(input[k]))out[k]=input[k];
 for(const [k,[min,max]] of Object.entries(profileNumbers))if(typeof input[k]==='number'&&Number.isFinite(input[k]))out[k]=Math.max(min,Math.min(max,input[k]));
 for(const k of profileBooleans)if(typeof input[k]==='boolean')out[k]=input[k];
 if(input.textColor===''||typeof input.textColor==='string'&&/^#[a-f0-9]{6}$/i.test(input.textColor))out.textColor=input.textColor;
 return out;
}
function workspaceId(value){return typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value);}
function workspaceName(value){return typeof value==='string'&&value.trim().length>0&&value.trim().length<=60?value.trim():'';}
function safeQuickLink(value){
 if(typeof value!=='string'||value.length>2000)return null;
 try{const u=new URL(value.trim());return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&u.href.length<=2000?u.href:null;}catch{return null;}
}
function profileServiceRefs(prefs){
 const seen=new Map();
 return [...catalog,...prefs.custom].map((s,i)=>{
  if(i<catalog.length)return 'b:'+i;
  const key=JSON.stringify([s.name,s.url]);const n=seen.get(key)||0;seen.set(key,n+1);
  return 'c:'+JSON.stringify([s.name,s.url,n]);
 });
}
function normalizeWorkspaceState(input){
 const out={enabled:input?.enabled===true,profiles:[],links:[]};if(!input||typeof input!=='object')return out;
 const profileIds=new Set(),linkIds=new Set();let referenceChars=0;
 if(Array.isArray(input.profiles))for(const p of input.profiles.slice(0,workspaceLimits.profiles)){
  const name=workspaceName(p?.name);if(!name||!workspaceId(p?.id)||profileIds.has(p.id)||!Array.isArray(p.services))continue;
  const refs=new Set(),services=[];
  for(const s of p.services.slice(0,workspaceLimits.services)){
   if(typeof s?.ref!=='string'||s.ref.length>5000||!/^([bc]):/.test(s.ref)||refs.has(s.ref)||typeof s.hidden!=='boolean')continue;
   refs.add(s.ref);const record={ref:s.ref,hidden:s.hidden,disabledMotion:s.disabledMotion===true};
   if(typeof s.color==='string'&&/^#[a-f0-9]{6}$/i.test(s.color))record.color=s.color;
   if(['default','current','new'].includes(s.openMode))record.openMode=s.openMode;
   services.push(record);
  }
  const size=services.reduce((n,s)=>n+s.ref.length,0);if(referenceChars+size>workspaceLimits.referenceBudget)continue;referenceChars+=size;
  profileIds.add(p.id);out.profiles.push({id:p.id,name,appearance:profileAppearance(p.appearance),services,selected:refs.has(p.selected)?p.selected:''});
 }
 if(Array.isArray(input.links))for(const l of input.links.slice(0,workspaceLimits.links)){
  const name=workspaceName(l?.name),url=safeQuickLink(l?.url);
  if(!name||!url||!workspaceId(l?.id)||linkIds.has(l.id))continue;
  linkIds.add(l.id);out.links.push({id:l.id,name,url});
 }
 return out;
}
function captureWorkspaceProfile(prefs,id,name){
 const refs=profileServiceRefs(prefs),hidden=new Set(prefs.hidden),disabled=new Set(prefs.disabledMotion);
 const services=prefs.order.map(i=>({ref:refs[i],hidden:hidden.has(i),disabledMotion:disabled.has(i),color:prefs.glowColors[i],openMode:prefs.openModes[i]}));
 const profile=normalizeWorkspaceState({profiles:[{id,name,appearance:profileAppearance(prefs),services,selected:refs[prefs.selected]}]}).profiles[0];return profile?.services.length===services.length?profile:null;
}
function applyWorkspaceProfile(prefs,profile){
 const valid=normalizeWorkspaceState({profiles:[profile]}).profiles[0];if(!valid)return null;
 const refs=profileServiceRefs(prefs),index=new Map(refs.map((ref,i)=>[ref,i])),matched=new Set(),order=[];
 const hidden=new Set(prefs.hidden),disabled=new Set(prefs.disabledMotion),glowColors={...prefs.glowColors},openModes={...prefs.openModes};
 for(const service of valid.services){
  const i=index.get(service.ref);if(i===undefined)continue;matched.add(i);order.push(i);
  if(service.hidden)hidden.add(i);else hidden.delete(i);
  if(service.disabledMotion)disabled.add(i);else disabled.delete(i);
  if(service.color)glowColors[i]=service.color;else delete glowColors[i];
  if(service.openMode)openModes[i]=service.openMode;else delete openModes[i];
 }
 order.push(...prefs.order.filter(i=>!matched.has(i)));
 const selected=index.get(valid.selected);
 return normalize({...prefs,...valid.appearance,order,hidden:[...hidden],disabledMotion:[...disabled],glowColors,openModes,selected:selected===undefined?prefs.selected:selected});
}

// Bound peak reader concurrency during full backup export.
async function serializeWallpapers(files,encode){
 const result=[];for(const f of files)result.push({name:f.name,lastModified:f.lastModified,data:await encode(f)});return result;
}

// A portable profile deliberately excludes links, images, prompts and full settings.
const portableProfileLimit=2*1024*1024;
function exportPortableProfile(profile){
 const p=normalizeWorkspaceState({profiles:[profile]}).profiles[0];
 if(!p||p.services.length!==profile.services.length)throw Error('invalid profile');
 return JSON.stringify({format:'ai-search-profile',version:1,profile:p},null,2);
}
function importPortableProfile(text,state,newId){
 if(typeof text!=='string'||text.length>portableProfileLimit||!workspaceId(newId)||state.profiles.length>=workspaceLimits.profiles||state.profiles.some(p=>p.id===newId))throw Error('profile limit');
 const doc=JSON.parse(text),p=doc?.profile;
 if(doc?.format!=='ai-search-profile'||doc.version!==1||!p||!Array.isArray(p.services)||p.services.length>workspaceLimits.services)throw Error('profile format');
 const normalized=normalizeWorkspaceState({profiles:[...state.profiles,{...p,id:newId}]}).profiles;
 if(normalized.length!==state.profiles.length+1||normalized.at(-1).services.length!==p.services.length)throw Error('invalid profile');
 return normalized.at(-1);
}
function filterServiceOrder(order,names,query){
 const words=String(query??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim().split(/\s+/).filter(Boolean);
 return order.filter(i=>words.every(w=>String(names[i]??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').includes(w)));
}
