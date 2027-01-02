const appStartedAt=performance.now();let appReadyAt=null;
let commandPalette=null,commandLoad=null;
let promptPanel=null,promptLoad=null,workspaceManager=null,workspaceLoad=null,workspaceGeneration=0;
const key='dual-search-background',settingsKey='dual-search-settings',logoKey='dual-search-custom-logo',revisionKey='dual-search-wallpaper-revision';let currentBackground='';function show(data){currentBackground=data||'';document.documentElement.style.setProperty('--wallpaper-image',data?`url("${data}")`:'linear-gradient(170deg,#403047,#b65468 52%,#efa04c)');}try{show(localStorage.getItem(key))}catch(e){}document.getElementById('file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(!imageTypes.includes(f.type)||f.size>20*1024*1024)throw Error('image');await validateImageBlob(f);const data=await fileData(f);await enqueueWallpaper(async()=>{clearWallpaperSelection();show(data);prefs.backgroundMode='image';savePrefs();scheduleWallpaper();try{localStorage.setItem(key,data)}catch{alert(tr('Фон установлен до закрытия вкладки: файл слишком большой для сохранения.'));}await renderGallery();});}catch{alert(tr('Недопустимый формат или размер изображения'));}});document.getElementById('reset').addEventListener('click',()=>enqueueWallpaper(async()=>{await collection([]);localStorage.removeItem(key);clearWallpaperSelection();show('');prefs.backgroundMode='image';prefs.rotate=false;prefs.wallpaperTimer=false;savePrefs();scheduleWallpaper();await renderGallery();}));

let prefs=structuredClone(defaults);
try{const s=JSON.parse(localStorage.getItem('dual-search-settings'));if(s)prefs=normalize(s);}catch{}
const main=document.querySelector('main'),status=document.getElementById('status');let forms=[],names=[],original=[];
function build(){for(const f of main.querySelectorAll('form'))f.remove();const fragment=document.createDocumentFragment(),all=[...catalog,...prefs.custom];names=all.map(s=>s.name);forms=all.map((s,i)=>{const f=document.createElement('form');const icon=document.createElement(s.icon?'img':'span');icon.className='service-icon';if(s.icon&&['openai','grok','phind'].includes(s.icon.split('/').pop().replace('.svg','')))icon.classList.add('mono-brand');if(s.icon){icon.alt='';}else{icon.classList.add('letter-icon');icon.textContent=s.name.slice(0,2);}const q=document.createElement('input');q.name='q';q.required=true;q.placeholder='Запрос: '+s.name;q.setAttribute('aria-label',q.placeholder);const b=document.createElement('button');b.textContent='↵';b.setAttribute('aria-label','Открыть '+s.name);f.append(icon,q,b);f.style.setProperty('--glow-colors',`hsl(${i*47%360} 85% 65%),#a78bfa,hsl(${i*47%360} 85% 65%)`);f.onsubmit=async e=>{e.preventDefault();const text=q.value.trim();if(!text)return;let url=s.url;if(s.direct)url=url.replace('%s',encodeURIComponent(text));else{try{await navigator.clipboard.writeText(text);}catch{status.textContent=tr('Не удалось скопировать запрос');q.select();return;}}const mode=prefs.openModes[i]||'default';if(mode==='new'||(mode==='default'&&(prefs.newTab||!s.direct)))await browser.tabs.create({url});else location.href=url;};fragment.append(f);return f;});main.insertBefore(fragment,status);original=forms.map(f=>f.elements.q.placeholder);}
const translations={"Новая вкладка":"New tab","Персонализация":"Customize","⚙ Персонализация":"⚙ Customize","Фон":"Background","Сбросить фон":"Reset background","Закрыть":"Close","Разделы настроек":"Settings sections","Поисковые системы":"Search services","Внешний вид":"Appearance","Логотипы":"Logos","Анимации":"Animations","Фон и обои":"Background and wallpapers","Общие настройки":"General settings","Резервное копирование":"Backup","О расширении":"About","Поисковые системы и порядок":"Services and order","Восстановить стандартный порядок":"Restore default order","Свой сервис":"Custom service","Название":"Name","Добавить":"Add","Готовый стиль":"Preset","Выберите стиль":"Select preset","Применить стиль":"Apply preset","Высота поля":"Field height","Размер шрифта":"Font size","Цвет текста":"Text color","Автоматический цвет текста":"Automatic text color","Размытие поля":"Field blur","Отступ сверху, %":"Top offset, %","Прозрачность полей":"Field opacity","Ширина полей":"Field width","Режим":"Layout","Вертикальный":"Vertical","Две колонки":"Two columns","Компактный":"Compact","Тема":"Theme","Авто":"Auto","Светлая":"Light","Тёмная":"Dark","Интервал":"Spacing","Скругление":"Corner radius","Размер логотипа":"Logo size","Логотип Firefox":"Firefox logo","Надпись Firefox":"Firefox wordmark","Вариант логотипа":"Logo mode","Монохромный":"Monochrome","Свой логотип":"Custom logo","Загрузить логотип":"Upload logo","Удалить свой логотип":"Remove custom logo","Иконки сервисов":"Service icons","Цветные":"Color","Монохромные":"Monochrome","Размер иконок":"Icon size","Период анимации, с":"Animation period, s","Толщина границы":"Border width","Интенсивность свечения":"Glow intensity","Только активное поле":"Active field only","Печатание подсказок":"Typing hints","Направление градиента, °":"Gradient angle, °","Порядок смены":"Rotation order","Случайный":"Random","Последовательный":"Sequential","Смена по таймеру":"Timed rotation","Интервал, минут":"Interval, minutes","Следующие обои":"Next wallpaper","Тип фона":"Background type","Обои / стандартный фон":"Wallpaper / default","Однотонный":"Solid","Градиент":"Gradient","Цвет 1":"Color 1","Цвет 2":"Color 2","Масштаб":"Fit","Положение по горизонтали":"Horizontal position","Положение по вертикали":"Vertical position","Яркость":"Brightness","Затемнение":"Dimming","Размытие фона":"Background blur","Смена обоев при новой вкладке":"Rotate on new tab","Добавить обои":"Add wallpapers","Автофокус первого видимого поля":"Autofocus first visible field","Горячие клавиши Alt+1…9, Alt+S":"Shortcuts Alt+1…9, Alt+S","Результаты в новой вкладке":"Results in new tab","Полная резервная копия":"Full backup","Экспорт с обоями и логотипом":"Export with wallpapers and logo","Восстановление":"Restore","Настройки JSON":"JSON settings","Экспорт":"Export","Импорт":"Import","Сбросить настройки":"Reset settings","Независимое расширение для Firefox.":"Independent Firefox extension.","По умолчанию":"Default","Текущая":"Current","Новая":"New","Удалить":"Delete","Коллекция пуста.":"Collection is empty.","Коллекция обоев":"Wallpaper collection"};
Object.assign(translations,{'Не удалось открыть галерею':'Could not open gallery','Недопустимый формат или размер изображения':'Unsupported image format or size','Не удалось сохранить настройки':'Could not save settings','Не удалось скопировать запрос':'Could not copy query','Некорректный файл настроек':'Invalid settings file','Некорректная или слишком большая резервная копия':'Invalid or oversized backup','Резервная копия восстановлена':'Backup restored','Не удалось выполнить операцию с обоями.':'Wallpaper operation failed.','Максимум 100 пользовательских сервисов':'Maximum 100 custom services','Введите название и HTTP(S) URL':'Enter a name and HTTP(S) URL','Заменить текущие настройки, логотип и коллекцию обоев?':'Replace current settings, logo and wallpaper collection?'});Object.assign(translations,{"Цвет анимации":"Animation color","Анимация":"Animation","Открытие":"Open mode","Сброс цвета":"Reset color","Редактировать сервис":"Edit service","Удалить сервис":"Delete service","Загрузить иконку":"Upload icon","Удалить иконку":"Remove icon","Название сервиса":"Service name","URL сервиса (%s — запрос)":"Service URL (%s — query)","Некорректное название или URL":"Invalid name or URL","Не удалось загрузить иконку":"Could not upload icon","Не удалось загрузить логотип. Используйте PNG, WebP или SVG до 2 МБ.":"Could not upload logo. Use PNG, WebP or SVG up to 2 MB.","Фон установлен до закрытия вкладки: файл слишком большой для сохранения.":"Background is temporary: the file is too large to save."});Object.assign(translations,{'Язык / Language':'Language','Растянуть':'Stretch','Заполнить':'Cover','Вместить':'Contain'});
function english(){return prefs.language==='en'||(prefs.language==='auto'&&!navigator.language.toLowerCase().startsWith('ru'));}
function tr(s){return english()&&Object.hasOwn(translations,s)?translations[s]:s;}
Object.assign(translations,{'Переместить вверх':'Move up','Переместить вниз':'Move down'});
Object.assign(translations,{'Промпты':'Prompts','Панель промптов':'Prompt panel','Не удалось открыть панель промптов':'Could not open prompt panel'});
Object.assign(translations,{'Поиск настроек':'Search settings','Найти настройку':'Find a setting','Результаты поиска':'Search results','Ничего не найдено':'No matches','Настройки сохранены':'Settings saved','Стиль и тема':'Style and theme','Предпросмотр':'Preview','Компоновка':'Layout','Поля поиска':'Search fields','Заголовок':'Header','Основные':'General','Эффекты':'Effects','Оформление фона':'Background appearance','Галерея обоев':'Wallpaper gallery','Смена обоев':'Wallpaper rotation','Язык':'Language','Рабочий процесс':'Workflow','Сброс':'Reset','Сбросить настройки, собственные сервисы, промпты и подключённые наборы? Обои и сохранённый логотип не удаляются.':'Reset settings, custom services, prompts and installed packs? Stored wallpapers and logo are not deleted.'});
Object.assign(translations,{'Рабочее пространство':'Workspace','Профили и быстрые ссылки':'Profiles and quick links','Диагностика производительности':'Performance diagnostics','Проверить обновления':'Check for updates','Копировать отчёт':'Copy report','Горячие клавиши Alt+1…9, Alt+S/W/P':'Keyboard shortcuts Alt+1…9, Alt+S/W/P','Сбросить настройки, собственные сервисы, промпты, наборы, профили и быстрые ссылки? Обои и сохранённый логотип не удаляются.':'Reset settings, custom services, prompts, packs, profiles and quick links? Wallpapers and the saved logo are not removed.'});
Object.assign(translations,{'Команды':'Commands','Найти сервис':'Find service','Горячие клавиши Alt+1…9, Alt+S/W/P/K, Ctrl+K':'Keyboard shortcuts Alt+1…9, Alt+S/W/P/K, Ctrl+K'});
const staticText=[],staticAttrs=[];
function captureText(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=walker.nextNode()){if(n.parentElement.closest('script,style,main form,#picker,#status,#serviceSettings,#wallpaperGallery,#wallpaperInterval'))continue;const t=n.nodeValue.trim();if(Object.hasOwn(translations,t))staticText.push([n,n.nodeValue,t]);}
 for(const el of document.querySelectorAll('[aria-label],[placeholder],[title]')){if(el.closest('main form,#picker,#serviceSettings,#wallpaperGallery'))continue;for(const attr of ['aria-label','placeholder','title']){const t=el.getAttribute(attr);if(t&&Object.hasOwn(translations,t))staticAttrs.push([el,attr,t]);}}
}
let localizedLanguage,localizedForms;
function localize(){
 const en=english();if(localizedLanguage===en&&localizedForms===forms)return;const languageChanged=localizedLanguage!==en;localizedLanguage=en;localizedForms=forms;document.documentElement.lang=en?'en':'ru';document.title=tr('Новая вкладка');document.getElementById('wallpaperGallery').setAttribute('aria-label',tr('Коллекция обоев'));
 if(languageChanged)for(const [node,originalText,t] of staticText){const value=originalText.replace(t,tr(t));if(node.nodeValue!==value)node.nodeValue=value;}
 if(languageChanged)for(const [el,attr,t] of staticAttrs){const value=tr(t);if(el.getAttribute(attr)!==value)el.setAttribute(attr,value);}
 forms.forEach((f,i)=>{const label=(en?'Search: ':'Запрос: ')+names[i];if(original[i]!==label){original[i]=label;f.elements.q.placeholder=label;animatedFields?.delete(f.elements.q);}f.elements.q.setAttribute('aria-label',label);f.querySelector('button').setAttribute('aria-label',(en?'Open ':'Открыть ')+names[i]);});
}

