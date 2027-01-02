const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../src',name),'utf8');
const sandbox=vm.createContext({structuredClone,URL,Blob,File,atob,Uint8Array});
vm.runInContext(read('core.js')+'\nObject.assign(globalThis,{createTypingCycle,needsWallpaperRead});',sandbox);
const {createTypingCycle,needsWallpaperRead}=sandbox;
function timerFixture(){
 let next=0,now=0,entries=[],renders=[],resets=0;
 const jobs=new Map();
 const cycle=createTypingCycle({schedule:(fn,delay)=>{const id=++next;jobs.set(id,{fn,time:now+delay});return id;},cancel:id=>jobs.delete(id),candidates:()=>entries,render:(active,n)=>renders.push([now,active.map(e=>e.hint.slice(0,n)).join(',')]),reset:()=>{resets++;}});
 function advance(ms){const end=now+ms;while(jobs.size){const [id,j]=[...jobs].sort((a,b)=>a[1].time-b[1].time)[0];if(j.time>end)break;now=j.time;jobs.delete(id);j.fn();}now=end;}
 return {cycle,jobs,renders,advance,setEntries:x=>{entries=x},get resets(){return resets}};
}
test('typing scheduler has zero recurring work when there are no eligible fields',()=>{
 const f=timerFixture();f.cycle.sync();f.advance(60000);assert.equal(f.jobs.size,0);assert.equal(f.renders.length,0);
});
test('typing uses a three-second idle timeout and only ticks while rendering characters',()=>{
 const f=timerFixture();f.setEntries([{hint:'Ask'}]);f.cycle.sync();assert.equal(f.jobs.size,1);
 f.advance(2999);assert.equal(f.renders.length,0);f.advance(1);assert.deepEqual(f.renders[0],[3000,'A']);
 f.advance(200);assert.equal(f.renders.length,3);assert.deepEqual(f.renders[2],[3200,'Ask']);f.advance(5000);assert.equal(f.renders.length,3);assert.equal(f.jobs.size,1);
});
test('disabling eligibility cancels a running cycle; resuming creates one timer',()=>{
 const f=timerFixture();f.setEntries([{hint:'Ask'}]);f.cycle.sync();f.advance(3000);f.setEntries([]);f.cycle.sync();f.advance(60000);assert.equal(f.jobs.size,0);assert.equal(f.renders.length,1);
 f.setEntries([{hint:'Hello'}]);f.cycle.sync();f.cycle.sync();assert.equal(f.jobs.size,1);f.advance(3000);assert.equal(f.renders.at(-1)[1],'H');
});
test('a stopped generation cannot revive a cancelled typing callback',()=>{
 const f=timerFixture();f.setEntries([{hint:'Ask'}]);f.cycle.sync();const old=[...f.jobs.values()][0].fn;f.cycle.sync();old();assert.equal(f.jobs.size,1);assert.equal(f.renders.length,0);
});
test('default startup avoids wallpaper collection; selected and rotating wallpapers remain supported',()=>{
 assert.equal(needsWallpaperRead({backgroundMode:'image',rotate:false,selected:''}),false);
 assert.equal(needsWallpaperRead({backgroundMode:'solid',rotate:true,selected:''}),false);
 assert.equal(needsWallpaperRead({backgroundMode:'image',rotate:true,selected:''}),true);
 assert.equal(needsWallpaperRead({backgroundMode:'gradient',rotate:false,selected:'saved-id'}),true);
});
test('page wiring defers icons, database, compact picker and hidden settings controls',()=>{
 const html=read('index.html'),app=read('app.js');
 assert.ok(!app.includes('setInterval('));
 assert.ok(app.includes('document.hidden||dialog.open||paletteRoot.open||!prefs.motion||!prefs.typing||reduceMotion.matches'));
 assert.ok(app.includes('if(img&&!f.hidden)'));
 assert.ok(app.includes("if(img.getAttribute('src')!==src)img.src=src"));
 assert.ok(app.includes("picker.hidden?'':JSON.stringify"));
 assert.ok(app.includes('if(dialog.open){syncSettingsControls()'));
 assert.ok(app.includes('function openWallpaperDb(){if(!dbPromise)'));
 assert.ok(app.includes('if(needsWallpaperRead('));
 assert.ok(!/<img[^>]+src=/.test(html.split('<footer>')[0]));
});
