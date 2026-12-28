'use strict';
const $=s=>document.querySelector(s),body=$('#body'),dlg=$('dialog'),key='mohen.lake07';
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
 H.page="";H.nodes.push({parent,title:q,type,focus,ask:''});H.i=H.nodes.length-1;save();render()
}
function route(q,start){
 if(/整理|回顾|发现了什么/.test(q))return collect();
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
function render(){shell();
 if(H.page==='collect')return collection();if(H.page==='book')return book();
 const n=now();if($('#archive'))$('#archive').textContent='留存 '+H.records.length;
 if(!n){body.innerHTML='<div id="start">'+art+'<div class="meta">西湖小读　／　从发现到作品</div><h1>两次看湖，能写成一个故事吗？</h1><form id="launch"><textarea aria-label="最初的问题" maxlength="450" required>西湖明明有那么多人，为什么有时候还觉得很安静？</textarea><button class="primary">一起找找</button></form><small>离线体验 · 在张岱的两篇西湖小品中按关键词匹配</small><div class="row">'+b('demo','从两次示例讨论开始 →')+'</div></div>';scrollTo(0,0);return}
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
 if(i<0)H.records.push(v);else H.records[i]=v;save();dlg.close();if($('[data-a=keep]')&&H.i===v.id)$('[data-a=keep]').textContent='已留存 · 查看';flash(temp?'仅在本页有效':'已留在本机，对话仍在原处');
 }
}

function jump(i){H.page='';if(dlg.open)dlg.close();H.i=i;save();render()}
body.oninput=e=>{if(e.target.matches('#ask input')){now().ask=e.target.value;save()}}
body.onsubmit=e=>{e.preventDefault();let q=e.target.querySelector('input,textarea').value.trim();if(!q)return;let start=e.target.id==='launch';if(!start)now().ask='';route(q,start)};
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a,n=now();if(!a)return;
 if(dlg.open&&['book','collect'].includes(a))dlg.close();
 if(operate(a))return;
 if(a==='close')return dlg.close();if(editAction(a))return;
 if(a==='new'){jump(-1);if(H.nodes.length)$('#launch textarea').value='西湖七月半，人散后呢？';return}
 if(a==='archive')return archive();
 if(a==='info')return dialog('同一处，两种看法','<p>沿对话看，材料出现在谈话里。围绕材料看，原文留在眼前，墨痕紧随其后。切换不会另起会话。</p><p>来路自动记下每次提问和点词。留存由你挑选，可写自己的话，再从原处追问。移出留存不删对话。</p><p>V0.7 回顾会按本版的提问、点词和留存生成候选，写作提议采用预置句。未读取前版数据。离线试验，本地关键词匹配两篇节选，无真实智能检索。点击原文才打开维基文库。浏览器数据可能随清理或文件移动而丢失，请勿输入隐私。</p>');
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