build();
captureText();
const dialog=document.getElementById('settings');
const list=document.getElementById('serviceSettings'),serviceFilter=document.getElementById('serviceFilter'),paletteRoot=document.getElementById('commandPalette');
let draggedService=null;
const settingsNav=document.getElementById('settingsNav'),settingsContent=document.getElementById('settingsContent'),settingsSearch=document.getElementById('settingsSearch');
let activeSettingsSection='services';
const settingEntries=[];
for(const section of dialog.querySelectorAll('[data-panel]')){
 const name=section.dataset.panel,heading=section.querySelector('h3');
 const sectionName=heading.textContent.trim();
 for(const node of section.querySelectorAll('h3,h4,label,button,input[aria-label]')){
  if(node.hidden||node.closest('#serviceSettings,#wallpaperGallery'))continue;
  const original=node.getAttribute('aria-label')||Array.from(node.childNodes).filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' ').trim();
  if(!original)continue;
  const options=Array.from(node.querySelectorAll('option')).map(o=>o.textContent.trim()).flatMap(v=>[v,translations[v]||v]).join(' ');
  settingEntries.push({node,section:name,sectionName,original,translated:translations[original]||original,options});
 }
}
function settingsSectionVisible(id){return dialog.open&&!document.getElementById('settings-'+id).hidden;}
function updateSettingReadouts(){
 for(const output of dialog.querySelectorAll('output[data-range]')){
  const input=document.getElementById(output.dataset.range);
  output.textContent=formatSettingValue(input.id,input.value,english());
 }
 const preview=document.getElementById('settingsPreview');
 preview.dataset.layout=prefs.layout;preview.dataset.surface=prefs.fieldSurface;
 if(prefs.textColor)preview.style.setProperty('--preview-text',prefs.textColor);else preview.style.removeProperty('--preview-text');
}
function setSettingsStatus(text){document.getElementById('settingsSaveStatus').textContent=text;}

