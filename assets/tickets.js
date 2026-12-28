/* 工单流程：流程图 + 勾选清单。流程内容改 steps()，人员与标签改下面的常量。 */
{
const PM='Kevin Chou（PM）';
const VERSIONS=['FUSION红版','FUSION綠版','FUSION藍版','Fusion新红版'];
const TYPES={req:'需求单',bug:'异常单',game:'电子单'};
const M_BACK='BackEnd、客服',M_FRONT='客服、pc後台、Frontend';
const SCENES=[
  ['back','后端／后台异常','后端、后台功能异常、问题无法判别、夜班开单'],
  ['front','前端','PC、H5 前端问题'],
  ['typo','错字或提示有误','提交 PM 群并开给 PM']];

const $=i=>document.getElementById(i);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('tk_'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('tk_'+k,JSON.stringify(v))}catch{}};
const now=()=>new Date(Date.now()+288e5).toISOString();
const stamp=()=>{const v=now();return `${v.slice(5,7)}/${v.slice(8,10)} ${v.slice(11,16)}`};
const blank=type=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type,site:'',desc:'',no:'',date:now().slice(0,10),vers:[],pick:{},chk:{},at:stamp(),done:''});
let list=load('list',[]),cur=load('cur',''),arm='',timer;
if(!list.length)list=[blank('req')];
const T=()=>list.find(t=>t.id===cur)||(cur=list[0].id,list[0]);

