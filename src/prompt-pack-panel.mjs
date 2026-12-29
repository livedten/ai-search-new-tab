import {canonicalGithubUrl,fetchPack,parsePack,installPack,githubOrigin,packDownloadLimit,maxPackItems} from './prompt-packs.mjs';
const catalog=[
 ['engineering','Инженерия / Engineering','https://raw.githubusercontent.com/livedten/ai-search-new-tab/6c06081e388367775c99e587bed2dd85acc35c5f9e4290ea664b826f1f7ce142/prompt-packs/engineering-extra.json'],
 ['developer','Разработка / Development','https://raw.githubusercontent.com/livedten/ai-search-new-tab/6c06081e388367775c99e587bed2dd85acc35c5f9e4290ea664b826f1f7ce142/prompt-packs/developer-extra.json'],
 ['community','Prompts.chat — CSV','https://raw.githubusercontent.com/f/prompts.chat/main/prompts.csv']
];
export function createPackPanel({root,getState,normalize,persist,english,notify}){
 const $=id=>root.querySelector('#'+id),tr=(ru,en)=>english()?en:ru;
 let draft=null,selected=new Set(),busy=false,visible=[],replaceId='',savedSignature='';
 root.innerHTML=`
 <p id="pk-info"></p><label><span id="pk-source-label"></span><select id="pk-source"></select></label>
 <label><span id="pk-url-label"></span><input id="pk-url" type="url" maxlength="500" placeholder="https://github.com/…"></label>
 <div class="pp-row"><button id="pk-fetch" type="button"></button><button id="pk-local" type="button"></button><input id="pk-file" type="file" accept=".json,.csv,.md,.txt" hidden></div>
 <button id="pk-revoke" type="button"></button>
 <section id="pk-review" hidden>
 <h3 id="pk-name"></h3><p id="pk-meta"></p>
 <label><span id="pk-filter-label"></span><input id="pk-filter" type="search" autocomplete="off"></label>
 <label><span id="pk-count"></span><select id="pk-items" multiple size="7"></select></label>
 <div class="pp-row"><button id="pk-all" type="button"></button><button id="pk-none" type="button"></button></div>
 <label><span id="pk-preview-label"></span><textarea id="pk-preview" rows="4" readonly></textarea></label>
 <p id="pk-license-note"></p><div class="pp-row"><button id="pk-install" type="button"></button><button id="pk-cancel" type="button"></button></div>
 </section>
 <h3 id="pk-installed-title"></h3><div id="pk-installed"></div>`;
 const labels={
 'pk-info':['Загрузите текстовый набор с GitHub или из файла. Сетевой доступ запрашивается только по кнопке. Ничего не отправляется в ИИ автоматически.','Load a text pack from GitHub or a file. Network access is requested only on click. Nothing is sent to AI automatically.'],
 'pk-source-label':['Готовые источники','Suggested sources'],'pk-url-label':['Ссылка GitHub (JSON, CSV, MD, TXT)','GitHub link (JSON, CSV, MD, TXT)'],
 'pk-fetch':['Загрузить с GitHub','Load from GitHub'],'pk-local':['Из файла','From file'],'pk-revoke':['Отозвать сетевой доступ','Revoke network access'],
 'pk-filter-label':['Поиск в наборе','Search pack'],'pk-all':['Выбрать видимые','Select visible'],'pk-none':['Снять выбор','Clear selection'],
 'pk-preview-label':['Предпросмотр текста','Text preview'],'pk-license-note':['Лицензия указана источником и не проверена автоматически. Устанавливайте только доверенные наборы.','License is declared by the source and not automatically verified. Install only trusted packs.'],
 'pk-cancel':['Отмена','Cancel'],'pk-installed-title':['Подключённые наборы','Installed packs']
 };
 function option(el,value,text){const o=document.createElement('option');o.value=value;o.textContent=text;el.append(o);return o;}
 function updateReview(){
  $('pk-review').hidden=!draft;if(!draft)return;
  $('pk-name').textContent=draft.name;
  $('pk-meta').textContent=[tr('Версия: ','Revision: ')+(draft.revision||tr('не указана','not specified')),tr('Лицензия: ','License: ')+(draft.license||tr('не указана','not specified')),draft.source||tr('Локальный файл','Local file'),draft.skipped?tr('Пропущено строк: ','Skipped rows: ')+draft.skipped:''].filter(Boolean).join(' · ');
  const q=$('pk-filter').value.trim().toLocaleLowerCase(),matches=draft.items.filter(i=>!q||(i.title+' '+i.category+' '+i.body).toLocaleLowerCase().includes(q));
  visible=matches.slice(0,100);const el=$('pk-items');el.replaceChildren();for(const i of visible){const o=option(el,i.id,i.title);o.selected=selected.has(i.id);}
  $('pk-count').textContent=tr('Выбрано: ','Selected: ')+selected.size+'/'+maxPackItems+' · '+tr('Показано: ','Shown: ')+visible.length+'/'+matches.length;
  const item=draft.items.find(i=>i.id===[...el.selectedOptions].at(-1)?.value)||visible[0];$('pk-preview').value=item?.body||'';
  $('pk-install').textContent=replaceId?tr('Обновить / заменить','Update / replace'):tr('Подключить выбранные','Install selected');
  $('pk-install').disabled=busy||!selected.size||selected.size>maxPackItems;
 }
 function review(next){
  const existing=(getState().packs||[]).find(p=>next.source?p.source===next.source:!p.source&&p.name===next.name);
  draft=next;replaceId=existing?.id||'';selected=new Set(existing?next.items.filter(i=>existing.items.some(x=>x.id===i.id)).map(i=>i.id):[]);
  $('pk-filter').value='';updateReview();notify(tr('Проверьте текст и выберите нужные промпты.','Review the text and select the prompts you want.'));
 }
 function refresh(){
  for(const [id,pair] of Object.entries(labels))$(id).textContent=tr(...pair);
  const el=$('pk-source'),old=el.value;el.replaceChildren();option(el,'',tr('Выберите источник','Choose a source'));for(const [id,title,url] of catalog)option(el,id,title);if(catalog.some(p=>p[0]===old))el.value=old;
  const container=$('pk-installed');container.replaceChildren();
  for(const pack of getState().packs||[]){
   const div=document.createElement('div');div.className='pp-pack-card';
   const title=document.createElement('strong');title.textContent=pack.name+' · '+pack.items.length;div.append(title);
   const meta=document.createElement('small');meta.textContent=[pack.revision,pack.license,pack.source].filter(Boolean).join(' · ');div.append(meta);
   const row=document.createElement('div');row.className='pp-row';
   if(pack.source){const update=document.createElement('button');update.type='button';update.textContent=tr('Загрузить заново','Reload');update.disabled=busy;update.onclick=()=>load(pack.source);row.append(update);}
   const remove=document.createElement('button');remove.type='button';remove.textContent=tr('Удалить','Remove');remove.onclick=()=>{if(!confirm(tr('Удалить набор и его избранные элементы?','Remove pack and its favorite items?')))return;const s=getState();if(persist(normalize({...s,packs:s.packs.filter(p=>p.id!==pack.id)}))){if(replaceId===pack.id)clear();refresh();notify(tr('Набор удалён.','Pack removed.'));}};row.append(remove);div.append(row);container.append(div);
  }
  if(!container.children.length)container.textContent=tr('Нет подключённых наборов.','No installed packs.');
  $('pk-fetch').disabled=busy;$('pk-local').disabled=busy;$('pk-revoke').disabled=busy;updateReview();
 }
 function clear(){draft=null;selected.clear();replaceId='';updateReview();}
 async function load(value){
  if(busy)return;
  let url;try{url=canonicalGithubUrl(value);}catch{notify(tr('Нужна корректная ссылка на файл GitHub.','A valid GitHub file link is required.'));return;}
  busy=true;clear();refresh();
  try{
   // Request the optional origin directly in the click handler, before awaiting network work.
   if(!await browser.permissions.request({origins:[githubOrigin]})){notify(tr('Доступ не предоставлен. Используйте ручной импорт.','Access declined. Use manual import.'));return;}
   review(await fetchPack(url));
  }catch{notify(tr('Не удалось загрузить или разобрать набор. Проверьте ссылку и лимит 4 МБ.','Could not download or parse the pack. Check the URL and 4 MB limit.'));}
  finally{busy=false;refresh();}
 }
 $('pk-source').onchange=()=>{const item=catalog.find(c=>c[0]===$('pk-source').value);if(item)$('pk-url').value=item[2];};
 $('pk-fetch').onclick=()=>load($('pk-url').value);
 $('pk-local').onclick=()=>$('pk-file').click();
 $('pk-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||busy)return;busy=true;clear();refresh();try{if(f.size>packDownloadLimit)throw Error('size');review(parsePack(await f.text(),{filename:f.name}));}catch{notify(tr('Некорректный файл набора.','Invalid pack file.'));}finally{busy=false;refresh();}};
 $('pk-revoke').onclick=async()=>{try{await browser.permissions.remove({origins:[githubOrigin]});notify(tr('Сетевой доступ отозван. Наборы сохранены.','Network access revoked. Packs are retained.'));}catch{notify(tr('Не удалось отозвать доступ.','Could not revoke access.'));}};
 $('pk-filter').oninput=updateReview;
 $('pk-items').onchange=()=>{for(const i of visible)selected.delete(i.id);for(const o of $('pk-items').selectedOptions)selected.add(o.value);updateReview();};
 $('pk-all').onclick=()=>{for(const i of visible){if(selected.size>=maxPackItems)break;selected.add(i.id);}updateReview();};
 $('pk-none').onclick=()=>{selected.clear();updateReview();};
 $('pk-cancel').onclick=clear;
 $('pk-install').onclick=()=>{
  if(!draft||busy)return;
  try{
   const current=getState();if(replaceId&&!current.packs.some(p=>p.id===replaceId))throw Error('pack changed');
   if(replaceId&&!confirm(tr('Заменить только этот подключённый набор?','Replace only this installed pack?')))return;
   const state=installPack(current,draft,selected,replaceId||'p-'+crypto.randomUUID(),normalize);
   if(persist(state)){clear();refresh();notify(tr('Набор подключён. Выберите его в библиотеке.','Pack installed. Select it in the library.'));}
  }catch{notify(tr('Набор не сохранён. Лимит: 5 наборов, 100 промптов в каждом, 200 всего и 300 000 символов.','Pack not saved. Limit: 5 packs, 100 prompts each, 200 total and 300,000 characters.'));}
 };
 refresh();return {refresh};
}
