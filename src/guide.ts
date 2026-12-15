import { readFileSync } from 'node:fs';
import order from './data/chapters.json';
import achievements from './data/achievements.json';
import books from './data/books.json';

export const chapters = order.map(id => {
  if(id==='all') return {id,name:'成就追踪',num:'CHECKLIST / 75',title:'Steam 全成就核对表',body:['按实际解锁记录勾选。路线链接回到手册，时间链接打开 Pandallax 视频。切换角色可调整 74 或 75 项目标。']};
  const [head,...body]=readFileSync('src/content/'+id+'.md','utf8').trim().split(/\r?\n/).filter(Boolean);
  const [key,name,num,title]=head.split('|');
  if(key!=='# '+id)throw Error('检查章节名 '+id);
  return {id,name,num,title,body};
});
export const groups = [
  ['行前准备',0,3], ['莫哈维主线与支线',3,13], ['四部剧情 DLC',13,17],
  ['分线与结局',17,25], ['同伴与收集',25,34], ['成就与资料',34,36]
] as const;
const fmt=(s:string)=>s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const pad=(x:number)=>String(x).padStart(2,'0');
const bookMap = new Map<string,typeof chapters[number]>();
for(const c of chapters) for (const line of c.body) if(line.startsWith('^')) {
  for(const key of line.split('|').at(-1)!.split(' ').filter(Boolean))bookMap.set(key,c);
}
function library(){
  const skills:Record<number,string>={0:'科学 · Big Book of Science',8:'潜行 · Chinese Army: Special Ops Training Manual',16:'医疗 · D.C. Journal of Internal Medicine',22:"修理 · Dean’s Electronics",28:'爆炸 · Duck and Cover!',34:'近战 · Grognak the Barbarian',40:'枪械 · Guns and Bullets',46:'口才 · Lying, Congressional Style',52:'能量 · Nikola Tesla and You',58:'徒手 · Pugilism Illustrated',64:'交易 · Tales of a Junktown Jerky Vendor',70:'开锁 · Tumblers Today',76:'生存 · Wasteland Survival Guide'};
  return books.map((book,i)=>{
    const key=String(i+639), c=bookMap.get(key)!;
    return (skills[i]?'<h3>'+skills[i]+'</h3>':'')+
      `<div id="b${key}" class="book"><label class="row"><input id="book${pad(i+1)}" type="checkbox"><em>${pad(i+1)}</em><span>${book}</span></label><a href="#${c.id}">↩ ${c.name}</a></div>`;
  }).join('');
}
function checklist(){
  const categories:Record<number,string>={0:'本篇 · 角色与累计',23:'本篇 · 牌局与赌场',29:'本篇 · 主线与硬核',41:'本篇 · 支线任务',50:'Dead Money · 死钱',55:'Honest Hearts · 诚实之心',60:'Old World Blues · 旧世蓝调',65:'Lonesome Road · 孤独之路',70:'Gun Runners’ Arsenal · 军火商'};
  let group='';
  return `<div id="steamcount"></div><div class="filters"><button data-f="any">全部</button><button data-f="goal">本周目目标</button><button data-f="left">未完成</button><button data-f="done">已完成</button><input type="search" id="query" aria-label="筛选成就" placeholder="筛选成就名或条件"></div><p id="none" hidden>没有符合条件的成就。</p>`+
  achievements.map(([name,time,key,desc],i)=>{
    let html='';
    if(categories[i]){group='group'+i;html=`<h3 id="${group}">${categories[i]}<small></small></h3>`;}
    const [m,s]=time.split(':').map(Number);
    return html+`<div class="ach" id="ac${i}" data-cat="${group}"><label class="row"><input type="checkbox" id="ach${i}"><em>${pad(i+1)}</em><span><b>${name}</b><span class="detail">${desc}</span></span></label><a href="#${key}">路线</a><a title="视频章节" href="https://www.youtube.com/watch?v=FvocyFESRIQ&amp;t=${m*60+s}s">${time} ↗</a></div>`;
  }).join('');
}
const allies=['west','relief','vaults','carco','endcheck','red','red','north'];
const labels:Record<string,string>={'主':'主线','支':'支线','伴':'同伴','隐':'隐藏','岔':'分档'};
export function renderChapter({id,body}:typeof chapters[number]){
  let table=false,slot=0,html='';
  for (const line of body){
    if(table&&!line.startsWith(':')){html+='</tbody></table></div>';table=false}
    let [a,...b]=line.slice(1).split('|');
    switch(line[0]){
      case '%': {
        const [type,name,desc]=b;
        html+=`<div class="row quest"><input type="checkbox" id="${a}" aria-label="${name.replaceAll('"','&quot;')}"><span class="tag" data-tag="${type}">${labels[type]}</span><div><label for="${a}" class="eng">${name}</label><div class="detail">${fmt(desc)}</div></div></div>`;break;
      }
      case '^':
        html+='<div class="out"><strong>离区前　</strong>'+b[0]+(b[1]?'<br><strong>查书　</strong>'+b[1].split(' ').filter(Boolean).map(k=>'<a href="#b'+k+'">#'+pad(+k-638)+'</a>').join(' '):'')+'</div>';break;
      case '#':html+='<h3>'+line.slice(3)+'</h3>';break;
      case '!':html+='<div class="warn"><b>'+a+'</b>'+fmt(b[0])+'</div>';break;
      case '@':table=true;html+='<div class="table-wrap"><table><thead><tr><th>'+[a,...b].join('</th><th>')+'</th></tr></thead><tbody>';break;
      case ':':html+='<tr><td>'+[a+(id==='save'?'<input class="slot" aria-label="'+a+' 的存档编号" placeholder="编号 / 时间" id="slot'+(++slot)+'">':''),...b].join('</td><td>')+'</td></tr>';break;
      case '$':html+='<div class="attr">'+[a,...b].map(t=>'<b>'+t+'</b>').join('')+'</div>';break;
      case '?':html+='<div class="items">'+b.map((s,i)=>`<div class="subrow"><label class="row"><input type="checkbox" id="z${a}${i}"><span>${fmt(s)}</span></label>${a==='crew'?'<a href="#'+allies[i]+'">相关章节 →</a>':''}</div>`).join('')+'</div>';break;
      case '>':html+='<label class="note">'+a+'<textarea id="n'+id+'" rows="3" placeholder="'+b[0]+'"></textarea></label>';break;
      default:html+=line==='BOOKDATA'?library():'<p>'+fmt(line)+'</p>';
    }
  }
  if(table)html+='</tbody></table></div>';
  if(id==='all')html+=checklist();
  const links=achievements.map(([name,,key],i)=>key===id?`<a href="#ac${i}">${name}</a>`:'').join('');
  if(links)html+='<div class="jump"><strong>关联成就</strong>'+links+'</div>';
  return html.replaceAll('<a href="https:','<a target="_blank" rel="noreferrer" href="https:');
}
