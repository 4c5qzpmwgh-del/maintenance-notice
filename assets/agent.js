/* 代理说明：操作说明 GUIDE、返佣计算、排查流程 CASES。
   储存库是公开的，请勿在这里写入帐号密码。 */
{
const $=i=>document.getElementById(i);
function el(tag,cls,...kids){const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null));return e}
function btn(cls,text,fn,on){const b=el('button',cls,text);b.type='button';b.onclick=fn;if(on!=null)b.setAttribute('aria-pressed',on);return b}

/* ---------- A 操作说明 ---------- */
const DIFF=[
  ['建立方式','开户类别选「代理」','开户类别选「任务号」'],
  ['建立装置','原文件未注明限制','仅 PC 端'],
  ['前台登录','「特殊代理登录」入口，IP 需在白名单','一般登录，与普通会员相同'],
  ['开下级','可以，能开特殊代理与任务号','不可以'],
  ['查询位置','后台：用户 → 特殊代理管理','前台：代理中心 → 团队总览 → 任务号列表'],
  ['加钱','自行充值，选任意渠道即自动成功','由特殊代理在任务号列表协助充值'],
  ['报表','不计入','不计入，也不计算平台费用'],
  ['可投注','仅彩票，三方与体育不支持','仅彩票，三方与体育不支持'],
];
const GUIDE=[
  {id:'login',t:'登录特殊代理',k:'登入 pc h5 app 总代理',s:['PC 端：点前台上方的「特殊代理登录」，输入帐号密码后按「立即登录」。','H5／APP 端：在登录页输入帐号密码，按「特殊代理登录」，不是一般的「登录」。'],n:'总特殊代理帐号在前台只能从「特殊代理登录」进入。预设帐号密码不放在此页，请查内部文件。',img:[['login-pc','PC 端登录入口'],['login-h5','H5／APP 端登录入口']]},
  {id:'ip',t:'没有看到登录按钮',k:'入口 白名单 ip',s:['后台进入「系统 → 网站设置」。','搜索「特殊代理登录IP白名单」。','加入使用者目前的 IP，前台才会显示登录入口。'],img:[['whitelist','特殊代理登录IP白名单']]},
  {id:'find',t:'查询特殊代理帐号',k:'搜索 会员管理 找不到',s:['后台进入「用户 → 特殊代理管理」。','输入帐号后按「搜索」。'],n:'特殊代理不是正式帐号，在「会员管理」查不到。',img:[['manage','特殊代理管理']]},
  {id:'pwd',t:'修改特殊代理密码',k:'登录密码 资金密码 忘记',s:['后台进入「用户 → 特殊代理管理」，搜索帐号。','点该帐号的「编辑」。','在「修改密码」输入新密码后按「提交」。'],n:'密码需 8 至 16 位，同时包含数字、大写字母与小写字母。只能改登录密码，资金密码无法修改。',img:[['password','编辑视窗修改密码']]},
  {id:'open',t:'建立特殊代理或任务号',k:'开户 创建 任务号 帐号已被使用',s:['用总特殊代理或特殊代理登录前台。','进入「代理中心 → 开户中心」。','开户类别选「代理」建立特殊代理，选「任务号」建立任务号。','填写用户名后按「立即开户」。'],n:'选「用户」开出的帐号，不能再开其他特殊代理。任务号仅 PC 端可开，名称不能与会员帐号相同，否则会提示「帐号已被使用」。',img:[['open-agent','开户中心选择类别'],['name-used','名称重复的提示']]},
  {id:'task',t:'查看任务号余额与加钱',k:'充值 余额 任务号列表',s:['用特殊代理登录前台。','进入「代理中心 → 团队总览 → 任务号列表」。','查询用户名即可看到余额，按「充值」协助加钱。'],img:[['task-list','任务号列表']]},
  {id:'pay',t:'特殊代理充值',k:'存款 支付 渠道',s:['前台进入「财务中心 → 充值」。','选任意支付渠道，输入金额后按「下一步」。','系统会自动显示「充值成功」。'],img:[['deposit','输入金额后按下一步'],['deposit-ok','自动显示充值成功']]},
  {id:'vip',t:'调整 VIP 等级',k:'vip 等级 编辑',s:['开户时：在「VIP等级设置」直接选择。','开户后：后台「用户 → 特殊代理管理」搜索帐号，点「编辑」修改 VIP 等级后按「提交」。'],img:[['vip-open','开户时设置'],['vip-edit','开户后修改']]},
  {id:'game',t:'可以投注哪些游戏',k:'三方 电子 体育 彩票 试玩账号',s:['可投注彩票。','三方电子游艺平台与体育都不支持投注。'],n:'进入三方游戏会提示「试玩账号不允许进行此操作」，属正常限制。',img:[['game-limit','三方游戏的限制提示']]},
  {id:'bonus',t:'能否领取优惠',k:'优惠券 vip礼金 任务优惠',s:['优惠券、VIP 礼金、任务优惠都只供展示，无法实际领取。'],n:'特殊代理是虚拟帐号，不计入报表。',img:[]},
];
$('gDiff').replaceChildren(...DIFF.map(r=>el('tr','',...r.map((c,i)=>{const d=el(i?'td':'th','',c);if(i)d.dataset.l=i===1?'特殊代理':'任务号';else d.scope='row';return d}))));
const zoom=(src,cap)=>{$('zImg').src=src;$('zImg').alt=cap;$('zCap').textContent=cap;$('zoom').showModal()};
$('zoom').onclick=()=>$('zoom').close();
function drawGuide(){
  const q=$('gq').value.trim().toLowerCase(),show=GUIDE.filter(g=>!q||[g.t,g.k,g.n||'',...g.s].join(' ').toLowerCase().includes(q));
  $('gNav').replaceChildren(...show.map(g=>btn('pill',g.t,()=>$('g-'+g.id).scrollIntoView())));
  $('gList').replaceChildren(...show.map(g=>{
    const a=el('article','card gd',el('h3','',g.t),el('ol','',...g.s.map(x=>el('li','',x))),g.n?el('p','tip',g.n):null);a.id='g-'+g.id;
    if(g.img.length)a.append(el('div','shots',...g.img.map(([f,c])=>{const b=btn('shot','',()=>zoom(`assets/guide/${f}.webp`,c)),i=el('img');i.src=`assets/guide/${f}.webp`;i.alt=c;i.loading='lazy';b.append(i,el('span','',c));return b})));
    return a}));
  if(!show.length)$('gList').append(el('p','empty','找不到相关说明，请换个关键字，或到「排查流程」查看。'));
}
$('gq').oninput=drawGuide;drawGuide();

