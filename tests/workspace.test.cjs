const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../src',name),'utf8');
const sandbox=vm.createContext({structuredClone,URL,Blob,File,atob,Uint8Array});
vm.runInContext(read('core.js')+'\nObject.assign(globalThis,{defaults,normalize,normalizeWorkspaceState,captureWorkspaceProfile,applyWorkspaceProfile,safeQuickLink,profileServiceRefs,parseBackup});',sandbox);
const {defaults,normalize,normalizeWorkspaceState,captureWorkspaceProfile,applyWorkspaceProfile,safeQuickLink,profileServiceRefs,parseBackup}=sandbox;
const plain=v=>JSON.parse(JSON.stringify(v));
const custom=(name,url)=>({name,url:'https://'+url+'/?q=%s'});
test('workspace defaults are empty and legacy settings remain compatible',()=>{
 const p=normalize({order:defaults.order});assert.deepEqual(plain(p.workspace),{enabled:false,profiles:[],links:[]});assert.equal(p.custom.length,0);
});
test('quick links reject unsafe schemes, credentials and oversized input, canonicalize HTTP(S)',()=>{
 for(const bad of ['javascript:alert(1)','file:///etc/passwd','data:text/html,test','https://user:pass@example.com/','https://example.com/'+ 'x'.repeat(2000),'example.com',null])assert.equal(safeQuickLink(bad),null);
 assert.equal(safeQuickLink(' https://example.com '),'https://example.com/');
 assert.equal(safeQuickLink('http://localhost:3000/'),'http://localhost:3000/');
});
test('workspace normalization bounds data, removes duplicates and invalid entries',()=>{
 const links=Array.from({length:25},(_,i)=>({id:'i'+i,name:'Link '+i,url:'https://example.com/'+i}));
 const profile={id:'p',name:'Work',appearance:{theme:'dark',width:99999,backgroundMode:'solid',language:'en',custom:[]},services:[{ref:'b:1',hidden:false,color:'#123456',openMode:'current'},{ref:'b:1',hidden:true},{ref:'x:0',hidden:false}]};
 const w=normalizeWorkspaceState({enabled:'true',links:[links[0],links[0],{id:'bad',name:'bad',url:'javascript:1'},...links.slice(1)],profiles:[profile,profile]});
 assert.equal(w.enabled,false);assert.equal(w.links.length,18);assert.equal(w.profiles.length,1);assert.equal(w.profiles[0].services.length,1);
 assert.deepEqual(plain(w.profiles[0].appearance),{theme:'dark',width:1400});
 assert.equal(normalizeWorkspaceState({links}).links.length,20);
});
test('profile restores service order, theme and per-service settings without replacing global data',()=>{
 const base=normalize({custom:[custom('First','one.test'),custom('Second','two.test')],order:[21,0,20,...defaults.order.slice(1)],hidden:[20],layout:'compact',theme:'dark',opacity:80,selected:21,disabledMotion:[21],glowColors:{21:'#123456'},openModes:{21:'new'},backgroundMode:'solid',language:'ru'});
 const p=captureWorkspaceProfile(base,'work','Work');assert.ok(p);
 const current=normalize({...base,order:[0,...base.order.filter(i=>i!==0)],selected:0,hidden:[],theme:'light',layout:'vertical',glowColors:{},disabledMotion:[],openModes:{},language:'en',backgroundMode:'gradient',promptState:{custom:[],favorites:['work-01'],packs:[]}});
 const next=applyWorkspaceProfile(current,p);
 assert.equal(next.theme,'dark');assert.equal(next.layout,'compact');assert.equal(next.selected,21);assert.deepEqual(plain(next.order),plain(base.order));assert.ok(next.hidden.includes(20));assert.ok(next.disabledMotion.includes(21));assert.equal(next.glowColors[21],'#123456');assert.equal(next.openModes[21],'new');assert.equal(next.language,'en');assert.equal(next.backgroundMode,'gradient');assert.deepEqual(plain(next.promptState),plain(current.promptState));assert.deepEqual(plain(next.custom),plain(current.custom));
});
test('profiles resolve custom identities after reorder/removal and preserve new services',()=>{
 const base=normalize({custom:[custom('First','one.test'),custom('Second','two.test')],order:[21,20,...defaults.order],hidden:[20],selected:21});
 const profile=captureWorkspaceProfile(base,'profile','Profile');
 const current=normalize({custom:[custom('New','new.test'),custom('Second','two.test')],order:[20,21,...defaults.order],hidden:[21]});
 const next=applyWorkspaceProfile(current,profile);
 assert.equal(next.order[0],21);assert.ok(next.order.includes(20));assert.ok(!next.hidden.includes(20));assert.ok(!next.hidden.includes(21));assert.equal(next.selected,21);
 const removed=normalize({custom:[custom('New','new.test')],order:[20,...defaults.order]});
 const next2=applyWorkspaceProfile(removed,profile);assert.equal(next2.custom[0].name,'New');assert.ok(!next2.hidden.includes(20));
});
test('duplicate custom services have distinct occurrence identities',()=>{
 const p=normalize({custom:[custom('Same','one.test'),custom('Same','one.test')],order:[20,21,...defaults.order]});
 const refs=profileServiceRefs(p);assert.notEqual(refs[20],refs[21]);const profile=captureWorkspaceProfile(p,'dup','Duplicate');assert.equal(profile.services.filter(x=>x.ref.startsWith('c:')).length,2);
});
test('workspace settings round-trip through normalization and full backup parser',async()=>{
 const p=normalize({workspace:{enabled:true,profiles:[captureWorkspaceProfile(normalize({theme:'dark'}),'one','One')],links:[{id:'link',name:'Local',url:'https://example.com'}]}});
 assert.deepEqual(plain(normalize(JSON.parse(JSON.stringify(p))).workspace),plain(p.workspace));
 const b=await parseBackup({format:'ai-search-backup',version:1,settings:p,wallpapers:[]});assert.deepEqual(plain(b.next.workspace),plain(p.workspace));
});
test('workspace manager and diagnostics are explicit, lazy and contain no remote fetch',()=>{
 const app=read('app.js'),html=read('index.html'),manager=read('workspace.mjs');
 assert.ok(html.includes('id="workspaceBar" hidden'));assert.ok(html.includes('id="workspaceTools" hidden'));assert.ok(html.includes('id="diagnosticsReport" hidden'));
 assert.ok(app.includes("import('./workspace.mjs')"));assert.ok(app.includes("import('./gallery-thumbnails.mjs')"));assert.ok(app.includes('if(!visible)return;'));assert.ok(app.includes('browser.tabs.create({url:l.url})'));
 assert.ok(!manager.includes('fetch('));assert.ok(!manager.includes('setInterval('));assert.ok(app.includes("document.getElementById('showDiagnostics').onclick"));
});
test('full backup serializes file readers sequentially rather than allocating all readers at once',async()=>{
 vm.runInContext('Object.assign(globalThis,{serializeWallpapers});',sandbox);
 let active=0,peak=0;const files=[new File(['a'],'one.png',{lastModified:1}),new File(['b'],'two.png',{lastModified:2})];
 const result=await sandbox.serializeWallpapers(files,async f=>{active++;peak=Math.max(peak,active);await new Promise(r=>setImmediate(r));active--;return f.name;});
 assert.equal(peak,1);assert.deepEqual(plain(result),[{name:'one.png',lastModified:1,data:'one.png'},{name:'two.png',lastModified:2,data:'two.png'}]);
 await assert.rejects(sandbox.serializeWallpapers(files,async()=>{throw Error('read');}));
});
test('profiles have a total reference budget; huge imported metadata cannot fill unbounded state',()=>{
 const services=Array.from({length:120},(_,i)=>({ref:'c:'+i+'x'.repeat(3990),hidden:false}));
 const state=normalizeWorkspaceState({profiles:[{id:'large',name:'Too large',services}]});
 assert.equal(state.profiles.length,0);
});
