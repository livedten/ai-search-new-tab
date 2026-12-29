const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const source = fs.readFileSync(require('node:path').join(__dirname, '../src/core.js'), 'utf8');
const sandbox = vm.createContext({ structuredClone, URL, Blob, File, atob, Uint8Array, createImageBitmap: async () => ({width:sandbox.__bitmapWidth||1,height:sandbox.__bitmapHeight||1,close(){sandbox.__bitmapClosed=(sandbox.__bitmapClosed||0)+1;}}) });
vm.runInContext(source + '\nObject.assign(globalThis, { catalog, defaults, normalize, safeService, parseBackup, wallpaperId, maxImagePixels, validateImageDimensions, validateImageBlob, restoreBackupStorage, validateSettingsIcons, withWallpaperLock });', sandbox);
const { catalog, defaults, normalize, safeService, parseBackup, wallpaperId, maxImagePixels, validateImageDimensions, validateImageBlob, restoreBackupStorage, validateSettingsIcons, withWallpaperLock } = sandbox;
const plain = value => JSON.parse(JSON.stringify(value));
const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
const custom = name => ({ name, url: 'https://example.org/?q=%s' });
const invalid = { name: 'Unsafe', url: 'javascript:alert(1)' };
const backup = extra => ({ format: 'ai-search-backup', version: 1, settings: { order: defaults.order }, wallpapers: [], ...extra });
test('preserves the built-in catalog and defaults', () => { assert.equal(catalog.length,20); assert.deepEqual(plain(normalize({})),plain(defaults)); });
test('rejects invalid URLs and normalizes custom search services', () => { assert.equal(safeService(invalid),false);assert.equal(safeService(custom('Custom')),true);const p=normalize({custom:[custom(' A '),invalid]});assert.equal(p.custom.length,1);assert.equal(p.custom[0].name,'A');assert.equal(p.custom[0].direct,true); });
test('remaps custom IDs and preferences after filtering invalid entries', () => { const p=normalize({custom:[custom('A'),invalid,custom('C')],order:[22,21,20,0,0],hidden:[20,21],disabledMotion:[22,21],selected:22,glowColors:{22:'#123456',21:'#111111','022':'#badbad'},openModes:{22:'new',21:'current'}});assert.deepEqual(plain(p.order.slice(0,3)),[21,20,0]);assert.equal(p.custom[1].name,'C');assert.equal(p.selected,21);assert.deepEqual(plain(p.disabledMotion),[21]);assert.equal(p.glowColors[21],'#123456');assert.equal(p.openModes[21],'new');assert.equal(p.openModes[20],undefined);assert.ok(p.hidden.includes(20));assert.ok(!p.hidden.includes(21)); });
test('clamps numeric options and handles malformed objects without throwing', () => { const p=normalize({width:99999,opacity:-1,radius:'12',blur:{toString:null,valueOf:null},fontSize:true,language:'zz'});assert.equal(p.width,1400);assert.equal(p.opacity,30);assert.equal(p.radius,12);assert.equal(p.blur,defaults.blur);assert.equal(p.fontSize,defaults.fontSize);assert.equal(p.language,'auto'); });
test('keeps all-hidden configurations valid and caps custom service count', () => { const p=normalize({order:defaults.order,hidden:defaults.order,custom:Array.from({length:110},(_,i)=>custom('S'+i))});assert.equal(p.custom.length,100);assert.equal(p.order.length,120);assert.equal(p.hidden.length,120); });
test('accepts a legacy backup and restores the selected wallpaper identity', async () => { const entry={name:'wall.png',lastModified:123,data:image};const selected=wallpaperId(new File([Uint8Array.from(atob(image.split(',')[1]),c=>c.charCodeAt(0))],entry.name,{type:'image/png',lastModified:123}));const result=await parseBackup(backup({wallpapers:[entry],selected,background:image,logo:image}));assert.equal(result.images.length,1);assert.equal(result.chosen.name,'wall.png');assert.equal(result.selected,selected);assert.equal(result.logo,image);assert.equal((await parseBackup(backup({selected:'not present'}))).selected,null); });
test('rejects malformed or oversized backup metadata before applying settings', async () => { for(const bad of [null,backup({version:2}),backup({settings:{}}),backup({wallpapers:Array(201).fill({})}),backup({wallpapers:[{name:'bad',lastModified:0,data:'data:text/html;base64,QQ=='}]}),backup({wallpapers:[{name:'bad',lastModified:1.5,data:image}]}),backup({logo:123}),backup({background:false}),backup({selected:[]})]) await assert.rejects(parseBackup(bad)); });
test('enforces the exact decoded pixel boundary and closes every bitmap', async () => {
  const prior = sandbox.createImageBitmap;
  let closed = 0;
  try {
    sandbox.createImageBitmap = async () => ({width:8000,height:5001,close(){closed++;}});
    await assert.rejects(parseBackup(backup({background:image})), /image decode or dimensions/);
    assert.equal(closed, 1);
    sandbox.createImageBitmap = async () => ({width:8000,height:5000,close(){closed++;}});
    await parseBackup(backup({background:image}));
    assert.equal(closed, 2);
    assert.equal(maxImagePixels, 40000000);
    assert.doesNotThrow(() => validateImageDimensions(40000000,1));
    for (const [w,h] of [[0,1],[1,0],[1.5,2],[Infinity,1],[40000001,1]]) {
      assert.throws(() => validateImageDimensions(w,h), /image dimensions/);
    }
  } finally { sandbox.createImageBitmap = prior; }
});
test('decodes backup images sequentially and releases each before starting the next', async () => {
  const prior = sandbox.createImageBitmap;
  let active=0, peak=0, closed=0;
  try {
    sandbox.createImageBitmap=async()=>{
      active++; peak=Math.max(peak,active);
      await new Promise(resolve=>setImmediate(resolve));
      return {width:1,height:1,close(){active--;closed++;}};
    };
    await parseBackup(backup({wallpapers:[{name:'a.png',lastModified:1,data:image}],background:image,logo:image}));
    assert.equal(peak,1); assert.equal(active,0); assert.equal(closed,3);
  } finally { sandbox.createImageBitmap=prior; }
});
test('rejects undecodable and empty images', async () => {
  const prior=sandbox.createImageBitmap;
  try {
    sandbox.createImageBitmap=async()=>{throw Error('decode failure');};
    await assert.rejects(parseBackup(backup({background:image})), /image decode or dimensions/);
    await assert.rejects(validateImageBlob(new Blob()), /image size/);
  } finally { sandbox.createImageBitmap=prior; }
});
test('the full import handler awaits asynchronous backup validation', () => {
  const app = fs.readFileSync(require('node:path').join(__dirname, '../src/app.js'), 'utf8');
  assert.match(app, /const \{next,images,background,logo,chosen,selected\}=await parseBackup\(/);
});

function storageFixture(fails = () => false, failCollection = () => false) {
  const values = new Map([['background','old'], ['settings','old-settings'], ['logo','']]);
  let images = ['old-image'], writes=0, collectionWrites=0;
  const attempts = [];
  const storage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem(key,value){attempts.push(key);if(fails(++writes,key))throw Error('quota');values.set(key,value);},
    removeItem(key){attempts.push(key);if(fails(++writes,key))throw Error('quota');values.delete(key);}
  };
  const collection=async next=>{
    if(next===undefined)return images;
    if(failCollection(++collectionWrites))throw Error('indexeddb');
    images=next;
  };
  return {values, storage, collection, attempts, images:()=>images};
}
const replacement=[['background','new'],['settings','new-settings'],['logo',null],['selection','new-image']];
test('commits backup data and removes absent values', async () => {
  const f=storageFixture();
  await restoreBackupStorage(f.collection,f.storage,['new-image'],replacement);
  assert.deepEqual(f.images(),['new-image']);
  assert.deepEqual([...f.values],[['background','new'],['settings','new-settings'],['selection','new-image']]);
});
test('rolls back after a failure at every persistence step', async () => {
  for(let position=0;position<=replacement.length;position++){
    const f=storageFixture(n=>n===position,n=>position===0&&n===1);
    await assert.rejects(restoreBackupStorage(f.collection,f.storage,['new-image'],replacement),error=>error.rollbackIncomplete===false);
    assert.deepEqual(f.images(),['old-image']);
    assert.deepEqual([...f.values],[['background','old'],['settings','old-settings'],['logo','']]);
  }
});
test('attempts every remaining rollback even if one rollback write and IndexedDB fail', async () => {
  const f=storageFixture(n=>n===2||n===3,n=>n===2);
  await assert.rejects(restoreBackupStorage(f.collection,f.storage,['new-image'],replacement),error=>error.rollbackIncomplete===true);
  assert.deepEqual(f.attempts,['background','settings','background','settings','logo','selection']);
  assert.equal(f.values.get('settings'),'old-settings');
});
test('rejects undecodable custom icons in settings and full backup imports', async () => {
  const prior=sandbox.createImageBitmap;
  try {
    sandbox.createImageBitmap=async()=>{throw Error('decode failure');};
    const settings={order:defaults.order,custom:[{...custom('Icon'),icon:image}]};
    await assert.rejects(validateSettingsIcons(normalize(settings)),/image decode or dimensions/);
    await assert.rejects(parseBackup(backup({settings})),/image decode or dimensions/);
  } finally { sandbox.createImageBitmap=prior; }
});
test('every literal translation key in app.js is defined', () => {
  const app=fs.readFileSync(require('node:path').join(__dirname,'../src/app.js'),'utf8');
  const begin=app.indexOf('const translations=');
  const end=app.indexOf('const staticText=',begin);
  const translations=vm.runInNewContext(app.slice(begin,end)+'\ntranslations;');
  for(const m of app.matchAll(/\btr\((['"])(.*?)\1\)/g))assert.ok(Object.hasOwn(translations,m[2]),m[2]);
});

test('uses an exclusive named lock when available and preserves errors', async () => {
  const calls=[];
  const locks={request:async(name,task)=>{calls.push(name);return task();}};
  assert.equal(await withWallpaperLock(locks,()=>42),42);
  await assert.rejects(withWallpaperLock(locks,()=>{throw Error('operation');}),/operation/);
  assert.deepEqual(calls,['ai-search-wallpapers','ai-search-wallpapers']);
  assert.equal(await withWallpaperLock(undefined,()=>7),7);
});
test('remote storage refresh does not write settings or selection back', () => {
  const app=fs.readFileSync(require('node:path').join(__dirname,'../src/app.js'),'utf8');
  const refresh=app.slice(app.indexOf("window.addEventListener('storage'"),app.indexOf("document.addEventListener('visibilitychange'"));
  assert.ok(refresh.includes("refreshRemotePrefs();applyPrefs();"));
  assert.ok(refresh.includes("if(chosen)showWallpaper(chosen)"));
  assert.doesNotMatch(refresh,/localStorage\.(setItem|removeItem)|savePrefs\(|displayWallpaper\(/);
});
