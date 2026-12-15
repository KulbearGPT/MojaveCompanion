import {createIcons, Menu, Search, Settings2, CircleUserRound, ChevronDown, ChevronRight, Star, Compass, ArrowRight, SlidersHorizontal, ListChecks, Trophy, BookOpen, Users, Route, Bookmark, Backpack, GitFork, Library, X, List, Link, EyeOff} from 'lucide';
createIcons({icons:{Menu,Search,Settings2,CircleUserRound,ChevronDown,ChevronRight,Star,Compass,ArrowRight,SlidersHorizontal,ListChecks,Trophy,BookOpen,Users,Route,Bookmark,Backpack,GitFork,Library,X,List,Link,EyeOff}});
const $=<E extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<E>(s)!;
const all=<E extends HTMLElement=HTMLElement>(s:string)=>Array.from(document.querySelectorAll<E>(s));
const byId=(id:string)=>document.getElementById(id);
const close=()=>all<HTMLDialogElement>('dialog[open]').forEach(d=>d.close());
const sections=all('section'), fields=all<HTMLInputElement|HTMLTextAreaElement>('section input[type=checkbox],section textarea,section .slot');
const flags=all<HTMLInputElement>('section input[type=checkbox]');
type Progress=Record<string,boolean|string>;
type Courier={name:string;hard:boolean;last:string;progress:Progress};
type State={profiles:Courier[];active:number;palette:string;hide:boolean;large:boolean};
const fresh=(name='信使 01'):Courier=>({name,hard:false,last:'',progress:{}});
const key='mojave-companion.v1:'+location.pathname.replace(/index\.html$/,'');
let state:State={profiles:[fresh()],active:0,palette:'amber',hide:false,large:false};
let blocked=false;
try{
  const raw=localStorage.getItem(key);
  if(raw){
    const parsed=JSON.parse(raw);
    if(!Array.isArray(parsed.profiles)||!parsed.profiles[parsed.active]?.progress)throw Error();
    // Old profiles used day by default. Explicit paper selections now use "paper".
    if(parsed.palette==='day') parsed.palette='amber';
    state=parsed;
  }
}catch{blocked=true;$('#error').hidden=false}
function save(){
  if(blocked)return;
  try{localStorage.setItem(key,JSON.stringify(state));$('#error').hidden=true}
  catch{$('#error').hidden=false}
}
const current=()=>state.profiles[state.active];
function capture():Progress{
  return Object.fromEntries(fields.map(f=>[f.id,f.type==='checkbox'?(f as HTMLInputElement).checked:f.value]));
}
function restore(){
  const data=current().progress;
  for(const f of fields){
    if(f.type==='checkbox')(f as HTMLInputElement).checked=data[f.id]===true;
    else f.value=String(data[f.id]??'');
  }
  profileUI();refresh();
}
let toastTimer:number;
function say(msg:string){
  const toast=$('#toast');toast.textContent=msg;toast.hidden=false;
  clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>toast.hidden=true,2900);
}
const choose=$<HTMLSelectElement>('#choose'),rename=$<HTMLInputElement>('#rename');
function profileUI(){
  choose.replaceChildren(...state.profiles.map((p,i)=>new Option(p.name,String(i))));
  choose.selectedIndex=state.active;
  const p=current();
  $('#user').textContent=rename.value=p.name;
  $('#profile').title=p.name+' · '+(p.hard?'含硬核':'普通');
  $('#remove').hidden=state.profiles.length===1;
  all('[data-mode]').forEach(el=>pressed(el,(el.dataset.mode==='hard')===p.hard));
  $('#modeHint').textContent=p.hard?'当前目标为 75 项。初次提示时开启硬核，直至至少完成一个结局。':'当前目标为普通模式 74 项。硬核成就可以留给另一个角色。';
  const last=sections.find(c=>c.id===p.last);
  $('#resume').setAttribute('href','#'+(last?.id||'root'));
  $('#resume span').textContent=last?'继续探索':'开始探索';
  $('#resume').title=last?.dataset.name||'从这里开始';
  $('#read').setAttribute('href','#'+(last?.id||'root'));
}
function pressed(el:HTMLElement,on:boolean){el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))}
function activate(index:number){
  state.active=index;save();restore();close();go(current().last||'home');
}
choose.onchange=()=>activate(choose.selectedIndex);
$('#change').onclick=()=>{if(!rename.value.trim())return;current().name=rename.value.trim();save();profileUI()};
$('#create').onclick=()=>{
  const name=prompt('新角色名称','信使 '+String(state.profiles.length+1).padStart(2,'0'))?.trim().slice(0,24);
  if(name)activate(state.profiles.push(fresh(name))-1);
};
$('#remove').onclick=()=>{
  if(state.profiles.length>1&&confirm('永久删除「'+current().name+'」的本地记录？建议先导出。')){
    state.profiles.splice(state.active,1);activate(0);
  }
};
all('[data-mode]').forEach(el=>el.onclick=()=>{current().hard=el.dataset.mode==='hard';save();profileUI();refresh()});
$('#backup').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({mojave:3,...current(),progress:capture()},null,2)],{type:'application/json'}));
  a.download='mojave-'+current().name.replace(/[^a-zA-Z0-9_\u3400-\u9fff-]/g,'_')+'-'+new Date().toISOString().slice(0,10)+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