let workspaceBarSignature='';
function renderWorkspaceBar(){
 const bar=document.getElementById('workspaceBar'),state=prefs.workspace;
 const visible=state.enabled&&(state.profiles.length||state.links.length);
 bar.hidden=!visible;
 const signature=visible?JSON.stringify([english(),state.profiles.map(p=>[p.id,p.name]),state.links]):'';
 if(signature===workspaceBarSignature)return;workspaceBarSignature=signature;bar.replaceChildren();
 if(!visible)return;
 const fragment=document.createDocumentFragment();
 if(state.profiles.length){
  const select=document.createElement('select'),blank=document.createElement('option');
  blank.value='';blank.textContent=english()?'Profiles…':'Профили…';select.setAttribute('aria-label',blank.textContent);select.append(blank);
  for(const p of state.profiles){const option=document.createElement('option');option.value=p.id;option.textContent=p.name;select.append(option);}
  select.onchange=()=>{const id=select.value;select.value='';if(id&&!activateWorkspaceProfile(id))status.textContent=tr('Не удалось сохранить настройки');};fragment.append(select);
 }
 for(const l of state.links){
  const button=document.createElement('button');button.type='button';button.textContent=l.name;button.title=l.url;
  button.onclick=async()=>{try{await browser.tabs.create({url:l.url});}catch{status.textContent=english()?'Could not open link.':'Не удалось открыть ссылку.';}};fragment.append(button);
 }
 bar.append(fragment);
}
function commitWorkspacePrefs(next){
 try{localStorage.setItem(settingsKey,JSON.stringify(next));}catch{setSettingsStatus(tr('Не удалось сохранить настройки'));return false;}
 prefs=next;applyPrefs();if(dialog.open)setSettingsStatus(tr('Настройки сохранены'));return true;
}
function saveWorkspaceState(state){
 const normalized=normalizeWorkspaceState(state);
 if(normalized.profiles.length!==state.profiles.length||normalized.links.length!==state.links.length)return false;
 return commitWorkspacePrefs({...prefs,workspace:normalized});
}
function activateWorkspaceProfile(id){
 const profile=prefs.workspace.profiles.find(p=>p.id===id);if(!profile)return false;
 const next=applyWorkspaceProfile(prefs,profile);return next?commitWorkspacePrefs(next):false;
}
function hideWorkspaceManager(){
 workspaceGeneration++;const root=document.getElementById('workspaceTools');root.hidden=true;
 document.getElementById('openWorkspace').setAttribute('aria-expanded','false');
}
async function openWorkspaceManager(){
 const root=document.getElementById('workspaceTools'),button=document.getElementById('openWorkspace');
 if(!root.hidden){hideWorkspaceManager();return;}
 const generation=++workspaceGeneration;
 try{
  if(!workspaceManager){
   if(!workspaceLoad)workspaceLoad=import('./workspace.mjs').then(({createWorkspaceManager})=>createWorkspaceManager({root,getState:()=>prefs.workspace,save:saveWorkspaceState,capture:(id,name)=>captureWorkspaceProfile(prefs,id,name),apply:activateWorkspaceProfile,english,limits:workspaceLimits,safeLink:safeQuickLink,validName:workspaceName,exportProfile:exportPortableProfile,importProfile:importPortableProfile,profileLimit:portableProfileLimit})).finally(()=>{workspaceLoad=null;});
   workspaceManager=await workspaceLoad;
  }
  if(generation!==workspaceGeneration||!settingsSectionVisible('general'))return;
  root.hidden=false;button.setAttribute('aria-expanded','true');workspaceManager.refresh(true);
 }catch{setSettingsStatus(english()?'Could not open workspace manager.':'Не удалось открыть рабочее пространство.');}
}
let pickerSignature='';
function applyPrefs(){
 const visible=prefs.order.filter(i=>!prefs.hidden.includes(i));if(!visible.includes(prefs.selected))prefs.selected=visible[0];
 const currentOrder=Array.from(main.querySelectorAll('form'));const reorder=prefs.order.some((i,pos)=>currentOrder[pos]!==forms[i]);for(const i of prefs.order){const f=forms[i];f.hidden=prefs.hidden.includes(i)||(prefs.layout==='compact'&&i!==prefs.selected);if(reorder)main.insertBefore(f,status);}
 main.dataset.layout=prefs.layout;main.dataset.surface=prefs.fieldSurface;const monoFiles=['google-brand','google','deepseek','openai','gemini','claude','grok','perplexity','copilot','mistral','qwen','kimi','meta','poe','huggingface',null,'phind',null,'bing','brave'];forms.forEach((f,i)=>{const img=f.querySelector('img.service-icon');if(img&&!f.hidden){const file=monoFiles[i],service=i<catalog.length?catalog[i]:prefs.custom[i-catalog.length];const src=i<catalog.length&&prefs.iconMode==='mono'&&file?'assets/logos/'+file+'.svg':service.icon;if(img.getAttribute('src')!==src)img.src=src;}});for(const [k,v] of Object.entries({'field-height':prefs.fieldHeight+'px','field-font':prefs.fontSize+'px','field-blur':prefs.fieldBlur+'px','top-offset':prefs.topOffset+'vh'}))document.documentElement.style.setProperty('--'+k,v);if(prefs.textColor)main.style.setProperty('--custom-text',prefs.textColor);else main.style.removeProperty('--custom-text');main.classList.toggle('custom-text',!!prefs.textColor);main.classList.toggle('all-glow',!prefs.activeOnly);for(const [k,v] of Object.entries({'glow-speed':prefs.glowSpeed+'s','glow-width':prefs.glowWidth+'px','glow-intensity':prefs.glowIntensity/100}))document.documentElement.style.setProperty('--'+k,v);forms.forEach((f,i)=>f.classList.toggle('service-no-motion',prefs.disabledMotion.includes(i)));main.dataset.icons=prefs.iconMode;document.documentElement.style.setProperty('--service-icon-size',prefs.iconSize+'px');forms.forEach((f,i)=>{const c=prefs.glowColors[i];f.style.setProperty('--glow-colors',c?`${c},#ffffff,${c}`:`hsl(${i*47%360} 85% 65%),#a78bfa,hsl(${i*47%360} 85% 65%)`);});document.body.dataset.theme=prefs.theme;document.querySelector('h1').hidden=!prefs.showLogo&&!prefs.showLogoText;document.getElementById('firefoxName').hidden=!prefs.showLogoText;const logo=document.getElementById('headerLogo');logo.hidden=!prefs.showLogo;if(!logo.hidden){const src=prefs.logoMode==='custom'?(localStorage.getItem(logoKey)||'assets/logos/firefox.svg'):'assets/logos/firefox.svg';if(logo.getAttribute('src')!==src)logo.src=src;}logo.classList.toggle('header-mono',prefs.logoMode==='mono');
 const picker=document.getElementById('picker');picker.hidden=prefs.layout!=='compact';const signature=picker.hidden?'':JSON.stringify([prefs.selected,visible.map(i=>[i,names[i]])]);if(signature!==pickerSignature){pickerSignature=signature;picker.replaceChildren();if(!picker.hidden){const fragment=document.createDocumentFragment();for(const i of visible){const b=document.createElement('button');b.textContent=names[i];b.disabled=i===prefs.selected;b.onclick=()=>{prefs.selected=i;savePrefs();};fragment.append(b);}picker.append(fragment);}}
 for(const [k,v] of Object.entries({ 'field-opacity':prefs.opacity/100,'logo-size':prefs.logoSize+'px',blur:prefs.blur+'px',width:prefs.width+'px',spacing:prefs.spacing+'px',radius:prefs.radius+'px'}))document.documentElement.style.setProperty('--'+k,v);
 document.body.classList.toggle('no-motion',!prefs.motion);const root=document.documentElement;root.dataset.backgroundMode=prefs.backgroundMode;for(const [k,v] of Object.entries({'gradient-angle':prefs.gradientAngle+'deg','bg-color':prefs.backgroundColor,'bg-color2':prefs.backgroundColor2,'bg-fit':prefs.backgroundFit==='stretch'?'100% 100%':prefs.backgroundFit,'bg-position':prefs.backgroundX+'% '+prefs.backgroundY+'%','bg-brightness':prefs.backgroundBrightness/100,'bg-dim':prefs.backgroundDim/100}))root.style.setProperty('--'+k,v);
 localize();if(dialog.open){syncSettingsControls();if(settingsSectionVisible('services'))renderServiceSettings();if(settingsSearch.value.trim())renderSettingsSearch();}document.getElementById('promptToggle').hidden=!prefs.promptEnabled;if(!prefs.promptEnabled)promptPanel?.close();promptPanel?.refresh();renderWorkspaceBar();if(settingsSectionVisible('general')&&!document.getElementById('workspaceTools').hidden)workspaceManager?.refresh();typingCycle.sync();
}
function renderServiceSettings(){
 const focused=document.activeElement,oldRow=focused?.closest('.setting-row'),oldId=oldRow?.dataset.serviceId,oldAction=focused?.dataset.action;
 const query=serviceFilter.value.trim(),filtered=filterServiceOrder(prefs.order,names,query);document.getElementById('serviceFilterStatus').textContent=query?(english()?'Found: ':'Найдено: ')+filtered.length+'/'+prefs.order.length:'';
 list.replaceChildren();filtered.forEach(i=>{const pos=prefs.order.indexOf(i);const row=document.createElement('div');row.className='setting-row';row.dataset.serviceId=String(i);row.draggable=!query;row.ondragstart=e=>{if(query||e.target!==row){e.preventDefault();return;}draggedService=i;e.dataTransfer.setData('application/x-ai-search-service',String(i));e.dataTransfer.effectAllowed='move';};row.ondragend=()=>{draggedService=null;};row.ondragover=e=>{if(!query&&draggedService!==null)e.preventDefault();};row.ondrop=e=>{e.preventDefault();if(query||draggedService===null||e.dataTransfer.getData('application/x-ai-search-service')!==String(draggedService))return;const from=prefs.order.indexOf(draggedService);draggedService=null;if(from<0||from===pos)return;const [x]=prefs.order.splice(from,1);prefs.order.splice(pos,0,x);savePrefs();};const label=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';cb.checked=!prefs.hidden.includes(i);cb.onchange=()=>{prefs.hidden=cb.checked?prefs.hidden.filter(x=>x!==i):[...prefs.hidden,i];savePrefs();};label.append(cb,names[i]);row.append(label);const color=document.createElement('input');color.type='color';color.value=prefs.glowColors[i]||'#a78bfa';color.title=tr('Цвет анимации')+' '+names[i];color.setAttribute('aria-label',color.title);color.onchange=()=>{prefs.glowColors[i]=color.value;savePrefs();};const reset=document.createElement('button');reset.textContent='↺';reset.title=tr('Сброс цвета');reset.setAttribute('aria-label',reset.title+' '+names[i]);reset.onclick=()=>{delete prefs.glowColors[i];savePrefs();};const anim=document.createElement('input');anim.type='checkbox';anim.checked=!prefs.disabledMotion.includes(i);anim.title=tr('Анимация')+' '+names[i];anim.setAttribute('aria-label',anim.title);anim.onchange=()=>{prefs.disabledMotion=anim.checked?prefs.disabledMotion.filter(x=>x!==i):[...prefs.disabledMotion,i];savePrefs();};row.append(color,reset,anim);for(const d of [-1,1]){const b=document.createElement('button');b.textContent=d<0?'↑':'↓';b.setAttribute('aria-label',tr(d<0?'Переместить вверх':'Переместить вниз')+' '+names[i]);b.disabled=!!query||pos+d<0||pos+d>=forms.length;b.onclick=()=>{[prefs.order[pos],prefs.order[pos+d]]=[prefs.order[pos+d],prefs.order[pos]];savePrefs();};row.append(b);}if(i>=catalog.length){const edit=document.createElement('button');edit.textContent='✎';edit.title=tr('Редактировать сервис');edit.onclick=()=>{const item=prefs.custom[i-catalog.length];const name=prompt(tr('Название сервиса'),item.name);if(name===null)return;const url=prompt(tr('URL сервиса (%s — запрос)'),item.url);if(url===null)return;if(!safeService({name:name.trim(),url:url.trim()})){alert(tr('Некорректное название или URL'));return;}prefs.custom[i-catalog.length]={name:name.trim(),url:url.trim(),direct:url.includes('%s'),icon:item.icon||''};build();savePrefs();};const remove=document.createElement('button');remove.textContent='×';remove.title=tr('Удалить сервис');remove.onclick=()=>{if(!confirm(english()?'Delete '+names[i]+'?':'Удалить '+names[i]+'?'))return;prefs.custom.splice(i-catalog.length,1);const remap=x=>x>i?x-1:x;prefs.order=prefs.order.filter(x=>x!==i).map(remap);prefs.hidden=prefs.hidden.filter(x=>x!==i).map(remap);prefs.disabledMotion=prefs.disabledMotion.filter(x=>x!==i).map(remap);prefs.selected=prefs.selected===i?0:remap(prefs.selected);for(const key of ['glowColors','openModes'])prefs[key]=Object.fromEntries(Object.entries(prefs[key]||{}).filter(([k])=>Number(k)!==i).map(([k,v])=>[remap(Number(k)),v]));build();savePrefs();};const upload=document.createElement('input');upload.type='file';upload.accept='image/png,image/webp,image/svg+xml';upload.hidden=true;upload.onchange=async()=>{const file=upload.files[0],item=prefs.custom[i-catalog.length];if(!file||!item)return;try{if(file.size>2000000||!['image/png','image/webp','image/svg+xml'].includes(file.type))throw Error();const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();validateImageDimensions(img.naturalWidth,img.naturalHeight);const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const scale=128/Math.max(img.naturalWidth,img.naturalHeight);const w=img.naturalWidth*scale,h=img.naturalHeight*scale;canvas.getContext('2d').drawImage(img,(128-w)/2,(128-h)/2,w,h);if(!prefs.custom.includes(item))return;item.icon=canvas.toDataURL('image/png');}finally{URL.revokeObjectURL(url);}build();savePrefs();}catch{alert(tr('Не удалось загрузить иконку'));}};const iconButton=document.createElement('button');iconButton.textContent='▧';iconButton.title=tr('Загрузить иконку');iconButton.onclick=()=>upload.click();const clearIcon=document.createElement('button');clearIcon.textContent='−';clearIcon.title=tr('Удалить иконку');clearIcon.onclick=()=>{prefs.custom[i-catalog.length].icon='';build();savePrefs();};row.append(edit,remove,upload,iconButton,clearIcon);}const mode=document.createElement('select');mode.title=tr('Открытие')+' '+names[i];mode.setAttribute('aria-label',mode.title);for(const [v,t] of [['default','По умолчанию'],['current','Текущая'],['new','Новая']]){const opt=document.createElement('option');opt.value=v;opt.textContent=tr(t);mode.append(opt);}mode.value=prefs.openModes[i]||'default';mode.onchange=()=>{prefs.openModes[i]=mode.value;savePrefs();};row.append(mode);const actions=document.createElement('div');actions.className='setting-actions';for(const child of [...row.children].slice(1))actions.append(child);row.append(actions);row.querySelectorAll('input,button,select').forEach((el,j)=>{el.dataset.action=String(j);if(el.tagName==='BUTTON'&&!el.hasAttribute('aria-label'))el.setAttribute('aria-label',(el.title||el.textContent)+' '+names[i]);});list.append(row);});if(oldId!==undefined&&oldAction!==undefined){const row=[...list.children].find(r=>r.dataset.serviceId===oldId);const target=row?.querySelector('[data-action="'+oldAction+'"]');if(target&&!target.disabled)target.focus({preventScroll:true});else row?.querySelector('input[type=checkbox]')?.focus({preventScroll:true});}}
function savePrefs(){const previousLanguage=document.documentElement.lang;let saved=true;try{localStorage.setItem('dual-search-settings',JSON.stringify(prefs));}catch{saved=false;status.textContent=tr('Не удалось сохранить настройки');}applyPrefs();if(dialog.open)setSettingsStatus(saved?tr('Настройки сохранены'):tr('Не удалось сохранить настройки'));if(previousLanguage!==document.documentElement.lang){scheduleWallpaper();if(dialog.open)renderGallery().catch(()=>{status.textContent=tr('Не удалось открыть галерею');});}}
const presets={focus:{theme:'auto',fieldSurface:'default',opacity:96,radius:14,fieldHeight:50,fontSize:15,fieldBlur:0,spacing:10,motion:false,typing:false,glowWidth:1,layout:'vertical'},classic:{theme:'auto',fieldSurface:'default',opacity:92,radius:28,fieldHeight:52,fontSize:16,fieldBlur:0,spacing:16,motion:true,glowWidth:2},glass:{theme:'dark',fieldSurface:'glass',opacity:45,radius:28,fieldHeight:58,fontSize:16,fieldBlur:18,spacing:14,motion:true,glowWidth:1},minimal:{theme:'light',fieldSurface:'default',opacity:100,radius:8,fieldHeight:48,fontSize:15,fieldBlur:0,spacing:10,motion:false,glowWidth:1},oled:{theme:'dark',fieldSurface:'oled',opacity:100,radius:18,fieldHeight:52,fontSize:16,fieldBlur:0,spacing:12,motion:false,glowWidth:1},neon:{theme:'dark',fieldSurface:'neon',opacity:90,radius:28,fieldHeight:60,fontSize:17,fieldBlur:4,spacing:18,motion:true,glowWidth:3},material:{theme:'light',fieldSurface:'default',opacity:96,radius:24,fieldHeight:56,fontSize:16,fieldBlur:0,spacing:12,motion:true,glowWidth:1}};document.getElementById('applyPreset').onclick=()=>{const value=document.getElementById('stylePreset').value;if(!Object.hasOwn(presets,value))return;const p=presets[value];Object.assign(prefs,p,{textColor:''});savePrefs();};document.getElementById('resetTextColor').onclick=()=>{prefs.textColor='';savePrefs();};document.getElementById('resetOrder').onclick=()=>{prefs.order=Array.from({length:catalog.length+prefs.custom.length},(_,i)=>i);savePrefs();};const controls=['promptEnabled','language','autofocus','shortcuts','gradientAngle','wallpaperOrder','wallpaperTimer','wallpaperMinutes','backgroundMode','backgroundColor','backgroundColor2','backgroundFit','backgroundX','backgroundY','backgroundBrightness','backgroundDim','fieldHeight','fontSize','textColor','fieldBlur','topOffset','glowSpeed','glowWidth','glowIntensity','activeOnly','iconMode','iconSize','logoMode','opacity','logoSize','motion','blur','width','typing','rotate','layout','theme','spacing','radius','showLogo','showLogoText','newTab'];
for(const id of controls)document.getElementById(id).onchange=e=>{const el=e.target;prefs[id]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;savePrefs();if(['wallpaperTimer','wallpaperMinutes','backgroundMode'].includes(id))scheduleWallpaper();};
for(const input of dialog.querySelectorAll('input[type=range]'))input.addEventListener('input',()=>{const output=dialog.querySelector('output[data-range="'+input.id+'"]');if(output)output.textContent=formatSettingValue(input.id,input.value,english());});
function syncSettingsControls(){for(const id of controls){const el=document.getElementById(id);if(el.type==='checkbox')el.checked=prefs[id];else el.value=id==='textColor'?(prefs[id]||'#ffffff'):prefs[id];}updateSettingReadouts();}
function openSettings(){if(dialog.open)return;dialog.showModal();syncSettingsControls();typingCycle.sync();setSettingsStatus('');showSettingsSection(activeSettingsSection);}
document.getElementById('openWorkspace').onclick=openWorkspaceManager;document.getElementById('customize').onclick=openSettings;document.getElementById('closeSettings').onclick=()=>dialog.close();document.getElementById('resetSettings').onclick=()=>{if(!confirm(tr('Сбросить настройки, собственные сервисы, промпты, наборы, профили и быстрые ссылки? Обои и сохранённый логотип не удаляются.')))return;prefs=structuredClone(defaults);build();savePrefs();scheduleWallpaper();};
document.getElementById('addService').onclick=()=>{const name=document.getElementById('customName').value.trim(),url=document.getElementById('customUrl').value.trim();if(prefs.custom.length>=100){alert(tr('Максимум 100 пользовательских сервисов'));return;}if(!safeService({name,url})){alert(tr('Введите название и HTTP(S) URL'));return;}const i=catalog.length+prefs.custom.length;prefs.custom.push({name,url,direct:url.includes('%s'),icon:''});prefs.order.push(i);build();savePrefs();};
document.getElementById('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(prefs,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ai-search-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
document.getElementById('import').onchange=async e=>{try{const file=e.target.files[0];if(!file||file.size>10*1024*1024)throw Error('size');const s=JSON.parse(await file.text());if(!s||!Array.isArray(s.order))throw Error();const next=normalize(s);await validateSettingsIcons(next);prefs=next;build();savePrefs();scheduleWallpaper();}catch{alert(tr('Некорректный файл настроек'));}};
document.getElementById('customLogoFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(!['image/png','image/webp','image/svg+xml'].includes(f.type)||f.size>2000000)throw Error();const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();validateImageDimensions(img.naturalWidth,img.naturalHeight);const canvas=document.createElement('canvas');const scale=Math.min(1,512/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);localStorage.setItem('dual-search-custom-logo',canvas.toDataURL('image/png'));}finally{URL.revokeObjectURL(url);}prefs.logoMode='custom';savePrefs();}catch{alert(tr('Не удалось загрузить логотип. Используйте PNG, WebP или SVG до 2 МБ.'));}finally{e.target.value='';}};document.getElementById('clearLogo').onclick=()=>{localStorage.removeItem('dual-search-custom-logo');prefs.logoMode='browser';savePrefs();};const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let animatedFields=new Map();
function typingCandidates(){
 if(document.hidden||dialog.open||paletteRoot.open||!prefs.motion||!prefs.typing||reduceMotion.matches)return [];
 const disabled=new Set(prefs.disabledMotion),active=document.activeElement,prefix=english()?'Ask ':'Спросите ';
 return forms.flatMap((f,i)=>{const el=f.elements.q;return !f.hidden&&!disabled.has(i)&&active!==el&&!el.value?[{el,hint:prefix+names[i],original:original[i]}]:[];});
}
const typingCycle=createTypingCycle({schedule:setTimeout,cancel:clearTimeout,candidates:typingCandidates,render:(entries,n)=>{for(const {el,hint,original} of entries){const value=hint.slice(0,n);if(el.placeholder!==value)el.placeholder=value;animatedFields.set(el,original);}},reset:()=>{for(const [el,label] of animatedFields){if(el.isConnected&&el.placeholder!==label)el.placeholder=label;}animatedFields.clear();}});
function syncTyping(){typingCycle.sync();}
main.addEventListener('input',syncTyping);
main.addEventListener('focusin',syncTyping);
main.addEventListener('focusout',()=>queueMicrotask(syncTyping));
reduceMotion.addEventListener('change',syncTyping);
applyPrefs();
let dbPromise;
function openWallpaperDb(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('dual-search-wallpapers',1);req.onupgradeneeded=()=>req.result.createObjectStore('images');req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();dbPromise=undefined;};resolve(db);};req.onerror=()=>reject(req.error);}).catch(error=>{dbPromise=undefined;throw error;});return dbPromise;}
async function collection(files){const db=await openWallpaperDb();return new Promise((resolve,reject)=>{const tx=db.transaction('images',files?'readwrite':'readonly');const store=tx.objectStore('images');const req=files?store.put(files,'all'):store.get('all');tx.oncomplete=()=>{if(files){try{localStorage.setItem(revisionKey,crypto.randomUUID());}catch{}}resolve(req.result);};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('transaction aborted'));});}