/* ---------- 依单别与已选答案算出内容 ---------- */
function info(t){
  const site=t.site||'站点名',desc=t.desc,typo=t.type==='bug'&&t.pick.scene==='typo';
  if(t.type==='req')return {kind:'任务',who:PM,mod:M_BACK,title:`（需求）${site} ${desc||'需求描述'}`,
    text:'1. 现行功能位置：\n2. 新需求的目的：\n3. 业主期望操作方式：\n4. 是否有竞品可以参考：'};
  if(t.type==='bug')return {kind:'故障',
    who:typo?PM:t.pick.cls==='yes'?'依技术分类的对应技术':t.pick.cls==='no'?'值班技术':'待判断',
    mod:!t.pick.scene?'待判断':t.pick.scene==='back'?M_BACK:M_FRONT,title:`${site} ${desc||'反馈问题描述'}`,
    text:`站点：${t.site}\n故障状况：\nDemo 前台能否复现：\nDemo 后台能否复现：\n截图：`};
  const down=t.pick.act==='down';
  return {kind:'任务',who:down?'值班技术':'游戏上线当周的值班技术',mod:'決策',
    title:`${t.date.replaceAll('-','/')||'日期'} ${t.site||'平台名'} ${down?'游戏下架':'新游戏上线'}【${desc||'游戏名称'}】`,
    text:down?'下架日期：\n游戏列表：':'上架日期：\n游戏列表：\n强制横／竖屏：'};
}
/* 步骤：start 起点；ask 判断题 opts=[值,文字,说明,结束语]，有结束语代表流程到此为止；items=[id,文字,说明] */
function steps(t){
  const f=info(t),tag=['tag','标签：反馈版本与站点名','多版本或多站点请全部选取'];
  const base=[['proj','项目：融合版'],['kind',`问题类型：${f.kind}`],['title','工单名称已依格式填写']];
  if(t.type==='req')return [
    {id:'s',name:'业主提出需求',start:1},
    {id:'dup',name:'先前提交过？',ask:[['no','没有提交过','可以开单'],['yes','已经提交过','','不重复开单，查看原工单']]},
    {id:'col',name:'收集需求内容',items:[['c1','现行功能位置','例如：PC后台 → 现金系统 → 人工入款 → 添加入款'],['c2','新需求的目的','例如：可增加会员投注意愿、分析哪个彩种受欢迎'],['c3','业主期望操作方式','希望可详述'],['c4','是否有竞品可以参考','附图或连结']]},
    {id:'new',name:'建立工单',items:[...base,['who','经办人：'+f.who],['mod','模块：'+f.mod],tag]},
    {id:'send',name:'发产品群',items:[['grp','工单已发到产品群']]},
    {id:'trk',name:'追踪状态',items:[['st','已确认工单状态','POSTPONED 代表暂时不处理，原因 PM 会写在备注']]}];
  if(t.type==='bug'){
    const typo=t.pick.scene==='typo';
    return [
    {id:'s',name:'收到异常反馈',start:1},
    {id:'scene',name:'哪种情境？',ask:SCENES},
    {id:'chk',name:'整理状况',items:[['b1','故障状况已详细描述'],['b2','已附上截图'],['b3','已确认 Demo 前后台能否复现','结果需写进工单说明']]},
    ...(typo?[{id:'pmg',name:'提交 PM 群',items:[['pm','已提交到 PM 群']]}]:[
    {id:'big',name:'发大群',items:[['bg','异常已发到大群']]},
    {id:'claim',name:'下班前有认领？',ask:[['no','没有技术认领','需要开单'],['yes','已有技术认领','','由技术处理，暂不开单']]},
    {id:'cls',name:'能分类技术？',ask:[['yes','可以分类','开给对应技术'],['no','无法分类','开给值班技术']]}]),
    {id:'new',name:'建立工单',items:[...base,['who','经办人：'+f.who],['mod','模块：'+f.mod],tag]},
    ...(typo?[]:[{id:'dm',name:'私讯技术',items:[['dm','已私讯通知技术']]}]),
    {id:'hand',name:'填交接表',items:[['bt','已填写交接表的 bug 追踪']]}];
  }
  const down=t.pick.act==='down';
  return [
    {id:'s',name:'游戏上下架',start:1},
    {id:'act',name:'上架或下架？',ask:[['up','上架','新游戏上线'],['down','下架','游戏下架']]},
    ...(down?[]:[{id:'pre',name:'上架前确认',items:[['g1','三方已提供游戏列表'],['g2','已确认游戏是否强制横屏或竖屏']]}]),
    {id:'new',name:'建立工单',items:[...base,['date',`${down?'下架':'上架'}日期已填写`,'上架或下架都必须填写日期'],['who','经办人：'+f.who],['mod','模块：'+f.mod,'可参考 QA']]},
    {id:'send',name:'通知',items:[['eg','已提交到电子群'],['dm','已私讯值班技术']]},
    {id:'rec',name:'填写记录',items:[['r1','已填写至交接表'],['r2','已填写至需求单']]}];
}
/* 每步状态：done 完成 / now 目前 / wait 未到 / off 流程已结束 */
function evalSteps(t){
  let open=true,end='';const ss=steps(t);
  for(const s of ss){
    if(end){s.st='off';continue}
    if(s.start){s.st='done';continue}
    if(s.ask){const o=s.ask.find(o=>o[0]===t.pick[s.id]);s.ok=!!o;if(o?.[3])end=o[3]}
    else s.ok=s.items.every(i=>t.chk[i[0]]);
    s.st=s.ok?'done':open?'now':'wait';if(!s.ok)open=false;
  }
  const live=ss.filter(s=>s.st!=='off'&&!s.start);
  const n=live.reduce((a,s)=>a+(s.ask?1:s.items.length),0),d=live.reduce((a,s)=>a+(s.ask?+s.ok:s.items.filter(i=>t.chk[i[0]]).length),0);
  return {ss,end,n,d,next:live.find(s=>!s.ok)};
}

/* ---------- 画面 ---------- */
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(cls,text,fn,on,label){const b=el('button',cls,text);b.type='button';b.onclick=fn;if(on!=null)b.setAttribute('aria-pressed',on);if(label)b.setAttribute('aria-label',label);return b}
const nameOf=t=>t.site||t.desc?[t.site,t.desc].filter(Boolean).join(' '):'未命名工单';
// 改答案后，内容跟着变的项目要取消勾选，重新确认
const choose=(t,id,v)=>edit(()=>{const a=info(t);if(t.pick[id]===v)delete t.pick[id];else t.pick[id]=v;
  const b=info(t);for(const k of ['who','mod','title'])if(a[k]!==b[k])delete t.chk[k]});