/* ---------- B 返佣计算 ---------- */
const num=i=>{const v=parseFloat($(i).value);return isFinite(v)&&v>=0?v:0};
const fix=x=>Math.round(x*1e8)/1e8;
const money=x=>fix(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:6});
const line=(k,v,cls)=>el('div',cls||'',el('span','',k),el('strong','n',v));
function wage(){
  const a=num('wA'),ar=num('wAr'),b=num('wB'),br=num('wBr'),lo=fix(b*br/100),gross=fix(a*ar/100),up=fix(gross-lo);
  $('wOut').replaceChildren(line(`下级工资：${money(b)} × ${br}%`,money(lo)),line(`上级应计：${money(a)} × ${ar}%`,money(gross)),line(`上级工资：${money(gross)} − ${money(lo)}`,money(up),'sum'));
  $('wMsg').textContent=a<b?'上级的团队总投注额包含下级，不应小于下级的数字，请检查。':up<0?'结果为负数，请检查级别比例。':'';
}
const UP={B:'A',C:'A',D:'B',E:'C',F:'D',G:'E'},ROLE={A:'最高级',B:'A 的直属',C:'A 的直属',D:'B 的直属',E:'C 的直属',F:'D 的直属',G:'E 的直属'};
let who='D';
function comm(){
  const amt=num('cAmt'),r1=num('c1'),r2=num('c2'),p1=UP[who],p2=UP[p1],v1=fix(amt*r1/100),v2=fix(amt*r2/100);
  const cell=n=>{const b=btn('nd'+(n===who?' me':n===p1?' u1':n===p2?' u2':''),'',()=>{who=n;comm()},n===who);
    b.append(el('b','',n),el('small','',n===who?'投注者':n===p1?`一级抽佣 ${r1}%`:n===p2?`二级抽佣 ${r2}%`:ROLE[n]));return b};
  const f=document.activeElement,i=[...$('cTree').querySelectorAll('button')].indexOf(f);
  $('cTree').replaceChildren(el('div','top',cell('A')),el('div','leg',cell('B'),cell('D'),cell('F')),el('div','leg',cell('C'),cell('E'),cell('G')));
  if(i>=0)$('cTree').querySelectorAll('button')[i].focus();
  const row=(p,l,r,v)=>p?line(`${p} ${l}：${money(amt)} × ${r}%`,v>.01?money(v):'不计算',v>.01?'sum':''):null;
  $('cOut').replaceChildren(...[row(p1,'一级抽佣',r1,v1),row(p2,'二级抽佣',r2,v2)].filter(Boolean));
  if(!p1)$('cOut').append(el('p','empty','A 是最高级，没有上级可抽佣。'));
  const p3=UP[p2];$('cMsg').textContent=(p3?`${p3} 与 ${who} 相差三层，超过两层不抽佣。`:'')+((p1&&v1<=.01)||(p2&&v2<=.01)?' 单笔返佣需大于 0.01，否则不计算。':'');
}
function rebate(){
  const a=num('rA'),b=num('rB'),m=num('rM'),d=fix(a-b),v=fix(m*d/100);
  $('rOut').replaceChildren(line(`级差：${a}% − ${b}%`,d+'%'),line(`返给上级：${money(m)} × ${d}%`,d>0&&v>=.01?money(v):'无返点','sum'));
  $('rMsg').textContent=d===0?'上下级为平级，级差为 0，没有返点。':d<0?'下级比例高于上级，请检查设定。':v<.01?'结算后低于 0.01，不会返给上级。':'';
}
for(const [f,ids] of [[wage,['wA','wAr','wB','wBr']],[comm,['cAmt','c1','c2']],[rebate,['rA','rB','rM']]]){for(const i of ids)$(i).oninput=f;f()}