let wallpaperURL, wallpaperTimeout, wallpaperQueue=Promise.resolve(), galleryGeneration=0;
const selectionKey='dual-search-wallpaper-selection';
const gallery=document.getElementById('wallpaperGallery');
let thumbnailURLs=[],thumbnailManager=null;
function selection(){try{return localStorage.getItem(selectionKey)||'';}catch{return '';}}
function releaseWallpaperURL(){if(wallpaperURL){URL.revokeObjectURL(wallpaperURL);wallpaperURL=undefined;}}
function clearWallpaperSelection(){try{localStorage.removeItem(selectionKey);}catch{}releaseWallpaperURL();}
function showWallpaper(file){releaseWallpaperURL();wallpaperURL=URL.createObjectURL(file);show(wallpaperURL);}
function displayWallpaper(file){showWallpaper(file);try{localStorage.setItem(selectionKey,wallpaperId(file));}catch{}}
function enqueueWallpaper(task){wallpaperQueue=wallpaperQueue.then(()=>withWallpaperLock(navigator.locks,task)).catch(()=>{status.textContent=tr('Не удалось выполнить операцию с обоями.');});return wallpaperQueue;}
async function renderGallery(){
 if(!settingsSectionVisible('background'))return;
 const generation=++galleryGeneration;
 const files=await collection()||[];
 if(generation!==galleryGeneration||!settingsSectionVisible('background'))return;
 let createThumbnails;
 if(files.length)try{({createGalleryThumbnails:createThumbnails}=await import('./gallery-thumbnails.mjs'));}catch{}
 if(generation!==galleryGeneration||!settingsSectionVisible('background'))return;
 disposeGalleryThumbnails();gallery.replaceChildren();
 if(createThumbnails)thumbnailManager=createThumbnails({root:settingsContent});
 const selected=selection(),fragment=document.createDocumentFragment();
 for(const file of files){
 const item=document.createElement('div');item.className='wallpaper-item';
 const pick=document.createElement('button');pick.type='button';pick.className='wallpaper-pick';pick.dataset.wallpaperId=wallpaperId(file);pick.setAttribute('aria-pressed',String(selected===wallpaperId(file)));
 const img=document.createElement('img');img.loading='lazy';img.decoding='async';img.alt=file.name;pick.append(img);if(thumbnailManager)thumbnailManager.observe(img,file);else{const url=URL.createObjectURL(file);thumbnailURLs.push(url);img.src=url;}
 const name=document.createElement('span');name.textContent=file.name;pick.append(name);
 pick.onclick=()=>enqueueWallpaper(async()=>{const latest=await collection()||[];const chosen=latest.find(f=>wallpaperId(f)===wallpaperId(file));if(!chosen)return;displayWallpaper(chosen);prefs.backgroundMode='image';savePrefs();scheduleWallpaper();updateGallerySelection();});
 const remove=document.createElement('button');remove.type='button';remove.textContent=tr('Удалить');remove.onclick=()=>{if(!confirm(english()?'Remove '+file.name+' from the collection?':'Удалить '+file.name+' из коллекции?'))return;enqueueWallpaper(async()=>{const latest=await collection()||[];const remaining=latest.filter(f=>wallpaperId(f)!==wallpaperId(file));await collection(remaining);if(selection()===wallpaperId(file)){clearWallpaperSelection();if(remaining.length)displayWallpaper(remaining[0]);else show(localStorage.getItem(key)||'');}await renderGallery();});};
 item.append(pick,remove);fragment.append(item);
 }
 gallery.append(fragment);if(!files.length)gallery.textContent=tr('Коллекция пуста.');
}
async function advanceWallpaper(){const files=await collection()||[];if(!files.length)return;const index=files.findIndex(f=>wallpaperId(f)===selection());let next=0;if(prefs.wallpaperOrder==='sequential')next=(index+1)%files.length;else if(files.length>1&&index>=0)next=(index+1+Math.floor(Math.random()*(files.length-1)))%files.length;else next=Math.floor(Math.random()*files.length);displayWallpaper(files[next]);updateGallerySelection();}
function scheduleWallpaper(){clearTimeout(wallpaperTimeout);document.getElementById('wallpaperInterval').textContent=formatSettingValue('wallpaperMinutes',prefs.wallpaperMinutes,english());if(!document.hidden&&prefs.wallpaperTimer&&prefs.backgroundMode==='image')wallpaperTimeout=setTimeout(()=>{enqueueWallpaper(async()=>{if(!document.hidden)await advanceWallpaper();}).then(scheduleWallpaper);},prefs.wallpaperMinutes*60000);}
document.getElementById('wallpapers').onchange=e=>{const added=[...e.target.files];e.target.value='';if(!added.length)return;if(added.length>200||added.some(f=>!imageTypes.includes(f.type)||!f.size||f.size>20*1024*1024)){alert(tr('Недопустимый формат или размер изображения'));return;}enqueueWallpaper(async()=>{const existing=await collection()||[];const identities=new Set(existing.map(wallpaperId));const merged=[...existing];const fresh=[];for(const f of added){const id=wallpaperId(f);if(!identities.has(id)){identities.add(id);merged.push(f);fresh.push(f);}}if(merged.length>200||merged.reduce((n,f)=>n+f.size,0)>60*1024*1024)throw Error('collection limit');try{for(const f of fresh)await validateImageBlob(f);}catch{alert(tr('Недопустимый формат или размер изображения'));return;}await collection(merged);if(!selection())displayWallpaper(added[0]);prefs.backgroundMode='image';savePrefs();scheduleWallpaper();await renderGallery();});};
document.getElementById('nextWallpaper').onclick=()=>enqueueWallpaper(async()=>{prefs.backgroundMode='image';savePrefs();await advanceWallpaper();scheduleWallpaper();});
scheduleWallpaper();
if(needsWallpaperRead({backgroundMode:prefs.backgroundMode,rotate:prefs.rotate,selected:selection()}))enqueueWallpaper(async()=>{if(prefs.rotate&&prefs.backgroundMode==='image')await advanceWallpaper();else{const selected=selection();if(selected){const files=await collection()||[];const chosen=files.find(f=>wallpaperId(f)===selected);if(chosen)showWallpaper(chosen);}}});
function updateGallerySelection(){if(!settingsSectionVisible('background'))return;const id=selection();for(const pick of gallery.querySelectorAll('.wallpaper-pick'))pick.setAttribute('aria-pressed',String(pick.dataset.wallpaperId===id));}
function disposeGalleryThumbnails(){thumbnailManager?.dispose();thumbnailManager=null;thumbnailURLs.forEach(u=>URL.revokeObjectURL(u));thumbnailURLs=[];}
function clearSettingsGallery(){galleryGeneration++;disposeGalleryThumbnails();gallery.replaceChildren();}
function showSettingsSection(id){
 if(!document.getElementById('settings-'+id))return;
 if(id!=='general')hideWorkspaceManager();
 activeSettingsSection=id;settingsSearch.value='';document.getElementById('settingsSearchResults').hidden=true;
 for(const tab of settingsNav.querySelectorAll('button[data-section]'))tab.setAttribute('aria-pressed',String(tab.dataset.section===id));
 for(const panel of dialog.querySelectorAll('[data-panel]'))panel.hidden=panel.dataset.panel!==id;
 settingsContent.scrollTop=0;
 if(id==='services'&&dialog.open)renderServiceSettings();else list.replaceChildren();
 if(id==='background'&&dialog.open)renderGallery().catch(()=>{setSettingsStatus(tr('Не удалось открыть галерею'));});else clearSettingsGallery();
}
function renderSettingsSearch(){
 const query=settingsSearch.value.trim();if(!query){showSettingsSection(activeSettingsSection);return;}
 hideWorkspaceManager();
 for(const tab of settingsNav.querySelectorAll('button[data-section]'))tab.setAttribute('aria-pressed','false');
 for(const panel of dialog.querySelectorAll('[data-panel]'))panel.hidden=true;
 list.replaceChildren();clearSettingsGallery();
 const matches=searchSettingEntries(settingEntries.map(e=>({...e,title:english()?e.translated:e.original,terms:[e.original,e.translated,e.sectionName,translations[e.sectionName]||'',e.options].join(' ')})),query);
 const result=document.getElementById('settingsSearchResults'),results=document.getElementById('settingsSearchList');result.hidden=false;results.replaceChildren();
 document.getElementById('settingsSearchStatus').textContent=matches.length?tr('Результаты поиска')+' ('+matches.length+')':tr('Ничего не найдено');
 for(const entry of matches){const button=document.createElement('button');button.type='button';button.className='settings-result';const title=document.createElement('span');title.textContent=entry.title;const path=document.createElement('small');path.textContent=tr(entry.sectionName);button.append(title,path);button.onclick=()=>{
  showSettingsSection(entry.section);const node=entry.node;node.scrollIntoView({block:'center',behavior:'auto'});if(node.matches('input,button,select'))node.focus({preventScroll:true});else{const control=node.querySelector('input,select,button');if(control)control.focus({preventScroll:true});else{node.tabIndex=-1;node.focus({preventScroll:true});}}
 };results.append(button);}
}
dialog.addEventListener('close',()=>{if(dialog.open)return;clearSettingsGallery();hideWorkspaceManager();syncTyping();list.replaceChildren();serviceFilter.value='';settingsSearch.value='';document.getElementById('settingsSearchResults').hidden=true;});
settingsNav.addEventListener('click',e=>{const b=e.target.closest('button[data-section]');if(b)showSettingsSection(b.dataset.section);});
settingsSearch.addEventListener('input',renderSettingsSearch);
serviceFilter.addEventListener('input',()=>{if(settingsSectionVisible('services'))renderServiceSettings();});

