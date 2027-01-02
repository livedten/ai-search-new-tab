const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8');
const sandbox=vm.createContext({structuredClone,URL,Blob,File,atob,Uint8Array});
vm.runInContext(read('core.js')+'\nObject.assign(globalThis,{defaults,normalize,captureWorkspaceProfile,importPortableProfile,exportPortableProfile,filterServiceOrder,portableProfileLimit});',sandbox);
const {normalize,captureWorkspaceProfile,importPortableProfile,exportPortableProfile,filterServiceOrder,portableProfileLimit}=sandbox;
const plain=v=>JSON.parse(JSON.stringify(v));
test('commands prioritize title matches, search bilingual terms and preserve stable order',async()=>{
 const {rankCommands}=await import('../src/command-palette.mjs');
 const commands=[{title:'Профили и ссылки',group:'Действия',keywords:['profile','workspace']},{title:'Профиль',group:'Профили'},{title:'Обои',group:'Настройки',keywords:['background']},{title:'Ёлка',group:'Ссылки'}];
 assert.equal(rankCommands(commands,'профиль')[0].title,'Профиль');
 assert.equal(rankCommands(commands,'profile workspace')[0],commands[0]);
 assert.equal(rankCommands(commands,'елка')[0],commands[3]);
 assert.equal(rankCommands(commands,'background')[0],commands[2]);
 assert.deepEqual(rankCommands(commands,'',2),commands.slice(0,2));
 assert.deepEqual(rankCommands(commands,'no match'),[]);
});
test('service filtering preserves full-order identities and handles Unicode search',()=>{
 assert.deepEqual(plain(filterServiceOrder([2,0,1],['Google AI','Ёлка','ChatGPT'],'ai google')),[0]);
 assert.deepEqual(plain(filterServiceOrder([2,0,1],['Google AI','Ёлка','ChatGPT'],'елка')),[1]);
 assert.deepEqual(plain(filterServiceOrder([2,0,1],['Google AI','Ёлка','ChatGPT'],' ')),[2,0,1]);
});
test('portable profile roundtrip uses fresh identity without importing personal data or overwriting saved profiles',()=>{
 const prefs=normalize({theme:'dark',workspace:{enabled:true,links:[{id:'secret',name:'Private',url:'https://example.test/secret'}]}});
 const p=captureWorkspaceProfile(prefs,'original','Work');
 const data=exportPortableProfile({...p,links:prefs.workspace.links,promptState:prefs.promptState});
 assert.equal(data.includes('secret'),false);
 const existing={enabled:false,profiles:[p],links:prefs.workspace.links};
 const imported=importPortableProfile(data,existing,'fresh');
 assert.equal(imported.id,'fresh');assert.equal(imported.name,'Work');assert.equal(imported.appearance.theme,'dark');
 assert.equal(existing.profiles.length,1);assert.deepEqual(plain(imported.services),plain(p.services));
});
test('portable profile rejects wrong format, excessive content, invalid or duplicate records and full capacity',()=>{
 const p=captureWorkspaceProfile(normalize({}),'old','Name');const state={profiles:[],links:[]};const data=exportPortableProfile(p);
 for(const text of ['{}','invalid',' '.repeat(portableProfileLimit+1),JSON.stringify({format:'ai-search-profile',version:2,profile:p}),JSON.stringify({format:'ai-search-profile',version:1,profile:{...p,services:[...p.services,p.services[0]]}})])assert.throws(()=>importPortableProfile(text,state,'fresh'));
 assert.throws(()=>importPortableProfile(data,{profiles:[p],links:[]},'old'));
 assert.throws(()=>importPortableProfile(data,{profiles:Array(8).fill(p),links:[]},'fresh'));
});
test('palette and profile transfer stay on explicit actions and filtered ordering is disabled',()=>{
 const app=read('app.js'),palette=read('command-palette.mjs'),workspace=read('workspace.mjs');
 assert.ok(app.includes("import('./command-palette.mjs')"));assert.ok(app.includes("row.draggable=!query"));assert.ok(app.includes("draggedService===null"));
 assert.ok(palette.includes('aria-activedescendant'));assert.ok(palette.includes("e.key==='Escape'")&&palette.includes('e.stopPropagation();close()'));assert.ok(!palette.includes('fetch('));assert.ok(!palette.includes('localStorage'));
 assert.ok(workspace.includes('file.size>profileLimit'));assert.ok(workspace.includes('crypto.randomUUID()'));assert.ok(workspace.includes('next.profiles.push(p)'));
});
