// Loaded only when the user explicitly opens the workspace manager.
export function createWorkspaceManager({root,getState,save,capture,apply,english,limits,safeLink,validName,exportProfile,importProfile,profileLimit}){
 const tr=(ru,en)=>english()?en:ru,$=id=>root.querySelector('#'+id);
 let selectedProfile='',selectedLink='',signature='';
 root.innerHTML=`
 <label><span id="ws-enabled-label"></span><input id="ws-enabled" type="checkbox"></label>
 <div class="ws-section"><h4 id="ws-profiles-title"></h4>
 <label for="ws-profiles" id="ws-profile-label"></label><select id="ws-profiles"></select>
 <label for="ws-profile-name" id="ws-profile-name-label"></label><input id="ws-profile-name" maxlength="60" autocomplete="off">
 <div class="ws-actions"><button type="button" id="ws-profile-save"></button><button type="button" id="ws-profile-apply"></button><button type="button" id="ws-profile-rename"></button><button type="button" id="ws-profile-update"></button><button type="button" id="ws-profile-remove"></button></div>
 <div class="ws-actions"><button type="button" id="ws-profile-export"></button><button type="button" id="ws-profile-import"></button><input id="ws-profile-file" type="file" accept=".json,application/json" hidden></div><p id="ws-profile-help" class="ws-help"></p></div>
 <div class="ws-section"><h4 id="ws-links-title"></h4>
 <label for="ws-links" id="ws-link-label"></label><select id="ws-links"></select>
 <label for="ws-link-name" id="ws-link-name-label"></label><input id="ws-link-name" maxlength="60" autocomplete="off">
 <label for="ws-link-url" id="ws-link-url-label"></label><input id="ws-link-url" type="url" maxlength="2000" placeholder="https://example.com">
 <div class="ws-actions"><button type="button" id="ws-link-add"></button><button type="button" id="ws-link-edit"></button><button type="button" id="ws-link-up"></button><button type="button" id="ws-link-down"></button><button type="button" id="ws-link-remove"></button></div>
 <p id="ws-link-help" class="ws-help"></p></div>
 <p id="ws-status" role="status" aria-live="polite"></p>`;
 const labels={
 'ws-enabled-label':['Показывать рабочее пространство на новой вкладке','Show workspace on new tab'],
 'ws-profiles-title':['Профили','Profiles'],'ws-profile-label':['Сохранённые профили','Saved profiles'],'ws-profile-name-label':['Название профиля','Profile name'],
 'ws-profile-save':['Сохранить текущий','Save current'],'ws-profile-apply':['Применить','Apply'],'ws-profile-rename':['Переименовать','Rename'],'ws-profile-update':['Обновить','Update'],'ws-profile-remove':['Удалить','Delete'],
 'ws-profile-export':['Экспорт профиля','Export profile'],'ws-profile-import':['Импорт профиля','Import profile'],
 'ws-profile-help':['Профили сохраняют оформление и видимость сервисов. Обои, промпты и сами пользовательские сервисы не заменяются.','Profiles save appearance and service visibility. Wallpapers, prompts and custom services themselves are not replaced.'],
 'ws-links-title':['Быстрые ссылки','Quick links'],'ws-link-label':['Сохранённые ссылки','Saved links'],'ws-link-name-label':['Название ссылки','Link name'],'ws-link-url-label':['Адрес (HTTP/HTTPS)','Address (HTTP/HTTPS)'],
 'ws-link-add':['Добавить','Add'],'ws-link-edit':['Сохранить изменения','Save changes'],'ws-link-up':['Вверх','Move up'],'ws-link-down':['Вниз','Move down'],'ws-link-remove':['Удалить','Delete'],
 'ws-link-help':['Ссылки открываются только по нажатию. Иконки сайтов не загружаются.','Links open only when clicked. No website icons are fetched.']
 };
 function status(ru,en){$('ws-status').textContent=tr(ru,en);}
 function update(next){if(!save(next)){status('Не удалось сохранить.','Could not save.');return false;}refresh(true);status('Сохранено.','Saved.');return true;}
 function fill(select,items,selected){
  select.replaceChildren();const blank=document.createElement('option');blank.value='';blank.textContent=tr('Выберите…','Choose…');select.append(blank);
  for(const item of items){const option=document.createElement('option');option.value=item.id;option.textContent=item.name;select.append(option);}select.value=items.some(i=>i.id===selected)?selected:'';
 }
 function stateCopy(){return structuredClone(getState());}
 function refresh(force=false){
  if(root.hidden&&!force)return;
  const state=getState(),next=JSON.stringify([english(),state]);if(!force&&next===signature)return;signature=next;
  for(const [id,pair] of Object.entries(labels))$(id).textContent=tr(...pair);
  $('ws-enabled').checked=state.enabled;
  fill($('ws-profiles'),state.profiles,selectedProfile);fill($('ws-links'),state.links,selectedLink);
  selectedProfile=$('ws-profiles').value;selectedLink=$('ws-links').value;
  for(const id of ['ws-profile-apply','ws-profile-rename','ws-profile-update','ws-profile-remove','ws-profile-export'])$(id).disabled=!selectedProfile;
  for(const id of ['ws-link-edit','ws-link-remove'])$(id).disabled=!selectedLink;
  const pos=state.links.findIndex(l=>l.id===selectedLink);$('ws-link-up').disabled=pos<=0;$('ws-link-down').disabled=pos<0||pos===state.links.length-1;
  $('ws-profile-save').disabled=state.profiles.length>=limits.profiles;$('ws-profile-import').disabled=state.profiles.length>=limits.profiles;$('ws-link-add').disabled=state.links.length>=limits.links;
 }
 $('ws-enabled').onchange=()=>{const next=stateCopy();next.enabled=$('ws-enabled').checked;if(!update(next))$('ws-enabled').checked=getState().enabled;};
 $('ws-profiles').onchange=()=>{selectedProfile=$('ws-profiles').value;$('ws-profile-name').value=getState().profiles.find(p=>p.id===selectedProfile)?.name||'';refresh(true);};
 $('ws-links').onchange=()=>{selectedLink=$('ws-links').value;const link=getState().links.find(l=>l.id===selectedLink);$('ws-link-name').value=link?.name||'';$('ws-link-url').value=link?.url||'';refresh(true);};
 $('ws-profile-save').onclick=()=>{const name=validName($('ws-profile-name').value),next=stateCopy();if(!name||next.profiles.length>=limits.profiles){status('Введите название; лимит профилей — 8.','Enter a name; limit is 8 profiles.');return;}const id=crypto.randomUUID(),profile=capture(id,name);if(!profile){status('Профиль превышает допустимый размер.','Profile exceeds the size limit.');return;}next.profiles.push(profile);next.enabled=true;selectedProfile=id;update(next);};
 $('ws-profile-apply').onclick=()=>{if(apply(selectedProfile)){refresh(true);status('Профиль применён.','Profile applied.');}else status('Не удалось применить профиль.','Could not apply profile.');};
 $('ws-profile-rename').onclick=()=>{const next=stateCopy(),p=next.profiles.find(p=>p.id===selectedProfile),name=validName($('ws-profile-name').value);if(!p||!name){status('Введите название.','Enter a name.');return;}p.name=name;update(next);};
 $('ws-profile-update').onclick=()=>{const next=stateCopy(),i=next.profiles.findIndex(p=>p.id===selectedProfile);if(i<0||!confirm(tr('Заменить сохранённое оформление текущим?','Replace saved appearance with the current one?')))return;const p=capture(selectedProfile,next.profiles[i].name);if(p){next.profiles[i]=p;update(next);}};
 $('ws-profile-remove').onclick=()=>{if(!selectedProfile||!confirm(tr('Удалить профиль?','Delete profile?')))return;const next=stateCopy();next.profiles=next.profiles.filter(p=>p.id!==selectedProfile);selectedProfile='';if(update(next))$('ws-profile-name').value='';};
 $('ws-profile-export').onclick=()=>{
  const p=getState().profiles.find(p=>p.id===selectedProfile);if(!p)return;
  try{const data=exportProfile(p),url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ai-search-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Профиль экспортирован. Файл может содержать URL собственных сервисов.','Profile exported. The file may contain custom service URLs.');}catch{status('Не удалось экспортировать профиль.','Could not export profile.');}
 };
 $('ws-profile-import').onclick=()=>$('ws-profile-file').click();
 $('ws-profile-file').onchange=async()=>{
  const input=$('ws-profile-file'),file=input.files[0];input.value='';if(!file)return;
  try{
   if(file.size>profileLimit)throw Error('size');const text=await file.text();
   if(root.hidden)return;const next=stateCopy(),p=importProfile(text,next,crypto.randomUUID());
   if(!confirm(tr('Добавить профиль «'+p.name+'»? Текущие профили не заменяются.','Add profile "'+p.name+'"? Existing profiles will not be replaced.')))return;
   next.profiles.push(p);next.enabled=true;selectedProfile=p.id;if(update(next))$('ws-profile-name').value=p.name;
  }catch{status('Некорректный файл или превышен лимит профилей.','Invalid file or profile limit exceeded.');}
 };
 function readLink(){const name=validName($('ws-link-name').value),url=safeLink($('ws-link-url').value);if(!name||!url){status('Введите название и корректный HTTP/HTTPS-адрес.','Enter a name and a valid HTTP/HTTPS URL.');return null;}return {name,url};}
 $('ws-link-add').onclick=()=>{const link=readLink(),next=stateCopy();if(!link||next.links.length>=limits.links)return;selectedLink=crypto.randomUUID();next.links.push({id:selectedLink,...link});next.enabled=true;update(next);};
 $('ws-link-edit').onclick=()=>{const link=readLink(),next=stateCopy(),i=next.links.findIndex(l=>l.id===selectedLink);if(link&&i>=0){next.links[i]={id:selectedLink,...link};update(next);}};
 function move(d){const next=stateCopy(),i=next.links.findIndex(l=>l.id===selectedLink);if(i<0||i+d<0||i+d>=next.links.length)return;[next.links[i],next.links[i+d]]=[next.links[i+d],next.links[i]];update(next);}
 $('ws-link-up').onclick=()=>move(-1);$('ws-link-down').onclick=()=>move(1);
 $('ws-link-remove').onclick=()=>{if(!selectedLink||!confirm(tr('Удалить ссылку?','Delete link?')))return;const next=stateCopy();next.links=next.links.filter(l=>l.id!==selectedLink);selectedLink='';if(update(next)){$('ws-link-name').value='';$('ws-link-url').value='';}};
 refresh(true);return {refresh};
}