function focusSearch(index=0){const visible=prefs.order.filter(i=>!forms[i].hidden);forms[visible[index]]?.elements.q.focus();}
if(prefs.autofocus)focusSearch();
document.addEventListener('keydown',e=>{if(!prefs.shortcuts||e.repeat||e.isComposing||e.defaultPrevented||e.shiftKey)return;if(e.code==='KeyK'&&!dialog.open&&((e.altKey&&!e.ctrlKey&&!e.metaKey)||(!e.altKey&&(e.ctrlKey!==e.metaKey)))){e.preventDefault();if(paletteRoot.open)commandPalette?.close();else void openCommandPalette();return;}if(paletteRoot.open||!e.altKey||e.ctrlKey||e.metaKey)return;if(e.code==='KeyS'){e.preventDefault();if(dialog.open)dialog.close();else openSettings();}else if(!dialog.open&&e.code==='KeyW'){e.preventDefault();openSettings();showSettingsSection('general');void openWorkspaceManager();}else if(!dialog.open&&e.code==='KeyP'&&prefs.promptEnabled){e.preventDefault();void togglePromptPanel();}else if(!dialog.open&&/^Digit[1-9]$/.test(e.code)){e.preventDefault();focusSearch(Number(e.code.slice(-1))-1);}});
function fileData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);});}
document.getElementById('fullExport').onclick=()=>enqueueWallpaper(async()=>{const files=await collection()||[];if(files.reduce((n,f)=>n+f.size,0)>60*1024*1024)throw Error('backup size');const wallpapers=await serializeWallpapers(files,fileData);const data=JSON.stringify({format:'ai-search-backup',version:1,settings:prefs,wallpapers,selected:selection(),background:localStorage.getItem(key),logo:localStorage.getItem('dual-search-custom-logo')});const blob=new Blob([data],{type:'application/json'});if(blob.size>backupLimit)throw Error('backup size');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-search-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
document.getElementById('fullImport').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>backupLimit)throw Error('size');const {next,images,background,logo,chosen,selected}=await parseBackup(JSON.parse(await file.text()));if(!confirm(tr('Заменить текущие настройки, логотип и коллекцию обоев?')))return;await enqueueWallpaper(async()=>{try{await restoreBackupStorage(collection,localStorage,images,[[key,background],['dual-search-custom-logo',logo],['dual-search-settings',JSON.stringify(next)],[selectionKey,selected]]);}catch(err){if(err.rollbackIncomplete)alert(english()?'Restore failed and rollback was incomplete. Keep your backup file.':'Восстановление не удалось, откат выполнен не полностью. Сохраните файл резервной копии.');throw err;}prefs=next;releaseWallpaperURL();if(chosen){wallpaperURL=URL.createObjectURL(chosen);show(wallpaperURL);}else show(background||'');build();applyPrefs();scheduleWallpaper();await renderGallery();status.textContent=tr('Резервная копия восстановлена');if(dialog.open)setSettingsStatus(tr('Резервная копия восстановлена'));});}catch{alert(tr('Некорректная или слишком большая резервная копия'));}};

