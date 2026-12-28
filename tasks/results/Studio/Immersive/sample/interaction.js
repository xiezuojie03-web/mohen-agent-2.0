'use strict';
const $=s=>document.querySelector(s),main=$('main'),sheet=$('#sheet'),talk=$('#talk'),panel=$('#panel'),grip=$('#grip'),narrow=matchMedia('(max-width:920px)');
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,c='',more='')=>'<button data-act="'+a+'" class="'+c+'" '+more+'>'+t+'</button>';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');

// 两幅同尺度的虚构空间示意图。门在 x=420。门槛至岸边有无街道是有意变换的条件。
function view(street,frame=0){
 let seed=99; const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const line=(x,y,a,b,c,w=1)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const house=(x,y,w,h,tint)=>{
 let r=w*.2;return '<g transform="translate('+x+' '+y+')"><rect width="'+w+'" height="'+h+'" fill="'+tint+'"/><path fill="#344d46" d="M-13 -6 Q-1 1 '+w*.14+' '+(-r)+' H'+w*.86+' Q'+(w+1)+' 1 '+(w+13)+' -6 L'+(w+8)+' 2 H-9Z"/>'+repeat(Math.floor(w/46),(i)=>'<rect x="'+(i*43+18)+'" y="11" width="16" height="25" fill="#64746a"/>'+line(i*43+26,11,i*43+26,36,tint,2))+'</g>'};
 const leaf=(x,y,a)=>'<path d="M0 0Q-1 17 4 23Q7 7 0 0" fill="#456555" transform="translate('+x+' '+y+') rotate('+a+')"/>';
 const step=street?356:313;
 return '<svg class="world" role="img" aria-label="虚构的江南水岸示意，'+(street?'门与石阶间隔着沿河街道':'门外石阶直接伸向水面')+'" viewBox="'+(frame===1?'184 86 510 270':frame===2?'112 146 660 349':'0 0 1000 530')+'" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#e5e9db"/><stop offset=".68" stop-color="#f8eedb"/><stop offset="1" stop-color="#c3d1c0"/></linearGradient><linearGradient id="river" x2="0" y2="1"><stop stop-color="#709589"/><stop offset=".62" stop-color="#acc3b6"/><stop offset="1" stop-color="#d0dbcb"/></linearGradient><pattern id="tile" width="9" height="11" patternUnits="userSpaceOnUse" patternTransform="skewX(-8)"><rect width="9" height="11" fill="#374e48"/><path d="M1 0V11 M2 10H9" stroke="#697a6f" stroke-width="1" fill="none"/></pattern><pattern id="stone" width="80" height="25" patternUnits="userSpaceOnUse"><rect width="80" height="25" fill="#859287"/><path d="M0 0H80M0 12H80M15 0V12M55 12V25" stroke="#364e47" opacity=".55" fill="none"/></pattern></defs>'+
 '<rect width="1000" height="530" fill="url(#mist)"/><circle cx="746" cy="113" r="47" fill="#dc9271" opacity=".84"/>'+
 repeat(3,i=>'<path d="M0 240 '+repeat(20,j=>'Q'+(j*54+15)+' '+(78+i*53+rnd()*115)+' '+(j*54+54)+' '+(140+i*54+Math.sin(j*.89)*46+rnd()*48))+' V360 H0Z" fill="'+['#d5ddcd','#c3cfc1','#afc0ae'][i]+'"/>')+
 '<g opacity=".5">'+repeat(10,i=>house(i*104,247+rnd()*20,103,107,"#f1e9d9"))+'</g>'+
 '<g opacity=".83">'+repeat(22,i=>'<circle cx="'+(540+rnd()*80)+'" cy="'+(185+rnd()*100)+'" r="'+(10+rnd()*29)+'" fill="'+(i%2?'#708469':'#8c9973')+'"/>')+'</g>'+
 house(-12,202,199,118,'#ebdfca')+house(526,239,126,79,'#ede4ce')+
 '<path d="M113 316V166H162V125H203V316 M515 316V118H566V166H599V316" fill="#e7e1cd"/><path d="M102 166H161V123H213 M507 119H565V166H610" fill="none" stroke="#2e4542" stroke-width="8"/>'+
 '<rect x="167" y="148" width="378" height="172" fill="#fff6df"/><rect x="174" y="157" width="350" height="22" fill="#d9d2bb"/><path d="M135 142 Q187 156 221 86 H484 Q518 151 568 142 L548 160 H155Z" fill="url(#tile)"/><path d="M135 142 Q159 161 225 151 H471 Q548 159 568 142M207 77Q217 89 245 85H468Q488 86 495 76" fill="none" stroke="#263e38" stroke-width="6"/>'+
 repeat(45,i=>line(171+rnd()*359,182+rnd()*70,182+rnd()*332,308,'#c7bca01a',.65))+
 '<rect x="166" y="289" width="381" height="24" fill="#6a7569"/>'+
 repeat(3,i=>'<g transform="translate('+(209+46*i)+' 206)"><rect width="43" height="60" fill="#32423b"/>'+repeat(5,j=>line(5+8*j,3,5+8*j,57,'#998263',1.5))+repeat(4,j=>line(2,6+16*j,40,6+16*j,'#ab936a',1.5))+'</g>')+
 '<rect x="373" y="186" width="94" height="127" fill="#64422f"/><rect x="380" y="194" width="80" height="119" fill="#213530"/><path d="M386 202L413 218V300L386 311M454 202L431 218V300L454 311" fill="#80543c"/><path d="M358 183 Q372 191 390 171H449 Q464 191 482 183L472 195H368Z" fill="url(#tile)"/><path d="M484 195v54M488 195v54" stroke="#ac5940" stroke-width="2"/>'+
 '<g transform="translate(345 186)"><path d="M0 0v30" stroke="#523c25" stroke-width="2"/><ellipse cy="27" rx="12" ry="15" fill="#b54d30"/><path d="M-6 11H6M-5 42H5M0 43V56" stroke="#966235" stroke-width="3"/></g>'+
 '<path d="M653 322Q771 195 964 307V364H883 Q789 259 725 354H653Z" fill="#939c8b"/><path d="M652 321Q775 190 966 305" fill="none" stroke="#535f56" stroke-width="5"/>'+
 repeat(9,i=>line(671+i*33,301-51*Math.sin(i*.34)-12,671+i*33,317-51*Math.sin(i*.34),'#697767',4))+
 '<rect y="313" width="1000" height="99" fill="url(#stone)"/>'+
 (street?'<rect y="313" width="1000" height="43" fill="#ded5bf"/>'+repeat(19,i=>line(55*i,313,55*i-24,355,"#aaa18c",1))+line(0,334,1000,334,"#afa894",1)+line(0,353,1000,353,"#64685c",4)+line(115,334,700,334,"#a74c36",2)+'<path d="M685 328L700 334L685 340" stroke="#a74c36" stroke-width="2" fill="none"/>':'')+line(0,312,1000,312,"#45584d",4)+
 repeat(street?5:9,i=>'<rect x="'+(364-i*6)+'" y="'+(step+i*11)+'" width="'+(112+i*12)+'" height="12" fill="#798175" stroke="#4e574c" />'+line(364-i*6,step+i*11,476+i*6,step+i*11,'#ded8bd',4))+
 '<rect y="410" width="1000" height="120" fill="url(#river)"/>'+repeat(260,i=>{let x=rnd()*1000,y=411+rnd()*116;return line(x,y,x+rnd()*68,y,((x>359&&x<470)?'#404e4260':i%5===0?'#36655650':'#faf8e28c'),rnd()*2+.3)})+
 '<path d="M579 435Q707 456 865 424 L828 450Q703 469 607 454Z" fill="#36453b"/><path d="M585 438Q714 456 859 427" stroke="#d9b475" stroke-width="2" fill="none"/><path d="M669 443Q675 394 706 397H770Q807 401 806 437Z" fill="#8e7857"/>'+repeat(6,i=>'<path d="M'+(675+i*17)+' 441q2 -30 16 -41" fill="none" stroke="#564e3c" stroke-width="2"/>')+'<path d="M752 439Q765 371 799 435Z" fill="#2e3e35"/>'+line(620,428,515,458,'#5e4c33',4)+
 '<path d="M-16 404Q90 308 47 218 Q25 95 173 24L191 25Q63 90 81 217 Q132 301 72 406Z" fill="#425146"/><path d="M65 200Q60 85 4 28M74 132Q78 47 241 47M105 86Q180 78 285 5" fill="none" stroke="#455a4c" stroke-width="11"/>'+
 repeat(25,i=>{let x=rnd()*277,y=32+rnd()*42,h=rnd()*142+38;return '<g opacity="'+(.52+rnd()*.44)+'"><path d="M'+x+' '+y+' q-22 44 -23 '+h+'" stroke="#526650" fill="none"/>'+repeat(9,j=>leaf(x-21*Math.sin(j/6),y+h*j/9,22+rnd()*42*(j%2?-1:1)))+'</g>'})+
 '<path d="M617 83q9 -3 16 6q5 -12 14 -11M654 62q6 -2 10 4q6 -8 14 -7M690 94q5 -2 11 4q4 -7 12 -7" fill="none" stroke="#425651" stroke-width="2"/>'+
 '<path d="M960 33h-25v57h25z" fill="#a64b35"/><text x="947" y="56" text-anchor="middle" font-size="17" fill="#fff6dd" font-family="KaiTi,serif">水<tspan x="947" dy="21">岸</tspan></text></svg>';
}

