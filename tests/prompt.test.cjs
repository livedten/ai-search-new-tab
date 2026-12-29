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
const state={custom:[item],favorites:['general-01','u-test'],packs:[]};
const modules=Promise.all([import('../src/prompt-core.mjs'),import('../src/prompt-library.mjs')]);
test('exactly 100 unique bilingual templates align with stable favorite IDs',async()=>{
 const [,m]=await modules;assert.equal(m.library.length,100);assert.equal(new Set(m.library.map(p=>p.id)).size,100);
 for(const [category,count] of Object.entries(promptCounts))assert.equal(m.library.filter(p=>p.category===category).length,count);
 for(const p of m.library){for(const lang of ['ru','en']){assert.ok(p.title[lang].length>2);assert.ok(p.body[lang].includes('{{query}}'));}assert.equal(normalizePromptState({favorites:[p.id]}).favorites.length,1);}
});
test('filters invalid custom entries, duplicates, unknown favorites and oversized data',()=>{
 const next=normalizePromptState({custom:[item,item,{...item,id:'javascript:x'},{...item,id:'u-2',body:'X'.repeat(4001)}],favorites:['u-test','u-test','engineering-15','engineering-16',null]});
 assert.deepEqual(plain(next),{custom:[item],favorites:['u-test','engineering-15'],packs:[]});
 const large=normalizePromptState({custom:Array.from({length:110},(_,i)=>({...item,id:'u-'+i}))});
 assert.equal(large.custom.length,100);
 assert.ok(normalizePromptState({custom:Array.from({length:100},(_,i)=>({...item,id:'u-'+i,body:'X'.repeat(4000)}))}).custom.length<100);
});
test('legacy settings and full backups remain compatible, new prompt state round trips',async()=>{
 const legacy=normalize({order:defaults.order});assert.equal(legacy.promptEnabled,true);assert.deepEqual(plain(legacy.promptState),{custom:[],favorites:[],packs:[]});
 const restored=await parseBackup({format:'ai-search-backup',version:1,settings:{order:defaults.order,promptEnabled:false,promptState:state},wallpapers:[]});
 assert.equal(restored.next.promptEnabled,false);assert.deepEqual(plain(restored.next.promptState),state);
});
test('template fills query literally, including dollar signs and tokens',async()=>{
 const [m]=await modules;assert.equal(m.fillTemplate('a {{query}} b {{query}}','$& {{query}}'),'a $& {{query}} b $& {{query}}');
 assert.equal(m.fillTemplate('a','b','ru'),'a\n\nЗадача: b');assert.throws(()=>m.fillTemplate('a','x'.repeat(16001)));assert.throws(()=>m.fillTemplate('{{query}}'.repeat(400),'x'.repeat(1000)));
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
 assert.throws(()=>m.decodeCollection('x'.repeat(2*1024*1024+1),normalizePromptState));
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
const packModule=import('../src/prompt-packs.mjs');
const packSource='https://raw.githubusercontent.com/example/prompts/main/pack.json';
const packItem={id:'one',title:'One',body:'Review the text {{query}}',category:'work'};
const packDocument={format:'ai-search-prompt-pack',version:1,name:'Test pack',revision:'1',license:'MIT',items:[packItem]};
test('GitHub URLs are constrained to HTTPS raw text files; reject lookalikes, credentials and other schemes',async()=>{
 const p=await packModule;
 assert.equal(p.canonicalGithubUrl('https://github.com/example/prompts/blob/main/pack.json'),packSource);
 assert.equal(p.canonicalGithubUrl(packSource),packSource);
 for(const url of ['http://raw.githubusercontent.com/example/prompts/main/pack.json','https://github.com.evil.test/example/prompts/blob/main/pack.json','https://raw.githubusercontent.com@evil.test/example/prompts/main/pack.json','https://raw.githubusercontent.com/example/prompts/main/file.js',packSource+'?token=secret',packSource+'#fragment','https://raw.githubusercontent.com/example/prompts/main/a%2Fb.json'])assert.throws(()=>p.canonicalGithubUrl(url),url);
});
test('pack parsers handle JSON, quoted multiline CSV and one Markdown template',async()=>{
 const p=await packModule;
 const d=p.parsePack(JSON.stringify(packDocument),{filename:'pack.json',source:packSource});
 assert.equal(d.source,packSource);assert.deepEqual(d.items,[packItem]);
 const csv=p.parsePack('\uFEFF"act","prompt"\r\n"Example","A, B\nHe said ""Hello"""\r\n',{filename:'pack.csv'});
 assert.equal(csv.items[0].body,'A, B\nHe said "Hello"');
 assert.equal(p.parsePack('# Instructions\nExplain {{query}}',{filename:'test.md'}).items.length,1);
 assert.throws(()=>p.parsePack('act,prompt\n"broken',{filename:'pack.csv'}));
 assert.throws(()=>p.parsePack(JSON.stringify({...packDocument,items:[packItem,packItem]}),{filename:'pack.json'}));
});
test('download uses only an approved raw URL, no credentials or redirects, and streams a bounded response',async()=>{
 const p=await packModule;
 let options;
 const draft=await p.fetchPack(packSource,{fetcher:async(url,opts)=>{assert.equal(url,packSource);options=opts;return new Response(JSON.stringify(packDocument));}});
 assert.equal(draft.items.length,1);assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');assert.equal(options.referrerPolicy,'no-referrer');
 await assert.rejects(p.fetchPack(packSource,{fetcher:async()=>new Response('x',{headers:{'content-length':String(p.packDownloadLimit+1)}})}));
 await assert.rejects(p.fetchPack(packSource,{fetcher:async()=>new Response(new Uint8Array(p.packDownloadLimit+1))}));
});
test('install, update and remove selected pack entries without changing custom prompts',async()=>{
 const p=await packModule;
 const draft=p.parsePack(JSON.stringify(packDocument),{filename:'pack.json',source:packSource});
 const installed=p.installPack(state,draft,new Set(['one']),'p-example',normalizePromptState);
 assert.deepEqual(plain(installed.custom),state.custom);assert.equal(installed.packs[0].items.length,1);
 const withFavorite=normalizePromptState({...installed,favorites:[...installed.favorites,'p-example/one']});
 assert.ok(withFavorite.favorites.includes('p-example/one'));
 const updated=p.installPack(withFavorite,{...draft,revision:'2',items:[{...packItem,body:'Updated'}]},new Set(['one']),'p-example',normalizePromptState);
 assert.equal(updated.packs[0].items[0].body,'Updated');assert.ok(updated.favorites.includes('p-example/one'));
 assert.throws(()=>p.installPack(updated,draft,new Set(['one']),'p-duplicate',normalizePromptState));
 const removed=normalizePromptState({...updated,packs:[]});assert.ok(!removed.favorites.includes('p-example/one'));assert.deepEqual(plain(removed.custom),state.custom);
});
test('pack limits and legacy collection compatibility',async()=>{
 const p=await packModule;const [core]=await modules;const draft=p.parsePack(JSON.stringify(packDocument),{filename:'pack.json'});
 const installed=p.installPack(state,draft,new Set(['one']),'p-example',normalizePromptState);
 assert.deepEqual(plain(core.decodeCollection(core.encodeCollection(installed),normalizePromptState)),plain(installed));
 assert.deepEqual(plain(core.decodeCollection(JSON.stringify({format:'ai-search-prompts',version:1,custom:[],favorites:[]}),normalizePromptState)),{custom:[],favorites:[],packs:[]});
 assert.throws(()=>p.installPack(state,draft,new Set(['missing']),'p-example',normalizePromptState));
 const packs=Array.from({length:6},(_,i)=>({...installed.packs[0],id:'p-'+i}));assert.equal(normalizePromptState({...state,packs}).packs.length,5);
 const restored=await parseBackup({format:'ai-search-backup',version:1,settings:{order:defaults.order,promptState:installed},wallpapers:[]});assert.deepEqual(plain(restored.next.promptState),plain(installed));
});
test('remote pack permission is optional and its manager is lazy',()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(src,'manifest.json'),'utf8'));
 assert.deepEqual(manifest.permissions,['clipboardWrite']);assert.equal(manifest.host_permissions,undefined);
 assert.deepEqual(manifest.optional_host_permissions,['https://raw.githubusercontent.com/*']);
 const panel=fs.readFileSync(path.join(src,'prompt-panel.mjs'),'utf8'),manager=fs.readFileSync(path.join(src,'prompt-pack-panel.mjs'),'utf8');
 assert.match(panel,/import\('\.\/prompt-pack-panel\.mjs'\)/);
 assert.match(manager,/browser\.permissions\.request\(\{origins:\[githubOrigin\]\}\)/);
 assert.doesNotMatch(manager,/eval\(|new Function\(|browser\.tabs\.create/);
});