/* ---------- C 排查流程 ----------
   每步 [问题, 正常选项, [[异常选项, 处理方式], ...]]；正常就往下一步，异常则显示处理方式 */
const CASES=[
  ['特殊代理与任务号',[
    {id:'entry',t:'看不到特殊代理登录入口',g:'ip',q:[
      ['使用者的 IP 在白名单内？','在白名单内',[['不在或不确定','到「系统 → 网站设置 → 特殊代理登录IP白名单」加入使用者目前的 IP。']]],
      ['白名单与目前 IP 一致？','一致',[['IP 已变动','请使用者重新提供目前 IP，更新白名单后再试。']]],
      ['重新整理后有入口？','仍然没有',[['已经出现','问题已解决，可请使用者登录。']]]]},
    {id:'login',t:'特殊代理无法登录',g:'login',q:[
      ['从哪个入口登录？','特殊代理登录',[['一般登录','改从「特殊代理登录」进入，特殊代理不能用一般登录。']]],
      ['后台查得到帐号？','查得到',[['查不到','确认帐号拼写；若是任务号，请改用一般登录。']]],
      ['重设密码后可登录？','仍无法登录',[['可以登录','原密码有误，问题已解决。'],['还没重设','到「用户 → 特殊代理管理 → 编辑」修改密码，需 8 至 16 位并含数字、大小写字母。']]]]},
    {id:'find',t:'后台查不到帐号',g:'find',q:[
      ['在哪里查询？','特殊代理管理',[['会员管理','特殊代理不是正式帐号，请改到「用户 → 特殊代理管理」查询。']]],
      ['帐号是哪一种？','特殊代理',[['任务号','用特殊代理登录前台，到「代理中心 → 团队总览 → 任务号列表」查询。']]],
      ['帐号拼写正确？','正确',[['有误','更正帐号后重新搜索。']]]]},
    {id:'open',t:'无法建立特殊代理或任务号',g:'open',q:[
      ['用什么帐号开户？','总特殊代理或特殊代理',[['任务号','任务号不能开下级，请改用特殊代理。'],['一般用户','以「用户」类别开出的帐号，不能再开特殊代理，请改用特殊代理。']]],
      ['开户类别选对了？','正确',[['选错','特殊代理选「代理」，任务号选「任务号」。']]],
      ['任务号是否用 PC 端？','是，或不是开任务号',[['使用 H5／APP','任务号仅 PC 端可开，请改用 PC。']]],
      ['提示帐号已被使用？','没有此提示',[['有','名称已被会员或其他帐号使用，请换一个用户名。']]]]},
    {id:'game',t:'无法进入游戏或投注',g:'game',q:[
      ['是特殊代理或任务号？','是',[['普通会员','不适用此规则，请依一般会员问题处理。']]],
      ['要玩的是彩票？','是彩票',[['三方游戏或体育','属正常限制。特殊代理与任务号只能投注彩票，会提示「试玩账号不允许进行此操作」。']]],
      ['帐户有余额？','有余额',[['余额不足','特殊代理可自行充值；任务号由特殊代理在任务号列表协助充值。']]]]},
    {id:'data',t:'报表没有数据或优惠领不到',g:'bonus',q:[
      ['帐号是哪一种？','普通会员',[['特殊代理或任务号','属正常情况。虚拟帐号不计入报表，优惠仅供展示，无法领取。']]]]},
  ]],
  ['工资、抽佣与返点',[
    {id:'wage',t:'代理工资金额不符',q:[
      ['总投注额含所有下级？','已包含',[['没有包含','下级的有效投注要向上计入团队总投注额，请重新加总。']]],
      ['级别比例正确？','正确',[['不正确','依团队总投注额与有效会员数，重新匹配代理级别与比例。']]],
      ['已扣除下级工资？','已扣除',[['没有扣除','上级工资 = 团队总投注额 × 级别比例 − 下级工资。']]],
      ['重算后与系统相同？','仍然不同',[['相同','系统计算正确，向业主说明算法即可。']]]]},
    {id:'comm',t:'没有收到抽佣',q:[
      ['投注者在两层以内？','在两层以内',[['超过两层','属正常情况。每位代理最多向下抽两层，第三层起不计。']]],
      ['单笔返佣大于 0.01？','大于 0.01',[['没有','属正常情况。单笔返佣需大于 0.01 才会计算。']]],
      ['比例套用正确？','正确',[['不正确','直属下级用一级比例，下级的下级用二级比例，请重新计算。']]]]},
    {id:'rebate',t:'没有收到返点',q:[
      ['上级比例高于下级？','上级较高',[['比例相同','属正常情况。上下级为平级，级差为 0，没有返点。'],['下级较高','比例设定异常，请先确认上下级的返水比例。']]],
      ['返点达到 0.01？','达到',[['低于 0.01','属正常情况。结算后低于 0.01 的返点不会返给上级。']]],
      ['是否用级差计算？','是',[['用上级全额比例','返点金额 = 注单金额 ×（上级返水比例 − 下级返水比例），请重新计算。']]]]},
  ]],
];
const ALL=CASES.flatMap(c=>c[1]);let cs=ALL[0],ans=[];
const GOOD=/^(属正常|问题已解决|系统计算正确)|问题已解决/;
function drawCase(){
  $('xCases').replaceChildren(...CASES.map(([g,l])=>el('div','',el('span','lab',g),el('div','pick',...l.map(c=>btn('',c.t,()=>{cs=c;ans=[];drawCase()},c===cs))))));
  $('xT').textContent=cs.t;
  // ans[i] 为 0 代表正常，1 以上为第几个异常选项
  const stop=ans.findIndex(a=>a>0),end=ans.length===cs.q.length&&stop<0;
  const choose=(i,k)=>{ans=ans.slice(0,i);ans[i]=k;drawCase()};
  $('xFlow').replaceChildren(el('li','done',Object.assign(btn('node',cs.t),{disabled:true})),...cs.q.map(([q,ok,bad],i)=>{
    const li=el('li','ask '+(i<ans.length?'done':i===ans.length&&stop<0?'now':'off')),n=el('div','node',el('span','',q));
    const w=el('div','br',...[ok,...bad.map(b=>b[0])].map((o,k)=>{const b=btn(ans[i]===k?'on':'',o,()=>choose(i,k),ans[i]===k);b.append(el('em',k?'':'go',k?'查看处理方式':i<cs.q.length-1?'下一步':'转开单'));return b}));
    li.append(n,w);return li}),
    el('li',end?'now':stop>=0?'off':'wait',Object.assign(btn('node','开异常单',()=>end&&ticket()),{disabled:!end})));
  const r=$('xRes');r.className='';
  if(stop>=0){const b=cs.q[stop][2][ans[stop]-1],fine=GOOD.test(b[1]);r.className=fine?'fine':'act';
    r.replaceChildren(el('b','',fine?'判断结果':'处理方式'),el('p','',b[1]))}
  else if(end){r.className='act';r.replaceChildren(el('b','','已排查完毕，仍未解决'),el('p','','以上项目都正常，请附上截图与排查结果开异常单。'),btn('btn k','建立异常单',ticket))}
  else r.replaceChildren(el('b','',`第 ${ans.length+1} 步，共 ${cs.q.length} 步`),el('p','',cs.q[ans.length][0]+' 请在流程图选择结果。'));
  if(cs.g)r.append(btn('btn','查看操作说明',()=>{$('gq').value='';drawGuide();location.hash='agent';setTimeout(()=>$('g-'+cs.g).scrollIntoView(),60)}));
  $('xLog').replaceChildren(...ans.map((a,i)=>el('li','',el('span','',cs.q[i][0]),el('b','',a?cs.q[i][2][a-1][0]:cs.q[i][1]))));
  $('xLogBox').hidden=!ans.length;
}
const report=()=>[`问题：${cs.t}`,...ans.map((a,i)=>`${i+1}. ${cs.q[i][0]} ${a?cs.q[i][2][a-1][0]:cs.q[i][1]}`),...(ans.some(a=>a>0)?['处理：'+cs.q[ans.findIndex(a=>a>0)][2][ans.find(a=>a>0)-1][1]]:ans.length===cs.q.length?['结果：已排查完毕，仍未解决']:[])].join('\n');
function ticket(){dispatchEvent(new CustomEvent('tk-new',{detail:cs.t}));location.hash='ticket'}
$('xReset').onclick=()=>{ans=[];drawCase()};
$('xCopy').onclick=async()=>{const b=$('xCopy');let ok=true;try{await navigator.clipboard.writeText(report())}catch{const a=el('textarea');a.value=report();document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}
  b.textContent=ok?'已复制':'复制失败';setTimeout(()=>b.textContent='复制排查结果',1500)};
drawCase();

/* ---------- 分页：#notice #ticket #agent[-calc|-check] #perm[-find|-check] ---------- */
function view(){
  const h=location.hash.slice(1),tab=['ticket','agent','perm'].find(t=>h===t||h.startsWith(t+'-'))||'notice';
  for(const [v,t] of [['vN','notice'],['vT','ticket'],['vA','agent'],['vP','perm']])$(v).hidden=tab!==t;
  for(const a of document.querySelectorAll('#nav a'))a.toggleAttribute('aria-current',a.hash==='#'+tab);
  for(const [id,t] of [['aModes','agent'],['eModes','perm']]){
    const sub=$('p-'+h)&&h.startsWith(t)?h:t;
    for(const b of $(id).children){const on=b.dataset.v===sub;b.setAttribute('aria-pressed',on);$('p-'+b.dataset.v).hidden=!on}
  }
  dispatchEvent(new Event('resize'));
}
for(const id of ['aModes','eModes'])$(id).onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v)location.hash=v};
addEventListener('hashchange',()=>{view();scrollTo(0,0)});view();
}
