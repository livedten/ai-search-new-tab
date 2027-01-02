// Local, session-only command search. Loaded on first explicit use.
export const foldCommand=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim();
export function rankCommands(commands,query,limit=30){
 const q=foldCommand(query),words=q.split(/\s+/).filter(Boolean);
 return commands.map((command,index)=>{
  const title=foldCommand(command.title),terms=foldCommand([command.title,command.group,...(command.keywords||[])].join(' '));
  if(!words.every(word=>terms.includes(word)))return null;
  const score=!q?0:title===q?100:title.startsWith(q)?80:title.includes(q)?60:words.every(w=>title.includes(w))?40:10;
  return {command,index,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,limit).map(x=>x.command);
}
export function createCommandPalette({root,getCommands,english,onState,onError}){
 const tr=(ru,en)=>english()?en:ru;
 root.innerHTML='<div class="cp-head"><h2 id="cp-title"></h2><button type="button" id="cp-close"></button></div><input id="cp-search" type="search" role="combobox" aria-autocomplete="list" aria-controls="cp-results" aria-expanded="true" autocomplete="off" maxlength="160"><div id="cp-results" role="listbox"></div><p id="cp-status" role="status" aria-live="polite"></p>';
 const $=id=>root.querySelector('#'+id),input=$('cp-search'),results=$('cp-results');
 root.setAttribute('aria-labelledby','cp-title');
 let items=[],commands=[],active=0,previous=null,executing=false;
 function select(index,scroll=false){
  active=items.length?Math.max(0,Math.min(index,items.length-1)):-1;
  for(const [i,el] of [...results.children].entries())el.setAttribute('aria-selected',String(i===active));
  if(active>=0){input.setAttribute('aria-activedescendant','cp-option-'+active);if(scroll)results.children[active].scrollIntoView({block:'nearest'});}
  else input.removeAttribute('aria-activedescendant');
 }
 function render(){
  items=rankCommands(commands,input.value);const fragment=document.createDocumentFragment();
  items.forEach((item,i)=>{const el=document.createElement('div');el.id='cp-option-'+i;el.className='cp-option';el.setAttribute('role','option');const label=document.createElement('span'),group=document.createElement('small');label.textContent=item.title;group.textContent=item.group;el.append(label,group);el.onclick=()=>void run(i);fragment.append(el);});
  results.replaceChildren(fragment);select(0);results.scrollTop=0;
  $('cp-status').textContent=items.length?tr('↑↓ Выбор · Enter Выполнить · Esc Закрыть','↑↓ Select · Enter Run · Esc Close'):tr('Ничего не найдено','No commands found');
 }
 function close(restore=true){if(!root.open)return;root.close();onState(false);if(restore&&previous?.isConnected)previous.focus({preventScroll:true});}
 async function run(index){
  if(executing||!items[index])return;executing=true;const item=items[index];close(false);
  try{await item.run();}catch{onError();}finally{executing=false;}
 }
 input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(active+(e.key==='ArrowDown'?1:-1),true);}else if(e.key==='Enter'){e.preventDefault();void run(active);}else if(e.key==='Home'&&e.ctrlKey){e.preventDefault();select(0,true);}else if(e.key==='End'&&e.ctrlKey){e.preventDefault();select(items.length-1,true);}});
 $('cp-close').onclick=()=>close();
 root.addEventListener('cancel',e=>{e.preventDefault();close();});
 root.addEventListener('click',e=>{if(e.target===root){const box=root.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close();}});
 return {open(){
  if(root.open||executing)return;previous=document.activeElement;commands=getCommands();
  $('cp-title').textContent=tr('Быстрые команды','Quick commands');$('cp-close').textContent=tr('Закрыть','Close');
  input.placeholder=tr('Найти действие, сервис или профиль…','Find an action, service or profile…');input.setAttribute('aria-label',input.placeholder);
  input.value='';render();root.showModal();onState(true);input.focus();
 },close};
}
