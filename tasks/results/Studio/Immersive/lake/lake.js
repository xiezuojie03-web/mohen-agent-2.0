'use strict';
const $=s=>document.querySelector(s),body=$('#body'),dlg=$('dialog'),key='mohen.lake04';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const b=(a,t,c='link')=>'<button data-a="'+a+'" class="'+c+'">'+t+'</button>';
const art='<svg id="horizon" viewBox="0 0 920 205" role="img" aria-label="湖上一叶小舟，原创意境示意"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#f9f7ef"/><stop offset=".7" stop-color="#dee7dc"/><stop offset="1" stop-color="#f9f7ef"/></linearGradient></defs><rect width="920" height="205" fill="url(#wash)"/><circle cx="640" cy="60" r="26" fill="#ca7257"/><path d="M0 95Q83 6 130 50T228 85Q324 5 389 62T510 87Q553 50 622 90T701 84Q780 29 835 62T920 38V121H0" fill="#d6ded3"/><path d="M0 44Q85 48 169 88T308 92L432 124H0M620 124Q735 68 774 91Q822 99 920 70V126" fill="#a8bfb3"/><path d="M0 85L120 109L230 118L372 123L0 128M707 128L920 95V125" fill="#688d80"/><path d="M193 125H710M162 138H367M335 146H411M615 142H745M430 166H601M464 174H549" stroke="#9bb2a6"/><path d="M458 151q28 5 70 -2l-11 9h-48Z M479 151q8 -21 22 0" fill="#294e47"/><path d="M514 150v-11m-7 -4 36 27" stroke="#294e47" stroke-width="2"/><circle cx="514" cy="137" r="3" fill="#294e47"/><path d="M247 30l8 4 7 -6m12 -9 7 4 5 -5" fill="none" stroke="#385b4f"/></svg>';
let historyData={nodes:[],i:-1},temp=false,quiet=false,timer;
try{const old=JSON.parse(localStorage.getItem(key));if(old?.nodes)historyData=old}catch{}
const H=historyData,now=()=>H.nodes[H.i];
function save(){try{localStorage.setItem(key,JSON.stringify(H));temp=false}catch{temp=true}}
function flash(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3100)}
function add(type,title){H.nodes.push({type,title,parent:H.i,focus:'',ask:'',draft:'',note:'',writing:false});H.i=H.nodes.length-1;save();render()}
function root(){let n=now();while(n.parent>=0)n=H.nodes[n.parent];return n.title}
const names={snow:'湖心亭看雪',moon:'西湖七月半',both:'两个夜晚',unknown:'尚未匹配'};
const lines={
 solo:['獨往','他说“独往”，船上真的只他一个人吗？把视线移到同一篇里的“两三粒”。','people','再看舟上的人'],
 people:['兩三粒','张岱把船里的人写得像几粒小点。结尾还有舟子说话。“独”会不会是在写自己的兴致？这是一种读法，原文没有替我们下结论。','both','换一个晚上，看看人多时的西湖'],
 boat:['舟子','最后一句让舟子开口了。若让他来讲这晚，那个偏偏在大雪后出门的人，反倒成了风景。','moon','找一段张岱写看人之趣的文字'],
 crowd:['七月半之人','人多得看不清月亮时，他索性看起了看月亮的人。也许我们嫌拥挤的那个时刻，正是另一篇游记的开头。','late','等到人散，再看湖面'],
 late:['月如镜新磨','同一个晚上，注意力从人群回到月亮。再读雪夜那叶小舟，你觉得安静和人数有多大关系？','both','把两晚放在一起读']
};
function mark(id){return '<button class="word" data-a="'+id+'" aria-pressed="'+(now().focus===id)+'">'+lines[id][0]+'</button>'}
function material(type){
 const snow=type==='snow';
 let text=snow?'……'+mark('solo')+'湖心亭看雪。……舟中人'+mark('people')+'而已。<br>……及下船，'+mark('boat')+'喃喃曰……':'西湖七月半，一无可看，止可看看'+mark('crowd')+'。<br>……此时'+mark('late')+'，山复整妆……';
 return '<section class="source"><div class="row spread"><h2>'+names[type]+'</h2><a target="_blank" rel="noopener noreferrer" href="https://zh.wikisource.org/'+(snow?'zh-hant/湖心亭看雪':'zh-hans/西湖七月半')+'">读原文 ↗</a></div><div class="quote">'+text+'</div><small>张岱《陶庵梦忆》 · 节选，省略处用……标示</small></section>'
}
function response(n){
 const f=lines[n.focus];
 if(f)return '<div class="aside"><div class="meta">墨痕　·　'+f[0]+'</div><p>'+f[1]+'</p>'+b(f[2],f[3])+'</div>';
 const intro={snow:'雪夜里，张岱写了一个“独”字。把它和船上的人数放在一起读，事情就有点意思了。',moon:'先看人，再看月。两句话之间隔着一场热闹。',both:'雪夜有人，却写“独往”。七月半人声鼎沸，后来才写月亮。你更在意人散了，还是自己终于能专心看了？',unknown:'这份小样只收了张岱的两篇西湖文字。暂时没有找到合适的材料。可以保留这个问题，或换个说法。'};
 return '<div class="aside"><div class="meta">墨痕　·　'+(n.type==='unknown'?'范围提示':'一种读法')+'</div><p>'+intro[n.type]+'</p>'+(n.type==='unknown'?b('snow','借《湖心亭看雪》试一试'):'')+'</div>';
}
function render(top=true){
 let n=now();document.body.classList.toggle('quiet',quiet);$('#q').hidden=!n;$('#q').textContent=quiet?'继续讨论':'静读';
 if(!n){body.innerHTML='<div id="start">'+art+'<div class="meta">湖上有几个人　／　西湖小读</div><h1>今天，什么让你停下了脚步？</h1><form id="launch"><textarea aria-label="最初的问题" maxlength="450" required>西湖明明有那么多人，为什么有时候还觉得很安静？</textarea><button class="primary">一起找找</button></form><small>可以改写这句话。离线试验只在张岱的两篇西湖小品中匹配，不联网检索。</small></div>';return}
 const base=n.type==='both'?'<div class="split">'+material('snow')+material('moon')+'</div>':n.type==='unknown'?'':material(n.type);
 body.innerHTML='<div class="row spread aux"><span class="meta">西湖小读　·　'+names[n.type]+'</span>'+(n.parent>=0?b('prev','← 回上一处'):'')+'</div>'+(n.parent>=0?'<small style="overflow-wrap:anywhere">起初想问　'+esc(root())+'</small>':'')+'<p class="subject">'+esc(n.title)+'</p>'+base+
 (n.note?'<div class="text"><small>我的文字</small><p>'+esc(n.note)+'</p></div>':'')+
 '<div class="aux">'+(n.writing?'<div class="save"><label class="meta" for="draft">写在这份材料旁</label><textarea id="draft" maxlength="3500" placeholder="留下一个问题，或写一段开头……">'+esc(n.draft)+'</textarea><div class="row">'+b('keep','留下这段文字','primary')+b('fold','先收起')+'</div></div>':response(n))+
 '<form id="ask"><input aria-label="继续追问" maxlength="240" placeholder="例如，舟子呢？或输入“两篇对照”" value="'+esc(n.ask)+'" required><button class="primary">追问</button></form><div class="row spread">'+(!n.writing?b('write',n.draft?'接着写':n.note?'修改我的文字':'我想写几句'):'')+'<small>点画线字可细读 · 离线预设回应</small></div></div>';
 if(quiet)document.querySelectorAll('.word').forEach(e=>e.disabled=true);
 if(top)window.scrollTo(0,0)
}
function route(q,first){
 if(!q.trim())return;
 if(first)H.i=-1;
 if(/对照|两篇|比较|放在一起/.test(q))add('both',q);
 else if(/七月|人群|热闹|月亮|人散/.test(q))add('moon',q);
 else if(/西湖|雪|舟|船|独|孤|一人|安静|张岱|亭|静/.test(q)){add('snow',q);if(/舟子|船夫/.test(q)){now().focus='boat';save();render()}}
 else add('unknown',q);
}
body.onsubmit=e=>{e.preventDefault();let q=e.target.querySelector('input,textarea').value.trim();if(q&&now())now().ask='';route(q,e.target.id==='launch')};
body.oninput=e=>{if(!now())return;if(e.target.id==='draft')now().draft=e.target.value;else now().ask=e.target.value;save()};
function dialog(t,v){dlg.innerHTML='<div class="row spread"><h2>'+t+'</h2>'+b('close','关闭')+'</div>'+v;dlg.showModal()}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a,n=now();if(!a)return;
 if(a==='info')return dialog('湖上有几个人','<p>V0.4 只做本地关键词匹配，材料为维基文库张岱《湖心亭看雪》《西湖七月半》节选。点“读原文”才会联网打开相应页面。阅读提示为预写解释，图为创作示意。</p><p>试试“舟子”“人散”“两篇对照”。来路可返回任一处继续。文字和问题仅尝试存到这个浏览器，移动文件或清理缓存可能丢失。请勿输入私密信息。</p>');
 if(a==='path')return dialog('来路','<div id="path">'+(H.nodes.map((x,i)=>b('go'+i,'<small>'+(i+1)+' · '+names[x.type]+(x.parent>=0?'　来自 '+(x.parent+1):'　起点')+(x.note?'　有文字':x.draft?'　有试写':'')+'</small>'+esc(x.title)+(x.focus?' · '+lines[x.focus][0]:''),H.i===i?'current':'')).join('')||'还没有开始。')+'</div>');
 if(a==='close')return dlg.close();
 if(a==='new'){H.i=-1;save();quiet=false;render();$('#launch textarea').select();return}
 if(a.startsWith('go')){H.i=Number(a.slice(2));quiet=false;dlg.close();save();render();return}
 if(!n)return;
 if(a==='quiet'){quiet=!quiet;render();return}
 if(a==='prev'){H.i=n.parent;save();render();return}
 if(a==='moon'||a==='snow'||a==='both'){add(a,e.target.textContent);return}
 if(lines[a]){if(n.writing)return flash('请先收起试写，文字会保留。');n.focus=a;save();render(false);$('.aside').scrollIntoView({block:'nearest'});return}
 if(a==='write'){n.writing=true;if(!n.draft)n.draft=n.note;save();render(false);$('#draft').focus();return}
 if(a==='fold')n.writing=false;
 if(a==='keep'){if(!n.draft.trim())return flash('先写一句，或收起试写。');n.note=n.draft;n.draft='';n.writing=false}
 save();render(false);if(a==='keep')flash(temp?'仅本次打开有效':'已留在这份材料旁 · 仅本机');
});
render();