H.pool??=[];H.parts??=[];H.seen??=[];H.heading??='谁在看谁？';
function rootId(i){while(H.nodes[i].parent>=0)i=H.nodes[i].parent;return i}
function display(page){H.page=page;save();render();scrollTo(0,0)}
function sample(){
 if(!H.demo){
 const make=(type,title,focus,parent=-1)=>H.nodes.push({type,title,focus,parent,ask:'',sample:true})-1;
 const a=make('snow','雪夜登舟，张岱真的是一个人吗？','solo');
 make('snow','如果从舟子眼里看呢？','boat',a);
 const c=make('moon','为什么去看月亮，最后却一直在看人？','crowd');
 H.demo=make('moon','人散以后，西湖又是什么样子？','late',c)+1;
 }
 jump(H.demo-1);
}
function collect(){
 let total=0;
 function offer(key,kind,text,refs,chosen=false){
 if(H.seen.includes(key)){let item=H.pool.find(x=>x.originKey===key);if(item)item.refs=[...new Set(item.refs.concat(refs))];return;}
 H.seen.push(key);H.pool.push({originKey:key,kind,text,refs,chosen,discard:false,initial:text});total++
 }
 const groups=new Map();
 H.nodes.forEach((n,i)=>{if(n.type==='unknown')return;let id=rootId(i);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(i)});
 for(const [id,ids] of groups){
 const find=t=>ids.filter(i=>[t,'both'].includes(H.nodes[i].type));
 for(const type of ['snow','moon']){
 const refs=find(type);if(!refs.length)continue;
 const snow=type==='snow';
 offer(id+type+'ob','原文观察',snow?'“獨往”和“舟中人兩三粒”出现在同一篇，结尾还有舟子开口。':'开篇写看七月半的人，后文写月亮如新磨的镜子。',refs,true);
 if(snow&&refs.some(i=>H.nodes[i].focus==='boat'))offer(id+'story','创作线索','把视角交给舟子。雪夜那个执意要看湖的人，也成了别人眼中的风景。',refs);
 if(!snow&&refs.some(i=>H.nodes[i].focus==='late'))offer(id+'maybe','待查推测','人群散去之后，观看者的注意力也许从身边的人转回了湖面。',refs);
 }
 const origin=H.nodes[id];
 offer(id+'q',origin.sample?'示例问题':'起初的提问',origin.title,ids);
 }
 H.records.forEach(r=>{if(r.note)offer('record'+r.id+'|'+r.note,'你的留存 · '+r.kind,r.note,[r.id])});
 let all=[...groups.values()].flat();
 if(all.some(i=>H.nodes[i].type==='moon')&&all.some(i=>H.nodes[i].type==='snow'))offer('link','墨痕的联想','雪夜，船上的人看张岱。七月半，张岱看游湖的人。如果换到今天，镜头外谁也在看我？',[all.find(i=>H.nodes[i].type==='snow'),all.find(i=>H.nodes[i].type==='moon')]);
 H.count=groups.size;H.added=total;display('collect')
}
const foot=()=>'<small>离线样稿 · 只整理本版的提问、点词与留存，保存在本浏览器。</small>';
function selected(){return H.pool.filter(x=>x.chosen&&!x.discard)}
function picker(){
 $('[data-a=pick]').textContent='用选中的 '+selected().length+' 条试写';
 $('[data-a=join]').disabled=selected().length<2;
}
function collection(){
 const has=H.pool.length;
 const item=(x,i)=>'<section class="piece"><div class="row spread"><label><input type="checkbox" data-pick="'+i+'" '+(x.chosen?'checked':'')+'>'+esc(x.kind)+'</label>'+b('refs'+i,'回查 '+x.refs.length+' 处')+'</div><p id="body'+i+'">'+esc(x.text)+'</p><textarea hidden maxlength="9000" aria-label="整理第'+(i+1)+'条" data-txt="'+i+'">'+esc(x.text)+'</textarea><div class="row spread"><small>'+[...new Set(x.refs.map(id=>title(H.nodes[id])))].map(esc).join('　')+'</small><div>'+b('revise'+i,'改字','small')+b('omit'+i,'暂舍','small')+'</div></div></section>';
 const group=chosen=>H.pool.map((x,i)=>x.discard||x.chosen!==chosen?'':item(x,i)).join('');
 const other=group(false);
 body.style.paddingBottom='0';
 body.innerHTML='<div class="row spread">'+b('return','← 回讨论')+'<small>本版全部研究 · '+(H.count||0)+' 个起点</small></div><h1>这几次，我们发现了什么？</h1>'+foot()+
 (!has?'<p>还没有匹配的研究。先看两次预设讨论，或回去问一个西湖问题。</p>'+b('demo','打开示例讨论','primary'):
 '<div class="aside"><p>'+(H.pool.some(x=>x.originKey==='link')?'雪夜，舟子看张岱。七月半，张岱看游人。两次看湖，谁成了谁眼中的风景？':'先把最值得回看的地方放在一起。')+'</p><small>本次新增 '+H.added+' 条候选。勾选仅供试写，原讨论不变。</small></div>'+
 group(true)+(other?'<details><summary>其他线索、疑问和想法</summary>'+other+'</details>':'')+
 (H.pool.some(x=>x.discard)?b('restoreAll','找回暂舍或已合并的原条目'):'')+
 '<div class="tray row spread">'+b('join','合并所选','small')+b('pick','试写','primary')+'</div>');
 if(has)picker()
}
function references(x){
 let html='<p class="wrap">'+esc(x.initial)+'</p><small>以上是整理前的记录。以下按当时的提问回查，试写中的想象没有史料资格。</small>';
 x.refs.forEach(i=>{const n=H.nodes[i];html+='<hr><div class="meta">'+(n.sample?'示例讨论':'讨论')+' · '+title(n)+'</div><p class="wrap">'+esc(n.title)+'</p>'+materialSet(n).replace(/<button[^>]*>(.*?)<\/button>/g,'<strong>$1</strong>')+'<p>墨痕的读法　'+esc(response(n,true))+'</p>'+b('go'+i,'回到这次讨论')});
 dialog('来处与依据',html)
}
function join(){
 const set=selected();if(set.length<2)return;
 const x={kind:'合并笔记 · 保留各自来源',refs:[...new Set(set.flatMap(y=>y.refs))],text:set.map(y=>y.text).join('\n'),initial:set.map(y=>y.kind+'　'+y.initial).join('\n'),chosen:true};
 set.forEach(y=>{y.chosen=false;y.discard=true});H.pool.unshift(x);display('collect')
}
function propose(){if(H.pending)return flash('请回作品决定当前试改，再加入新的段落。');const previous=JSON.stringify(H.parts);
 const set=selected();if(!set.length||set.some(x=>!x.text.trim()))return flash('请选有文字的条目。');
 let seen=new Set(H.parts.map(p=>p.from));
 for(const r of set){
 const from=JSON.stringify([r.refs,r.text]);if(seen.has(from))continue;
 const types=r.refs.map(id=>H.nodes[id].type);
 let line=r.text;
 if(r.kind==='原文观察'&&r.initial===r.text)line=types.includes('snow')?'我读到“独往”时，以为湖上只剩一个人。读到最后，才听见船上还有一个声音。':'到了七月半，张岱去西湖看人。我却想起那个雪夜，站在舟子眼里，张岱大概也是个值得看的人。';
 if(types.includes('moon')&&!types.includes('snow')&&line!==r.text)line='七月半，湖上那么多人。张岱说，他要看看那些来看月亮的人。';
 H.parts.push({...r,from,line,old:[]});
 }
 if(previous!==JSON.stringify(H.parts))H.undo=[];H.read=false;display('book')
}
body.addEventListener('input',e=>{
 const {pick,txt,line}=e.target.dataset;
 if(pick!=null){H.pool[pick].chosen=e.target.checked;picker()}
 else if(txt!=null)H.pool[txt].text=e.target.value;
 else if(line!=null)H.parts[line].line=e.target.value;
 else if(e.target.id==='heading')H.heading=e.target.value;
 else return;
 save();if(temp)flash('仅本次打开有效')
});
function operate(a){
 if(a==='demo'){sample();return true}
 if(a==='collect'){collect();return true}
 if(a==='book'){display('book');return true}
 if(a==='return'){display('');return true}
 if(a==='join'){join();return true}
 if(a==='pick'){propose();return true}
 if(a==='restoreAll'){H.pool.forEach(x=>x.discard=false);display('collect');return true}
 if(a==='toggle'){H.read=!H.read;display('book');return true}
 if(a==='recover'){const p=H.removed.pop();H.parts.splice(p.i,0,p.part);display('book');return true}
 const m=a.match(/^(refs|cite|omit|up|cut|revise)(\d+)$/);
 if(!m)return false;const i=Number(m[2]);
 if(m[1]==='revise'){let el=$('[data-txt="'+i+'"]'),p=$('#body'+i);el.hidden=!el.hidden;p.hidden=!el.hidden;p.textContent=el.value;$('[data-a="'+a+'"]').textContent=el.hidden?'改字':'完成';if(!el.hidden)el.focus()}
 if(m[1]==='refs')references(H.pool[i]);
 if(m[1]==='cite')references(H.parts[i]);
 if(m[1]==='omit'){H.pool[i].discard=true;H.pool[i].chosen=false;save();collection()}
 if(m[1]==='up'){[H.parts[i],H.parts[i-1]]=[H.parts[i-1],H.parts[i]];save();book()}
 if(m[1]==='cut'){H.removed??=[];H.removed.push({i,part:H.parts.splice(i,1)[0]});save();book()}
 return true
}