// Other tabs may change preferences, selection, background, or the collection.
const pendingStorageKeys=new Set();
let storageRefreshQueued=false;
function refreshRemotePrefs(){
 const raw=localStorage.getItem(settingsKey);
 const next=normalize(raw?JSON.parse(raw):{});
 if(JSON.stringify(next.custom)!==JSON.stringify(prefs.custom)){
  const previous=[...catalog,...prefs.custom];
  const queries=new Map(previous.map((service,i)=>[JSON.stringify([service.name,service.url]),forms[i]?.elements.q.value||'']));
  const active=previous.find((_,i)=>forms[i]?.elements.q===document.activeElement);
  prefs=next;build();
  [...catalog,...prefs.custom].forEach((service,i)=>{
   const id=JSON.stringify([service.name,service.url]);
   forms[i].elements.q.value=queries.get(id)||'';
   if(active&&active.name===service.name&&active.url===service.url)forms[i].elements.q.focus();
  });
 }else prefs=next;
}
window.addEventListener('storage',event=>{
 if(event.storageArea!==localStorage||![null,settingsKey,logoKey,key,selectionKey,revisionKey].includes(event.key))return;
 pendingStorageKeys.add(event.key);
 if(storageRefreshQueued)return;
 storageRefreshQueued=true;
 enqueueWallpaper(async()=>{
  storageRefreshQueued=false;
  const changed=new Set(pendingStorageKeys);pendingStorageKeys.clear();
  const all=changed.has(null),previousLanguage=document.documentElement.lang;
  if(all||changed.has(settingsKey)){
   refreshRemotePrefs();applyPrefs();scheduleWallpaper();
  }else if(changed.has(logoKey))applyPrefs();
  if(all||changed.has(key)||changed.has(selectionKey)||changed.has(revisionKey)){
   const id=selection(),files=id?await collection()||[]:[];
   const chosen=files.find(f=>wallpaperId(f)===id);
   if(chosen)showWallpaper(chosen);else{releaseWallpaperURL();show(localStorage.getItem(key)||'');}
  }
  if(settingsSectionVisible('background')){if(all||changed.has(revisionKey)||previousLanguage!==document.documentElement.lang)await renderGallery();else updateGallerySelection();}
 });
});
document.addEventListener('visibilitychange',()=>{scheduleWallpaper();syncTyping();});