function drawFlow(t,r){
  $('flow').replaceChildren(...r.ss.map(s=>{
    const li=el('li',s.st+(s.ask?' ask':'')),b=btn('node','',()=>{const e=$('st-'+s.id);e?.scrollIntoView({block:'center'});e?.querySelector('input,button')?.focus({preventScroll:true})});
    b.append(el('span','',s.name));if(s.start)b.disabled=true;
    li.append(b);
    if(s.items)li.append(el('small','n',`${s.items.filter(i=>t.chk[i[0]]).length}/${s.items.length}`));
    if(s.ask){const o=s.ask.find(o=>o[0]===t.pick[s.id]);const w=el('div','br');
      w.append(...s.ask.map(a=>{const x=btn(a===o?'on':'',a[1],()=>choose(t,s.id,a[0]),a===o);if(a[3])x.append(el('em','',a[3]));return x}));li.append(w)}
    return li}));
}
function drawList(t,r){
  $('kSteps').replaceChildren(...r.ss.filter(s=>!s.start).map((s,i)=>{
    const sec=el('section','stp '+s.st);sec.id='st-'+s.id;
    const h=el('h3','',s.name);h.prepend(el('span','n',String(i+1)));sec.append(h);
    if(s.st==='off'){sec.append(el('p','empty','流程已在前面结束，不需执行'));return sec}
    if(s.ask){const g=el('div','opt');g.append(...s.ask.map(o=>{const b=btn('',o[1],()=>choose(t,s.id,o[0]),t.pick[s.id]===o[0]);b.append(el('small','',o[3]||o[2]));return b}));sec.append(g)}
    else for(const [id,text,note] of s.items){
      const l=el('label'),c=el('input');c.type='checkbox';c.id='ck-'+id;c.checked=!!t.chk[id];
      c.onchange=()=>edit(()=>{if(c.checked)t.chk[id]=stamp();else delete t.chk[id]});
      const w=el('span','',text);if(note)w.append(el('small','',note));
      l.append(c,w);if(t.chk[id])l.append(el('time','n',t.chk[id]));sec.append(l)}
    return sec}));
}
async function copy(text,b){let ok=true;const old=b.textContent;
  try{await navigator.clipboard.writeText(text)}catch{const a=el('textarea');a.value=text;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove();b.focus()}
  b.textContent=ok?'已复制':'复制失败';setTimeout(()=>b.textContent=old,1500)}