// 试写只保留一个在改版本。每个段落与自己的来处一起移动。
const clone=x=>JSON.parse(JSON.stringify(x)),dock=$('#dock');
let focusId=null,rest=false,editing=null,message='',peek=false;
const snap=()=>clone({heading:H.heading,parts:H.parts});
function assignIds(){for(const p of H.parts)if(!p.uid)p.uid='p'+(++H.serial)}
function work(){return !peek&&H.pending?clone(H.pending.after):snap()}
function index(doc,id){return doc.parts.findIndex(x=>x.uid===id)}
function shell(){if(H.page!=='book'){editing=null;rest=false;focusId=null;message=''}
 const active=H.page==='book';
 document.body.classList.toggle('writing',active);
 document.body.classList.toggle('quiet7',active&&rest);
 $('header').innerHTML='<b class="brand"><span class="seal">墨</span>墨痕</b>'+
 (active?(rest?b('rest','继续写',''):b('rest','静读','')+b('more','更多 ···','')):b('book','回作品','primary')+b('more','更多 ···',''));
 if(!active)dock.innerHTML='';
}
function formatDoc(doc){
 const o=H.pending?.before;
 return art+'<h1 class="worktitle '+(o&&doc.heading!==o.heading?'modified':'')+'">'+esc(doc.heading)+'</h1>'+
 doc.parts.map((p,i)=>{
 const at=o?index(o,p.uid):i,modified=o&&(at!==i||o.parts[at]?.line!==p.line);
 if(!rest&&p.uid===editing)return '<div class="paper"><textarea id="hand" maxlength="16000" aria-label="亲手改写">'+esc(p.line)+'</textarea><div class="row">'+b('done','试读改动','primary')+b('cancel','取消')+'</div></div>';
 return '<button data-a="line'+i+'" aria-pressed="'+(p.uid===focusId)+'" class="para '+(p.uid===focusId?'selected ':'')+(modified?'modified':'')+'" '+(rest||editing?'disabled':'')+'>'+esc(p.line)+'</button>';
 }).join('')+(rest?'':'<div class="bare" style="padding:0 12px">西湖三段 · 创作试稿　／　'+(temp?'仅本页有效':'仅本机')+'</div>');
}
function book(){
 assignIds();shell();body.style.paddingBottom='0';
 const d=work(),i=index(d,focusId),p=H.pending;body.innerHTML=formatDoc(d);
 let bar='';
 if(p)bar='<div class="inkbar tweak"><span>'+esc(peek?'正在看原稿':p.reason)+'</span><div class="row">'+b('diff','对照','tiny')+b('reject','放弃','tiny')+b('accept','采用','primary')+'</div></div>';
 else if(i>=0)bar='<div class="inkbar"><span>第 '+(i+1)+' 段</span><div class="row">'+b('source','来处','tiny')+b('manual','亲手改','tiny')+b('blur','取消选段','tiny')+'</div></div>';
 else bar='<div class="inkbar"><span>点段落可指定范围</span><div class="row">'+(H.undo.length?b('undo','撤回上次','tiny'):'')+b('ideas','试试这样说','tiny')+'</div></div>';
 dock.innerHTML=editing?'':bar+'<div class="note" role="status">'+esc(message)+'</div><form id="speak"><textarea maxlength="900" id="request" aria-label="对墨痕说" placeholder="'+(p?'还想怎样改？可以接着说':i>=0?'比如：把这段缩短一点':'比如：别讲谁看谁，从今天的湖边开始')+'">'+esc(H.request||'')+'</textarea><button class="primary">试一试</button></form>';
 if(!editing){
 const q=$('#request');q.oninput=()=>{H.request=q.value;save()};
 q.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#speak').requestSubmit()}};
 $('#speak').onsubmit=e=>{e.preventDefault();command(q.value.trim())};
 }else $('#hand').focus();
}
function center(id){const i=index(work(),id);if(i>=0)document.querySelector('[data-a="line'+i+'"]')?.scrollIntoView({block:'nearest'})}
function trial(doc,reason,id,q){
 if(JSON.stringify(doc)===JSON.stringify(work()))return unsure('这里已经是这样了。');
 const first=H.pending?.before||snap(),requests=H.pending?.requests||[];
 if(JSON.stringify(first)===JSON.stringify(doc)){H.pending=null;message='已回到原稿。'}
 else{let n=doc.parts.filter((p,i)=>first.parts[i]?.uid!==p.uid||first.parts[i]?.line!==p.line).length;
 H.pending={before:first,after:doc,requests:[...requests,q],reason:(requests.length?'累计试改':reason)+' · '+n+' 段'+(first.heading!==doc.heading?'及标题':'')};message=''}
 H.request='';focusId=id;peek=false;save();book();center(id)
}
function unsure(s){message=s;$('.note').textContent=s;$('#request')?.focus()}
function command(q){
 if(!q)return;
 const d=work(),arr=d.parts,source=clone(d);let i=index(d,focusId);
 const cnt=x=>/^\d+$/.test(x)?Number(x):'零一二三四五六七八九十'.indexOf(x);
 const pos=q.match(/第([一二三四五六七八九十\d]+)段/);
 if(pos)i=cnt(pos[1])-1;else if(/最后一段|结尾|末段/.test(q))i=arr.length-1;else if(/首段|第一段/.test(q))i=0;
 if(pos&&(i<0||i>=arr.length))return unsure('找不到这一段，原文没动。');
 const ids=[...q.matchAll(/第([一二三四五六七八九十\d]+)段/g)];
 if(/^(撤销|撤回|放弃|不要这版|取消)$/.test(q)){H.request='';return editAction(H.pending?'reject':'undo')}
 if(/^(采用|就用这版|就这样)$/.test(q)&&H.pending){H.request='';return editAction('accept')}
 if(/^(静读|通读)$/.test(q)){H.request='';return editAction('rest')}
 if(/^(看|查|回看)?(出处|来处|依据|来源)[？?]?$/.test(q)){if(i<0)return unsure('想核对哪一段？点它再问。');return references(arr[i])}
 const replace=q.match(/(?:改成|改为|换成|写成)[：:]\s*([\s\S]+)/);
 if(replace){
 const v=replace[1].trim();if(!v)return unsure('还缺你想换上的文字。');
 if(q.startsWith('标题')){source.heading=v;trial(source,'改标题',null,q);scrollTo(0,0);return}
 if(i<0)return unsure('要改哪一段？点一下段落，刚才的话会保留。');
 source.parts[i].line=v;return trial(source,'换文字',arr[i].uid,q)
 }
 if(/不改|不动|保留|除了|别动|不要改|先别|不要把|能不能不|别把/.test(q)||ids.length>1&&!/移到|放到|调到|挪到|交换|对调/.test(q))return unsure('这句话有范围限制。为了不改错，请先点要动的那一段，只说这一次修改。');
 if(/移到|放到|挪到|调到|上移|下移|交换|对调/.test(q)){
 if(!pos&&focusId)i=index(d,focusId);
 if(i<0||(!pos&&!focusId))return unsure('请先点要移动的段落。');
 let to=ids[1]?cnt(ids[1][1])-1:/最前|开头|第一位/.test(q)?0:/最后|末尾|结尾/.test(q)?arr.length-1:/上移/.test(q)?i-1:/下移/.test(q)?i+1:-1;
 if(to<0||to>=arr.length||ids.length>2||/之前|之后|前面|后面/.test(q))return unsure('请明确目标位置，如“把第三段移到第一段”。');
 if(/交换|对调/.test(q))[source.parts[i],source.parts[to]]=[source.parts[to],source.parts[i]];
 else source.parts.splice(to,0,source.parts.splice(i,1)[0]);
 return trial(source,'调顺序',arr[i].uid,q)
 }
 if(/缩短|短一点|精简|简短|短些|再短/.test(q)){
 if(i<0)return unsure('想缩短哪一段？点一下它，再按“试一试”。');
 const line=arr[i].line,parts=line.match(/[^。！？]+[。！？]?/g);
 if(!parts||parts.length<2)return unsure('这一段只剩一句。可用“改成：”写下自己的版本。');
 source.parts[i].line=parts.slice(0,-1).join('');return trial(source,'试删末句',arr[i].uid,q)
 }
 if(/从今天|从现在|从散步|从我|今天.*开头|当下.*开始|换成散步/.test(q)||/从舟子|从船夫|舟子.*开头/.test(q)){
 if(pos||/这段|只改|局部/.test(q))return unsure('这是全篇方向提议。只改一句请先选段，用“改成：”指定内容。');
 const today=/今天|散步|当下|现在|从我/.test(q);
 const k=source.parts.findIndex(p=>p.uid===(today?'today':'snow'));if(k<0)return unsure('没有找到对应的原段。');
 if(![seed[today?2:0].line,todayText,boatText].includes(source.parts[k].line))return unsure('这一段已有你的改写。我保留了它。可以先调整顺序，再亲手改。');
 let part=source.parts.splice(k,1)[0];part.line=today?todayText:boatText;
 source.parts.unshift(part);source.heading=today?'收起相机以后':'撑船的人看见了什么？';
 trial(source,'换开头',part.uid,q);scrollTo(0,0);return
 }
 return unsure('还没听准，原稿未动。可以说“从今天开始”“第三段移到开头”，或选段后说“改成：你的文字”。')
}
function editAction(a){
 if(editing&&['more','rest'].includes(a)){flash('请先试读或取消手写。');return true}if(a==='more'){
 dialog('创作室','<div class="options">'+(H.page!=='book'?b('book','回到作品',''):b('ideas','可以怎样说',''))+b('new','另问一个问题','')+b('path','来路 · 回到原来的讨论','')+b('archive','留存 · '+H.records.length+' 条','')+b('collect','回顾与组稿','')+b('info7','关于样稿','')+'</div>');return true
 }
 if(dlg.open&&['book','new','path','archive','collect','ideas','info7'].includes(a))dlg.close();
 if(a==='info7'){dialog('关于这次试验','<p>V0.7 · 本地试稿。可选一段后直接说怎样改。变色表示试改，采用前原稿保留，静读展示眼前这一版。段落位置按当前画面计算。</p><p>换方向有两份预写示例，缩短试删末句，调序和“改成：”按本地规则执行。未连接模型，不理解任意语义。前版研究和组稿工具在更多里，数据只保留在这个浏览器。另加材料会清空本次撤回记录。</p><p>张岱的两篇小品为阅读线索。当代散步、照片和舟子视角是虚构试写，不能当史料。换文件、清理缓存可能丢失，勿输入私密内容。</p>');return true}
 if(a==='ideas'){dialog('选一句，或自己写','<div class="options">'+examples.map((x,i)=>b('example'+i,x,'')).join('')+'</div><p class="bare">点击只填入，可以接着改。离线规则演示，缩短会试删末句。也能点选某一段亲手改。</p>');return true}
 if(a.startsWith('example')){dlg.close();H.request=examples[+a.slice(7)];$('#request').value=H.request;$('#request').focus();save();return true}
 if(a==='rest'){if(editing)return true;rest=!rest;book();if(rest)scrollTo(0,0);else center(focusId);return true}
 if(a.startsWith('line')){const uid=work().parts[+a.slice(4)].uid;focusId=focusId===uid?null:uid;message='';book();center(focusId);return true}
 if(a==='blur'){focusId=null;message='';book();return true}
 if(a==='source'){references(work().parts[index(work(),focusId)]);return true}
 if(a==='manual'){editing=focusId;book();return true}
 if(a==='cancel'){editing=null;book();return true}
 if(a==='done'){let v=$('#hand').value.trim();if(!v){flash('请写下要替换的文字。');return true}let d=work(),i=index(d,focusId);editing=null;if(v===d.parts[i].line){book();return true}d.parts[i].line=v;trial(d,'手写',focusId,'亲手改写第'+(i+1)+'段');return true}
 if(a==='diff'){
 const {before,after,requests}=H.pending;
 let s='<div class="diff">'+requests.map(q=>'<small>'+esc(q)+'</small>').join('<br>')+(before.heading===after.heading?'':'<del>原标题　'+esc(before.heading)+'</del><ins>试改　'+esc(after.heading)+'</ins>');
 after.parts.forEach((p,i)=>{let k=index(before,p.uid),o=before.parts[k];s+='<p>第 '+(i+1)+' 段　'+(i===k?'位置未动':'来自原第 '+(k+1)+' 段')+'</p>'+(o.line===p.line?'<small>文字未改</small>':'<del>'+esc(o.line)+'</del><ins>'+esc(p.line)+'</ins>')});dialog('原稿与试改',s+'</div>');return true}
 if(a==='accept'||a==='reject'||a==='undo'){
 if(a==='undo'){if(!H.undo.length){unsure('还没有可撤回的改动。');return true}Object.assign(H,H.undo.pop())}
 else if(a==='accept'){H.undo.push(H.pending.before);Object.assign(H,H.pending.after)}
 H.pending=null;message='';save();book();center(focusId);flash(temp?'仅本页暂存':a==='reject'?'已放弃全部试改':a==='undo'?'已恢复上一版':'已采用 · 本机试稿');return true}
 return false
}
const examples=['别讲谁看谁，从今天的湖边开始','从舟子的角度开头','把第三段移到开头','把第二段缩短一点','第一段改成：那天，我忘了带相机。'];
const todayText='在断桥边，我举起相机，等那位穿灰衣服的老人走开。老人却站住了，朝我身后招了招手。我放下相机，才看见一个孩子正踮起脚尖，努力把他装进画框。';
const boatText='我试着把自己放到船尾。那一夜，撑船的人看见了什么？也许他先看见的，是个偏要在大雪之后出门的客人。';
const seed=[
 {uid:'snow',refs:[0,1],initial:'《湖心亭看雪》中的独往、舟中人和舟子。这里采用的是文学联想。',line:'读张岱的《湖心亭看雪》，我总在最后停一下。写下“独往”的人已经下了船，替这一夜收尾的，却是撑船人的一句话。'},
 {uid:'moon',refs:[2,3],initial:'《西湖七月半》中看游湖人的角度，与雪夜对读。',line:'七月半，湖上挤满了人。张岱说，他要看看那些看月亮的人。我忽然想到，那个看雪的夜晚，他自己也在别人的眼睛里。'},
 {uid:'today',refs:[],initial:'当代散步与摄影为本样稿虚构的情境，没有对应史料。',line:'我也曾在断桥边举着相机，等一位穿灰衣服的老人走出画面。回家翻看照片，最喜欢的偏偏是没等到他走开的那一张。'}
];
H.serial??=0;H.undo??=[];H.pending??=null;
if(!H.started7){H.started7=true;H.page='book';H.parts=clone(seed);H.heading='谁在看谁？';
const addSample=(type,title,focus,parent)=>H.nodes.push({type,title,focus,parent,ask:'',sample:true});
addSample('snow','独往时还有谁在船上？','solo',-1);addSample('snow','舟子眼里呢？','boat',0);
addSample('moon','去看月，为什么看人？','crowd',-1);addSample('moon','人散以后呢？','late',2);H.demo=4;H.i=3;save()}
render();