function getPromptQuery(){
 const visible=prefs.order.filter(i=>!forms[i]?.hidden);
 const active=visible.find(i=>forms[i]?.elements.q===document.activeElement);
 return (active===undefined?visible.map(i=>forms[i]?.elements.q.value).find(Boolean):forms[active].elements.q.value)||'';
}
async function togglePromptPanel(){
 if(!prefs.promptEnabled||promptLoad)return;
 try{
  if(!promptPanel){
   if(!promptLoad)promptLoad=import('./prompt-panel.mjs').then(({createPromptPanel})=>createPromptPanel({
    panel:document.getElementById('promptPanel'),toggle:document.getElementById('promptToggle'),
    getState:()=>prefs.promptState,normalize:normalizePromptState,
    save:next=>{const normalized=normalizePromptState(next);const updated={...prefs,promptState:normalized};localStorage.setItem(settingsKey,JSON.stringify(updated));prefs=updated;},
    getServices:()=>[...catalog,...prefs.custom],getQuery:getPromptQuery,english
   })).finally(()=>{promptLoad=null;});
   promptPanel=await promptLoad;
  }
  if(prefs.promptEnabled)promptPanel.toggle();
 }catch{status.textContent=tr('Не удалось открыть панель промптов');}
}
document.getElementById('promptToggle').addEventListener('click',togglePromptPanel);
function commandEntries(){
 const pair=(ru,en)=>english()?en:ru,actions=pair('Действия','Actions'),services=pair('Сервисы','Services'),profiles=pair('Профили','Profiles'),links=pair('Ссылки','Links');
 const command=(title,group,keywords,run)=>({title,group,keywords,run});
 const settings=section=>()=>{openSettings();showSettingsSection(section);};
 const entries=[
  command(pair('Настройки','Settings'),actions,['settings','персонализация'],()=>openSettings()),
  ...(prefs.promptEnabled?[command(pair('Промпты','Prompts'),actions,['prompt','шаблоны','templates'],togglePromptPanel)]:[]),
  command(pair('Профили и быстрые ссылки','Profiles and quick links'),actions,['workspace','рабочее пространство'],async()=>{openSettings();showSettingsSection('general');await openWorkspaceManager();}),
  command(pair('Оформление','Appearance'),actions,['design','theme','тема','дизайн'],settings('appearance')),
  command(pair('Обои','Wallpapers'),actions,['background','фон'],settings('background')),
  command(pair('Диагностика','Diagnostics'),actions,['performance','скорость','производительность'],()=>{openSettings();showSettingsSection('about');document.getElementById('showDiagnostics').click();}),
  command(pair('Резервное копирование','Backup'),actions,['backup','export','import','экспорт','импорт'],settings('backup')),
  ...prefs.order.filter(i=>!prefs.hidden.includes(i)).map(i=>command(names[i],services,['search','поиск'],()=>{if(prefs.layout==='compact'&&prefs.selected!==i){prefs.selected=i;savePrefs();}forms[i]?.elements.q.focus();})),
  ...prefs.workspace.profiles.map(p=>command(p.name,profiles,['profile','профиль'],()=>{if(!activateWorkspaceProfile(p.id))throw Error('profile');})),
  ...prefs.workspace.links.map(l=>command(l.name,links,['link','ссылка'],()=>browser.tabs.create({url:l.url})))
 ];return entries;
}
async function openCommandPalette(){
 if(dialog.open||paletteRoot.open||commandLoad)return;
 try{
  if(!commandPalette){commandLoad=import('./command-palette.mjs').then(({createCommandPalette})=>createCommandPalette({root:paletteRoot,getCommands:commandEntries,english,onState:syncTyping,onError:()=>{status.textContent=english()?'Command could not be completed.':'Не удалось выполнить команду.';}})).finally(()=>{commandLoad=null;});commandPalette=await commandLoad;}
  if(!dialog.open)commandPalette.open();
 }catch{status.textContent=english()?'Could not open commands.':'Не удалось открыть команды.';}
}
document.getElementById('commandToggle').onclick=()=>void openCommandPalette();

