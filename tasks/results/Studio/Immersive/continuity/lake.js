'use strict';
const $=s=>document.querySelector(s),body=$('#body'),dlg=$('dialog'),key='mohen.lake05';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const b=(a,t,c='link')=>'<button data-a="'+a+'" class="'+c+'">'+t+'</button>';
const art='<svg id="horizon" viewBox="0 0 920 205" role="img" aria-label="湖上一叶小舟，原创意境示意"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#f9f7ef"/><stop offset=".7" stop-color="#dee7dc"/><stop offset="1" stop-color="#f9f7ef"/></linearGradient></defs><rect width="920" height="205" fill="url(#wash)"/><circle cx="640" cy="60" r="26" fill="#ca7257"/><path d="M0 95Q83 6 130 50T228 85Q324 5 389 62T510 87Q553 50 622 90T701 84Q780 29 835 62T920 38V121H0" fill="#d6ded3"/><path d="M0 44Q85 48 169 88T308 92L432 124H0M620 124Q735 68 774 91Q822 99 920 70V126" fill="#a8bfb3"/><path d="M0 85L120 109L230 118L372 123L0 128M707 128L920 95V125" fill="#688d80"/><path d="M193 125H710M162 138H367M335 146H411M615 142H745M430 166H601M464 174H549" stroke="#9bb2a6"/><path d="M458 151q28 5 70 -2l-11 9h-48Z M479 151q8 -21 22 0" fill="#294e47"/><path d="M514 150v-11m-7 -4 36 27" stroke="#294e47" stroke-width="2"/><circle cx="514" cy="137" r="3" fill="#294e47"/><path d="M247 30l8 4 7 -6m12 -9 7 4 5 -5" fill="none" stroke="#385b4f"/></svg>';
let historyData={nodes:[],i:-1,records:[],mode:'chat'},temp=false,quiet=false,timer;
try{const old=JSON.parse(localStorage.getItem(key));if(old?.nodes)historyData=old}catch{}
const H=historyData,now=()=>H.nodes[H.i];
function save(){try{localStorage.setItem(key,JSON.stringify(H));temp=false}catch{temp=true}}
function flash(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3100)}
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
function response(n,plain=false){
 const f=lines[n.focus];
 if(plain&&f)return f[1];if(f)return '<div class="aside"><div class="meta">墨痕　·　'+f[0]+'</div><p>'+f[1]+'</p>'+b(f[2],f[3])+'</div>';
 const intro={snow:'雪夜里，张岱写了一个“独”字。把它和船上的人数放在一起读，事情就有点意思了。',moon:'先看人，再看月。两句话之间隔着一场热闹。',both:'雪夜有人，却写“独往”。七月半人声鼎沸，后来才写月亮。你更在意人散了，还是自己终于能专心看了？',unknown:'这份小样只收了张岱的两篇西湖文字。暂时没有找到合适的材料。可以保留这个问题，或换个说法。'};
 if(plain)return intro[n.type];return '<div class="aside"><div class="meta">墨痕　·　'+(n.type==='unknown'?'范围提示':'一种读法')+'</div><p>'+intro[n.type]+'</p>'+(n.type==='unknown'?b('snow','借《湖心亭看雪》试一试'):'')+'</div>';
}

