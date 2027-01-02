const assert=require('node:assert/strict');
const {test}=require('node:test');
const modulePath='../src/gallery-thumbnails.mjs';
test('thumbnail sizing preserves aspect ratio and bounds dimensions without enlarging',async()=>{
 const {thumbnailSize}=await import(modulePath);
 assert.deepEqual(thumbnailSize(3840,2160),[320,180]);assert.deepEqual(thumbnailSize(1080,1920),[180,320]);assert.deepEqual(thumbnailSize(90,40),[90,40]);
 assert.throws(()=>thumbnailSize(10000,10000));assert.throws(()=>thumbnailSize(0,100));
});
test('thumbnail encoding closes bitmap and releases canvas size even on failure',async()=>{
 const {makeThumbnail}=await import(modulePath);let closed=0,drawn=0;
 const bitmap={width:3840,height:2160,close(){closed++;}};
 const target={width:0,height:0,getContext:()=>({drawImage(){drawn++;}}),toBlob:cb=>cb(new Blob(['thumb']))};
 const out=await makeThumbnail(new Blob(['image']),{decode:async()=>bitmap,canvas:()=>target});
 assert.equal(out.size,5);assert.equal(closed,1);assert.equal(drawn,1);assert.equal(target.width,0);assert.equal(target.height,0);
 await assert.rejects(makeThumbnail(new Blob(['image']),{decode:async()=>bitmap,canvas:()=>({...target,toBlob:cb=>cb(null)})}));assert.equal(closed,2);
});
test('thumbnail queue serializes decoder calls, falls back for unsupported formats and revokes URLs',async()=>{
 const {createThumbnailQueue}=await import(modulePath);let active=0,peak=0;const applied=[],revoked=[];
 const q=createThumbnailQueue({decode:async file=>{active++;peak=Math.max(peak,active);await new Promise(r=>setImmediate(r));active--;if(file==='bad')throw Error('decode');return 'small-'+file;},apply:(image,blob)=>{applied.push([image,blob]);return 'url-'+image;},release:url=>revoked.push(url)});
 q.add('1','a');q.add('2','bad');q.add('3','b');
 for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r));
 assert.equal(peak,1);assert.deepEqual(applied,[['1','small-a'],['2','bad'],['3','small-b']]);q.dispose();assert.deepEqual(revoked,['url-1','url-2','url-3']);
});
test('disposing gallery drops queued and in-flight work without creating URLs afterward',async()=>{
 const {createThumbnailQueue}=await import(modulePath);let complete,decoded=0,applied=0;
 const q=createThumbnailQueue({decode:()=>{decoded++;return new Promise(r=>complete=r);},apply:()=>{applied++;return 'url';},release:()=>{}});
 q.add('1','a');q.add('2','b');q.dispose();complete('small');await new Promise(r=>setImmediate(r));q.add('3','c');assert.equal(decoded,1);assert.equal(applied,0);
});
test('shared decoder serializes across managers and skips cancelled waiting work',async()=>{
 const {createSerializedDecoder}=await import(modulePath);let finish;const calls=[];
 const decode=createSerializedDecoder(async value=>{calls.push(value);if(value==='first')await new Promise(r=>finish=r);return value;});
 const a=decode('first'),b=decode('skip',()=>false),c=decode('last');
 await new Promise(r=>setImmediate(r));assert.deepEqual(calls,['first']);finish();
 assert.equal(await a,'first');assert.equal(await b,null);assert.equal(await c,'last');assert.deepEqual(calls,['first','last']);
});
test('failed decoding releases the shared decoder lane',async()=>{
 const {createSerializedDecoder}=await import(modulePath);const decode=createSerializedDecoder(async v=>{if(v===0)throw Error('decode');return v;});
 await assert.rejects(decode(0));assert.equal(await decode(1),1);
});
