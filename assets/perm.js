/* 权限说明：配置规范、权限查询、排查。资料在 perm-data.js。 */
{
const $=i=>document.getElementById(i);
function el(tag,cls,...kids){const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null));return e}
function btn(cls,text,fn,on){const b=el('button',cls,text);b.type='button';b.onclick=fn;if(on!=null)b.setAttribute('aria-pressed',on);return b}
const FN=PERM.map(([m,g,p,s,page,rows,notes])=>({m,g,p,s,page,rows,notes,id:[m,p,s].join('|'),name:p+(s?' - '+s:'')}));
const byId=new Map(FN.map(f=>[f.id,f])),MODS=[...new Set(FN.map(f=>f.m))];

/* 查看或操作：先看原文件说明，没写的按名称归类，分不清的一律算操作 */
function kind([a,b,c,n]){
  if(!c)return'view';
  if(/赛果|^(新增|编辑|删除|修改)/.test(c))return'act';
  if(/^(查询用户信息|工资统计设置|支付设定|关连用户|搜索上级代理|同IP用户|会员详情内获取会员金流记录)$/.test(c))return'view';
  if(/^(查看|获取|取得)/.test(c)||/^(访问|成员)授权$/.test(c))return'view';
  if(/(新增|编辑|删除|修改|移除|禁用|启用|撤销|撤单|保存|储存|改变|切换|设定|关闭|开启|绑定|导出|下载|补)/.test(c)&&!/(列表|类型|详情|选项)$/.test(c))return'act';
  if(/加载|可查询|可查看|展示|搜索|用于/.test(n)&&!/按钮|操作/.test(n))return'view';
  if(/权限|点击|可编辑|可删除|按钮|操作/.test(n))return'act';
  if(a==='报表'||/(列表|类型|查看|详情|详请|详细|选项|查询|明细|搜索|历史|分类|大类|金额|比例配置|关连用户)$/.test(c)&&!/^(出款|申请)金额/.test(c))return'view';
  return'act';
}

/* ---------- A 配置规范 ---------- */
const TREE=[['现金系统',['用户','报表','内容','现金系统','系统','共同权限','彩票管理']],['人工入款',['线上出款','人工出款','人工入款','线上入款','公司入款','金流管理']],['新增',['查询用户信息','获取层级列表','导入','入款类型列表','新增','修改备注']]];
const TICK=new Set(['现金系统','人工入款','查询用户信息','获取层级列表','导入','入款类型列表','新增']);
$('eTree').replaceChildren(...TREE.map(([now,l],i)=>el('div','',el('b','',['第一层：模块','第二层：页面','第三层：动作'][i]),el('ul','',...l.map(t=>el('li',(TICK.has(t)?'on':'')+(i<2&&t===now?' cur':''),t))))));
const RULES=[
  ['页面权限先勾','第三层标示「-」或空白时，勾到第二层就可以。没有第二层，左侧菜单与页面都打不开。','利率设定、发放记录'],
  ['加载与功能成对配','「页面加载」负责带出资料和下拉选项，「功能权限」负责按钮能不能用。只勾其中一种，功能就不完整。','线上出款要勾页面、确认、锁定，也要勾支付银行列表'],
  ['关联页面不能漏','不少页面会向其他模块要资料。即使对方不需要操作那个页面，也要一并勾选。','人工入款需要「用户 › 会员层级管理」'],
  ['会员详情看共同权限','从任何页面点开会员详情，用的都是「共同权限 › 会员详情查看」，每个页签分开控制。','金流记录、订单列表、提现帐号'],
  ['只读帐号只配加载','可以只配页面加载、不配功能权限，对方就只能查看、不能修改。','代理工资设置的工资统计设置'],
  ['同名两项都要勾','「用户 › 渠道管理」里有两个「电子游艺开关」，两个都勾才会生效。','渠道管理 - 电子游艺开关'],
  ['改完要重新登录','按钮是否显示取决于登录时的权限。调整后请对方重新登录后台，再确认结果。','渠道商户设置、返水管理黑名单'],
  ['体育用新版','体育权限请勾「体育管理(新)」。原文件已把旧版「体育管理」隐藏，这里没有收录。','注单管理、比赛管理'],
];
$('eRules').replaceChildren(...RULES.map(([t,d,x],i)=>el('li','',el('span','n',String(i+1).padStart(2,'0')),el('div','',el('h3','',t),el('p','',d),el('small','','例：'+x)))));
const dep=new Map();
for(const f of FN)for(const [a,b,c] of f.rows)if(!c&&b!==f.p){const k=a+' › '+b;if(!dep.has(k))dep.set(k,{b,l:new Set()});dep.get(k).l.add(f)}
$('eDep').replaceChildren(...[...dep].filter(([,v])=>v.l.size>3).sort((x,y)=>y[1].l.size-x[1].l.size).map(([k,v])=>{
  const names=[...new Set([...v.l].map(f=>f.p))],td=el('td','',names.slice(0,6).join('、')+(names.length>6?` 等 ${names.length} 个页面`:''));td.dataset.l='用到的页面';
  const n=el('td','n',String(v.l.size));n.dataset.l='功能数';
  return el('tr','',el('th','',k),n,td)}));