const file=$<HTMLInputElement>('#file');
$('#importBtn').onclick=()=>file.click();
file.onchange=async()=>{
  const f=file.files?.[0];if(!f)return;
  try{
    if(f.size>5000000)throw Error();
    const d=JSON.parse(await f.text());
    if(![2,3].includes(d.mojave)||!d.progress||typeof d.progress.ach0!=='boolean'||typeof d.progress.book01!=='boolean'||typeof d.progress.task1!=='boolean')throw Error();
    const p=fresh(typeof d.name==='string'?d.name.slice(0,20)+' · 导入':'旧手册 · 导入');
    p.hard=d.hard===true;
    p.last=sections.find(s=>s.id===d.last)?.id||'';
    for(const field of fields){
      const value=d.progress[field.id];
      if(value===undefined)continue;
      if(typeof value!==(field.type==='checkbox'?'boolean':'string'))throw Error();
      p.progress[field.id]=value;
    }
    activate(state.profiles.push(p)-1);say('已导入为独立角色');
  }catch{alert('无法识别此文件。请选择本网站或 Mojave Explorer 导出的 JSON。')}
  finally{file.value=''}
};
const ach=all('.ach'), query=$<HTMLInputElement>('#query');
let filter='any';
function filterAchievements(){
  const q=query.value.trim().toLowerCase();
  const real=ach.filter(el=>{
    const done=el.querySelector('input')!.checked;
    el.hidden=!(filter==='any'||filter==='goal'&&(current().hard||el.id!=='ac29')||filter==='left'&&!done||filter==='done'&&done)||!el.textContent!.toLowerCase().includes(q);
    return !el.hidden;
  });
  $('#none').hidden=!!real.length;
  for(const h of all('#all h3')){
    const items=ach.filter(a=>a.dataset.cat===h.id);
    h.hidden=items.every(a=>a.hidden);
    h.querySelector('small')!.textContent=items.filter(a=>a.querySelector('input')!.checked).length+' / '+items.length;
  }
  all('[data-f]').forEach(b=>pressed(b,b.dataset.f===filter));
}
all('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f!;filterAchievements()});query.oninput=filterAchievements;
function refresh(){
  for(const meter of all('[data-stat]')){
    const kind=meter.dataset.stat!;
    const list=flags.filter(f=>f.id.startsWith(kind==='crew'?'zcrew':kind)&&(current().hard||f.id!=='ach29'));
    const done=list.filter(f=>f.checked).length;
    meter.querySelector('b')!.textContent=String(done);
    meter.querySelector('small')!.textContent=' / '+list.length;
    const bar=meter.querySelector('progress')!;bar.max=list.length;bar.value=done;
    meter.title=Math.round(done/list.length*100)+'%';
    if(kind==='ach')$('#steamcount').textContent='本周目目标 '+done+' / '+list.length+'（'+meter.title+'）　·　总计 '+ach.filter(a=>a.querySelector('input')!.checked).length+' / 75';
  }
  all('[data-counter]').forEach(el=>{
    const sec=byId(el.dataset.counter!)!;
    const boxes=sec.querySelectorAll('input[type=checkbox]');
    el.textContent=boxes.length?sec.querySelectorAll('input:checked').length+' / '+boxes.length:el.dataset.counter===current().last?'上次阅读':'';
    if(sec.id===current().last)el.closest('details')!.open=true;
  });
  all<HTMLAnchorElement>('.jump a').forEach(a=>a.classList.toggle('done',$(a.hash+' input') instanceof HTMLInputElement&&$<HTMLInputElement>(a.hash+' input').checked));
  filterAchievements();
}
fields.forEach(f=>f.addEventListener('input',()=>{
  current().progress[f.id]=f.type==='checkbox'?(f as HTMLInputElement).checked:f.value;
  save();if(f.type==='checkbox')refresh();
}));
const protect=all('section .detail,section .chapterIntro,section .body>p,section .out,section .items,section .table-wrap,section .jump')
  .filter(el=>!el.closest('#refs,#build,#lib')&&el.id!=='none');
const toggles=protect.map(el=>{
  const b=document.createElement('button');b.className='reveal';
  const a=el.closest('.ach');
  if(a)a.append(b);else el.before(b);
  const update=(on:boolean)=>{
    el.hidden=on;b.textContent=on?'＋ 展开'+(el.matches('.table-wrap')?'表格':'详情'):'－ 收起详情';
    b.setAttribute('aria-expanded',String(!on));
  };
  b.onclick=()=>update(!el.hidden);
  return {el,b,update};
});
function prefs(){
  document.documentElement.dataset.palette=state.palette==='paper'?'day':state.palette;
  document.documentElement.classList.toggle('large',state.large);
  $<HTMLInputElement>('#spoilers').checked=state.hide;
  $<HTMLInputElement>('#large').checked=state.large;
  all('[data-theme]').forEach(el=>pressed(el,el.dataset.theme===document.documentElement.dataset.palette));
  pressed($('#hideplot'),state.hide);
  $('#hideplot span').textContent=state.hide?'防剧透已开':'防剧透';
  toggles.forEach(({b,update})=>{b.hidden=!state.hide;update(state.hide)});
  filterAchievements();
}
all('[data-theme]').forEach(b=>b.onclick=()=>{state.palette=b.dataset.theme==='day'?'paper':b.dataset.theme!;prefs();save()});
$('#hideplot').onclick=$('#spoilers').onchange=()=>{state.hide=!state.hide;prefs();save()};
$('#large').onchange=()=>{state.large=!state.large;prefs();save()};
$('#print').onclick=()=>{close();window.print()};
$('#prefs').onclick=()=>$<HTMLDialogElement>('#preferences').showModal();
$('#profile').onclick=$('#manage').onclick=()=>$<HTMLDialogElement>('#profiles').showModal();
const reader=$('#reader'), home=$('#home');
let active='home',flashTimer:number;
function menu(open:boolean){
  document.body.classList.toggle('drawer',open);
  $('#veil').hidden=!open;reader.hidden=!open&&active==='home';
  $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=$('#toc').onclick=()=>menu(true);
$('#closemenu').onclick=$('#veil').onclick=()=>menu(false);
const searchIndex=all('section h1,section h3,section .body>p,section .warn,section .quest,section tr,section .subrow,section .book,section .ach,section .attr,section .out')
  .filter(e=>e.id!=='none').map((el,i)=>{
    el.id||='line'+i;
    return {el,section:el.closest('section')!,text:el.textContent!.replace(/＋ 展开详情|－ 收起详情/g,'').replace(/\s+/g,' ').trim()};
  });
function display(){
  let id=location.hash.slice(1)||'home';
  let target=byId(id),section=target?.closest('section');
  active=section?.id||'home';menu(false);close();
  home.hidden=!!section;
  sections.forEach(s=>s.hidden=s!==section);
  document.title=(section?.dataset.name||'莫哈维旅行手册')+' · Mojave Companion';
  const match=section?['save','all'].includes(active)?active:'root':'home';
  all<HTMLAnchorElement>('nav a').forEach(a=>a.classList.toggle('active',a.id==='read'?match==='root':a.hash==='#'+match));
  if(!section){window.scrollTo(0,0);return}
  if(!['all','refs','save','lib','crew','globes','casino','stars','caravan','stats','gra','recipes'].includes(active)){
    current().last=active;profileUI();save();refresh();
  }
  $('#crumb').textContent=section.dataset.name!;
  all<HTMLAnchorElement>('aside a').forEach(a=>{
    const selected=a.hash==='#'+active;a.classList.toggle('current',selected);
    if(selected)$('aside').scrollTop=Math.max(0,a.offsetTop-180);
  });
  if(!target||target===section){window.scrollTo(0,0);return}
  if(active==='all'){query.value='';filter='any';filterAchievements()}
  toggles.forEach(({el,update})=>{if(el.contains(target))update(false)});
  target=target.closest<HTMLElement>('.quest,.subrow,tr,.book,.ach')||target;
  target.scrollIntoView({block:'center'});
  all('.flash').forEach(e=>e.classList.remove('flash'));target.classList.add('flash');
  clearTimeout(flashTimer);flashTimer=window.setTimeout(()=>target?.classList.remove('flash'),2100);
}
function go(id:string){
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
  display();
}
history.scrollRestoration='manual';
window.onhashchange=display;
document.addEventListener('click',e=>{
  const a=(e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(a.hash.slice(1))}
});
$('#next').onclick=()=>{
  const next=all('.quest').find(el=>!el.querySelector('input')!.checked&&!el.querySelector('[data-tag="岔"]'));
  if(next)go(next.querySelector('input')!.id);else say('非分档任务步骤已全部勾选');
};
$('#copy').onclick=async()=>{
  const link=location.href.split('#')[0]+'#'+active;
  if(location.protocol==='file:'){say('本地预览仅在此设备可用，部署后可分享链接');return}
  try{await navigator.clipboard.writeText(link);say('已复制本章链接')}catch{prompt('复制本章链接',link)}
};
const find=$<HTMLInputElement>('#find'),hits=$('#hits');
function search(){
  const q=find.value.trim().toLowerCase();
  hits.replaceChildren();
  if(!q){hits.textContent='试试「劳尔」「善泉」「Jury Rigging」或「Vault 22」';return}
  const results=searchIndex.filter(x=>x.text.toLowerCase().includes(q));
  hits.textContent='共 '+results.length+' 处'+(results.length>60?'，显示前 60 处':'');
  for(const {el,section,text} of results.slice(0,60)){
    const a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span');
    const i=text.toLowerCase().indexOf(q);a.href='#'+el.id;
    b.textContent=section.dataset.name!;
    s.textContent=state.hide?(el.querySelector('.eng')?.textContent||'跳到匹配位置'):(i>22?'…':'')+text.slice(Math.max(0,i-22),i+q.length+56);
    a.append(b,s);hits.append(a);
  }
}
function lookup(){close();menu(false);$<HTMLDialogElement>('#lookup').showModal();find.focus();find.select();search()}
$('#search').onclick=lookup;find.oninput=search;
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape')menu(false);
  if(e.key==='Enter'&&document.activeElement===find)hits.querySelector('a')?.click();
  if((e.key==='/'&&!(e.target as Element).matches('input,textarea,select'))||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();lookup()}
});
all<HTMLDialogElement>('dialog').forEach(d=>d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()});
all('table').forEach(t=>{
  const names=Array.from(t.querySelectorAll('th')).map(h=>h.textContent!);
  t.querySelectorAll('tr').forEach(r=>r.querySelectorAll('td').forEach((td,i)=>td.dataset.th=names[i]));
});
const feedback=$<HTMLAnchorElement>('[data-feedback]');
if(feedback.hash&&location.hostname.endsWith('.github.io')){
  const owner=location.hostname.split('.')[0],repo=location.pathname.split('/')[1];
  feedback.href='https://github.com/'+owner+'/'+(!repo||repo==='index.html'?location.hostname:repo)+'/issues/new';
}
if(!feedback.hash)$('#report').hidden=true;
const offline=$('#offline');
if(location.protocol!=='file:'&&'serviceWorker' in navigator&&window.isSecureContext){
  offline.textContent='正在准备离线手册…';
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
    .then(()=>offline.textContent='离线手册已就绪，外部参考链接仍需网络。')
    .catch(()=>offline.textContent='离线缓存不可用，可继续在线阅读。');
}else offline.textContent='本地文件可直接阅读。安装到主屏幕需要通过 HTTPS 访问。';
restore();prefs();display();
