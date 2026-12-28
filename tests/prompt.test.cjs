const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const src=path.join(__dirname,'../src');
const sandbox=vm.createContext({structuredClone,URL,Blob,File,atob,Uint8Array,createImageBitmap:async()=>({width:1,height:1,close(){}})});
vm.runInContext(fs.readFileSync(path.join(src,'core.js'),'utf8')+'\nObject.assign(globalThis,{normalize,normalizePromptState,parseBackup,defaults,promptCounts});',sandbox);
const {normalize,normalizePromptState,parseBackup,defaults,promptCounts}=sandbox;
const plain=v=>JSON.parse(JSON.stringify(v));
const item={id:'u-test',title:'My prompt',body:'Review {{query}}',category:'work'};
const state={custom:[item],favorites:['general-01','u-test']};
const modules=Promise.all([import('../src/prompt-core.mjs'),import('../src/prompt-library.mjs')]);
test('exactly 100 unique bilingual templates align with stable favorite IDs',async()=>{
 const [,m]=await modules;assert.equal(m.library.length,100);assert.equal(new Set(m.library.map(p=>p.id)).size,100);
 for(const [category,count] of Object.entries(promptCounts))assert.equal(m.library.filter(p=>p.category===category).length,count);
 for(const p of m.library){for(const lang of ['ru','en']){assert.ok(p.title[lang].length>2);assert.ok(p.body[lang].includes('{{query}}'));}assert.equal(normalizePromptState({favorites:[p.id]}).favorites.length,1);}
});
test('filters invalid custom entries, duplicates, unknown favorites and oversized data',()=>{
 const next=normalizePromptState({custom:[item,item,{...item,id:'javascript:x'},{...item,id:'u-2',body:'X'.repeat(4001)}],favorites:['u-test','u-test','engineering-15','engineering-16',null]});
 assert.deepEqual(plain(next),{custom:[item],favorites:['u-test','engineering-15']});
 const large=normalizePromptState({custom:Array.from({length:110},(_,i)=>({...item,id:'u-'+i}))});
 assert.equal(large.custom.length,100);
 assert.ok(normalizePromptState({custom:Array.from({length:100},(_,i)=>({...item,id:'u-'+i,body:'X'.repeat(4000)}))}).custom.length<100);
});
test('legacy settings and full backups remain compatible, new prompt state round trips',async()=>{
 const legacy=normalize({order:defaults.order});assert.equal(legacy.promptEnabled,true);assert.deepEqual(plain(legacy.promptState),{custom:[],favorites:[]});
 const restored=await parseBackup({format:'ai-search-backup',version:1,settings:{order:defaults.order,promptEnabled:false,promptState:state},wallpapers:[]});
 assert.equal(restored.next.promptEnabled,false);assert.deepEqual(plain(restored.next.promptState),state);
});
test('template fills query literally, including dollar signs and tokens',async()=>{
 const [m]=await modules;assert.equal(m.fillTemplate('a {{query}} b {{query}}','$& {{query}}'),'a $& {{query}} b $& {{query}}');
 assert.equal(m.fillTemplate('a','b','ru'),'a\n\nЗадача: b');assert.throws(()=>m.fillTemplate('a','x'.repeat(16001)));
});
test('library search supports bilingual titles, category and favorites',async()=>{
 const [m,l]=await modules;assert.equal(m.searchLibrary(l.library,'en','SOLIDWORKS','engineering',[],false).length,1);
 assert.equal(m.searchLibrary(l.library,'en','Инженерный анализ','engineering',['engineering-01'],true).length,1);
 assert.equal(m.searchLibrary(l.library,'ru','SOLIDWORKS','code',[],false).length,0);
});
test('service routing encodes text and explicitly requires clipboard for unsupported or long URLs',async()=>{
 const [m]=await modules;const good={url:'https://example.test/?q=%s',direct:true};
 assert.deepEqual(m.planDispatch([good,{url:'https://example.org/chat',direct:false}],'a & b'),[{url:'https://example.test/?q=a%20%26%20b',clipboard:false},{url:'https://example.org/chat',clipboard:true}]);
 assert.equal(m.planDispatch([good],'x'.repeat(3000))[0].clipboard,true);
 assert.throws(()=>m.planDispatch([{url:'javascript:alert(1)',direct:false}],'a'));
 assert.throws(()=>m.planDispatch([{url:'https://%s.example.com',direct:true}],'a'));
 assert.throws(()=>m.planDispatch(Array(6).fill(good),'a'));
});
test('collection export/import validates version, limits and entries',async()=>{
 const [m]=await modules;assert.deepEqual(plain(m.decodeCollection(m.encodeCollection(state),normalizePromptState)),state);
 assert.throws(()=>m.decodeCollection('{"format":"ai-search-prompts","version":2,"custom":[],"favorites":[]}',normalizePromptState));
 assert.throws(()=>m.decodeCollection(m.encodeCollection({custom:[item,item],favorites:[]}),normalizePromptState));
 assert.throws(()=>m.decodeCollection('x'.repeat(1024*1024+1),normalizePromptState));
});
test('panel stays lazy, integrates prompt state with settings and requires an explicit send action',()=>{
 const app=fs.readFileSync(path.join(src,'app.js'),'utf8'),html=fs.readFileSync(path.join(src,'index.html'),'utf8'),panel=fs.readFileSync(path.join(src,'prompt-panel.mjs'),'utf8');
 assert.match(html,/<aside id="promptPanel" hidden/);
 assert.match(app,/import\('\.\/prompt-panel\.mjs'\)/);
 assert.doesNotMatch(html,/<script[^>]+prompt-/);
 assert.match(app,/localStorage\.setItem\(settingsKey,JSON\.stringify\(updated\)\)/);
 assert.equal((panel.match(/browser\.tabs\.create/g)||[]).length,1);
 assert.match(panel,/\$\('pp-send'\)\.onclick=async/);
});
