export const collectionLimit=2*1024*1024;
export const maxTargets=5;
export const maxQuery=16000;
export function fillTemplate(body,query,lang='en'){
 const value=String(query??'').trim();
 if(value.length>maxQuery)throw Error('query limit');
 const occurrences=body.split('{{query}}').length-1;
 if(occurrences&&body.length+occurrences*(value.length-9)>30000)throw Error('output limit');
 return occurrences?body.replaceAll('{{query}}',()=>value):
  body+(value?'\n\n'+(lang==='ru'?'Задача: ':'Task: ')+value:'');
}
export function searchLibrary(items,lang,term,category,favorites,onlyFavorites){
 const q=term.trim().toLocaleLowerCase();
 return items.filter(item=>(!category||category===item.category)&&(!onlyFavorites||favorites.includes(item.id))&&
  (!q||[item.title[lang],item.title.ru,item.title.en,item.body[lang]].some(v=>v.toLocaleLowerCase().includes(q))));
}
export function planDispatch(services,text){
 if(typeof text!=='string'||!text.trim()||text.length>30000||!services.length||services.length>maxTargets)throw Error('request limit');
 return services.map(s=>{
  if(typeof s.url!=='string')throw Error('URL');
  const template=s.url;
  const direct=s.direct&&template.includes('%s');
  const encoded=encodeURIComponent(text);
  const target=direct?template.replace('%s',encoded):template.replace('%s','');
  const parsed=new URL(target);
  if(!['https:','http:'].includes(parsed.protocol))throw Error('URL');
  if(direct&&target.length<=2000){const reference=new URL(template.replace('%s','placeholder'));if(parsed.origin!==reference.origin)throw Error('variable origin');return {url:parsed.href,clipboard:false};}
  const base=new URL(template.replace('%s',''));
  if(!['https:','http:'].includes(base.protocol))throw Error('URL');
  return {url:base.href,clipboard:true};
 });
}
export function encodeCollection(state){
 return JSON.stringify({format:'ai-search-prompts',version:1,custom:state.custom,favorites:state.favorites,packs:state.packs||[]},null,2);
}
export function decodeCollection(raw,normalize){
 if(typeof raw!=='string'||new Blob([raw]).size>collectionLimit)throw Error('file limit');
 const doc=JSON.parse(raw);
 if(!doc||doc.format!=='ai-search-prompts'||doc.version!==1||!Array.isArray(doc.custom)||!Array.isArray(doc.favorites)||(doc.packs!==undefined&&!Array.isArray(doc.packs)))throw Error('format');
 const state=normalize(doc);
 if(state.custom.length!==doc.custom.length||state.favorites.length!==doc.favorites.length||state.packs.length!==(doc.packs||[]).length||state.packs.some((p,i)=>p.items.length!==doc.packs[i].items.length))throw Error('invalid entries');
 return state;
}