/* ---------- B 权限查询 ---------- */
let S={sel:[],done:[],ro:false,view:'map'};try{S={...S,...JSON.parse(localStorage.getItem('perm-v1')||'{}')}}catch{}
S.sel=S.sel.filter(i=>byId.has(i));
let mod=MODS[0];
const save=()=>{try{localStorage.setItem('perm-v1',JSON.stringify(S))}catch{}};
const has=id=>S.sel.includes(id);
function toggle(ids,on){S.sel=on?[...new Set([...S.sel,...ids])]:S.sel.filter(i=>!ids.includes(i));save();drawList();drawOut()}
const norm=s=>s.toLowerCase().replace(/\s/g,'');
function drawList(){
  let raw=$('eq').value.trim();try{raw=window.GJ_MATCH?.t2s(raw)??raw}catch{}
  const q=norm(raw);
  $('eMods').replaceChildren(...MODS.map(m=>{const n=S.sel.filter(i=>byId.get(i).m===m).length,b=btn('pill',m,()=>{mod=m;$('eq').value='';drawList()},!q&&m===mod);if(n)b.append(el('span','n',String(n)));return b}));
  const hit=f=>!q?f.m===mod:norm(f.m+f.g+f.p+f.s).includes(q)||f.rows.some(r=>norm(r[1]+r[2]).includes(q));
  const pages=new Map();for(const f of FN.filter(hit)){const k=f.m+'|'+f.p;if(!pages.has(k))pages.set(k,[]);pages.get(k).push(f)}
  let last='';const out=[];
  for(const l of pages.values()){
    const f0=l[0],head=q?f0.m+(f0.g?' › '+f0.g:''):f0.g;
    if(head&&head!==last)out.push(el('h3','',head));last=head;
    const ids=l.map(f=>f.id),all=ids.every(has);
    out.push(el('div','ep',el('div','',el('b','',f0.p),l.length>1?btn('btn s',all?'取消':'全选',()=>toggle(ids,!all)):null),
      el('div','pills',...l.map(f=>btn('pill',f.s||'主页面',()=>toggle([f.id],!has(f.id)),has(f.id))))));
  }
  $('eList').replaceChildren(...(out.length?out:[el('p','empty',`找不到「${raw}」，请换页面名称或权限名称试试。`)]));
  $('eCnt').textContent=q?`${pages.size} 个页面符合`:`${mod}，${pages.size} 个页面`;
}
/* 合并所选功能需要的权限 */
function merged(){
  const t=new Map();
  for(const id of S.sel){const f=byId.get(id);for(const r of f.rows){
    if(S.ro&&kind(r)==='act')continue;
    const k=r[0]+' › '+r[1];if(!t.has(k))t.set(k,new Map());
    const g=t.get(k);if(!g.has(r[2]))g.set(r[2],{k:kind(r),n:new Set(),f:new Set()});
    if(r[3]&&!/^(功能权限|目前需要)$|^(左菜单进入|页面进入|页面加载|页面数据|基本资料加载|加载页)/.test(r[3])||/未开启|用于/.test(r[3]))g.get(r[2]).n.add(r[3]);g.get(r[2]).f.add(f)}}
  return new Map([...t].sort((a,b)=>rank(a[0])-rank(b[0])).map(([k,g])=>[k,new Map([...g].sort((a,b)=>!!a[0]-!!b[0]))]));
}
const rank=k=>{const m=k.split(' › ')[0],i=MODS.indexOf(m);return i<0?99:i};
/* 配置图：每个要勾的页面一张，三层对照后台画面。没列出的同层项目以「…」表示 */
const ALL=new Map();
for(const f of FN)for(const [a,b,c] of f.rows){if(!ALL.has(a))ALL.set(a,new Map());const m=ALL.get(a);if(!m.has(b))m.set(b,new Set());if(c)m.get(b).add(c)}
const TOP=[...MODS,...[...ALL.keys()].filter(a=>!MODS.includes(a))];
function near(list,must,first,cur,n){
  const at=list.indexOf(cur),keep=new Set(must);
  for(const x of list.map((t,i)=>[t,(first.has(t)?0:1000)+Math.abs(i-at)]).sort((a,b)=>a[1]-b[1])){if(keep.size>=n)break;keep.add(x[0])}
  return[list.filter(t=>keep.has(t)),keep.size<list.length];
}
function map(k,g,t){
  const [a,b]=k.split(' › '),pages=new Set([...t.keys()].filter(x=>x.startsWith(a+' › ')).map(x=>x.split(' › ')[1])),mods=new Set([...t.keys()].map(x=>x.split(' › ')[0]));
  const need=new Set([...g.keys()].filter(Boolean)),acts=[...ALL.get(a).get(b)];
  const col=(head,[l,more],on,cur)=>el('div','',el('b','',head),el('ul','',...l.flatMap(x=>{
    const li=()=>{const e=el('li',[on.has(x)?'on':'',x===cur?'cur':'',!cur&&g.get(x)?.k==='act'?'act':''].filter(Boolean).join(' '),el('span','',x));e.dataset.on=on.has(x)?1:0;return e};
    return !cur&&b==='渠道管理'&&x==='电子游艺开关'?[li(),li()]:[li()]}),more?el('li','more','… 其余未列出'):null));
  const c3=col('第三层：动作',near(acts,need,need,[...need][0]??acts[0],Math.max(6,need.size+1)),need);
  if(!need.size)c3.querySelector('ul').prepend(el('li','more',g.get('')?.n.size?[...g.get('').n].join('；'):'勾到第二层即可'));
  return el('div','tree',col('第一层：模块',near(TOP,[a],mods,a,7),mods,a),col('第二层：页面',near([...ALL.get(a).keys()],[b],pages,b,7),pages,b),c3);
}
function drawOut(){
  const t=merged(),own=new Set(S.sel.map(i=>byId.get(i).m+' › '+byId.get(i).p));
  const paths=[...t].flatMap(([k,g])=>[...g.keys()].map(c=>k+' › '+c)),d=paths.filter(p=>S.done.includes(p)).length;
  $('eSel').replaceChildren(...S.sel.map(i=>btn('pill',byId.get(i).name+'  ×',()=>toggle([i],false))));
  $('eN').textContent=paths.length?`已勾 ${d} / ${paths.length}`:'未选择';
  $('eN').className='badge mono'+(paths.length&&d===paths.length?' ok':'');
  for(const b of $('eRo').children)b.setAttribute('aria-pressed',(b.dataset.r==='1')===S.ro);
  for(const b of $('eView').children)b.setAttribute('aria-pressed',b.dataset.w===S.view);
  $('eTools').hidden=!S.sel.length;$('eN').hidden=S.view==='map'&&paths.length>0;
  const lone=[...new Set(S.sel.map(i=>byId.get(i)).filter(f=>f.s&&byId.has([f.m,f.p,''].join('|'))&&!has([f.m,f.p,''].join('|'))).map(f=>[f.m,f.p,''].join('|')))]
    .filter(i=>{const f=byId.get(i);return!t.get(f.m+' › '+f.p)?.has('')});
  $('eHint').replaceChildren(...(lone.length?[el('span','','只选了子功能，还没选主页面：'+lone.map(i=>byId.get(i).p).join('、')),btn('btn s','加入主页面',()=>toggle(lone,true))]:[]));$('eHint').hidden=!lone.length;
  $('eOut').replaceChildren(...(paths.length&&S.view==='map'?[...t].map(([k,g],i)=>el('section','et',el('h3','',el('span','n',`${i+1}/${t.size}`),k,own.has(k)?null:el('span','badge','关联权限')),map(k,g,t))):paths.length?[...t].map(([k,g])=>el('section','et',el('h3','',k,own.has(k)?null:el('span','badge','关联权限')),...[...g].map(([c,v])=>{
    const p=k+' › '+c,i=el('input');i.type='checkbox';i.checked=S.done.includes(p);
    i.onchange=()=>{S.done=i.checked?[...S.done,p]:S.done.filter(x=>x!==p);save();const y=scrollY;drawOut();scrollTo(0,y);[...$('eOut').querySelectorAll('input')][paths.indexOf(p)]?.focus({preventScroll:true})};
    return el('label','',i,el('span','',c||'页面本身（第二层）',v.n.size?el('small','',[...v.n].join('；')):null),el('em',v.k,v.k==='view'?'查看':'操作'))}))):
    [el('p','empty',S.sel.length?'所选功能没有查看类权限，请改选「全部权限」。':'从左侧选择要开放的功能，这里会直接显示配置图，重复的权限会自动合并。')]));
  const notes=S.sel.map(i=>byId.get(i)).filter(f=>f.notes.length);
  $('eNotes').replaceChildren(...notes.flatMap(f=>f.notes.map(n=>el('li','',el('b','',f.name+'：'),n))));$('eNoteBox').hidden=!notes.length;
}
const text=()=>[`权限配置单${S.ro?'（只读）':''}`,'功能：'+S.sel.map(i=>byId.get(i).name).join('、'),...[...merged()].flatMap(([k,g])=>['','【'+k+'】',...[...g].map(([c,v])=>'- '+(c||'页面本身')+(v.n.size?`（${[...v.n].join('；')}）`:''))]),'','设置完成后，请重新登录后台确认。'].join('\n');
$('eCopy').onclick=async()=>{const b=$('eCopy');let ok=true;try{await navigator.clipboard.writeText(text())}catch{const a=el('textarea');a.value=text();document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}
  b.textContent=ok?'已复制':'复制失败';setTimeout(()=>b.textContent='复制配置单',1500)};
