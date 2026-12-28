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

const key='mohen.door.studio.try.v1',initial=()=>({screen:'look',focus:'',street:false,check:false,under:false,scene:0,words:['一扇门，开向水边。','从门槛到水面，只隔了几级石阶。','如果中间多了一条街，出门时，又会遇见谁？'],candidate:null,history:[[],[],[]],editor:null,memo:'',w:58,large:false,deep:false,back:false,seen:false});
let s=initial(),memory=false;
try{let saved=localStorage.getItem(key);if(saved)s={...s,...JSON.parse(saved)}}catch{memory=true}
let mode=narrow.matches?'art':'split',quiet=false,lastMode=mode,timer;
const isStory=()=>s.screen==='draft',what=()=>isStory()?['门内','石阶','沿河的街'][s.scene]:s.check?(s.street?'乙图 · 沿街':'甲图 · 临水'):s.focus==='steps'?'水边的石阶':s.focus==='door'?'门槛':'临水的门';
function remember(){try{localStorage.setItem(key,JSON.stringify(s));memory=false}catch{memory=true}}
function say(t){$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',3200)}
function width(n){const limit=Math.min(80,100-36000/innerWidth),min=Math.max(28,36000/innerWidth);let v=Math.max(min,Math.min(n,limit));document.documentElement.style.setProperty('--w',v+'%');grip.setAttribute('aria-valuenow',Math.round(v));grip.setAttribute('aria-valuemin',Math.round(min));grip.setAttribute('aria-valuemax',Math.round(limit))}
function layout(){
 if(narrow.matches&&mode==='split')mode='art';
 talk.classList.toggle('large',!!s.large);main.dataset.mode=quiet?'solo':mode;document.body.classList.toggle('solo',quiet);
 for(let m of ['art','split','read']){let on=m===mode;$('#'+m).classList.toggle('active',on);$('#'+m).setAttribute('aria-pressed',on)}
 width(s.w);
}
const pin=(name,y,num,txt)=>btn(name,num,'pin '+(s.focus===name?'sel':''),'style="left:42%;top:'+y+'%" aria-label="指向'+txt+'" title="'+txt+'"');
const place=(n)=>'<div class="counter">'+btn('prev','←','','aria-label="上一幕" '+(n===0?'disabled':''))+'<span>0'+(n+1)+' / 03</span>'+btn('next','→','','aria-label="下一幕" '+(n===2?'disabled':''))+'</div>';
const note=()=>btn('note',s.memo?'我的札记':'记一笔','text');
function artwork(){
 if(!isStory())return '<div class="bar end"><span class="lab">'+(s.check?'同一扇门 · 假设对照':'观察 · 空间示意')+'</span><div class="row">'+note()+btn(s.back?'return':'write',s.back?'回到刚才那一幕':'试写开头','edge')+'</div></div>'+
 '<div class="stage"><h1>'+(s.check?'多一条街，会有什么不同？':'推开门，走几步到水边？')+'</h1>'+
 '<div class="painting">'+view(s.street)+(!s.check?pin('door',49,'1','门槛')+pin('steps',70,'2','石阶'):'')+'</div>'+
 (s.check?'<div class="path">门槛<i></i>'+(s.street?'<b>沿河的街</b><i></i>':'')+'石阶<i></i>水面</div><div class="caption">'+btn('a','甲 · 直接下水',!s.street?'active edge':'edge')+btn('b','乙 · 先过街',s.street?'active edge':'edge')+'</div>':'<div class="caption">'+btn('door','<span class="count">1</span> 门槛',s.focus==='door'?'active':'')+btn('steps','<span class="count">2</span> 石阶',s.focus==='steps'?'active':'')+'</div>')+
 '</div><div class="bottom end"><button data-act="limits" class="mini">虚构示意 · 查看边界</button><div class="row">'+btn(s.check?'plain':'compare',s.check?'回到原图':'换一种走法','edge')+btn('read','和墨痕谈谈 →','ink','id="talkGo"')+'</div></div>';
 let frame=s.scene,n=quiet?s.words[frame]:s.candidate||s.words[frame];
 return '<div class="bar end"><span class="lab">'+(quiet?'水边的一扇门':'试稿 · '+what())+'</span><div class="row">'+(quiet?btn('exit',(s.tryBefore!=null||s.editBefore!=null)?'回到修改处':'回到这一幕','edge'):btn('source','回看图示','text')+btn('play','安静通读','edge'))+'</div></div>'+
 '<div class="stage story"><figure class="painting">'+view(frame===2,frame===0?1:frame===1?2:0)+'</figure>'+
 (s.editor!==null&&!quiet?'<div class="editing"><textarea aria-label="这一幕的文字" placeholder="写下你自己的句子" maxlength="420">'+esc(s.editor)+'</textarea><div class="row">'+btn('apply','采用我的文字','ink')+btn('discard','取消编辑','edge')+'</div></div>':(s.candidate&&!quiet?'<div class="change">试读候选 · 原句保留</div>':'')+'<div class="narr">'+esc(n)+'</div>')+
 '</div><div class="bottom end"><span class="mini">虚构示意'+(quiet?'':' · '+(memory?'仅本次打开有效':'本机试稿'))+'</span>'+
 (s.editor!==null&&!quiet?'<span class="muted">只改这一幕</span>':(s.candidate&&!quiet?'<div class="row">'+btn('adopt','用这句','ink')+btn('reject','保留原句','edge')+'</div>':place(frame)))+
 (!quiet&&s.editor===null?'<div class="row">'+btn('edit','自己改','edge')+btn('read','听听墨痕','text','id="talkGo"')+'</div>':'')+'</div>';
}
function answer(){
 const at='<div class="end"><div class="mark">墨痕</div>'+'<div class="row">'+btn('font',s.large?'标准字':'大字','text','aria-label="切换讨论字号"')+btn('goto',what()+' ↗','locator')+'</div></div>';
 const quote=t=>'<p class="ask"><span>示例提问</span>'+t+'</p>';
 const actions=(...x)=>'<div class="choices">'+x.join('')+'</div>';
 const check=btn('compare','换一种走法','ink'),write=btn(s.back?'return':'write',s.back?'回到刚才那一幕':'试写一段','edge');
 let body='';
 if(isStory()){
 let n=s.scene;body='<h2>'+['把第一眼留给门槛','让观众自己走下去','把疑问留给下一次散步'][n]+'</h2>';
 if(s.editor!==null)body+='<p>你在改第'+(n+1)+'幕。我先把原来的句子放在这里，方便你随时对照。</p><div class="hint old">'+esc(s.words[n])+'</div>'+actions(btn('goto','回去接着写','ink'));
 else if(s.candidate)body+='<div class="mini">原句</div><div class="hint old">'+esc(s.words[n])+'</div><div class="mini">试读候选</div><div class="hint old">'+esc(s.candidate)+'</div><p>只试了这一句。前后两幕保持原样。</p>'+actions(btn('adopt','用这句','ink'),btn('reject','保留原句','edge'),btn('goto','在画面里看','text'));
 else body+='<div class="hint old">'+esc(s.words[n])+'</div><p>'+['我们可以先不告诉读者门外是什么。等下一幕露出石阶，读者会自己找到那条河。','这几步能说明门和水的距离。石阶归谁、谁常来用，还需要别的材料。试试用脚步带出距离？','最后这幅是假设图。留一个“如果”，读者就能分清想象和实景。也可以把问题带回今天。'][n]+'</p>'+actions(btn('try',n===0?'先不提河':n===1?'跟着脚步写':'问问今天的路人','ink'),btn('edit','我自己写','edge'))+
 (s.history[n].length?btn('undo','撤销这一幕上次修改','text'):'');
 body+='<hr class="rule"><div class="row">'+btn('source','回看两种走法','text')+note()+btn('play','通读已采用的文字','text')+'</div>';
 }else{
 body+=quote(s.check?'这条路只属于门里的人吗？':'我在古镇看到，有些人家一推门就是河。住在这里，一天会怎么过？');
 if(s.check)body+='<h2>路看得见，谁能走还不知道。</h2><p>把门和河留在原位，中间添一条街。走向水的人，可能会遇见沿河走来的人。两条路线，在门外相交了。</p><p>这让我们多了一个问题。这几级石阶，有谁会来用？</p>'+
 (s.deep?'<p>甲图里，门正对石阶，很容易让人联想到一家人在这里取水。可相邻的住户也可能从旁边走过来。即使看见有人站在石阶上，也只能说明他在那一刻出现过。</p><p>如果要追问谁有权使用，我们得回到一个具体地方，找同一时期能辨明权属或约定的材料。想知道人们平常怎样用，还得找到对活动本身的记载，看看彼此能否印证。</p><p>下次散步，试试先不拍整条街。站在门外，分别朝左右看一看。哪些人可以从你身边经过？这是一个能亲自观察的新问题。</p>':'')+
 actions(btn('deep',s.deep?'收起解释':'展开读一读','edge'),btn('flip',s.street?'再看甲图':'再看乙图','edge'))+
 '<hr class="rule"><h3>接下来，你更想做什么？</h3>'+actions(btn('note','先把问题留下','edge'),write);
 else if(s.focus)body+='<h2>'+(s.focus==='door'?'停在门槛上，往下看。':'脚步尽头，就是水。')+'</h2><p>'+(s.focus==='door'?'从这道门出来，视线一路顺着石阶落到水面。门前没有画出一条横向的街。':'图里的石阶一直伸到水面。有人也许在这里上船，也可能只是坐一坐。这两种生活，我们都还没看见。')+'</p><p>如果门和河的位置都不动，只在中间添一条沿河的街呢？</p>'+actions(check,write)+'<hr class="rule">'+btn('limits','这幅图能说明什么？','text');
 else body+='<h2>先站到这扇门里。</h2><p>想象你刚推开门。先别看远处的桥，低头看看，从脚下到水边，要经过什么？</p><p>你可以指一指图中的门槛或石阶。我们从你在意的那一处聊起。</p>'+actions(btn('door','从门槛看起','ink'),btn('steps','我在看石阶','edge'))+
 '<hr class="rule"><p class="plain">已经有了自己的念头？</p>'+actions(write,note());
 }
 return at+body+'<div class="end" style="margin-top:2em"><span class="mini">交互样稿 · 预设对白</span>'+btn('about',memory?'本页临时保留':'本机记录','text')+'</div>';
}

function render(scroll=true){
 remember();layout();sheet.innerHTML=artwork();$('#content').innerHTML=answer();
 if($('#talkGo'))$('#talkGo').hidden=mode==='split';
 if(scroll){sheet.scrollTop=0;talk.scrollTop=0}
}
function move(m){mode=m;layout();if($('#talkGo'))$('#talkGo').hidden=mode==='split'}
function show(title,html){
 if(panel.open)panel.close();
 panel.innerHTML='<div class="end"><h2>'+title+'</h2>'+btn('close','关闭','text')+'</div>'+html;panel.showModal();
}

function act(a){
 if(['read','art','split'].includes(a)){move(a);return}
 if(a==='font'){s.large=!s.large;let h=talk.scrollTop;remember();layout();$('#content').innerHTML=answer();talk.scrollTop=h;return}
 if(a==='goto'){move(narrow.matches?'art':'split');return}
 if(a==='about')return show('关于这次体验','<p>这是墨痕 Studio 的离线交互小样。图是为了比较而绘制的虚构示意，墨痕的对话和建议都是预先写好的。没有连接模型，也不执行真实研究、保存正式版本或投稿。</p><p>请试着指向门槛，换一种走法，或直接写开头。可拖动分界，或用键盘方向键改变宽度。安静通读时，方向键翻幕，Esc 返回。</p><p>札记和试稿只尝试保留在这个浏览器里。浏览器限制、清理缓存或移动文件都可能丢失记录。请勿输入敏感资料。</p>'+btn('reset','清除本机小样记录','edge'));
 if(a==='reset')return show('重新开始？','<p>只清除本小样的札记和试稿，无法撤销。</p>'+btn('clear','清除并重新开始','ink')+btn('close','取消'));
 if(a==='clear'){panel.close();s=initial();mode=narrow.matches?'art':'split';quiet=false;render();return}
 if(a==='close'){panel.close();return}
 if(a==='limits')return show('能从图里知道什么？','<p>这两幅图都是为体验绘制的空间示意，未对应真实地点和年代。甲图从门到水只经过石阶，乙图还要穿过一条沿河的街。</p><p>对照可以帮助我们提出问题，不能用来断定谁有权使用石阶、谁每天在此生活，也不能说明前后发生过什么变迁。</p>'+btn('close','回到原处','ink'));
 if(a==='note'){show('留给下一次散步','<p class="muted">你可以只带走一个问题。'+(s.memo?'':'下面是一句可修改的提示。')+'</p><textarea id="memo" aria-label="我的札记" maxlength="1500">'+esc(s.memo||'下次沿河走，看看从门槛到水边要经过哪里。谁会在这几步路上相遇？')+'</textarea><div class="choices">'+btn('saveNote','留下这条札记','ink')+btn('close','先不记','edge')+'</div><div class="mini">仅保留在这个浏览器。重要内容请自行复制留存。</div>');return}
 if(a==='saveNote'){s.memo=$('#memo').value.trim();panel.close();render(false);say(memory?'仅暂存于本次打开，离开前请复制':s.memo?'札记已留在本机，可随时回看':'本机札记已清空');return}
 if(a==='play'){lastMode=mode;quiet=true;s.sceneBefore=s.scene;s.tryBefore=s.candidate;s.editBefore=s.editor;s.candidate=null;s.editor=null;s.scene=0;render();return}
 if(a==='exit'){quiet=false;mode=lastMode;let prior=s.sceneBefore;if((s.tryBefore!==null||s.editBefore!==null)&&prior!==s.scene){s.scene=prior;say('已回到有未完成修改的那一幕')}s.candidate=s.tryBefore??null;s.editor=s.editBefore??null;delete s.tryBefore;delete s.editBefore;delete s.sceneBefore;render();return}
 if(a==='prev'||a==='next'){if(s.editor!==null||s.candidate)return;s.scene=Math.max(0,Math.min(2,s.scene+(a==='next'?1:-1)));render();return}
 if(a==='write'||a==='return'){s.screen='draft';s.back=false;mode=narrow.matches?'art':a==='return'?(s.draftMode||'split'):mode==='read'?'split':mode}
 if(a==='door'||a==='steps'){s.focus=a;mode=narrow.matches?'read':'split'}
 if(a==='compare'||a==='source'){if(a==='source'){s.draftMode=mode;const t=$('.editing textarea');if(t){s.sel=[t.selectionStart,t.selectionEnd]}}s.check=true;s.street=true;s.back=a==='source'||s.back;s.screen='look';mode=narrow.matches?'art':'split'}
 if(a==='plain'){s.check=false;s.street=false}
 if(['a','b','flip'].includes(a)){s.street=a==='flip'?!s.street:a==='b';if(mode==='read')mode=narrow.matches?'art':'split';let old=talk.scrollTop;render(false);talk.scrollTop=old;return}
 if(a==='deep'){s.deep=!s.deep;render(false);return}
 if(a==='try'){s.candidate=['推开门。先别看远处，低头看脚下。','再往下走几步，鞋尖就要碰到水了。','下一次走过这样的街，你会在谁的门前停一停？'][s.scene];if(mode==='read')mode=narrow.matches?'art':'split'}
 if(a==='reject')s.candidate=null;
 if(a==='edit'){s.editor=s.candidate||s.words[s.scene];if(mode==='read')mode=narrow.matches?'art':'split'}
 if(a==='discard')s.editor=null;
 if(a==='adopt'||a==='apply'){
 let v=(a==='apply'?s.editor:s.candidate)?.trim();
 if(!v){say('先写下一句话，或者取消编辑');return}
 if(v!==s.words[s.scene]){s.history[s.scene].push(s.words[s.scene]);s.words[s.scene]=v}
 s.editor=null;s.candidate=null;say('只改了第'+(s.scene+1)+'幕，可在墨痕里撤销');
 }
 if(a==='undo'&&s.history[s.scene].length){s.words[s.scene]=s.history[s.scene].pop();say('已恢复上一句')}
 render();if(a==='edit')$('.editing textarea').focus();
 if(a==='return'&&s.sel&&$('.editing textarea')&&mode!=='read'){let t=$('.editing textarea');t.focus();t.setSelectionRange(...s.sel)}
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-act]');if(b&&!b.disabled){let kb=e.detail===0,area=talk.contains(b)?talk:sheet;act(b.dataset.act);if(kb&&!panel.open&&document.activeElement===document.body){let target=area.clientWidth?area:(talk.clientWidth?talk:sheet);target.tabIndex=-1;target.focus({preventScroll:true})}}});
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
narrow.addEventListener('change',()=>{if(mode==='split'&&narrow.matches)move('art');else if(!narrow.matches)move('split')});
if(s.sceneBefore!==undefined){s.scene=s.sceneBefore;s.editor=s.editBefore??null;s.candidate=s.tryBefore??null;delete s.tryBefore;delete s.editBefore;delete s.sceneBefore}
render();