const title=n=>names[n.type]+(n.focus?' · '+lines[n.focus][0]:'');
function add(type,q,focus='',parent=H.i){
 H.nodes.push({parent,title:q,type,focus,ask:''});H.i=H.nodes.length-1;save();render()
}
function route(q,start){
 const p=start?-1:H.i;
 if(/对照|比较|两篇|一起读/.test(q))add('both',q,'',p);
 else if(/月|人群|人散|热闹/.test(q))add('moon',q,/人散/.test(q)?'late':'crowd',p);
 else if(/西湖|静|雪|舟|船|人|独|亭|张岱/.test(q))add('snow',q,/舟子|船夫/.test(q)?'boat':/独/.test(q)?'solo':/几个人/.test(q)?'people':'',p);
 else add('unknown',q,'',p)
}
function materialSet(n){
 return n.type==='unknown'?'':n.type==='both'?'<div class="split">'+material('snow')+material('moon')+'</div>':material(n.type)
}
function chain(){
 let ids=[];for(let i=H.i;i>=0;i=H.nodes[i].parent)ids.unshift(i);return ids
}
function past(i){
 let n=H.nodes[i];return '<div class="past"><p class="asker">'+esc(n.title)+'</p><small>墨痕　·　'+title(n)+'</small><p>'+esc(response(n,true))+'</p>'+b('go'+i,'回到这里继续')+'</div>'
}
function render(){
 const n=now();$('#archive').textContent='留存 '+H.records.length;
 if(!n){body.innerHTML='<div id="start">'+art+'<div class="meta">西湖小读　／　同一容器试验</div><h1>今天，什么让你停下了脚步？</h1><form id="launch"><textarea aria-label="最初的问题" maxlength="450" required>西湖明明有那么多人，为什么有时候还觉得很安静？</textarea><button class="primary">一起找找</button></form><small>离线体验 · 在张岱的两篇西湖小品中按关键词匹配</small></div>';scrollTo(0,0);return}
 const chat=H.mode==='chat',ids=chain().slice(0,-1),m=materialSet(n);
 let older=chat?ids.map(past).join(''):'';
 const bar='<div class="row spread bar5"><div>'+b('chat','沿对话看',chat?'on':'')+b('focus','围绕材料看',chat?'':'on')+'</div>'+(ids.length?b('prev','← 上一处'):'')+'</div>';
 const action=n.type==='unknown'?'':b('keep',H.records.some(x=>x.id===H.i)?'已留存 · 查看':'留下这一处');
 const ask='<form id="ask"><input maxlength="300" aria-label="继续追问" placeholder="继续问，如「舟子呢」「人散后」「两篇对照」" value="'+esc(n.ask)+'" required><button class="primary">追问</button></form>';
 const head='<div class="meta">'+(chat?'这次说到':'正在看')+'　／　'+title(n)+'</div>';
 const question='<p class="'+(chat?'query':'subject')+'">'+esc(n.title)+'</p>';
 const kept=H.records.find(x=>x.id===H.i);body.innerHTML=older+'<section id="turn">'+bar+head+(chat?question+response(n)+(m?'<div class="card">'+m+'</div>':''):m+question+response(n))+'<div class="row spread"><small>点画线词可细读 · 离线预设</small>'+action+'</div>'+(kept?.note?'<p class="wrap mini5">我的留存　'+esc(kept.note)+'</p>':'')+ask+'</section>';
 body.style.paddingBottom=older?'25vh':'';if(older)$('#turn').scrollIntoView({block:'start'});else scrollTo(0,0)
}
function dialog(t,v){dlg.innerHTML='<div class="row spread"><h2>'+t+'</h2>'+b('close','关闭')+'</div>'+v;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function list(q=''){
 $('#records').innerHTML=H.records.map((r,i)=>({...r,i})).reverse().filter(x=>[x.name,x.note,x.q,x.text,x.origin,x.context].join(' ').includes(q.trim())).map(x=>'<section><small>'+esc(x.context)+'　·　'+esc(x.kind)+'</small><h2 class="wrap">'+esc(x.name)+'</h2><p>'+esc(x.note||x.text)+'</p><small class="wrap">当时问　'+esc(x.q)+'</small><div class="row">'+b('resume'+x.i,'接着想','primary')+b('review'+x.i,'看原处')+b('edit'+x.i,'整理')+b('remove'+x.i,'移出留存','small')+'</div></section>').join('')||'<p>这里还没有匹配的留存。完整讨论可以在“来路”里找。</p>'
}
function archive(){dialog('我的留存','<input id="find" aria-label="查找留存" placeholder="搜题名、问题、材料或自己的话"><div id="records"></div>');list();$('#find').oninput=e=>list(e.target.value)}
function record(i){
 const n=now(),r=H.records[i]||{id:H.i,context:title(n),q:n.title,origin:root(),text:response(n,true),name:title(n),kind:'线索',note:''};
 dialog(i<0?'留下这一处':'整理留存','<small>随同保留　'+esc(r.context)+'、原文入口和当时的讨论</small><p class="wrap">'+esc(r.q)+'</p><small>墨痕的读法 · 未经你确认</small><p class="wrap">'+esc(r.text)+'</p><label>题名<input id="name" maxlength="120" value="'+esc(r.name)+'"></label><p>留作　<select id="kind">'+['线索','待查问题','我的认识','作品草稿'].map(k=>'<option '+(k===r.kind?'selected':'')+'>'+k+'</option>').join('')+'</select></p><textarea id="note" maxlength="3500" placeholder="写下自己的发现，或留到以后再写">'+esc(r.note)+'</textarea><div id="warn" role="status"></div>'+b('confirm','存好，回到原处','primary'));
 $('[data-a=confirm]').onclick=()=>{
 let note=$('#note').value.trim(),kind=$('#kind').value;
 if(!note&&['我的认识','作品草稿'].includes(kind)){$('#warn').textContent='请写下自己的文字，或先留作线索。';return}
 let v={...r,kind,note,name:$('#name').value.trim()||r.name};
 if(i<0)H.records.push(v);else H.records[i]=v;save();dlg.close();$('#archive').textContent='留存 '+H.records.length;if($('[data-a=keep]')&&H.i===v.id)$('[data-a=keep]').textContent='已留存 · 查看';flash(temp?'仅在本页有效':'已留在本机，对话仍在原处');
 }
}

function jump(i){if(dlg.open)dlg.close();H.i=i;save();render()}
body.oninput=e=>{if(e.target.matches('#ask input')){now().ask=e.target.value;save()}}
body.onsubmit=e=>{e.preventDefault();let q=e.target.querySelector('input,textarea').value.trim();if(!q)return;let start=e.target.id==='launch';if(!start)now().ask='';route(q,start)};
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a,n=now();if(!a)return;
 if(a==='close')return dlg.close();
 if(a==='new')return jump(-1);
 if(a==='archive')return archive();
 if(a==='info')return dialog('同一处，两种看法','<p>沿对话看，材料出现在谈话里。围绕材料看，原文留在眼前，墨痕紧随其后。切换不会另起会话。</p><p>来路自动记下每次提问和点词。留存由你挑选，可写自己的话，再从原处追问。移出留存不删对话。</p><p>V0.5 离线试验，本地关键词匹配两篇节选，无真实智能检索。点击原文才打开维基文库。浏览器数据可能随清理或文件移动而丢失，请勿输入隐私。</p>');
 if(a==='path')return dialog('来路','<div id="path">'+(H.nodes.map((x,i)=>b('go'+i,'<small>'+(i+1)+' · '+title(x)+(x.parent>=0?'　来自 '+(x.parent+1):'　起点')+'</small>'+esc(x.title),H.i===i?'current':'')).join('')||'尚未开始')+'</div>');
 const k=a.match(/^(go|edit|remove|resume|review|yes)(\d+)$/);
 if(k){let i=+k[2],r=H.records[i];
 if(k[1]==='go')return jump(i);
 if(k[1]==='edit')return record(i);
 if(k[1]==='review'||k[1]==='resume'){jump(r.id);if(k[1]==='resume')$('#ask input').focus();return}
 if(k[1]==='remove')return dialog('移出这条留存？','<p>留存中的批注会移除，来路中的讨论和原文仍在。</p>'+b('yes'+i,'确认移出','primary'));
 H.records.splice(i,1);save();render();return archive()}
 if(!n)return;
 if(a==='keep')return record(H.records.findIndex(r=>r.id===H.i));
 if(a==='chat'||a==='focus'){H.mode=a;save();return render()}
 if(a==='prev')return jump(n.parent);
 if(a==='moon'||a==='snow'||a==='both')return add(a,e.target.textContent);
 if(Object.hasOwn(lines,a))return add(n.type,'再看「'+lines[a][0]+'」',a);
});
render();