const key='mohen.door.studio.try.v2';
function initial(){return {
 screen:'look',focus:'',street:false,question:'',scene:0,
 words:['一扇门，开向水边。','从门槛到水面，只隔了几级石阶。','如果中间多了一条街，出门时，又会遇见谁？'],
 candidate:null,history:[[],[],[]],editor:null,memo:'',w:58,large:false,declined:[false,false,false],opened:false,sel:null
}}
let s=initial(),memory=false;
try{const saved=localStorage.getItem(key);if(saved)s={...s,...JSON.parse(saved)}}catch{memory=true}
let mode=narrow.matches?'art':'split',quiet=false,lastMode=mode,timer,readingScene=0;
const isStory=()=>s.screen==='draft',pending=()=>s.editor!==null||s.candidate!==null;
const scenes=['门内','石阶','沿河的街'],nums=['一','二','三'],num=()=> '第'+nums[s.scene]+'幕';
const positions={look:0,draft:0};
function remember(){try{localStorage.setItem(key,JSON.stringify(s));memory=false}catch{memory=true}}
function say(t){$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',3200)}
function width(n){const limit=Math.min(80,100-36000/innerWidth),min=Math.max(28,36000/innerWidth);let v=Math.max(min,Math.min(n,limit));document.documentElement.style.setProperty('--w',v+'%');grip.setAttribute('aria-valuenow',Math.round(v));grip.setAttribute('aria-valuemin',Math.round(min));grip.setAttribute('aria-valuemax',Math.round(limit))}
function layout(){
 if(narrow.matches&&mode==='split')mode='art';
 talk.classList.toggle('large',!!s.large);main.dataset.mode=quiet?'solo':mode;document.body.classList.toggle('solo',quiet);
 for(let m of ['art','split','read']){let on=m===mode;$('#'+m).classList.toggle('active',on);$('#'+m).setAttribute('aria-pressed',on)}
 width(s.w);
}

function refocus(el,scroll=false){
 if(!el||!el.getClientRects().length)return;
 if(!el.matches('button,textarea'))el.tabIndex=-1;
 el.focus({preventScroll:true});if(scroll)el.scrollIntoView({block:'nearest'});
}
function pick(name,y,txt){
 const chosen=s.focus===name;
 return btn(name,'<span>'+txt+'</span>','pick','style="top:'+y+'%" aria-pressed="'+chosen+'" aria-label="看'+txt+'"');
}
function marker(name,txt){
 return btn(name,txt,'','aria-pressed="'+(s.street===(name==='b'))+'"');
}
function where(){
 if(s.focus==='door')return s.street?'跨过门槛，先踏上沿河的街。':'站在门槛上，正对着下水的石阶。';
 if(s.focus==='steps')return s.street?'石阶上方，是一条沿河的街。':'顺着石阶往上看，就是那扇门。';
 return s.street?'门外多了一段横向的路。':'门槛和石阶之间，没有横穿的街道。';
}
function look(){
 return '<div class="bar end"><span class="lab">观察</span>'+btn('limits','虚构图示 ⓘ','discreet')+'</div>'+
 '<div class="stage"><h1>推开门，走几步到水边？</h1>'+
 '<div class="painting">'+view(s.street)+pick('door',49,'门槛')+pick('steps',s.street?73:70,'石阶')+'</div>'+
 '<p class="caption" role="status">'+where()+'</p>'+
 '<div class="variant" role="group" aria-label="对照门外的两种走法">'+marker('a','出门即是石阶')+marker('b','中间添一条街')+'</div></div><div class="bottom end"></div>';
}
function pages(i){
 return '<div class="counter">'+btn('prev','←','','aria-label="上一幕" '+(i===0?'disabled':''))+'<span>0'+(i+1)+' / 03</span>'+btn('next','→','','aria-label="下一幕" '+(i===2?'disabled':''))+'</div>';
}
function passage(i){
 const sentence='<div class="narr">'+esc(s.words[i])+'</div>';
 if(quiet)return sentence;
 if(s.editor!==null){
   return '<div class="editing"><textarea aria-label="修改第'+nums[i]+'幕" maxlength="420">'+esc(s.editor)+'</textarea>'+
   '<div class="actrow">'+btn('apply','写入这一幕','ink')+btn('discard','取消','edge')+'</div></div>';
 }
 if(s.candidate!==null){
   return '<div class="narr original"><em>原句　</em>'+esc(s.words[i])+'</div>'+
   '<span class="stamp-label">墨痕的试写 · 尚未采用</span><div class="narr preview">'+esc(s.candidate)+'</div>'+
   '<div class="actrow">'+btn('adopt','用这句','ink')+btn('reject','保留原句','edge')+btn('edit','接着改','text')+'</div>';
 }
 return sentence+'<div class="actrow">'+btn('edit','改这句','edge')+(s.history[i].length?btn('undo','撤销上次修改','text'):'')+'</div>';
}
function story(){
 const i=quiet?readingScene:s.scene;
 const tag=quiet?'水边的一扇门':num()+' · '+scenes[i];
 return '<div class="bar end"><span class="lab">'+tag+'</span>'+
 (quiet?btn('exit','回到这一幕','edge'):pending()?'<span class="mini">只改这一幕</span>':btn('play','安静通读','edge'))+'</div>'+
 '<div class="stage story '+(pending()?'amending':'')+'"><figure class="painting">'+view(i===2,i===0?1:i===1?2:0)+'</figure>'+
 passage(i)+'</div><div class="bottom end">'+(pending()?'':pages(i))+'<span class="mini">虚构示意'+(memory&&!quiet?' · 仅本页暂存':'')+'</span></div>';
}
function ask(id,text){return btn(id,text,'ask-more')}
function dialogue(){
 const subject=(s.street?'隔街临水':'出门即是石阶')+(s.focus?'　·　'+(s.focus==='door'?'门槛':'石阶'):'');
 let out='<div class="object">'+subject+'</div>';
 if(s.question==='use')return out+'<p class="answer">这些石阶只给门里的人用吗？</p>'+
 '<h2>先看一看，谁还能走到这里。</h2>'+
 '<p>门正对着石阶，我们很容易把两者想成一家。可如果隔壁的人也能沿岸走过来呢？一扇门和一段路的位置，说明不了谁有权使用它。</p>'+
 '<p>有街的那幅图里，两条路线交叉了。撤掉街，石阶显得更像是自家门前的一部分。可这两种画法，都没有告诉我们谁可以靠船。</p>'+
 '<p>若要把这个想法写成某个地方的历史，就要再找一层依据。涉及权属，可以查当时的契约或约定。想知道人平日怎样使用，还得找记下这些活动的材料，看看彼此能否印证。</p>'+
 '<div class="prompt">'+ask('walk','下次去古镇，我可以留意什么？')+'</div>';
 if(s.question==='walk')return out+'<p class="answer">下次去古镇，我可以留意什么？</p>'+
 '<h2>把目光从河面转向身后。</h2><p>站在一段能公开通行的岸边，想想自己刚刚是从哪儿走来的。顺河走，还是从巷子里拐出来？</p>'+
 '<p>再找一段石阶。从它的上沿往回看，视线先落在谁家的门上，还是刚才那条街上？同一扇门，从船上看很近，走到岸上却可能要绕一圈。</p>'+
 '<p>如果愿意，给下一次散步留一句札记。今天走得通的路，只能先记作今天的观察。</p><div class="prompt">'+ask('back','回到眼前的观察')+'</div>';
 if(!s.focus&&!s.street){
   out+='<p>看着这几级石阶，我忽然想，住在门里的人和坐船来的人，眼里会是同一个地方吗？</p><p class="muted-note">点图上的门槛或石阶，我们可以从两头看。</p>';
 }else if(s.focus==='steps'){
   out+='<h2>'+(s.street?'脚步在这里相交。':'脚步尽头就是水。')+'</h2><p>'+(s.street?'一个人要下到水边，另一个人正沿河走。两条路线在石阶边碰到了一起。':'我们可以想象有人从这里上船，也可以想象他只是坐在最后一级石阶上。图里看得见位置，看不见他的日常。')+'</p>';
 }else if(s.street){
   out+='<h2>门外多了一种相遇。</h2><p>下水之前，先要横过一条街。它让我们想到从左边、右边经过的人。试着跟其中一个人走一段，故事也许就从这里开始。</p>';
 }else{
   out+='<h2>门外是台阶，再往下就是水。</h2><p>这几步路短得像是家的一部分。我倒想知道，邻居家的小船靠岸时，能不能也从这里上来？</p>';
 }
 if(s.focus||s.street)out+='<div class="prompt">'+ask('use','这些石阶只给门里的人用吗？')+'</div>';
 return out;
}
const alternatives=['推开门。先别看远处，低头看脚下。','再往下走几步，鞋尖就要碰到水了。','下一次走过这样的街，你会在谁的门前停一停？'];
function partner(){
 const i=s.scene,context='<div class="object">'+num()+'　·　'+scenes[i]+'</div>';
 if(s.editor!==null)return context+'<p class="muted-note">原句留在这里，方便你对照。</p><div class="hint old">'+esc(s.words[i])+'</div>';
 if(s.candidate!==null)return context+'<p class="muted-note">'+['我把河留到下一幕，让读者先低下头。','用鞋尖到水面的距离，把脚步带进画面。','最后把问题交给今天走过这里的人。'][i]+'</p><p class="fine">原句仍在，随时可以保留。</p>';
 if(s.declined[i])return context+'<p class="muted-note">保留你的句子。</p><div class="prompt">'+btn('again','重新看看提议','text')+'</div>';
 let body=context+'<h2>'+['让读者先看见什么？','河水离脚尖有多远？','把疑问带回今天。'][i]+'</h2>'+
 '<p>'+['第一句可以直接说出河，也可以留一点悬念，等石阶露出来才让读者发现水。','如果跟着一个人走下台阶，在他快要碰到水时停住，读者会自己感觉到这几步路有多短。','最后一幅是假设图。写到这里，可以留下一个问题，让读者下次经过水边时多看一眼。'][i]+'</p>';
 if(s.words[i]!==alternatives[i])body+='<div class="prompt">'+ask('try',['试读一个先不提河的开头','用脚步写这一幕，放到图里试读','试试以今天的一次散步收尾'][i])+'</div>';
 else body+='<p class="fine">这一幕已采用试写。还可以在原句上继续改。</p>';
 return body;
}
function answer(){
 return '<div class="end"><div class="mark">墨痕</div>'+btn('font',s.large?'标准字':'大字','discreet','aria-label="切换阅读字号"')+'</div>'+
 (isStory()?partner():dialogue())+'<div class="divider"></div><div class="fine">离线样稿　·　预设对白</div>';
}

function render(reset=true){
 remember();layout();
 $('#swap').textContent=isStory()?'回看图示':s.opened?'回到'+num():'试写开头';
 $('#memoButton').textContent=s.memo?'我的札记':'札记';
 sheet.innerHTML=isStory()?story():look();
 if(!quiet)$('#content').innerHTML=answer();
 if(reset){sheet.scrollTop=0;talk.scrollTop=0}
}
function move(m){mode=m;layout()}
function capture(){
 const t=$('.editing textarea');
 if(t)s.sel=[t.selectionStart,t.selectionEnd];
}
function restore(){
 const t=$('.editing textarea');
 if(t&&mode!=='read'){t.focus({preventScroll:true});if(s.sel)t.setSelectionRange(...s.sel);t.scrollIntoView({block:'nearest'})}
}
function show(title,html){
 if(panel.open)panel.close();
 panel.innerHTML='<div class="end"><h2>'+title+'</h2>'+btn('close','关闭','text')+'</div>'+html;panel.showModal();
}
function act(a){
 if(['read','art','split'].includes(a)){capture();move(a);if(a!=='read')restore();return}
 if(a==='font'){s.large=!s.large;remember();layout();$('#content').innerHTML=answer();return}
 if(a==='about')return show('关于这次体验','<p>这是墨痕 Studio 的离线交互小样。图是为了比较而绘制的虚构示意，墨痕的对话和建议都是预先写好的。没有连接模型，也不执行真实研究、保存正式版本或投稿。</p><p>V0.2 · 指一处图景，或从顶部进入试稿。舞台呈现作品，墨痕一起思考。可拖动分界或使用方向键改变宽度，双击分界还原。安静通读时，方向键翻幕，Esc 返回。</p><p>札记和试稿只尝试保留在这个浏览器里。浏览器限制、清理缓存或移动文件都可能丢失记录。请勿输入敏感资料。</p>'+btn('reset','清除本机小样记录','edge'));
 if(a==='reset')return show('重新开始？','<p>只清除本小样的札记和试稿，无法撤销。</p>'+btn('clear','清除并重新开始','ink'));
 if(a==='clear'){panel.close();s=initial();mode=narrow.matches?'art':'split';quiet=false;positions.look=positions.draft=0;render();return}
 if(a==='close'){panel.close();return}
 if(a==='limits')return show('能从图里知道什么？','<p>两种走法都是为了比较而绘制的空间示意，未对应真实地点和年代。一种从门到水只经过石阶，另一种还要穿过沿河的街。</p><p>对照可以帮助我们提出问题，不能用来断定谁有权使用石阶、谁每天在此生活，也不能说明前后发生过什么变迁。</p>');
 if(a==='note'){show('留给下一次散步','<p class="muted">你可以只带走一个问题。'+(s.memo?'':'下面是一句可修改的提示。')+'</p><textarea id="memo" aria-label="我的札记" maxlength="1500">'+esc(s.memo||'下次沿河走，看看从门槛到水边要经过哪里。谁会在这几步路上相遇？')+'</textarea><div class="choices">'+btn('saveNote','留下这条札记','ink')+'</div><div class="mini">仅保留在这个浏览器。重要内容请自行复制留存。</div>');return}
 if(a==='saveNote'){s.memo=$('#memo').value.trim();panel.close();$('#memoButton').textContent=s.memo?'我的札记':'札记';remember();say(memory?'仅暂存于本次打开，离开前请复制':s.memo?'札记已留在本机，可随时回看':'本机札记已清空');return}

 if(a==='switch'){
   capture();positions[s.screen]=talk.scrollTop;
   s.screen=isStory()?'look':'draft';
   if(isStory())s.opened=true;
   if(mode==='read')mode=narrow.matches?'art':'split';
   render();talk.scrollTop=positions[s.screen];restore();return;
 }
 if(['door','steps','a','b'].includes(a)){
   const y=talk.scrollTop;
   if(a==='door'||a==='steps'){s.focus=s.focus===a?'':a;s.question=''}
   else s.street=a==='b';
   render(false);talk.scrollTop=s.question?y:0;return;
 }
 if(a==='use'||a==='walk'||a==='back'){
   s.question=a==='back'?'':a;remember();$('#content').innerHTML=answer();talk.scrollTop=0;
   refocus($('#content'));return;
 }
 if(a==='play'&&!pending()){lastMode=mode;quiet=true;readingScene=0;render();return}
 if(a==='exit'){quiet=false;mode=lastMode;s.scene=readingScene;render();return}
 if(a==='prev'||a==='next'){
   if(pending())return;
   const i=Math.max(0,Math.min(2,(quiet?readingScene:s.scene)+(a==='next'?1:-1)));
   if(quiet)readingScene=i;else s.scene=i;
   render();return;
 }
 if(a==='try'&&!pending()){
   s.candidate=alternatives[s.scene];
   if(mode==='read')mode=narrow.matches?'art':'split';
   render();
   refocus($('.preview'),true);
   $('.actrow').scrollIntoView({block:'nearest'});return;
 }
 if(a==='again'){s.declined[s.scene]=false;remember();$('#content').innerHTML=answer();refocus($('#content'));return}
 if(a==='reject'){s.candidate=null;s.declined[s.scene]=true}

 if(a==='edit'){s.editor=s.candidate||s.words[s.scene];s.sel=null}
 if(a==='discard'){s.editor=null;s.sel=null}
 if(a==='adopt'||a==='apply'){
   const v=(a==='apply'?s.editor:s.candidate)?.trim();
   if(!v){say('写下一句话，或者取消这次修改');return}
   if(v!==s.words[s.scene]){s.history[s.scene].push(s.words[s.scene]);s.words[s.scene]=v}
   s.editor=null;s.candidate=null;s.sel=null;s.declined[s.scene]=false;
 }
 if(a==='undo'&&s.history[s.scene].length){s.words[s.scene]=s.history[s.scene].pop();s.declined[s.scene]=false}
 render();
 if(a==='edit')restore();
 else if(a==='adopt'||a==='apply'||a==='undo'||a==='reject'){
    const sentence=$('.narr');
    sentence.scrollIntoView({block:'nearest'});
    if(a!=='reject')say(a==='undo'?'已恢复上一句':memory?'仅本次打开有效':num()+'已更新 · 仅本机试稿');
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act,kb=e.detail===0;
 act(a);
 if(kb&&!panel.open&&document.activeElement===document.body){
    let next=document.querySelector('[data-act="'+a+'"]:not(:disabled)');
    refocus(next&&next.getClientRects().length?next:(!sheet.clientWidth?talk:sheet));
 }
});
sheet.addEventListener('input',e=>{if(e.target.matches('textarea')){s.editor=e.target.value;remember()}});
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);document.body.style.userSelect='none'};
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){s.w=Math.max(27,Math.min(80,e.clientX/innerWidth*100));width(s.w)}};
grip.onlostpointercapture=()=>{document.body.style.userSelect='';s.w=+grip.getAttribute('aria-valuenow');remember()};
grip.ondblclick=()=>{s.w=58;width(s.w);remember()};
document.addEventListener('keydown',e=>{if(panel.open)return;
 if(e.target===grip&&e.key.startsWith('Arrow')){e.preventDefault();width(s.w+(e.key==='ArrowLeft'?-4:4));s.w=+grip.getAttribute('aria-valuenow');remember();return}
 if(quiet){if(e.key==='Escape')act('exit');if(e.key==='ArrowLeft')act('prev');if(e.key==='ArrowRight')act('next')}
});
addEventListener('resize',()=>{width(s.w)});
narrow.addEventListener('change',()=>{if(mode==='split'&&narrow.matches)move('art');else if(!narrow.matches&&mode==='art')move('split')});
render();
