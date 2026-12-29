const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../src',name),'utf8');
const sandbox=vm.createContext({structuredClone,URL,Blob,File,atob,Uint8Array});
vm.runInContext(read('core.js')+'\nObject.assign(globalThis,{searchSettingEntries,formatSettingValue,defaults});',sandbox);
const {searchSettingEntries,formatSettingValue,defaults}=sandbox;
const html=read('index.html'),app=read('app.js'),css=read('style.css');
const entries=[{title:'Фон и обои',terms:'background wallpaper'},{title:'Яркость',terms:'brightness фон'},{title:'Печатание подсказок',terms:'typing animation'},{title:'Тёмная',terms:'dark theme'}];
test('settings search matches both languages and normalizes ё, case and whitespace',()=>{
 assert.equal(searchSettingEntries(entries,'  ТЕМНАЯ ')[0],entries[3]);
 assert.equal(searchSettingEntries(entries,'wallpaper')[0],entries[0]);
 assert.equal(searchSettingEntries(entries,'фон brightness')[0],entries[1]);
 assert.equal(searchSettingEntries(entries,'typing wallpaper').length,0);
 assert.equal(searchSettingEntries(entries,' ').length,0);
});
test('settings search ranks exact labels first and limits results',()=>{
 const exact={title:'theme',terms:''},prefix={title:'theme mode',terms:''},other={title:'appearance',terms:'theme'};
 const result=searchSettingEntries([other,prefix,exact],'theme');
 assert.equal(result[0],exact);assert.equal(result[1],prefix);assert.equal(result[2],other);
 assert.equal(searchSettingEntries(Array.from({length:50},()=>prefix),'theme').length,30);
});
test('range readouts have explicit units in both languages',()=>{
 for(const id of ['opacity','topOffset','backgroundX','backgroundY','backgroundBrightness','backgroundDim','glowIntensity'])assert.equal(formatSettingValue(id,50,true),'50%');
 assert.equal(formatSettingValue('gradientAngle',90,true),'90°');
 assert.equal(formatSettingValue('glowSpeed',3,false),'3 с');
 assert.equal(formatSettingValue('wallpaperMinutes',15,true),'15 min');
 assert.equal(formatSettingValue('width',670,true),'670 px');
});
test('eight navigable sections and no duplicate IDs; every range has one readout',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 const panels=[...html.matchAll(/data-panel="([^"]+)"/g)].map(m=>m[1]);assert.equal(panels.length,8);
 for(const id of panels){assert.ok(html.includes('aria-controls="settings-'+id+'"'));assert.ok(ids.includes('settings-'+id));}
 for(const m of html.matchAll(/<input id="([^"]+)" type="range"/g)){assert.equal([...html.matchAll(new RegExp('data-range="'+m[1]+'"','g'))].length,1);assert.ok(Object.hasOwn(defaults,m[1]));}
 for(const id of ['fullImport','fullExport','import','export','resetSettings','stylePreset','backgroundMode','serviceSettings','promptEnabled','settingsSearch','settingsSaveStatus'])assert.ok(ids.includes(id));
});
test('settings rendering stays lazy and close invalidates gallery work',()=>{
 assert.ok(app.includes("if(settingsSectionVisible('services'))renderServiceSettings()"));
 assert.ok(app.includes("if(!settingsSectionVisible('background'))return"));
 assert.ok(app.includes("generation!==galleryGeneration||!settingsSectionVisible('background')"));
 assert.match(app,/dialog\.addEventListener\('close',\(\)=>\{if\(dialog\.open\)return;clearSettingsGallery\(\)/);
 assert.ok(app.includes('searchSettingEntries('));
});
test('Focus preset is optional, settings and prompts share theme tokens and responsive styles',()=>{
 assert.ok(html.includes('<option value="focus">Focus</option>'));
 assert.match(app,/focus:\{[^}]*motion:false,typing:false/);
 assert.ok(css.includes('#settings,#promptPanel'));
 assert.ok(css.includes('body[data-theme=auto] #settings'));
 assert.ok(css.includes('@media(max-width:680px)'));
 assert.ok(html.includes('aria-live="polite"'));
});