function drawFields(t){
  const f=info(t),tags=[...t.vers,t.site].filter(Boolean).join(' ');
  const rows=[['工单名称',f.title,1],['项目','融合版'],['问题类型',f.kind],['经办人',f.who],['模块',f.mod]];
  if(t.type!=='game')rows.push(['标签',tags||'请选择版本并填写站点名',tags?1:0]);
  rows.push(['说明',f.text,1]);
  $('kOut').replaceChildren(...rows.map(([k,v,c])=>{const d=el('div');d.append(el('dt','',k),el('dd','',v));if(c){const b=btn('btn s','复制',()=>copy(v,b),null,'复制'+k);d.append(b)}return d}));
}
function drawTickets(){
  const row=t=>{const r=evalSteps(t),li=el('li',t.id===cur?'cur':''),b=btn('go','',()=>{cur=t.id;arm='';draw();$('vT').scrollIntoView()});
    b.append(el('b','',nameOf(t)),el('small','',`${TYPES[t.type]}${t.no?' '+t.no:''}，${t.done?t.done+' 完成':t.at+' 建立'}`));
    const p=el('span','n',r.end&&!t.done?'不需开单':`${r.d}/${r.n}`);
    li.append(b,p,btn('btn s d',arm===t.id?'确定删除':'删除',()=>{
      if(arm!==t.id){arm=t.id;clearTimeout(timer);timer=setTimeout(()=>{arm='';drawTickets()},4000);drawTickets();return}
      arm='';list=list.filter(x=>x!==t);if(!list.length)list=[blank(t.type)];draw()},null,'删除 '+nameOf(t)));return li};
  const a=list.filter(t=>!t.done),d=list.filter(t=>t.done);
  $('kN').textContent=a.length+' 张进行中';
  $('kList').replaceChildren(...(a.length?a.map(row):[el('li','empty','目前没有进行中的工单')]));
  $('kDoneBox').hidden=!d.length;$('kDoneN').textContent=`已完成 ${d.length} 张`;$('kDone').replaceChildren(...d.map(row));
}
function draw(){
  const t=T(),r=evalSteps(t),f=document.activeElement,fid=f?.id;
  for(const b of $('kTypes').children)b.setAttribute('aria-pressed',b.dataset.v===t.type);
  $('k1').textContent=nameOf(t);$('k2').textContent=TYPES[t.type];
  $('k3').textContent=t.done?'已完成':r.end||r.next?.name||'全部完成，可结案';$('k3').classList.toggle('hot',!t.done&&!!r.next);
  $('k4').textContent=`${r.d}/${r.n}`;$('kBar').style.width=(r.n?r.d/r.n*100:0)+'%';
  drawFlow(t,r);drawList(t,r);drawFields(t);drawTickets();
  $('kSiteL').textContent=t.type==='game'?'平台名':'站点名';$('kDescL').textContent={req:'需求描述',bug:'问题描述',game:'游戏名称'}[t.type];
  for(const [i,k] of [['kSite','site'],['kDesc','desc'],['kNo','no'],['kDate','date']])if($(i).value!==t[k])$(i).value=t[k];
  $('kDateBox').hidden=t.type!=='game';$('kVerBox').hidden=t.type==='game';
  $('kVers').replaceChildren(...VERSIONS.map(v=>btn('pill',v,()=>edit(()=>t.vers=t.vers.includes(v)?t.vers.filter(x=>x!==v):[...t.vers,v]),t.vers.includes(v))));
  const left=r.end?0:r.n-r.d;
  $('kFin').textContent=t.done?'重新开启':r.end?'不需开单，结案':'标记完成';$('kFin').setAttribute('aria-disabled',!t.done&&left>0);
  $('kMsg').textContent=t.done?`${t.done} 完成`:r.end?r.end:left?`还有 ${left} 项未完成`:'所有项目都已勾选';
  save('list',list);save('cur',cur);
  if(fid&&!f.isConnected)$(fid)?.focus({preventScroll:true});
}
/* 重画后把键盘焦点放回同一个按钮 */
function edit(fn){const f=document.activeElement,box=f?.id?null:f?.closest?.('#flow,#kSteps,#kVers'),i=box?[...box.querySelectorAll('button')].indexOf(f):-1;
  fn();draw();if(i>=0)box.querySelectorAll('button')[i]?.focus({preventScroll:true})}

$('kTypes').onclick=e=>{const v=e.target.closest('button')?.dataset.v,t=T();if(!v||v===t.type)return;
  // 已经开始勾选的单不改类型，另开一张，避免勾选纪录混在一起
  if(Object.keys(t.chk).length||Object.keys(t.pick).length||t.done){const x=list.find(x=>x.type===v&&!x.done&&!x.site&&!x.desc&&!Object.keys(x.chk).length&&!Object.keys(x.pick).length)||blank(v);
    if(!list.includes(x))list.unshift(x);cur=x.id}else t.type=v;draw()};
$('kNew').onclick=()=>{const t=blank(T().type);list.unshift(t);cur=t.id;draw();$('kSite').focus()};
for(const [i,k] of [['kSite','site'],['kDesc','desc'],['kNo','no'],['kDate','date']])$(i).oninput=e=>{T()[k]=e.target.value;draw()};
$('kFin').onclick=()=>{const t=T();if(t.done){t.done='';draw();return}
  const r=evalSteps(t);if(!r.end&&r.d<r.n){$('st-'+r.next.id).scrollIntoView({block:'center'});return}
  t.done=stamp();draw()};
$('kClear').onclick=()=>edit(()=>{const t=T();t.chk={};t.pick={};t.done=''});

/* ---------- 分页 ---------- */
function view(){const k=location.hash==='#ticket';$('vN').hidden=k;$('vT').hidden=!k;
  for(const a of document.querySelectorAll('#nav a'))a.toggleAttribute('aria-current',(a.hash==='#ticket')===k);
  dispatchEvent(new Event('resize'))}
addEventListener('hashchange',()=>{view();scrollTo(0,0)});
draw();view();
}