$('eClear').onclick=()=>{S.sel=[];S.done=[];save();drawList();drawOut()};
$('eRo').onclick=e=>{const r=e.target.closest('button')?.dataset.r;if(r){S.ro=r==='1';save();drawOut()}};
$('eView').onclick=e=>{const w=e.target.closest('button')?.dataset.w;if(w){S.view=w;save();drawOut()}};
$('eq').oninput=drawList;
drawList();drawOut();

/* ---------- C 排查 ---------- */
const FIX=[
  ['提示「您的帐号没有访问此接口的权限」','页面或弹窗要用的权限没有勾齐，常见是漏了关联权限。','到「权限查询」选该功能，逐项对照后台的勾选。'],
  ['下拉选单是空的，或列表没有资料','「页面加载」类权限没有勾。','对照标示「查看」的项目。例如成员授权的下拉选单，需要「系统 › 管理员信息」。'],
  ['按钮没有显示','功能权限没有勾，或勾选后还没重新登录。','补勾后请对方重新登录。「一键启用」「一键禁用」要先勾选列表资料才会出现。'],
  ['能打开页面，但不能修改','只配了页面加载，没有配功能权限。','需要修改时，补勾标示「操作」的项目；若是只读帐号，属正常。'],
  ['会员详情缺少页签','「共同权限 › 会员详情查看」没有勾该页签。','到「权限查询」选「用户 › 会员详情」对应的页签。'],
  ['体育工资管理进入后没有资料','「编辑工资」没有开启。','勾选「体育管理(新) › 工资管理 › 编辑工资」。'],
  ['电子游艺开关勾了仍没有作用','同名权限只勾了一个。','「用户 › 渠道管理」里的两个「电子游艺开关」都要勾。'],
  ['全部勾齐仍有错误','可能不是权限配置问题。','附上错误截图与配置单，通知技术人员。'],
];
$('eFix').replaceChildren(...FIX.map(([a,b,c])=>{const x=el('td','',b),y=el('td','',c);x.dataset.l='原因';y.dataset.l='处理';return el('tr','',el('th','',a),x,y)}));
const open=FN.flatMap(f=>f.notes.filter(n=>/^(原文件|较新)/.test(n)).map(n=>[f,n]));
$('eOpenN').textContent=open.length+' 项';
$('eOpen').replaceChildren(...open.map(([f,n])=>{const a=el('td','',n),b=el('td','n','P.'+f.page);a.dataset.l='内容';b.dataset.l='原文件';return el('tr','',el('th','',f.m+' › '+f.name),a,b)}));
}
