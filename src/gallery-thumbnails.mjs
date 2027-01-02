// Lazy, bounded thumbnails. A single decoder is active per gallery manager.
export function thumbnailSize(width,height,max=320){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>40_000_000)throw Error('image dimensions');
 const ratio=Math.min(1,max/Math.max(width,height));return [Math.max(1,Math.round(width*ratio)),Math.max(1,Math.round(height*ratio))];
}
export async function makeThumbnail(file,{decode=createImageBitmap,canvas=()=>document.createElement('canvas')}={}){
 const bitmap=await decode(file);let target;
 try{
  const [width,height]=thumbnailSize(bitmap.width,bitmap.height);target=canvas();target.width=width;target.height=height;
  const ctx=target.getContext('2d');if(!ctx)throw Error('canvas unavailable');ctx.drawImage(bitmap,0,0,width,height);
  const blob=await new Promise((resolve,reject)=>target.toBlob(value=>value?resolve(value):reject(Error('thumbnail encoding')),'image/webp',0.78));
  return blob;
 }finally{try{bitmap.close();}finally{if(target){target.width=0;target.height=0;}}}
}
export function createThumbnailQueue({decode,apply,release}){
 let disposed=false,running=false;const queue=[],urls=new Set();
 async function drain(){
  if(running||disposed)return;running=true;
  try{
   while(queue.length&&!disposed){
    const {image,file}=queue.shift();let blob;
    try{blob=await decode(file,()=>!disposed);}catch{blob=file;}
    if(disposed)break;
    // apply must return a URL owned by this manager.
    try{const url=apply(image,blob);if(url)urls.add(url);}catch{}
   }
  }finally{running=false;if(queue.length&&!disposed)void drain();}
 }
 return {add(image,file){if(disposed)return;queue.push({image,file});void drain();},dispose(){disposed=true;queue.length=0;for(const url of urls)release(url);urls.clear();}};
}
export function createSerializedDecoder(decode){
 let tail=Promise.resolve();return (file,shouldRun=()=>true)=>{const job=tail.then(()=>shouldRun()?decode(file):null);tail=job.catch(()=>{});return job;};
}
// All managers share one decoder lane; closing and reopening cannot overlap decoders.
const decodeThumbnail=createSerializedDecoder(makeThumbnail);
export function createGalleryThumbnails({root}){
 let observer;const pending=new WeakMap();
 const queue=createThumbnailQueue({decode:decodeThumbnail,apply:(image,blob)=>{const url=URL.createObjectURL(blob);image.src=url;return url;},release:url=>URL.revokeObjectURL(url)});
 if(typeof IntersectionObserver==='function')observer=new IntersectionObserver(entries=>{
  for(const entry of entries){if(!entry.isIntersecting)continue;const file=pending.get(entry.target);observer.unobserve(entry.target);pending.delete(entry.target);if(file)queue.add(entry.target,file);}
 },{root,rootMargin:'120px'});
 const fallbackURLs=[];
 return {observe(image,file){if(observer){pending.set(image,file);observer.observe(image);}else{const url=URL.createObjectURL(file);fallbackURLs.push(url);image.src=url;}},dispose(){observer?.disconnect();queue.dispose();for(const url of fallbackURLs)URL.revokeObjectURL(url);fallbackURLs.length=0;}};
}