appReadyAt=performance.now();
function diagnosticsSnapshot(){
 const nav=performance.getEntriesByType('navigation')[0],visible=forms.filter(f=>!f.hidden);
 const number=v=>Number.isFinite(v)?v.toFixed(1)+' ms':'—';
 return [
  english()?'AI Search New Tab — local diagnostic snapshot':'AI Search New Tab — локальная диагностика',
  (english()?'Script initialization: ':'Инициализация скрипта: ')+number(appReadyAt-appStartedAt),
  (english()?'Navigation to script-ready marker: ':'От навигации до готовности скрипта: ')+number(appReadyAt),
  (english()?'DOMContentLoaded: ':'DOMContentLoaded: ')+(nav?.domContentLoadedEventEnd?number(nav.domContentLoadedEventEnd):'—'),
  (english()?'Visible services: ':'Видимые сервисы: ')+visible.length+'/'+forms.length,
  (english()?'Assigned visible icon URLs: ':'Назначено видимых URL иконок: ')+visible.filter(f=>f.querySelector('img[src]')).length,
  (english()?'Typing timeout scheduled (settings open): ':'Таймер подсказок назначен (настройки открыты): ')+(typingCycle.isScheduled()?'yes':'no'),
  (english()?'Wallpaper database requested: ':'Запрошена база обоев: ')+(dbPromise?'yes':'no'),
  (english()?'Prompt module loaded: ':'Модуль промптов загружен: ')+(promptPanel?'yes':'no'),
  (english()?'Workspace manager loaded: ':'Менеджер профилей загружен: ')+(workspaceManager?'yes':'no'),
  (english()?'Local snapshot only; not paint time, memory usage or an independent benchmark. No telemetry.':'Локальный снимок: не время отрисовки, не расход памяти и не независимый бенчмарк. Без телеметрии.')
 ].join('\n');
}
document.getElementById('showDiagnostics').onclick=()=>{const el=document.getElementById('diagnosticsReport');el.textContent=diagnosticsSnapshot();el.hidden=false;document.getElementById('copyDiagnostics').hidden=false;};
document.getElementById('copyDiagnostics').onclick=async()=>{try{await navigator.clipboard.writeText(document.getElementById('diagnosticsReport').textContent);setSettingsStatus(english()?'Report copied.':'Отчёт скопирован.');}catch{setSettingsStatus(english()?'Could not copy report.':'Не удалось скопировать отчёт.');}};
