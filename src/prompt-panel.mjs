import {categories,library} from './prompt-library.mjs';
import {fillTemplate,searchLibrary,planDispatch,encodeCollection,decodeCollection,collectionLimit,maxTargets} from './prompt-core.mjs';

export function createPromptPanel({panel,toggle,getState,normalize,save,getServices,getQuery,english}){
 const $=id=>panel.querySelector('#'+id);
 const tr=(ru,en)=>english()?en:ru;
 const lang=()=>english()?'en':'ru';
 let packPanel=null,packLoading=null;
 let opened=false, mode='library', selected='', editing='', signature='', category='', favoritesOnly=false;
 panel.innerHTML=`
 <div class="pp-head"><h2 id="pp-title">Промпты</h2><button id="pp-close" type="button" aria-label="Закрыть">×</button></div>
 <div class="pp-tabs" role="group" aria-label="Режим"><button type="button" data-mode="library"></button><button type="button" data-mode="builder"></button><button type="button" data-mode="guide"></button><button type="button" data-mode="packs"></button></div>
 <div id="pp-library">
  <label><span id="pp-search-label"></span><input id="pp-search" type="search" autocomplete="off"></label>
  <div class="pp-row"><label><span id="pp-category-label"></span><select id="pp-category"></select></label><label class="pp-check"><input id="pp-favorites" type="checkbox"><span id="pp-fav-label"></span></label></div>
  <label><span id="pp-list-label"></span><select id="pp-list" size="5"></select></label>
  <div class="pp-row pp-actions"><button id="pp-star" type="button"></button><button id="pp-add" type="button"></button><button id="pp-edit" type="button"></button><button id="pp-delete" type="button"></button></div>
  <section id="pp-editor" hidden>
   <label><span id="pp-name-label"></span><input id="pp-name" maxlength="100"></label>
   <label><span id="pp-custom-cat-label"></span><input id="pp-custom-cat" maxlength="60"></label>
   <label><span id="pp-body-label"></span><textarea id="pp-body" rows="4" maxlength="4000"></textarea></label>
   <div class="pp-row"><button id="pp-save" type="button"></button><button id="pp-cancel" type="button"></button></div>
  </section>
  <div class="pp-row"><button id="pp-export" type="button"></button><button id="pp-import" type="button"></button><input id="pp-file" type="file" accept=".json,application/json" hidden></div>
 </div>
 <div id="pp-builder" hidden>
  <label><span id="pp-role-label"></span><select id="pp-role"></select></label>
  <label><span id="pp-action-label"></span><select id="pp-action"></select></label>
  <label><span id="pp-format-label"></span><select id="pp-format"></select></label>
  <label><span id="pp-detail-label"></span><select id="pp-detail"></select></label>
  <label><span id="pp-language-label"></span><select id="pp-language"></select></label>
 </div>
 <div id="pp-guide" hidden><h3 id="pp-guide-title"></h3><ol id="pp-guide-steps"></ol><p id="pp-guide-tip"></p></div>
 <div id="pp-packs" hidden></div>
 <div id="pp-work">
  <label><span id="pp-query-label"></span><textarea id="pp-query" rows="3" maxlength="16000"></textarea></label>
  <button id="pp-use" type="button"></button>
  <div class="pp-actions pp-row" id="pp-quick"><button type="button" data-quick="short"></button><button type="button" data-quick="check"></button><button type="button" data-quick="sources"></button><button type="button" data-quick="clear"></button></div>
  <label><span id="pp-preview-label"></span><textarea id="pp-preview" rows="5" readonly></textarea></label>
  <label><span id="pp-target-label"></span><select id="pp-target" multiple size="4"></select></label>
  <div class="pp-row"><button id="pp-copy" type="button"></button><button id="pp-send" type="button"></button></div>
 </div>
 <p id="pp-status" role="status" aria-live="polite"></p>`;
 const strings={
 'pp-title':['Промпты','Prompts'],'pp-search-label':['Поиск шаблонов','Find templates'],'pp-category-label':['Категория','Category'],
 'pp-fav-label':['Избранное','Favorites'],'pp-list-label':['Шаблон','Template'],'pp-add':['Новый','New'],'pp-edit':['Редактировать / копировать','Edit / duplicate'],
 'pp-delete':['Удалить','Delete'],'pp-name-label':['Название','Name'],'pp-custom-cat-label':['Своя категория','Custom category'],
 'pp-body-label':['Текст ({{query}} — запрос)','Text ({{query}} — query)'],'pp-save':['Сохранить','Save'],'pp-cancel':['Отмена','Cancel'],
 'pp-export':['Экспорт','Export'],'pp-import':['Импорт','Import'],'pp-role-label':['Роль','Role'],'pp-action-label':['Действие','Action'],
 'pp-format-label':['Формат','Format'],'pp-detail-label':['Детализация','Detail'],'pp-language-label':['Язык ответа','Response language'],
 'pp-query-label':['Запрос','Query'],'pp-use':['Взять запрос из поля поиска','Use search field query'],'pp-preview-label':['Предпросмотр','Preview'],
 'pp-target-label':['Сервисы (до 5, Ctrl/Cmd для выбора нескольких)','Services (up to 5; Ctrl/Cmd for multiple)'],
 'pp-copy':['Копировать','Copy'],'pp-send':['Открыть сервисы','Open services'],'pp-guide-title':['Как составить запрос','How to write a prompt'],
 'pp-guide-tip':['Сначала проверьте результат и только затем используйте его. Не вставляйте секреты или личные данные без необходимости.','Verify the result before using it. Avoid entering secrets or personal data unnecessarily.']
 };
 const choice={
 role:[['general','Помощник','Assistant'],['engineer','Инженер-конструктор','Design engineer'],['developer','Программист','Developer'],['analyst','Аналитик','Analyst'],['editor','Редактор','Editor'],['teacher','Преподаватель','Teacher']],
 action:[['analyze','Анализ','Analyze'],['create','Разработка','Develop'],['explain','Объяснение','Explain'],['review','Проверка','Review'],['compare','Сравнение','Compare'],['translate','Перевод','Translate']],
 format:[['report','Структурированный отчёт','Structured report'],['table','Таблица','Table'],['steps','Пошаговая инструкция','Step-by-step guide'],['code','Программный код','Code'],['summary','Краткое резюме','Summary']],
 detail:[['short','Кратко','Concise'],['normal','Средне','Moderate'],['long','Подробно','Detailed']],
 language:[['auto','Как в запросе','Same as query'],['ru','Русский','Russian'],['en','Английский','English'],['be','Белорусский','Belarusian']]
 };
 const quick={
 short:['Ответь кратко.','Answer concisely.','Кратко','Concise'],
 check:['Проверь ошибки и допущения.','Check errors and assumptions.','Проверить','Check'],
 sources:['Если доступен поиск, приведи проверенные первоисточники; не выдумывай ссылки.','If search is available, provide verified primary sources; do not invent links.','Источники','Sources']
 };
 const quickSet=new Set();
 const all=()=>[...library,...getState().custom.map(p=>({id:p.id,category:'custom:'+p.category,title:{ru:p.title,en:p.title},body:{ru:p.body,en:p.body}})),...(getState().packs||[]).flatMap(pack=>pack.items.map(p=>({id:pack.id+'/'+p.id,category:pack.id,title:{ru:p.title,en:p.title},body:{ru:p.body,en:p.body}})))];
 const current=()=>all().find(p=>p.id===selected);
 function status(text){$('pp-status').textContent=text;}
 function option(select,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);return o;}
 function fillChoices(){
  for(const [key,items] of Object.entries(choice)){
   const el=$('pp-'+key),old=el.value;el.replaceChildren();for(const [id,ru,en] of items)option(el,id,tr(ru,en));if(items.some(i=>i[0]===old))el.value=old;
  }
 }
 function updateCategories(){
  const el=$('pp-category');el.replaceChildren();option(el,'',tr('Все категории','All categories'));
  for(const [id,ru,en] of categories)option(el,id,tr(ru,en));
  for(const c of new Set(getState().custom.map(p=>p.category)))option(el,'custom:'+c,c);
  for(const pack of getState().packs||[])option(el,pack.id,pack.name);
  if([...el.options].some(o=>o.value===category))el.value=category;else category='';
 }
 function updateList(){
  const state=getState(),items=searchLibrary(all(),lang(),$('pp-search').value,category,state.favorites,favoritesOnly),el=$('pp-list');
  el.replaceChildren();for(const item of items)option(el,item.id,item.title[lang()]);
  if(!items.some(p=>p.id===selected))selected=items[0]?.id||'';
  el.value=selected;
  const item=current(),custom=selected.startsWith('u-');
  $('pp-star').textContent=state.favorites.includes(selected)?tr('★ Убрать','★ Remove favorite'):tr('☆ В избранное','☆ Favorite');
  $('pp-star').disabled=!item;$('pp-edit').disabled=!item;$('pp-delete').disabled=!custom;
  $('pp-list-label').textContent=tr('Шаблоны','Templates')+' ('+items.length+')';
  updatePreview();
 }
 function rebuildTargets(){
  const el=$('pp-target'),old=[...el.selectedOptions].map(o=>o.dataset.identity);
  el.replaceChildren();getServices().forEach((s,i)=>{const o=option(el,String(i),s.name);o.dataset.identity=JSON.stringify([s.name,s.url]);o.selected=old.includes(o.dataset.identity);});
  if(!el.selectedOptions.length){const target=[...el.options].find(o=>o.textContent==='ChatGPT')||el.options[0];if(target)target.selected=true;}
 }
 function labelOf(key){return $('pp-'+key).selectedOptions[0]?.textContent||'';}
 function updatePreview(){
  const query=$('pp-query').value;
  let text='';
  if(mode==='library'&&current()){try{text=fillTemplate(current().body[lang()],query,lang());}catch{status(tr('Слишком длинный сформированный промпт. Сократите запрос.','Generated prompt is too long. Shorten the query.'));}}
  else if(mode==='builder'){
   text=[tr('Роль: ','Role: ')+labelOf('role'),tr('Действие: ','Action: ')+labelOf('action'),tr('Формат: ','Format: ')+labelOf('format'),tr('Детализация: ','Detail: ')+labelOf('detail'),tr('Язык ответа: ','Response language: ')+labelOf('language'),tr('Не выдумывай факты; обозначь недостающие данные.','Do not invent facts; identify missing inputs.'),'',tr('Задача: ','Task: ')+query].join('\n');
  }
  if(text)for(const id of quickSet)text+='\n'+tr(quick[id][0],quick[id][1]);
  if(text.length>30000){status(tr('Слишком длинный сформированный промпт.','Generated prompt is too long.'));text='';}
  $('pp-preview').value=text;
  $('pp-copy').disabled=!text;$('pp-send').disabled=!text||!$('pp-target').selectedOptions.length;
 }
 function switchMode(next){
  mode=next;
  for(const button of panel.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  for(const id of ['library','builder','guide','packs'])$('pp-'+id).hidden=mode!==id;
  $('pp-work').hidden=mode==='guide'||mode==='packs';
  if(mode==='packs'){
   if(!packPanel&&!packLoading)packLoading=import('./prompt-pack-panel.mjs').then(({createPackPanel})=>{packPanel=createPackPanel({root:$('pp-packs'),getState,normalize,persist,english,notify:status});}).catch(()=>status(tr('Не удалось открыть наборы.','Could not open packs.'))).finally(()=>{packLoading=null;});
   else packPanel?.refresh();
  }
  updatePreview();
 }
 function refresh(force=false){
  if(!opened&&!force)return;
  const state=getState(),next=JSON.stringify([lang(),state,getServices().map(s=>[s.name,s.url])]);
  if(!force&&next===signature)return;
  signature=next;
  for(const [id,[ru,en]] of Object.entries(strings))$(id).textContent=tr(ru,en);
  panel.setAttribute('aria-label',tr('Промпты','Prompts'));panel.querySelector('.pp-tabs').setAttribute('aria-label',tr('Режим','Mode'));
  $('pp-close').setAttribute('aria-label',tr('Закрыть','Close'));
  const modes={library:['Библиотека','Library'],builder:['Конструктор','Builder'],guide:['Гид','Guide'],packs:['Наборы','Packs']};
  for(const button of panel.querySelectorAll('[data-mode]'))button.textContent=tr(...modes[button.dataset.mode]);
  for(const button of panel.querySelectorAll('[data-quick]')){const k=button.dataset.quick;button.textContent=k==='clear'?tr('Сброс','Clear'):tr(quick[k][2],quick[k][3]);if(k!=='clear')button.setAttribute('aria-pressed',String(quickSet.has(k)));}
  $('pp-guide-steps').replaceChildren();
  for(const [ru,en] of [
   ['Сформулируйте цель и ожидаемый результат.','Define the goal and expected outcome.'],
   ['Добавьте контекст, исходные данные и ограничения.','Add context, input data and constraints.'],
   ['Выберите формат ответа и уровень детализации.','Choose the answer format and level of detail.'],
   ['Проверьте факты, расчёты и источники; уточните запрос при необходимости.','Verify facts, calculations and sources; refine the prompt if needed.']
  ]){const li=document.createElement('li');li.textContent=tr(ru,en);$('pp-guide-steps').append(li);}
  fillChoices();updateCategories();rebuildTargets();updateList();switchMode(mode);packPanel?.refresh();
 }
 function persist(next){
  try{save(next);refresh(true);return true;}catch{status(tr('Не удалось сохранить библиотеку.','Could not save library.'));return false;}
 }
 function showEditor(item){
  editing=item?.id?.startsWith('u-')?item.id:'';
  $('pp-name').value=item?.title?.[lang()]||'';
  $('pp-custom-cat').value=editing?getState().custom.find(p=>p.id===editing)?.category||'custom':'custom';
  $('pp-body').value=item?.body?.[lang()]||'{{query}}';
  $('pp-editor').hidden=false;$('pp-name').focus();
 }
 function closeEditor(){$('pp-editor').hidden=true;editing='';}
 $('pp-close').onclick=close;
 for(const b of panel.querySelectorAll('[data-mode]'))b.onclick=()=>switchMode(b.dataset.mode);
 $('pp-search').oninput=updateList;
 $('pp-category').onchange=()=>{category=$('pp-category').value;updateList();};
 $('pp-favorites').onchange=()=>{favoritesOnly=$('pp-favorites').checked;updateList();};
 $('pp-list').onchange=()=>{selected=$('pp-list').value;updateList();};
 $('pp-star').onclick=()=>{if(!selected)return;const s=getState();persist({...s,favorites:s.favorites.includes(selected)?s.favorites.filter(id=>id!==selected):[...s.favorites,selected]});};
 $('pp-add').onclick=()=>showEditor(null);
 $('pp-edit').onclick=()=>showEditor(current());
 $('pp-cancel').onclick=closeEditor;
 $('pp-save').onclick=()=>{
  const state=getState(),id=editing||'u-'+crypto.randomUUID();
  if(editing&&!state.custom.some(p=>p.id===editing)){status(tr('Шаблон изменён в другой вкладке.','Template changed in another tab.'));return;}
  const item={id,title:$('pp-name').value.trim(),category:$('pp-custom-cat').value.trim()||'custom',body:$('pp-body').value};
  const items=editing?state.custom.map(p=>p.id===id?item:p):[...state.custom,item];
  const next=normalize({...state,custom:items});
  if(next.custom.length!==items.length||!next.custom.some(p=>p.id===id)){status(tr('Заполните название и текст. Лимит: 100 шаблонов.','Enter a name and text. Limit: 100 templates.'));return;}
  selected=id;category='';favoritesOnly=false;$('pp-search').value='';$('pp-favorites').checked=false;
  if(persist(next))closeEditor();
 };
 $('pp-delete').onclick=()=>{if(!selected.startsWith('u-')||!confirm(tr('Удалить собственный шаблон?','Delete custom template?')))return;const s=getState();if(persist({...s,custom:s.custom.filter(p=>p.id!==selected),favorites:s.favorites.filter(id=>id!==selected)}))closeEditor();};
 $('pp-export').onclick=()=>{const u=URL.createObjectURL(new Blob([encodeCollection(getState())],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='ai-search-prompts.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 $('pp-import').onclick=()=>$('pp-file').click();
 $('pp-file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>collectionLimit)throw Error('size');const state=decodeCollection(await f.text(),normalize);if(confirm(tr('Заменить собственные шаблоны, наборы и избранное?','Replace custom templates, packs and favorites?')))if(persist(state))closeEditor();}
  catch{status(tr('Некорректная библиотека промптов.','Invalid prompt collection.'));}
 };
 $('pp-query').oninput=updatePreview;
 $('pp-use').onclick=()=>{$('pp-query').value=getQuery().slice(0,16000);updatePreview();};
 for(const key of Object.keys(choice))$('pp-'+key).onchange=updatePreview;
 $('pp-target').onchange=updatePreview;
 for(const b of panel.querySelectorAll('[data-quick]'))b.onclick=()=>{const k=b.dataset.quick;if(k==='clear')quickSet.clear();else if(quickSet.has(k))quickSet.delete(k);else quickSet.add(k);for(const q of panel.querySelectorAll('[data-quick]:not([data-quick="clear"])'))q.setAttribute('aria-pressed',String(quickSet.has(q.dataset.quick)));updatePreview();};
 $('pp-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('pp-preview').value);status(tr('Промпт скопирован.','Prompt copied.'));}catch{status(tr('Не удалось скопировать.','Could not copy.'));}};
 $('pp-send').onclick=async()=>{
  const button=$('pp-send');button.disabled=true;
  let openedCount=0;
  try{
   const services=getServices(),targets=[...$('pp-target').selectedOptions].map(o=>services[Number(o.value)]).filter(Boolean);
   if(targets.length>maxTargets)throw Error('limit');const text=$('pp-preview').value,plan=planDispatch(targets,text);
   if(plan.some(p=>p.clipboard))await navigator.clipboard.writeText(text);
   for(const p of plan){await browser.tabs.create({url:p.url});openedCount++;}
   status(plan.some(p=>p.clipboard)?tr('Сервисы открыты. Вставьте скопированный промпт там, где он не передан напрямую.','Services opened. Paste the copied prompt where it was not passed directly.'):tr('Сервисы открыты.','Services opened.'));
  }catch{status(tr('Не удалось открыть выбранные сервисы (открыто: ','Could not open selected services (opened: ')+openedCount+').');}
  finally{updatePreview();}
 };
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
 function close(){if(!opened)return;opened=false;panel.hidden=true;toggle.setAttribute('aria-expanded','false');document.body.classList.remove('prompt-open');toggle.focus();}
 function open(){opened=true;panel.hidden=false;toggle.setAttribute('aria-expanded','true');document.body.classList.add('prompt-open');if(!$('pp-query').value)$('pp-query').value=getQuery().slice(0,16000);refresh(true);$('pp-close').focus();}
 return {toggle(){opened?close():open();},close,refresh};
}
