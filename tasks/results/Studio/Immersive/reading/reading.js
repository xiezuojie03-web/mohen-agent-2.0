'use strict';
const $=s=>document.querySelector(s),on=(id,f)=>$('#'+id).onclick=f;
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


const original='这几级石阶，只归门里那户人家使用。',key='mohen.read03',mobile=matchMedia('(max-width:980px)');
let state={sentence:original,old:[],draft:null},street=false,screen='',timer,returnTop=0,returnOffset=0,caret=null;
try{let o=JSON.parse(localStorage.getItem(key));if(o&&typeof o.sentence==='string'&&Array.isArray(o.old))state=o}catch{}
let art=$('#stage'),line=$('#line'),thread=$('#conversation'),reply=$('#reply');
function save(){try{localStorage.setItem(key,JSON.stringify(state));$('#status').textContent='仅本浏览器试稿 · 未提交'}catch{$('#status').textContent='仅本次打开有效，请复制需要的文字。'}}
function say(t){clearTimeout(timer);$('#msg').textContent=t;timer=setTimeout(()=>$('#msg').textContent='',2300)}
function sync(){line.textContent=state.sentence;$('#undo').hidden=!state.old.length;$('#change').textContent=state.draft===null?'改这一句':'接着改';save()}
function anchor(){return line.getBoundingClientRect().top}
function position(top){window.scrollBy(0,anchor()-top)}
function reveal(){
 thread.hidden=false;line.setAttribute('aria-expanded','true');
 reply.textContent=state.sentence===original?'“只归”让我停了一下。你看见的是一段路，还是一条不许别人经过的界线？':'再读一遍，你希望读者在这里看见什么？我们可以对照图，再判断这句能说到哪一步。';
 if(anchor()<90||anchor()>innerHeight*.45)position(125);
}
line.onclick=()=>{if(screen)return closeStage();if(thread.hidden)reveal();else{thread.hidden=true;line.setAttribute('aria-expanded','false')}};
function captureEdit(){const e=$('#draft');if(e)caret=[e.selectionStart,e.selectionEnd]}
function closeStage(){
 if(!screen)return;captureEdit();screen='';document.body.classList.remove('open');art.innerHTML='';$('#change').hidden=false;$('#show').hidden=false;$('#ask').hidden=false;sync();
 window.scrollTo(0,returnTop);position(returnOffset);line.focus({preventScroll:true});if(anchor()<66||anchor()>innerHeight-30)position(120);
}
function openStage(type){
 if(!screen){returnTop=window.scrollY;returnOffset=anchor();if(returnOffset<85||returnOffset>innerHeight*.48)returnOffset=122;}
 captureEdit();screen=type;document.body.classList.add('open');
 const edit=type==='edit';
 art.innerHTML='<div class="row"><div class="meta">'+(edit?'试改 · 仅这一句':'观察 · 虚构示意')+'</div>'+btn('exit','回原文','close')+'</div>'+
 (edit?'<div class="edit"><small>原句</small><p>'+esc(state.sentence)+'</p><label for="draft">试写</label><textarea maxlength="350" id="draft">'+esc(state.draft)+'</textarea><div class="row">'+btn('apply','写入原文','main')+btn('discard','放弃试改')+btn('inspect','回看图示','link')+'</div></div><small>回原文会留住试写，只有“写入原文”会替换原句。</small>':
 '<h2>如果门前多一条街</h2><div id="map"></div><div class="tog">'+btn('direct','出门即是石阶')+btn('street','中间添一条街')+'</div><p id="observation"></p><small>两种走法均为假设。图示不能证明通行权或所有权。</small><div class="row">'+btn('edit',state.draft===null?'试着改一句':'回到试写','link')+'</div>');
 $('#change').hidden=true;$('#show').hidden=true;$('#ask').hidden=true;
 if(mobile.matches)window.scrollTo(0,0);else position(returnOffset);
 art.scrollTop=0;
 if(edit){let e=$('#draft');e.oninput=()=>{state.draft=e.value;save()};e.focus({preventScroll:true});if(caret)e.setSelectionRange(...caret)}
 else {paint();art.querySelector('button').focus({preventScroll:true})}
}
function paint(){
 $('#map').innerHTML=view(street);
 for(let a of ['street','direct'])art.querySelector('[data-act='+a+']').setAttribute('aria-pressed',street===(a==='street'));
 $('#observation').textContent=street?'路在门口相交。沿岸经过的人，也有机会走到石阶旁。':'门和石阶相对。即使它们挨得很近，也看不出邻居能不能借道。';
}
function edit(suggestion=false){if(state.draft===null){caret=null;state.draft=suggestion?'从船上望过去，谁会从这几级石阶走上岸呢？':state.sentence;save()}openStage('edit')}
on('show',()=>openStage('map'));on('change',()=>edit());
art.onclick=e=>{
 const a=e.target.closest('button')?.dataset.act;if(!a)return;
 if(a==='exit')closeStage();
 if(a==='direct'||a==='street'){street=a==='street';paint()}
 if(a==='inspect')openStage('map');
 if(a==='edit')edit();
 if(a==='apply'||a==='discard'){
 if(a==='apply'){const txt=state.draft.trim();if(!txt)return say('请输入一句话，或放弃这次试改。');if(txt!==state.sentence){state.old.push(state.sentence);state.sentence=txt}}
 state.draft=null;caret=null;sync();closeStage();thread.hidden=true;line.setAttribute('aria-expanded','false');say(a==='apply'?'已写回这一句':'已保留原句')
 }};
$('#ask').onsubmit=e=>{
 e.preventDefault();let input=$('#ask input'),q=input.value.trim();if(!q)return;
 let ans='';
 if(/图|对照/.test(q)){openStage('map');input.value='';return}
 if(/试改|改写|试写/.test(q)){edit(true);input.value='';return}
 if(/角度|换个|船/.test(q))ans='让读者站到船头，先看到石阶，再看到门。路没有变，谁能走上来变成了值得问的问题。';
 else if(/凭|证|依据|私|使用|谁|归/.test(q))ans='图只能帮我们比较距离和路线。谁有权用，得找当时的契约或通行约定。谁实际上用过，还要另看活动记录。没有这些材料，先写你看见的，或者留下问题。';
 else ans='这个问题超出了离线样稿。可以试“依据”“换个角度”“看图”或“试改”。';
 reply.textContent=ans;input.value='';position(120);
};
on('back',()=>{if(screen)closeStage();reveal();position(125)});
on('undo',()=>{if(screen||state.draft!==null)return say('请先结束当前查看或试写。');if(state.old.length){state.sentence=state.old.pop();sync();thread.hidden=true;line.setAttribute('aria-expanded','false');position(130);say('已恢复上一句')}});
on('size',()=>{let t=anchor(),big=$('#size').textContent==='大字';document.body.style.setProperty('--size',big?'23px':'');$('#size').textContent=big?'标准字':'大字';if(t>60&&t<innerHeight)position(t)});
function quiet(){if(screen)closeStage();const m=document.body.classList.toggle('clean');line.disabled=m;$('#quiet').textContent=m?'回到推敲处':'安静通读';if(m)window.scrollTo(0,0);else position(124)}
on('quiet',quiet);on('info',()=>$('dialog').showModal());on('ok',()=>$('dialog').close());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').open){if(screen)closeStage();else if(line.disabled)quiet()}});
sync();if(state.draft!==null)reveal();
