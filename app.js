(function(){
'use strict';
var V=window.VOCAB,BASE=V.words,T=V.topics.concat([{uk:'Мої слова',en:'My words'}]),MYT=T.length-1,W=[];
var TRK=window.TRK||'';var KEY='milen_progress_v1'+TRK,SKEY='milen_settings_v1'+TRK,CKEY='milen_custom_v1'+TRK,GKEY='milen_grammar_v1',DKEY='milen_daily_v1'+TRK,GOAL=20,IV=[0,1,3,7];
var PKEY='milen_pool_v1'+TRK,PL={ids:[],s:0,r:{},n:0},POOLN=10,CARRYN=6;var P={},S={topic:'all',dir:'en',status:'all',mode:'home'},CUSTOM=[];
function load(k,d){try{var r=localStorage.getItem(k);return r?JSON.parse(r):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
P=load(KEY,{});var GP=load(GKEY,{});CUSTOM=load(CKEY,[]);var s0=load(SKEY,{});for(var k in s0)S[k]=s0[k];
if(S.hard){S.status='todo'}delete S.hard;
function rebuild(){W=BASE.concat(CUSTOM.map(function(c){return {id:c.id,en:c.en,uk:c.uk,t:MYT,custom:1,i:c.i}}))}rebuild();
function st(id){var p=P[id];if(!p||(p.ok+p.bad)===0)return 'new';if(p.b>=3)return 'done';if(p.b===0)return 'hard';return 'learn'}
var SL={'new':'Нове','hard':'Складне','learn':'Вчу','done':'Вивчено'};
function pill(id){var x=st(id);return '<span class="pill s-'+x+'">'+SL[x]+'</span>'}
function okSt(w){var x=st(w.id);if(S.status==='all')return true;if(S.status==='todo')return x!=='done';return x===S.status}
function box(id){return (P[id]&&P[id].b)||0}
function icon(w){if(w.custom)return w.i?esc(w.i):'';var n=window.ICONS.w[w.id];return n?'<svg viewBox="0 0 512 512" role="img" aria-hidden="true">'+window.ICONS.s[n]+'</svg>':''}
function exOf(w){return (window.EXAMPLES&&!w.custom&&window.EXAMPLES[w.id])||null}
function exHtml(w){var e=exOf(w);if(!e)return '';return '<div class="xs"><div class="e">'+esc(e[0]).replace(/\*(.+?)\*/g,'<b>$1</b>')+'</div><div class="u">'+esc(e[1])+'</div></div>'}
function exPlain(w){var e=exOf(w);return e?e[0].replace(/\*/g,''):''}
function clozeOf(w){var e=exOf(w);if(!e)return null;var m=e[0].match(/\*(.+?)\*/g);if(!m||m.length!==1)return null;var inner=m[0].slice(1,-1);if(w.en.split(/\s+/).length>3||norm(inner)!==norm(w.en))return null;return {s:e[0].replace(/\*.+?\*/,'_____'),u:e[1]}}
function dnum(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
var DK=load(DKEY,{});PL=load(PKEY,PL);if(!PL.r)PL.r={};
function tick(){var t=dnum();if(DK.d!==t){DK.d=t;DK.n=0}DK.n++;if(DK.n===GOAL){DK.streak=(DK.last===t-1?(DK.streak||0):0)+1;DK.last=t}save(DKEY,DK)}
function streak(){var t=dnum();return(DK.last===t||DK.last===t-1)?(DK.streak||0):0}
function todayN(){return DK.d===dnum()?DK.n:0}
function isDue(w){var p=P[w.id];return !!p&&(p.ok+p.bad)>0&&(p.due===undefined||p.due<=dnum())}
function todayQ(){var t=dnum(),d=W.filter(isDue).sort(function(a,b){var x=P[a.id].due,y=P[b.id].due;return (x===undefined?-1:x)-(y===undefined?-1:y)||box(a.id)-box(b.id)}).slice(0,30);var n=W.filter(function(w){return st(w.id)==='new'}).sort(function(a,b){return (b.custom?1:0)-(a.custom?1:0)}).slice(0,10);return {due:d,fresh:n}}
var override=null;
function mark(id,ok){var p=P[id]||(P[id]={b:0,ok:0,bad:0});if(ok){p.ok++;p.b=Math.min(3,p.b+1)}else{p.bad++;p.b=0}p.due=dnum()+IV[p.b];save(KEY,P);tick();stat()}
function $(s){return document.querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function pool(){return W.filter(function(w){return (S.topic==='all'||w.t==S.topic)&&okSt(w)})}
function pick(n){ if(override){var o=override;override=null;return o}
  var k={};var p=pool();p.forEach(function(w){k[w.id]=box(w.id)+(Math.random()-.5)*1.6-(w.custom&&st(w.id)==='new'?3:0)});p.sort(function(a,b){return k[a.id]-k[b.id]});return p.slice(0,n)}
function counts(){var c={'new':0,hard:0,learn:0,done:0};W.forEach(function(w){c[st(w.id)]++});return c}
function stat(){var c=counts();try{localStorage.setItem('milen_sum'+TRK,JSON.stringify({t:W.length,d:c.done}))}catch(e){}$('#stat').innerHTML=(TRK?'Напрям: <b>'+window.TRKNAME+'</b> · ':'')+'Вивчено <b>'+c.done+'</b> із '+W.length;var l=$('#lsum');if(l)l.innerHTML=sum()}
function sum(){var c=counts();return '<span class="pill s-done">Вивчено '+c.done+'</span> <span class="pill s-learn">Вчу '+c.learn+'</span> <span class="pill s-hard">Складні '+c.hard+'</span> <span class="pill s-new">Нові '+c['new']+'</span>'}
function pickVoice(){try{var v=speechSynthesis.getVoices().filter(function(x){return /^en/i.test(x.lang)});if(!v.length)return null;var sc=function(x){var n=x.name,r=0;if(/^en[-_]GB/i.test(x.lang))r+=10;else if(/^en[-_]AU|^en[-_]IE/i.test(x.lang))r+=4;if(/premium|enhanced|siri/i.test(n))r+=6;if(/daniel|oliver|serena|kate|jamie/i.test(n))r+=3;if(/google uk/i.test(n))r+=3;if(/compact|eloquence|grandpa|grandma|shelley|sandy|reed|rocko|flo|whisper|zarvox|trinoids|bells|bad news|good news|bahh|boing|bubbles|cellos|deranged|hysterical|jester|organ|superstar|wobble/i.test(n))r-=20;return r};v.sort(function(a,b){return sc(b)-sc(a)});return v[0]}catch(e){return null}}
function speak(t){try{var u=new SpeechSynthesisUtterance(t.replace(/\(.*?\)/g,''));var v=pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=.88*(window._rate||1);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
var AU=null;
var AUE=null,ptok=0;function playA(src,fb){try{speechSynthesis.cancel()}catch(e){}if(!AUE)AUE=new Audio();var a=AUE,tk=++ptok;try{a.pause()}catch(e){}AU=a;var f=false,fail=function(){if(f||tk!==ptok)return;f=true;speak(fb)};a.onerror=fail;a.src=src;a.defaultPlaybackRate=window._rate||1;a.playbackRate=window._rate||1;var p=a.play();if(p&&p.catch)p.catch(fail)}
function sayW(w){if(w.custom)return speak(w.en);playA('audio/w'+w.id+'.mp3',w.en)}
function sayS(w){var t=exPlain(w);if(!t)return sayW(w);playA('audio/s'+w.id+'.mp3',t)}
function dirOf(){return S.dir==='mix'?(Math.random()<.5?'en':'uk'):S.dir}
function ukn(s){return String(s).toLowerCase().replace(/[’ʼ`']/g,"'").replace(/\s+/g,' ').trim()}
function norm(s){return s.toLowerCase().replace(/[’']/g,"'").replace(/\(.*?\)/g,' ').replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()}
function accepted(w){var a=[norm(w.en),norm(w.en.replace(/\(.*?\)/g,''))];var m=w.en.match(/\((.*?)\)/);if(m)a.push(norm(m[1]));w.en.split('/').forEach(function(x){a.push(norm(x))});return a}

/* ---------- filters bar ---------- */
var sel=$('#topic');
function buildTopics(){var cur=sel.value||S.topic;sel.innerHTML='<option value="all">Усі теми ('+W.length+')</option>'+T.map(function(t,i){var n=W.filter(function(w){return w.t==i}).length;return '<option value="'+i+'">'+esc(t.en)+' / '+esc(t.uk)+' ('+n+')</option>'}).join('');sel.value=cur;if(sel.value!==String(cur))sel.value='all'}
S.topic=String(S.topic);buildTopics();sel.value=S.topic;if(sel.value!==S.topic){sel.value='all';S.topic='all'}
$('#dir').value=S.dir;$('#status').value=S.status;
sel.onchange=function(){S.topic=sel.value;save(SKEY,S);doGo(S.mode)};
$('#dir').onchange=function(e){S.dir=e.target.value;save(SKEY,S);doGo(S.mode)};
$('#status').onchange=function(e){S.status=e.target.value;save(SKEY,S);doGo(S.mode)};
var rs=0;$('#reset').onclick=function(){var b=$('#reset');if(!rs){rs=1;b.textContent='Натисніть ще раз, щоб скинути прогрес';setTimeout(function(){rs=0;b.textContent='Скинути прогрес'},3000)}else{rs=0;b.textContent='Скинути прогрес';P={};try{localStorage.setItem('milen_reset_v1'+TRK,String(Date.now()))}catch(e){}save(KEY,P);stat();doGo(S.mode)}};
document.querySelectorAll('#tabs button[data-m]').forEach(function(b){b.onclick=function(){closeMenu();go(b.dataset.m)}});
document.querySelectorAll('#menu [data-trk]').forEach(function(b){var t=b.dataset.trk?'_'+b.dataset.trk:'';b.classList.toggle('on',t===TRK);b.onclick=function(){if(t===TRK){closeMenu();return}try{localStorage.setItem('milen_last',b.dataset.trk||'gen');if(b.dataset.trk)localStorage.setItem('milen_track',b.dataset.trk);else localStorage.removeItem('milen_track')}catch(e){}location.reload()}});
var md=$('#mdrone');if(md)md.hidden=TRK!=='_uav';var mk=$('#mmedkit');if(mk)mk.hidden=TRK!=='_med';var mr=$('#mradio');if(mr)mr.hidden=TRK!=='_comm';
function closeMenu(){var m=$('#menu'),b=$('#burger');if(m){m.hidden=true;b.setAttribute('aria-expanded','false')}}
$('#burger').onclick=function(e){e.stopPropagation();var m=$('#menu'),o=m.hidden;m.hidden=!o;this.setAttribute('aria-expanded',o?'true':'false')};
document.addEventListener('click',function(e){if(!e.target.closest('.mw'))closeMenu()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
$('#brand').onclick=function(e){e.preventDefault();go('hub')};

var stack=[],cur=null;
function backBtn(){var k=$('#bk');if(!k)return;var can=stack.length>0||S.mode!=='hub';k.disabled=!can;k.classList.toggle('off',!can);k.onclick=goBack}
function nav(fn,key){if(cur&&cur.key!==key)stack.push(cur);if(stack.length>40)stack.shift();cur={fn:fn,key:key};cleanup();cleanup=function(){};fn();backBtn();window.scrollTo(0,0)}
function goBack(){if(!stack.length){if(S.mode!=='hub')go('hub');return}cur=stack.pop();cleanup();cleanup=function(){};cur.fn();backBtn();window.scrollTo(0,0)}
function go(m){nav(function(){doGo(m)},'m:'+m)}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(stack.length||S.mode!=='hub')&&document.activeElement&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA'){goBack()}});
/* Кнопка «Назад» у браузері: лишаємося в додатку (сторінка входу Google в історії не відкривається) */
try{history.replaceState({mei:'base'},'');history.pushState({mei:'app'},'');
window.addEventListener('popstate',function(){if(history.state&&history.state.mei==='app')return;
 if(document.querySelector('#menu.open,#menu:not([hidden])')&&0){}
 goBack();try{history.pushState({mei:'app'},'')}catch(e){}})}catch(e){}
function doGo(m){S.mode=m;save(SKEY,S);document.querySelectorAll('#tabs button[data-m]').forEach(function(b){b.classList.toggle('on',b.dataset.m===m)});var bu=$('#burger');if(bu)bu.classList.toggle('on',!!$('#menu button.on'));
  $('#dir').parentNode.style.display=(m==='match'||m==='list'||m==='type'||m==='add'||m==='grammar'||m==='sent'||m==='listen'||m==='irr'||m==='errors'||m==='drone'||m==='medkit'||m==='radio'||m==='hub')?'none':'';
  $('#bar').style.display=(m==='add'||m==='home'||m==='hub'||m==='grammar'||m==='sent'||m==='listen'||m==='irr'||m==='errors'||m==='drone'||m==='medkit'||m==='radio')?'none':'';
  cleanup();cleanup=function(){};({radio:function(){if(window.MEIRadio)window.MEIRadio.open(API);else $('#main').innerHTML='<p>Гра недоступна.</p>'},medkit:function(){if(window.MEIMed)window.MEIMed.open(API);else $('#main').innerHTML='<p>Гра недоступна.</p>'},drone:function(){if(window.MEIGame)window.MEIGame.open(API);else $('#main').innerHTML='<p>Гра недоступна.</p>'},grammar:grammar,home:home,hub:hub,cards:cards,quiz:quiz,match:match,type:typ,list:list,add:add,sent:sentSets,listen:listenSets,irr:irregular,errors:errors})[m]()}
var cleanup=function(){};
var API={$:$,esc:esc,shuffle:shuffle,playA:playA,speak:speak,mark:mark,words:function(){return W},home:function(){go('home')},setCleanup:function(f){cleanup=f}};
function empty(){$('#main').innerHTML='<div class="res"><div class="big">Немає слів</div><p>У цій вибірці слів немає. Змініть тему або статус зверху (наприклад, «Усі слова»).</p></div>'}
function front(w,d){return d==='en'?w.en:w.uk}function back(w,d){return d==='en'?w.uk:w.en}

/* ---------- cards ---------- */
function cards(po){var q=po?shuffle(po.list):pick(40),i=0,flipped=false,d=dirOf(),stats={ok:0,bad:0},tried={},first=0;
  if(!q.length)return empty();
  function render(){
    if(i>=q.length){if(po)return po.done(first,po.list.length);$('#main').innerHTML='<div class="res"><div class="big">'+stats.ok+' / '+q.length+'</div><p>Знаю: '+stats.ok+', ще повторити: '+stats.bad+'</p><div class="row"><button class="btn pri" id="again">Ще раунд</button></div></div>';$('#again').onclick=function(){cards()};return}
    var w=q[i];var shown=flipped?back(w,d):front(w,d);var isEN=(flipped?d!=='en':d==='en');
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/q.length*100)+'%"></i></div>'+
    '<div class="card" id="card"><div class="top"><span class="tag">'+esc(T[w.t].en)+'</span><span class="tag">'+(i+1)+' / '+q.length+'</span></div>'+
    (S.ico===0||!icon(w)?'':'<div class="ico">'+icon(w)+'</div>')+'<div class="big'+(isEN?'':' uk')+'">'+esc(shown)+'</div>'+(flipped?exHtml(w):'')+(flipped?'':'<div class="hint">Натисніть, щоб перевернути (пробіл)</div>')+'</div>'+
    '<div class="row">'+(flipped?'<button class="btn bad" id="no">Не знаю (1)</button><button class="btn ok" id="yes">Знаю (2)</button>':'<button class="btn pri" id="flip">Показати відповідь</button>')+'<button class="btn sm" id="say">Прослухати</button>'+(flipped&&exOf(w)?'<button class="btn sm" id="sayx">Речення</button>':'')+'<button class="btn sm" id="ico">Образ: '+(S.ico===0?'вимк.':'увімк.')+'</button></div>';
    $('#ico').onclick=function(e){e.stopPropagation();S.ico=S.ico===0?1:0;save(SKEY,S);render()};
    $('#say').onclick=function(e){e.stopPropagation();sayW(w)};var sx=$('#sayx');if(sx)sx.onclick=function(e){e.stopPropagation();sayS(w)};
    $('#card').onclick=function(){if(!flipped){flipped=true;render()}};
    if(flipped){$('#no').onclick=function(){ans(false)};$('#yes').onclick=function(){ans(true)}}else $('#flip').onclick=function(){flipped=true;render()}}
  function ans(ok){var w0=q[i];if(!tried[w0.id]){tried[w0.id]=1;if(ok)first++}mark(q[i].id,ok);if(ok)stats.ok++;else{stats.bad++;q.push(q[i])}i++;flipped=false;d=dirOf();render()}
  var onkey=function(e){if(S.mode!=='cards'||i>=q.length)return;if(e.key===' '){e.preventDefault();if(!flipped){flipped=true;render()}}else if(flipped&&(e.key==='1'||e.key==='ArrowLeft'))ans(false);else if(flipped&&(e.key==='2'||e.key==='ArrowRight'))ans(true)};
  document.addEventListener('keydown',onkey);cleanup=function(){document.removeEventListener('keydown',onkey)};render()}

/* ---------- quiz ---------- */
function quiz(po){var q=po?shuffle(po.list):pick(10),i=0,score=0;if(q.length<1)return empty();
  function opts(w,d){var same=shuffle(W.filter(function(x){return x.id!==w.id&&x.t===w.t&&back(x,d)!==back(w,d)}));var oth=shuffle(W.filter(function(x){return x.id!==w.id&&back(x,d)!==back(w,d)}));var seen={};seen[back(w,d)]=1;var r=[w];same.concat(oth).forEach(function(x){if(r.length<4&&!seen[back(x,d)]){seen[back(x,d)]=1;r.push(x)}});return shuffle(r)}
  function render(){if(i>=q.length){if(po)return po.done(score,q.length);$('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+q.length+'</div><p>'+(score==q.length?'Відмінно!':score>=q.length*.7?'Добре, ще трохи.':'Варто повторити картки.')+'</p><div class="row"><button class="btn pri" id="again">Ще тест</button></div></div>';$('#again').onclick=function(){quiz()};return}
    var w=q[i],d=po?(Math.random()<.5?'en':'uk'):dirOf(),o=opts(w,d),done=false;
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/q.length*100)+'%"></i></div><div class="tag" style="text-align:center">Питання '+(i+1)+' з '+q.length+'</div><div class="q">'+esc(front(w,d))+'</div><div class="opts">'+o.map(function(x,n){return '<button class="opt" data-id="'+x.id+'">'+(n+1)+'. '+esc(back(x,d))+'</button>'}).join('')+'</div><div class="msg" id="msg"></div><div class="row"><button class="btn sm" id="say">Прослухати</button><button class="btn pri" id="next" style="display:none">Далі (Enter)</button></div>';
    $('#say').onclick=function(){sayW(w)};
    function choose(btn){if(done)return;done=true;var ok=+btn.dataset.id===w.id;mark(w.id,ok);if(ok)score++;
      document.querySelectorAll('.opt').forEach(function(b){if(+b.dataset.id===w.id)b.classList.add('ok');b.disabled=true});if(!ok)btn.classList.add('bad');
      $('#msg').className='msg '+(ok?'ok':'bad');$('#msg').textContent=ok?'Правильно':'Правильна відповідь: '+back(w,d);$('#next').style.display='';$('#next').onclick=function(){i++;render()}}
    document.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){choose(b)}});
    window._qk=function(e){if(S.mode!=='quiz')return;if(/^[1-4]$/.test(e.key)&&!done){var b=document.querySelectorAll('.opt')[+e.key-1];if(b)choose(b)}else if(e.key==='Enter'&&done){i++;render()}}}
  var h=function(e){if(window._qk)window._qk(e)};document.addEventListener('keydown',h);cleanup=function(){document.removeEventListener('keydown',h);window._qk=null};render()}

/* ---------- match ---------- */
function match(po){var q=po?po.list:pick(6);if(q.length<2)return empty();var L=shuffle(q),R=shuffle(q),a=null,b=null,left=q.length,err=0,t0=Date.now();
  function render(){$('#main').innerHTML='<div class="tag" style="text-align:center;margin-bottom:12px">Знайдіть пари: слово та переклад. Помилок: <span id="err">'+err+'</span></div><div class="mgrid"><div style="display:contents">'+
    L.map(function(w,i){return '<button class="m" data-s="l" data-i="'+i+'"><b>'+esc(w.en)+'</b></button>'}).join('')+'</div></div>';
    var g=$('.mgrid');g.innerHTML='';for(var i=0;i<q.length;i++){g.insertAdjacentHTML('beforeend','<button class="m" data-s="l" data-i="'+i+'"><b>'+esc(L[i].en)+'</b></button><button class="m" data-s="r" data-i="'+i+'">'+esc(R[i].uk)+'</button>')}
    g.onclick=function(e){var el=e.target.closest('.m');if(!el||el.classList.contains('done'))return;var s=el.dataset.s;
      if(s==='l'){if(a)a.classList.remove('sel');a=el;el.classList.add('sel');sayW(L[+el.dataset.i])}else{if(b)b.classList.remove('sel');b=el;el.classList.add('sel')}
      if(a&&b){var wl=L[+a.dataset.i],wr=R[+b.dataset.i];if(wl.id===wr.id){mark(wl.id,true);a.classList.add('done');b.classList.add('done');left--;a=b=null;if(!left)fin()}else{mark(wl.id,false);err++;$('#err').textContent=err;var x=a,y=b;x.classList.add('wrong');y.classList.add('wrong');a=b=null;setTimeout(function(){x.classList.remove('wrong','sel');y.classList.remove('wrong','sel')},600)}}}}
  function fin(){if(po)return setTimeout(function(){po.done(err)},350);var s=Math.round((Date.now()-t0)/1000);setTimeout(function(){$('#main').innerHTML='<div class="res"><div class="big">Готово</div><p>Час: '+s+' с. Помилок: '+err+'</p><div class="row"><button class="btn pri" id="again">Ще раунд</button></div></div>';$('#again').onclick=function(){match()}},350)}
  render()}

/* ---------- type ---------- */
function typ(po){var q=po?shuffle(po.list):pick(15),i=0,score=0,tried={},first=0;if(!q.length)return empty();
  function render(){if(i>=q.length){if(po)return po.done(first,po.list.length);$('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+q.length+'</div><p>Вписано правильно</p><div class="row"><button class="btn pri" id="again">Ще раунд</button></div></div>';$('#again').onclick=function(){typ()};return}
    var w=q[i],done=false,cz=(po||S.cz===0)?null:clozeOf(w);
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/q.length*100)+'%"></i></div><div class="tag" style="text-align:center">'+(cz?'Вставте пропущене слово':'Напишіть англійською')+' ('+(i+1)+' з '+q.length+')</div>'+(cz?'<div class="q" style="font-size:clamp(22px,3.4vw,32px)">'+esc(cz.s).replace('_____','<span class="blank">_____</span>')+'</div><div class="ukx">'+esc(cz.u)+'</div>':'<div class="q">'+esc(w.uk)+'</div>')+'<input class="inp" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Введіть слово або фразу"><div class="msg" id="msg"></div><div class="row"><button class="btn pri" id="chk">Перевірити (Enter)</button><button class="btn" id="idk">Не знаю</button>'+(po?'':'<button class="btn sm" id="cz">З реченням: '+(S.cz===0?'ні':'так')+'</button>')+'</div>';
    var czb=$('#cz');if(czb)czb.onclick=function(){S.cz=S.cz===0?1:0;save(SKEY,S);render()};
    var inp=$('#inp');inp.focus();
    function fin(ok){done=true;mark(w.id,ok);if(!tried[w.id]){tried[w.id]=1;if(ok)first++;else if(po)q.push(w)}if(ok)score++;$('#msg').className='msg '+(ok?'ok':'bad');$('#msg').textContent=ok?'Правильно: '+w.en:'Правильно: '+w.en;(cz?sayS(w):sayW(w));inp.disabled=true;$('#chk').textContent='Далі (Enter)'}
    function check(){if(done){i++;render();return}var v=norm(inp.value);if(!v)return;fin(accepted(w).indexOf(v)>=0)}
    $('#chk').onclick=check;$('#idk').onclick=function(){if(!done)fin(false)};inp.onkeydown=function(e){if(e.key==='Enter'){e.stopPropagation();check()}};
    document.onkeydown=function(e){if(e.key==='Enter'&&done)check()}}
  cleanup=function(){document.onkeydown=null};render()}

/* ---------- list ---------- */
function listSw(a){return '<div class="sw"><button class="swb'+(a==='w'?' on':'')+'" id="sw1">Слова</button><button class="swb'+(a==='i'?' on':'')+'" id="sw2">Неправильні дієслова</button></div>'}
function listSwBind(){var s1=$('#sw1'),s2=$('#sw2');if(s1)s1.onclick=function(){go('list')};if(s2)s2.onclick=function(){go('irr')}}
function list(){var h=listSw('w')+''+bulkBox(4,true)+'<div id="lsum" style="margin-bottom:12px">'+sum()+'</div><input class="inp search" id="q" placeholder="Пошук: англійською або українською" style="font-size:20px;text-align:left"><div id="out"></div>';$('#main').innerHTML=h;listSwBind();bulkBind(function(){$('#lsum').innerHTML=sum();stat();draw()});
  function draw(){var f=norm($('#q').value),fu=$('#q').value.toLowerCase().trim(),o='',last=-1,n=0;
    W.forEach(function(w){if(S.topic!=='all'&&w.t!=S.topic)return;if(!okSt(w))return;if(fu&&!((f&&norm(w.en).indexOf(f)>=0)||ukn(w.uk).indexOf(ukn(fu))>=0))return;
      if(w.t!==last){if(last>=0)o+='</div>';o+='<div class="list" style="margin-bottom:16px"><div class="th">'+esc(T[w.t].en)+' / '+esc(T[w.t].uk)+'</div>';last=w.t}
      o+='<div class="li s-'+st(w.id)+'">'+pill(w.id)+'<b>'+esc(w.en)+'</b><span>'+esc(w.uk)+'</span><button class="btn sm" data-s="'+w.id+'">Прослухати</button></div>';n++});
    if(last>=0)o+='</div>';$('#out').innerHTML=n?o:'<p style="color:var(--mute)">Нічого не знайдено.</p>'}
  $('#q').oninput=draw;$('#out').onclick=function(e){var b=e.target.closest('[data-s]');if(b){var id=+b.dataset.s;sayW(W.filter(function(x){return x.id===id})[0])}};draw()}

/* ---------- add words ---------- */
function addWord(en,uk,ic){en=en.trim();uk=uk.trim();if(!en||!uk)return 'empty';var l=en.toLowerCase();
  if(W.some(function(w){return w.en.toLowerCase()===l}))return 'dup';
  var id=1000;CUSTOM.forEach(function(c){if(c.id>=id)id=c.id+1});CUSTOM.push({id:id,en:en,uk:uk,i:(ic||'').trim().slice(0,8)||undefined});save(CKEY,CUSTOM);rebuild();buildTopics();stat();return 'ok'}
function parseBulkLine(line){line=line.replace(/^\s*\d+[.)]\s+/,'').trim();if(!line)return null;var m=line.split(/\s[-–—]\s|\t|\||;|=|\s:\s/).map(function(x){return x.trim()}).filter(Boolean);if(m.length<2)return false;var en=m[0],uk=m.slice(1).join(' - '),cy=/[А-Яа-яІіЇїЄєҐґ]/;if(cy.test(en)&&!cy.test(uk)){var t=en;en=uk;uk=t}return [en,uk]}
function bulkBox(rows,compact){return '<section class="bulkc"><h3>Додати кілька слів одразу</h3><p style="color:var(--mute);margin:4px 0 8px">Вставте список: кожне слово з нового рядка у форматі <code>слово - переклад</code>.'+(compact?'':' Підходить також розділювач «–», «—», «=», «;», «|» або табуляція (можна вставляти з Excel чи Word). Якщо переклад і слово переплутані місцями, порядок виправиться автоматично.')+'</p><textarea id="bulk" rows="'+rows+'" class="inp" style="font-size:17px;text-align:left" placeholder="warhead - бойова частина&#10;dud - несправний боєприпас&#10;fuse = запал"></textarea><div class="bprev" id="bprev">Розпізнано: 0</div><div class="row" style="justify-content:flex-start"><button class="btn pri" id="bok">Додати список</button></div><div class="msg" id="bmsg" style="text-align:left"></div><div id="bconf"></div></section>'}
function nkUk(x){return String(x).toLowerCase().replace(/[’ʼ`]/g,"'").replace(/[.!?«»"]/g,'').replace(/\s+/g,' ').trim()}
function bulkClass(en,uk){var k=en.toLowerCase(),w=null;for(var i=0;i<W.length;i++)if(W[i].en.toLowerCase()===k){w=W[i];break}if(!w)return {t:'new'};var nu=nkUk(uk),ex=nkUk(w.uk);if(nu===ex||ex.split(/\s*[;,\/]\s*/).indexOf(nu)>=0)return {t:'same',w:w};return {t:'diff',w:w,own:CUSTOM.some(function(c){return c.id===w.id})}}
function bulkBind(onDone){var CF=[];
  function prev(){var nw=0,sm=0,df=0,bad=0,seen={};$('#bulk').value.split('\n').forEach(function(l){var r=parseBulkLine(l);if(r===null)return;if(r===false){bad++;return}var k=r[0].toLowerCase();if(seen[k]){var q=seen[k];if(nkUk(q)===nkUk(r[1]))sm++;else df++;return}seen[k]=r[1];var c=bulkClass(r[0],r[1]);if(c.t==='new')nw++;else if(c.t==='same')sm++;else df++});
    $('#bprev').textContent='Розпізнано: '+nw+(sm?' · вже є: '+sm:'')+(df?' · відрізняється переклад: '+df:'')+(bad?' · не розпізнано рядків: '+bad:'');$('#bprev').className='bprev'+(bad?' bad':'')}
  function conf(){var el=$('#bconf');if(!CF.length){el.innerHTML='';return}
    el.innerHTML='<div class="bconf"><h4>Переклад відрізняється</h4>'+CF.map(function(c,i){return '<div class="bcr"><b>'+esc(c.en)+'</b><div><span class="mute">наявний:</span> '+esc(c.w.uk)+'<br><span class="mute">новий:</span> '+esc(c.uk)+'</div><div class="row" style="justify-content:flex-start;gap:6px"><button class="btn sm" data-a="keep" data-i="'+i+'">Залишити</button>'+(c.own?'<button class="btn sm" data-a="rep" data-i="'+i+'">Замінити</button><button class="btn sm pri" data-a="var" data-i="'+i+'">Додати як варіант</button>':'<span class="mute">вбудоване слово — змінити не можна</span>')+'</div></div>'}).join('')+'</div>'}
  $('#bconf').onclick=function(e){var b=e.target.closest('[data-a]');if(!b)return;var i=+b.dataset.i,c=CF[i];if(!c)return;
    if(b.dataset.a!=='keep'){CUSTOM.forEach(function(x){if(x.id===c.w.id){x.uk=b.dataset.a==='rep'?c.uk:x.uk+'; '+c.uk}});save(CKEY,CUSTOM);rebuild();buildTopics();stat();if(onDone)onDone()}
    CF.splice(i,1);conf();prev()};
  $('#bulk').oninput=prev;
  $('#bok').onclick=function(){var ok=0,same=0,bad=0;CF=[];$('#bulk').value.split('\n').forEach(function(line){var p=parseBulkLine(line);if(p===null)return;if(p===false){bad++;return}var c=bulkClass(p[0],p[1]);
      if(c.t==='new'){var r=addWord(p[0],p[1]);if(r==='ok')ok++;else bad++}else if(c.t==='same')same++;else CF.push({en:p[0],uk:p[1],w:c.w,own:c.own})});
    $('#bulk').value='';var m=$('#bmsg');m.className='msg '+(bad?'bad':'ok');m.textContent='Додано: '+ok+(same?'; вже були: '+same:'')+(CF.length?'; відрізняється переклад: '+CF.length:'')+(bad?'; не розпізнано рядків: '+bad:'');conf();prev();if(onDone)onDone()};prev()}
function add(){
  $('#main').innerHTML='<h2 style="margin:0 0 6px">Нові слова від викладача</h2><p style="color:var(--mute);margin:0 0 18px">Додані слова потрапляють у тему «My words / Мої слова» зі статусом «Нове» і з\'являються в картках, парах, тесті та словнику. У першу чергу вони показуються у вправах.</p>'+
  bulkBox(8)+
  '<section class="bulkc"><h3>Додати одне слово</h3><div class="addbox"><input class="inp" id="aen" placeholder="Англійською" autocomplete="off" autocapitalize="off" spellcheck="false"><input class="inp" id="auk" placeholder="Переклад українською" autocomplete="off"><input class="inp" id="aic" placeholder="Образ: символ чи емодзі (за бажанням)" autocomplete="off"><button class="btn pri" id="aok">Додати слово</button></div></section>'+
  '<div class="msg" id="amsg" style="text-align:left"></div><div id="mine"></div>';
  var editId=null;
  function msg(t,c){var m=$('#amsg');m.className='msg '+(c||'');m.textContent=t}
  function draw(){var h='';if(CUSTOM.length){h='<div class="list"><div class="th">Мої слова ('+CUSTOM.length+')</div>'+CUSTOM.slice().reverse().map(function(c){if(c.id===editId)return '<div class="li plain ed"><input class="inp" data-f="en" value="'+esc(c.en)+'" autocomplete="off" autocapitalize="off" spellcheck="false"><input class="inp" data-f="uk" value="'+esc(c.uk)+'" autocomplete="off"><input class="inp" data-f="ic" value="'+esc(c.i||'')+'" placeholder="Образ (необов\'язково)" autocomplete="off"><span class="row" style="justify-content:flex-start;gap:8px"><button class="btn sm pri" data-s="'+c.id+'">Зберегти</button><button class="btn sm" data-x="1">Скасувати</button></span></div>';return '<div class="li plain"><span></span><b>'+esc(c.en)+'</b><span>'+esc(c.uk)+'</span><span class="row" style="gap:6px"><button class="btn sm" data-e="'+c.id+'">Змінити</button><button class="btn sm" data-d="'+c.id+'">Видалити</button></span></div>'}).join('')+'</div>'}else h='<p style="color:var(--mute)">Поки що своїх слів немає.</p>';$('#mine').innerHTML=h}
  $('#aok').onclick=function(){var r=addWord($('#aen').value,$('#auk').value,$('#aic').value);if(r==='ok'){msg('Додано: '+$('#aen').value.trim(),'ok');$('#aen').value='';$('#auk').value='';$('#aic').value='';$('#aen').focus();draw()}else msg(r==='dup'?'Таке слово вже є у словнику.':'Заповніть обидва поля.','bad')};
  $('#aic').onkeydown=$('#auk').onkeydown=$('#aen').onkeydown=function(e){if(e.key==='Enter')$('#aok').onclick()};
  bulkBind(draw);
  $('#mine').onclick=function(e){var be=e.target.closest('[data-e]');if(be){editId=+be.dataset.e;draw();return}if(e.target.closest('[data-x]')){editId=null;draw();return}var bs=e.target.closest('[data-s]');if(bs){var id0=+bs.dataset.s,en=$('#mine [data-f=en]').value.trim(),uk=$('#mine [data-f=uk]').value.trim(),ic=$('#mine [data-f=ic]').value.trim().slice(0,8);if(!en||!uk){msg('Заповніть обидва поля.','bad');return}var low=en.toLowerCase();if(W.some(function(w){return w.id!==id0&&w.en.toLowerCase()===low})){msg('Таке слово вже є у словнику.','bad');return}CUSTOM.forEach(function(c){if(c.id===id0){c.en=en;c.uk=uk;c.i=ic||undefined}});save(CKEY,CUSTOM);rebuild();buildTopics();stat();editId=null;msg('Збережено: '+en,'ok');draw();return}var b=e.target.closest('[data-d]');if(!b)return;var id=+b.dataset.d;if(id===editId)editId=null;CUSTOM=CUSTOM.filter(function(c){return c.id!==id});delete P[id];save(CKEY,CUSTOM);save(KEY,P);rebuild();buildTopics();stat();draw()};
  draw();$('#bulk').focus()}

/* ---------- error journal ---------- */
function errors(){var ws=W.filter(function(w){var p=P[w.id];return p&&p.bad>0&&st(w.id)!=='done'}).sort(function(x,y){var a=P[x.id],b=P[y.id];return (b.bad-(b.ok||0)*.5)-(a.bad-(a.ok||0)*.5)}),
  vs=(window.IRREG||[]).filter(function(r){var d=IRD[r[0]];return d&&d.bad>0&&!IR[r[0]]}).sort(function(x,y){return IRD[y[0]].bad-IRD[x[0]].bad});
  var h='<h2 style="margin:0 0 4px">Журнал помилок</h2><p style="color:var(--mute);margin:0 0 16px">Слова та неправильні дієслова, у яких ви помилялися й ще не вивчили їх. Вправи нижче підберуть саме їх.</p>';
  if(!ws.length&&!vs.length){$('#main').innerHTML=h+'<div class="res"><div class="big">Помилок немає</div><p>Коли помилитесь у вправах, слово з\'явиться тут.</p></div>';return}
  if(ws.length){h+='<div class="th" style="border-radius:10px;margin:12px 0 10px">Слова ('+ws.length+')</div><div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn pri" data-r="cards">Картки</button><button class="btn" data-r="quiz">Заучування</button><button class="btn" data-r="type">Вписати</button></div><div class="list">'+ws.slice(0,40).map(function(w){var p=P[w.id];return '<div class="li plain"><span></span><b>'+esc(w.en)+'</b><span>'+esc(w.uk)+'</span><span class="pill s-hard">помилок: '+p.bad+'</span></div>'}).join('')+'</div>'+(ws.length>40?'<p style="color:var(--mute)">Показано 40 із '+ws.length+'.</p>':'')}
  if(vs.length){h+='<div class="th" style="border-radius:10px;margin:18px 0 10px">Неправильні дієслова ('+vs.length+')</div><div class="row" style="justify-content:flex-start;margin-bottom:10px"><button class="btn pri" id="evr">Тренажер дієслів</button></div><div class="irr"><div class="ih"><span></span><b>V1</b><b>V2</b><b>V3</b><b>Переклад</b></div>'+vs.slice(0,40).map(function(r){return '<div class="ir"><span></span><span class="v1">'+esc(r[0])+'</span><span class="v2">'+esc(r[1])+'</span><span class="v3">'+esc(r[2])+'</span><span class="ut">'+esc(r[3])+'</span></div>'}).join('')+'</div>'}
  $('#main').innerHTML=h;
  document.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){override=shuffle(ws.slice(0,10));go(b.dataset.r)}});
  var ev=$('#evr');if(ev)ev.onclick=function(){go('irr');irrDrill('all',vs.map(function(r){return r[0]}))}}
/* ---------- home ---------- */
function todayBlock(){var q=todayQ(),n=q.due.length+q.fresh.length,g=todayN(),pc=Math.min(100,Math.round(g/GOAL*100)),sk=streak();
  return '<div class="today"><div class="tl"><b>Сьогодні</b><span>'+g+' із '+GOAL+' відповідей'+(sk?' · серія '+sk+' '+(sk===1?'день':sk<5?'дні':'днів'):'')+'</span><div class="pbar"><i style="width:'+pc+'%"></i></div><small>'+(q.due.length?'Час повторити: '+q.due.length+' слів':'Повторювати нічого')+(q.fresh.length?' · нових до вивчення: '+q.fresh.length:'')+'</small></div>'+(n?'<button class="btn pri" id="tdy">Повторити сьогодні ('+n+')</button>':'<span class="tag">На сьогодні все</span>')+'</div>'}
/* ---------- pool ---------- */
var STG=[{t:'Картки',d:'Переверніть картку й оцініть себе',m:'cards'},{t:'Пари',d:'Знайдіть відповідність слова й перекладу',m:'match'},{t:'Слухання',d:'Почуйте слово й оберіть його переклад',m:'listen'},{t:'Заучування',d:'Оберіть правильний переклад зі списку',m:'quiz'},{t:'Тест слів',d:'Напишіть слово англійською за перекладом, потрібно 8 із 10',m:'type'},{t:'Тест із реченнями',d:'Вставте слово у правильній формі та часі',m:'ctest'}];
function poolWords(){return PL.ids.map(function(id){return W.filter(function(w){return w.id===id})[0]}).filter(Boolean)}
function savePL(){save(PKEY,PL)}
function newPool(carry){var seen={},r=[];function add(w){if(r.length<POOLN&&!seen[w.id]){seen[w.id]=1;r.push(w)}}
  if(carry)poolWords().filter(function(w){return st(w.id)!=='done'}).sort(function(a,b){return box(a.id)-box(b.id)}).slice(0,CARRYN).forEach(add);
  W.filter(function(w){return st(w.id)==='new'}).sort(function(a,b){return (b.custom?1:0)-(a.custom?1:0)||a.id-b.id}).forEach(add);
  if(r.length<POOLN)W.filter(function(w){return st(w.id)==='hard'||st(w.id)==='learn'}).sort(function(a,b){return box(a.id)-box(b.id)}).forEach(add);
  PL.ids=r.map(function(w){return w.id});PL.s=0;PL.r={};savePL()}
function ensurePool(){var ok=poolWords();if(PL.ids.length&&ok.length===PL.ids.length)return;if(PL.ids.length&&ok.length>=4){PL.ids=ok.map(function(w){return w.id});savePL();return}newPool()}
function citem(w){var f=window.FORMS&&window.FORMS[w.id];if(f){var m=f[0].match(/\*(.+?)\*/);return {s:f[0].replace(/\*.+?\*/,'_____'),u:f[1],a:[m[1]],h:w.en,form:true}}var cz=clozeOf(w);if(cz)return {s:cz.s,u:cz.u,a:accepted(w),h:'',ex:true};return {s:null,u:w.uk,a:accepted(w),h:''}}
function ctest(po){var q=shuffle(po.list),i=0,score=0;
  function render(){if(i>=q.length)return po.done(score,q.length);
    var w=q[i],it=citem(w),done=false;
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/q.length*100)+'%"></i></div><div class="tag" style="text-align:center">'+(it.form?'Поставте слово у правильну форму та час':it.s?'Вставте пропущене слово':'Напишіть англійською')+' ('+(i+1)+' з '+q.length+')</div>'+(it.s?'<div class="q" style="font-size:clamp(22px,3.4vw,32px)">'+esc(it.s).replace('_____','<span class="blank">_____</span>')+'</div><div class="ukx">'+esc(it.u)+'</div>':'<div class="q">'+esc(it.u)+'</div>')+(it.h?'<div class="fh">Початкова форма: <b>'+esc(it.h)+'</b></div>':'')+'<input class="inp" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Введіть слово або фразу"><div class="msg" id="msg"></div><div class="row"><button class="btn pri" id="chk">Перевірити (Enter)</button><button class="btn" id="idk">Не знаю</button></div>';
    var inp=$('#inp');inp.focus();
    function fin(ok){done=true;mark(w.id,ok);if(ok)score++;$('#msg').className='msg '+(ok?'ok':'bad');$('#msg').textContent=(ok?'Правильно: ':'Правильно: ')+(it.form?it.a[0]:w.en);if(it.s&&it.form)speak(it.s.replace('_____',it.a[0]));else if(it.ex)sayS(w);else sayW(w);inp.disabled=true;$('#chk').textContent='Далі (Enter)'}
    function check(){if(done){i++;render();return}var v=norm(inp.value);if(!v)return;fin(it.a.map(norm).indexOf(v)>=0)}
    $('#chk').onclick=check;$('#idk').onclick=function(){if(!done)fin(false)};inp.onkeydown=function(e){if(e.key==='Enter'){e.stopPropagation();check()}};
    document.onkeydown=function(e){if(e.key==='Enter'&&done)check()}}
  cleanup=function(){document.onkeydown=null};render()}
function pstage(k){var L=poolWords(),m=STG[k].m;S.mode=m;$('#bar').style.display='none';document.querySelectorAll('#tabs button').forEach(function(b){b.classList.remove('on')});
  var fn={match:match,cards:cards,type:typ,quiz:quiz,ctest:ctest,listen:listenWords}[m];
  function finish(sc,n){var need=m==='type'?Math.ceil(n*.8):m==='ctest'?Math.ceil(n*.7):0,pass=sc>=need;if(m==='match')sc=n,pass=true;
    if(pass&&PL.s===k)PL.s=k+1;var prev=PL.r[k];PL.r[k]=Math.max(prev||0,Math.round(sc/n*100));savePL();
    var last=k===STG.length-1,nx=pass&&!last?k+1:-1;
    $('#main').innerHTML='<div class="res"><div class="tag">Етап '+(k+1)+' з '+STG.length+' · '+esc(STG[k].t)+'</div><div class="big">'+(m==='match'?'Готово':sc+' / '+n)+'</div><p>'+(pass?(last?'Пул пройдено! Слова закріплено в повторенні.':'Етап пройдено.'):'Потрібно щонайменше '+need+' правильних. Повторіть етап.')+'</p><div class="row">'+(nx>=0?'<button class="btn pri" id="pn">Далі: '+esc(STG[nx].t)+'</button>':'')+(last&&pass?'<button class="btn pri" id="pnew">Взяти новий пул</button>':'')+'<button class="btn'+(pass?'':' pri')+'" id="pr">Повторити етап</button><button class="btn" id="ph">На головну</button></div></div>';
    var A=function(i,f){var e=$(i);if(e)e.onclick=f};A('#pn',function(){nav(function(){pstage(nx)},'p:'+nx)});A('#pr',function(){nav(function(){pstage(k)},'p:'+k+':'+Date.now())});A('#ph',function(){go('home')});A('#pnew',function(){PL.n=(PL.n||0)+1;newPool(1);go('home')})}
  if(m==='match'){var A1=L.slice(0,Math.ceil(L.length/2)),B1=L.slice(A1.length);match({list:A1,done:function(){if(!B1.length)return finish(1,1);match({list:B1,done:function(){finish(1,1)}})}})}
  else fn({list:L,done:finish})}
function poolBlock(){ensurePool();var L=poolWords();if(!L.length)return '';var s=Math.min(PL.s,STG.length),fin=PL.s>=STG.length;
  var steps=STG.map(function(g,i){var c=i<PL.s?'ok':i===PL.s?'cur':'lock';return '<button class="stp '+c+'" data-k="'+i+'"'+(i>PL.s?' disabled':'')+'><span class="sn">'+(i<PL.s?'✓':(i+1))+'</span><span class="stl">'+esc(g.t)+(PL.r[i]!=null&&(STG[i].m==='type'||STG[i].m==='ctest')?' <span class="pc">· '+PL.r[i]+'%</span>':'')+'</span></button>'}).join('');
  var chips=L.map(function(w){var b=box(w.id),x=st(w.id);return '<div class="pw s-'+x+'"><span class="pi">'+(icon(w)||'')+'</span><span class="pt"><b>'+esc(w.en)+'</b><small>'+esc(w.uk)+'</small></span>'+pill(w.id)+'</div>'}).join('');
  var cnt=L.reduce(function(a,w){a[st(w.id)]++;return a},{'new':0,hard:0,learn:0,done:0});
  return '<div class="pool"><div class="ph"><div><span class="tag">Пул слів №'+((PL.n||0)+1)+' · '+L.length+' слів</span><b class="pt2">'+(fin?'Пул пройдено':'Етап '+(s+1)+' з '+STG.length+': '+esc(STG[s].t))+'</b><small>'+(fin?'Усі етапи пройдено ('+STG.length+'). Візьміть наступний пул.':esc(STG[s].d))+'</small></div>'+(fin?'<button class="btn pri" id="pnew">Взяти новий пул</button>':'<button class="btn pri" id="pgo">'+(PL.s?'Продовжити':'Почати')+': '+esc(STG[s].t)+'</button>')+'</div><div class="steps">'+steps+'</div><div class="pwg">'+chips+'</div><div class="row" style="justify-content:flex-start;margin-top:10px"><span class="tag">Нові '+cnt['new']+' · Вчу '+cnt.learn+' · Складні '+cnt.hard+' · Вивчено '+cnt.done+'</span><button class="btn sm" id="prep">Замінити пул</button></div></div>'}
function poolBind(){var A=function(i,f){var e=$(i);if(e)e.onclick=f};
  A('#pgo',function(){var k=Math.min(PL.s,STG.length-1);nav(function(){pstage(k)},'p:'+k)});
  A('#pnew',function(){PL.n=(PL.n||0)+1;newPool(1);home()});
  A('#prep',function(){var b=$('#prep');if(b.dataset.c){newPool();home()}else{b.dataset.c=1;b.textContent='Точно замінити? Етапи скинуться'}});
  document.querySelectorAll('.stp').forEach(function(b){b.onclick=function(){var k=+b.dataset.k;nav(function(){pstage(k)},'p:'+k)}})}
/* ---------- sentences (translation) ---------- */
var SKEY2='milen_sent_v1'+TRK,SB=load(SKEY2,{});
function sentSets(){var D=window.SENTENCES.sets;
  $('#main').innerHTML='<h2 style="margin:0 0 4px">Переклад речень</h2><p style="color:var(--mute);margin:0 0 16px">Українське речення — ви складаєте англійське зі слів. Речення підібрані за темою «'+(TRK?'БпЛА':'Структура підрозділів')+'».</p><div class="exl">'+D.map(function(d,i){var r=SB[d.id];return '<button class="exb" data-i="'+i+'"><span class="en">'+(i+1)+'</span><span class="et"><b>'+esc(d.title)+'</b><small>'+d.items.length+' речень</small></span>'+(r?'<span class="eb'+(r.b>=r.n?' full':'')+'">'+r.b+'/'+r.n+'</span>':'<span class="eb off">нова</span>')+'</button>'}).join('')+'</div>';
  document.querySelectorAll('.exb').forEach(function(b){b.onclick=function(){var i=+b.dataset.i;nav(function(){sentSet(i)},'s:'+i)}})}
function sentSet(i){var d=window.SENTENCES.sets[i];
  $('#main').innerHTML='<h2 style="margin:0 0 4px">'+esc(d.title)+'</h2><div class="row" style="justify-content:flex-start;margin:12px 0"><button class="btn pri" id="sgo">Складати речення ('+d.items.length+')</button><button class="btn" id="sgo2">Перемішати</button></div><div class="sl">'+d.items.map(function(x,j){return '<div class="si"><span class="sn">'+(j+1)+'</span><div><b>'+esc(x.a[0])+'</b><br><span style="color:var(--mute)">'+esc(x.u)+'</span></div></div>'}).join('')+'</div>';
  $('#sgo').onclick=function(){nav(function(){sentRound(i,false)},'sr:'+i)};$('#sgo2').onclick=function(){nav(function(){sentRound(i,true)},'sr:'+i+':'+Date.now())}}
function sentRound(i,mix){var d=window.SENTENCES.sets[i],q=mix?shuffle(d.items):d.items.slice(),k=0,score=0;
  function render(){if(k>=q.length){var r=SB[d.id]||{b:0,n:q.length};if(score>r.b)r.b=score;r.n=q.length;SB[d.id]=r;save(SKEY2,SB);
      $('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+q.length+'</div><p>'+esc(d.title)+'</p><div class="row"><button class="btn pri" id="ag">Ще раз</button><button class="btn" id="bk2">До списку речень</button></div></div>';$('#ag').onclick=function(){sentRound(i,mix)};$('#bk2').onclick=function(){nav(function(){sentSet(i)},'s:'+i)};return}
    var x=q[k],done=false,toks=x.a[0].replace(/[.?!]+$/,'').split(' ').map(function(w,j){return j===0&&w!=='I'&&!/^[A-Z]{2,}$/.test(w)?w.toLowerCase():w}),pool=shuffle(toks.map(function(w,j){return {w:w,j:j}})),sel=[];
    $('#main').innerHTML='<div class="prog"><i style="width:'+(k/q.length*100)+'%"></i></div><div class="tag" style="text-align:center">Складіть англійське речення · '+(k+1)+' з '+q.length+'</div><div class="q" style="font-size:clamp(20px,3vw,28px)">'+esc(x.u)+'</div><div class="oans" id="oans"></div><div class="opool" id="opool"></div><div class="row"><button class="btn" id="oclr">Скинути</button><button class="btn pri" id="gchk">Перевірити (Enter)</button></div><div class="msg" id="gm"></div><div class="exp" id="gx"></div>';
    function dr(){$('#oans').innerHTML=sel.length?sel.map(function(c){return '<button class="wt in'+(c.r?' bk r-'+c.r:'')+'" data-j="'+c.j+'">'+esc(c.w)+'</button>'}).join(''):'<span class="oph">Натискайте слова нижче по порядку</span>';$('#opool').innerHTML=pool.filter(function(c){return sel.indexOf(c)<0}).map(function(c){return '<button class="wt'+(c.r?' bk r-'+c.r:'')+'" data-j="'+c.j+'">'+esc(c.w)+'</button>'}).join('');
      if(done){document.querySelectorAll('.wt').forEach(function(b){b.disabled=true});return}
      document.querySelectorAll('#opool .wt').forEach(function(b){b.onclick=function(){sel.push(pool.filter(function(c){return c.j===+b.dataset.j})[0]);dr()}});document.querySelectorAll('#oans .wt').forEach(function(b){b.onclick=function(){var c=sel.filter(function(c){return c.j===+b.dataset.j})[0];sel.splice(sel.indexOf(c),1);dr()}})}
    dr();$('#oclr').onclick=function(){if(!done){sel=[];dr()}};
    function chk(){if(done){k++;render();return}if(!sel.length)return;var v=gnorm(sel.map(function(c){return c.w}).join(' ')),ok=x.a.some(function(a){return gnorm(a)===v});done=true;if(ok)score++;$('#gm').className='msg '+(ok?'ok':'bad');$('#gm').textContent=ok?'Правильно':'Правильна відповідь: '+x.a[0];$('#gchk').textContent='Далі (Enter)';dr()}
    $('#gchk').onclick=chk;window._ok=chk}
  var hk=function(e){if(e.key==='Enter'&&window._ok){e.preventDefault();window._ok()}};document.addEventListener('keydown',hk);cleanup=function(){document.removeEventListener('keydown',hk);window._ok=null};render()}
/* ---------- listening ---------- */
var LKEY='milen_listen_v1'+TRK,LB=load(LKEY,{});
function listenSets(){var D=window.LISTEN,wr=LB.lw,dr=LB.ld;
  var tile=function(id,n,t,s,r){return '<button class="exb" id="'+id+'"><span class="en">'+n+'</span><span class="et"><b>'+t+'</b><small>'+s+'</small></span>'+(r?'<span class="eb'+(r.b>=r.n?' full':'')+'">'+r.b+'/'+r.n+'</span>':'<span class="eb off">нова</span>')+'</button>'};
  $('#main').innerHTML='<h2 style="margin:0 0 4px">Слухання</h2><p style="color:var(--mute);margin:0 0 16px">Слухайте англійською й виконуйте вправи. Усі записи можна повторювати скільки завгодно.</p><h3 style="margin:8px 0 10px">Окремі слова й речення</h3><div class="exl">'+tile('lw1','A','Слово на слух','Почуйте слово — оберіть переклад (слова вашого пулу)',wr)+tile('ld1','B','Диктант речень','Почуйте речення — впишіть його англійською',dr)+'</div><h3 style="margin:22px 0 10px">Уривки</h3><div class="sl">'+D.map(function(d,i){var r=LB[d.id],g=LB['g'+d.id];return '<div class="si lrow"><span class="sn">'+(i+1)+'</span><div style="flex:1;min-width:0"><b>'+esc(d.title)+'</b></div><button class="btn sm" data-t="'+i+'">True / False'+(r?' · '+r.b+'/'+r.n:'')+'</button><button class="btn sm" data-g="'+i+'">Пропуски'+(g?' · '+g.b+'/'+g.n:'')+'</button></div>'}).join('')+'</div>';
  $('#lw1').onclick=function(){nav(listenWords,'lw')};$('#ld1').onclick=function(){nav(listenDict,'ld')};
  document.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){var i=+b.dataset.t;nav(function(){listenRound(i)},'ls:'+i)}});
  document.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){var i=+b.dataset.g;nav(function(){listenGaps(i)},'lg:'+i)}})}
function lbest(k,sc,n){var r=LB[k]||{b:0,n:n};if(sc>r.b)r.b=sc;r.n=n;LB[k]=r;save(LKEY,LB)}
function rateBar(){return '<button class="btn sm" id="slow">Повільно: '+(window._rate===.75?'так':'ні')+'</button>'}
function bindRate(){var b=$('#slow');if(b)b.onclick=function(){window._rate=window._rate===.75?1:.75;b.textContent='Повільно: '+(window._rate===.75?'так':'ні')}}
function listenWords(po){var L=po?shuffle(po.list):shuffle(poolWords().filter(function(w){return !w.custom})),i=0,score=0;
  if(!po&&L.length<4)L=shuffle(W.filter(function(w){return !w.custom})).slice(0,10);
  function opts(w){var seen={};seen[w.uk]=1;var r=[w];shuffle(W.filter(function(x){return x.id!==w.id&&x.t===w.t}).concat(shuffle(W))).forEach(function(x){if(r.length<4&&!seen[x.uk]){seen[x.uk]=1;r.push(x)}});return shuffle(r)}
  function render(){if(i>=L.length){if(po)return po.done(score,L.length);lbest('lw',score,L.length);$('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+L.length+'</div><p>Слово на слух</p><div class="row"><button class="btn pri" id="ag">Ще раз</button><button class="btn" id="ba">До списку</button></div></div>';$('#ag').onclick=function(){listenWords()};$('#ba').onclick=function(){nav(listenSets,'m:listen')};return}
    var w=L[i],o=opts(w),done=false;
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/L.length*100)+'%"></i></div><div class="tag" style="text-align:center">Слово на слух · '+(i+1)+' з '+L.length+'</div><div class="row" style="justify-content:center;margin:18px 0"><button class="btn pri" id="lp" style="font-size:22px;padding:16px 34px">▶ Прослухати</button>'+rateBar()+'</div><div class="opts">'+o.map(function(x,n){return '<button class="opt" data-id="'+x.id+'">'+(n+1)+'. '+esc(x.uk)+'</button>'}).join('')+'</div><div class="msg" id="msg"></div><div class="row"><button class="btn pri" id="next" style="display:none">Далі (Enter)</button></div>';
    bindRate();$('#lp').onclick=function(){sayW(w)};setTimeout(function(){if(!done)sayW(w)},150);
    function choose(btn){if(done)return;done=true;var ok=+btn.dataset.id===w.id;mark(w.id,ok);if(ok)score++;document.querySelectorAll('.opt').forEach(function(b){if(+b.dataset.id===w.id)b.classList.add('ok');b.disabled=true});if(!ok)btn.classList.add('bad');$('#msg').className='msg '+(ok?'ok':'bad');$('#msg').textContent=w.en+' — '+w.uk;$('#next').style.display='';$('#next').onclick=function(){i++;render()}}
    document.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){choose(b)}});
    window._lk=function(e){if(/^[1-4]$/.test(e.key)&&!done){var b=document.querySelectorAll('.opt')[+e.key-1];if(b)choose(b)}else if(e.key==='Enter'&&done){i++;render()}}}
  var hk=function(e){if(window._lk)window._lk(e)};document.addEventListener('keydown',hk);cleanup=function(){document.removeEventListener('keydown',hk);window._lk=null;window._rate=1;try{speechSynthesis.cancel()}catch(e){}if(AU){try{AU.pause()}catch(e){}}};render()}
function listenDict(){var P=poolWords().filter(function(w){return exOf(w)}),R=shuffle(W.filter(function(w){return !w.custom&&exOf(w)&&P.indexOf(w)<0&&exPlain(w).split(' ').length<=12})),L=shuffle(P).concat(R).slice(0,8),i=0,score=0;
  function render(){if(i>=L.length){lbest('ld',score,L.length);$('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+L.length+'</div><p>Диктант речень</p><div class="row"><button class="btn pri" id="ag">Ще раз</button><button class="btn" id="ba">До списку</button></div></div>';$('#ag').onclick=function(){listenDict()};$('#ba').onclick=function(){nav(listenSets,'m:listen')};return}
    var w=L[i],t=exPlain(w),done=false;
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/L.length*100)+'%"></i></div><div class="tag" style="text-align:center">Диктант · '+(i+1)+' з '+L.length+'</div><div class="row" style="justify-content:center;margin:18px 0"><button class="btn pri" id="lp" style="font-size:22px;padding:16px 34px">▶ Прослухати</button>'+rateBar()+'</div><input class="inp" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Впишіть речення, яке почули"><div class="msg" id="msg"></div><div class="exp" id="ex"></div><div class="row"><button class="btn pri" id="chk">Перевірити (Enter)</button></div>';
    bindRate();$('#lp').onclick=function(){sayS(w)};setTimeout(function(){if(!done)sayS(w)},150);var inp=$('#inp');inp.focus();
    function check(){if(done){i++;render();return}var v=gnorm(inp.value);if(!v)return;done=true;var ok=v===gnorm(t);if(ok)score++;inp.disabled=true;$('#msg').className='msg '+(ok?'ok':'bad');$('#msg').textContent=ok?'Правильно':'Правильно: '+t;$('#ex').textContent=exOf(w)[1];$('#chk').textContent='Далі (Enter)'}
    $('#chk').onclick=check;inp.onkeydown=function(e){if(e.key==='Enter'){e.stopPropagation();check()}};document.onkeydown=function(e){if(e.key==='Enter'&&done)check()}}
  cleanup=function(){document.onkeydown=null;window._rate=1;try{speechSynthesis.cancel()}catch(e){}if(AU){try{AU.pause()}catch(e){}}};render()}
function listenGaps(i){var d=window.LISTEN[i],used={},parts=[],txt=d.text,idx=[];
  d.g.forEach(function(g){var m=new RegExp('\\b'+g.replace(/[-]/g,'\\-')+'\\b','i').exec(txt);if(m)idx.push({s:m.index,e:m.index+m[0].length,w:m[0]})});idx.sort(function(a,b){return a.s-b.s});
  var html='',p=0;idx.forEach(function(x,n){html+=esc(txt.slice(p,x.s))+'<input class="gap" data-n="'+n+'" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:'+Math.max(5,x.w.length+1)+'ch">';p=x.e});html+=esc(txt.slice(p));
  $('#main').innerHTML='<div class="tag">Пропуски · '+(i+1)+' з '+window.LISTEN.length+'</div><h2 style="margin:4px 0 14px">'+esc(d.title)+'</h2><div class="row" style="justify-content:flex-start;margin-bottom:10px"><button class="btn pri" id="lp" style="font-size:19px;padding:14px 28px">▶ Прослухати</button>'+rateBar()+'</div><div class="gtx">'+html+'</div><div class="row" style="justify-content:flex-start"><button class="btn pri" id="gchk">Перевірити</button></div><div class="msg" id="msg"></div><div id="gres"></div>';
  bindRate();$('#lp').onclick=function(){listenPlay(d)};var done=false;
  $('#gchk').onclick=function(){if(done)return;done=true;var sc=0;document.querySelectorAll('.gap').forEach(function(g,n){var ok=g.value.trim().toLowerCase()===idx[n].w.toLowerCase();if(ok)sc++;g.disabled=true;g.classList.add(ok?'ok':'bad');if(!ok)g.value=g.value.trim()+' → '+idx[n].w;g.style.width=Math.max(g.value.length+1,idx[n].w.length+1)+'ch'});lbest('g'+d.id,sc,idx.length);$('#gchk').style.display='none';
    $('#gres').innerHTML='<div class="res" style="margin-top:14px"><div class="big">'+sc+' / '+idx.length+'</div><div class="row"><button class="btn" id="la">Прослухати ще раз</button><button class="btn" id="lr">Спробувати ще раз</button>'+(i<window.LISTEN.length-1?'<button class="btn pri" id="ln">Далі</button>':'')+'<button class="btn" id="lall">До списку</button></div></div>';
    $('#la').onclick=function(){listenPlay(d)};$('#lr').onclick=function(){nav(function(){listenGaps(i)},'lg:'+i+':'+Date.now())};var nn=$('#ln');if(nn)nn.onclick=function(){nav(function(){listenGaps(i+1)},'lg:'+(i+1))};$('#lall').onclick=function(){nav(listenSets,'m:listen')}};
  document.querySelector('.gap').focus();
  cleanup=function(){window._rate=1;try{speechSynthesis.cancel()}catch(e){}if(AU){try{AU.pause()}catch(e){}}}}
function listenPlay(d){playA('audio/'+d.id+'.mp3',d.text)}
function listenRound(i){var D=window.LISTEN,d=D[i],ans=d.q.map(function(){return null}),done=false,plays=0;
  $('#main').innerHTML='<div class="tag">Слухання '+(i+1)+' з '+D.length+'</div><h2 style="margin:4px 0 14px">'+esc(d.title)+'</h2><div class="row" style="justify-content:flex-start;margin-bottom:6px"><button class="btn pri" id="lp" style="font-size:19px;padding:14px 28px">▶ Прослухати</button><span class="tag" id="lc">Ще не слухали</span></div><div class="lq">'+d.q.map(function(x,j){return '<div class="lqi" data-j="'+j+'"><div class="lqs"><span class="sn">'+(j+1)+'</span><span>'+esc(x.s)+'</span></div><div class="tf"><button class="tfb" data-j="'+j+'" data-v="1">True</button><button class="tfb" data-j="'+j+'" data-v="0">False</button></div><div class="lqe"></div></div>'}).join('')+'</div><div class="row" style="justify-content:flex-start"><button class="btn pri" id="lchk" disabled>Перевірити</button></div><div id="lres"></div>';
  $('#lp').onclick=function(){plays++;$('#lc').textContent='Прослухано разів: '+plays;listenPlay(d)};
  document.querySelectorAll('.tfb').forEach(function(b){b.onclick=function(){if(done)return;var j=+b.dataset.j;ans[j]=b.dataset.v==='1';document.querySelectorAll('.tfb[data-j="'+j+'"]').forEach(function(o){o.classList.toggle('sel',o===b)});$('#lchk').disabled=ans.some(function(a){return a===null})}});
  $('#lchk').onclick=function(){if(done)return;done=true;var sc=0;
    d.q.forEach(function(x,j){var ok=ans[j]===x.t;if(ok)sc++;var row=document.querySelector('.lqi[data-j="'+j+'"]');row.classList.add(ok?'ok':'bad');row.querySelectorAll('.tfb').forEach(function(b){b.disabled=true;if((b.dataset.v==='1')===x.t)b.classList.add('right')});row.querySelector('.lqe').textContent=ok?'Правильно':'Неправильно: це '+(x.t?'True':'False')+'. '+(x.e||'')});
    var r=LB[d.id]||{b:0,n:d.q.length};if(sc>r.b)r.b=sc;r.n=d.q.length;LB[d.id]=r;save(LKEY,LB);$('#lchk').style.display='none';
    $('#lres').innerHTML='<div class="res" style="margin-top:14px"><div class="big">'+sc+' / '+d.q.length+'</div><div class="ltx"><div class="tag">Текст</div><p>'+esc(d.text)+'</p></div><div class="row"><button class="btn" id="lagain">Прослухати ще раз</button><button class="btn" id="lretry">Спробувати ще раз</button>'+(i<D.length-1?'<button class="btn pri" id="lnext">Далі</button>':'')+'<button class="btn" id="lall">До списку</button></div></div>';
    $('#lagain').onclick=function(){listenPlay(d)};$('#lretry').onclick=function(){nav(function(){listenRound(i)},'ls:'+i+':'+Date.now())};var nx=$('#lnext');if(nx)nx.onclick=function(){nav(function(){listenRound(i+1)},'ls:'+(i+1))};$('#lall').onclick=function(){nav(listenSets,'m:listen')};$('#lres').scrollIntoView({behavior:'smooth',block:'nearest'})};
  cleanup=function(){try{speechSynthesis.cancel()}catch(e){}if(AU){try{AU.pause()}catch(e){}}}}
/* ---------- irregular verbs ---------- */
var IRK='milen_irr_v1',IR=load(IRK,{});
function irrPat(r){var a=r[0],b=r[1].split(' / ')[0],c=r[2].split(' / ')[0];return a===b&&b===c?'aaa':b===c?'abb':a===c?'aba':'abc'}
var IRDK='milen_irrd_v1',IRD=load(IRDK,{});
function irrDrill(mode,only){var D=window.IRREG,pool=[];
  D.forEach(function(r,i){if(only&&only.indexOf(r[0])<0)return;if(mode==='mil'&&!r[4])return;if(mode!=='all'&&mode!=='mil'&&irrPat(r)!==mode)return;var d=IRD[r[0]]||{ok:0,bad:0};pool.push({r:r,i:i,k:(IR[r[0]]?3:0)+d.ok*.5-d.bad*.7+Math.random()*3})});
  pool.sort(function(a,b){return a.k-b.k});pool=pool.slice(0,10);var i=0,sc=0,miss=[];
  function nm(t){return String(t).toLowerCase().replace(/[^a-z' \/]/g,'').replace(/\s+/g,' ').trim()}
  function okF(inp,form){var n=nm(inp);if(!n)return false;if(nm(form.replace(/ \/ /g,' / '))===n.replace(/\s*\/\s*/g,' / '))return true;return form.split(' / ').some(function(f){return nm(f)===n})}
  function show(){if(i>=pool.length)return res();var o=pool[i],r=o.r;
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/pool.length*100)+'%"></i></div><div class="tag" style="text-align:center">Неправильні дієслова · '+(i+1)+' з '+pool.length+'</div><div style="text-align:center;margin:18px 0 6px"><div style="font-size:15px;color:var(--mute)">'+esc(r[3])+'</div><div style="font-size:32px;font-weight:800;margin:6px 0">'+esc(r[0])+' <button class="btn sm" id="dpl" title="Прослухати">▶</button></div><div style="font-size:14px;color:var(--mute)">V1 · введіть V2 і V3</div></div>'+
    '<div class="row" style="gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0"><label style="flex:1;min-width:140px;max-width:220px">V2<input class="inp" id="d2" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><label style="flex:1;min-width:140px;max-width:220px">V3<input class="inp" id="d3" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label></div>'+
    '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" id="dck">Перевірити</button></div><div id="dfb"></div>';
    var d2=$('#d2'),d3=$('#d3'),done=false;d2.focus();
    $('#dpl').onclick=function(){playA('audio/i'+o.i+'.mp3',r[0]+', '+r[1].split(' / ')[0]+', '+r[2].split(' / ')[0])};
    function check(){if(done){i++;show();return}
      var a=okF(d2.value,r[1]),b=okF(d3.value,r[2]);done=true;d2.disabled=d3.disabled=true;d2.style.borderColor=a?'#2e7d32':'#b3261e';d3.style.borderColor=b?'#2e7d32':'#b3261e';
      var d=IRD[r[0]]||(IRD[r[0]]={ok:0,bad:0,s:0});if(a&&b){d.ok++;d.s=(d.s||0)+1;sc++;if(d.s>=2)IR[r[0]]=1;save(IRK,IR)}else{d.bad++;d.s=0;miss.push(o)}save(IRDK,IRD);
      $('#dfb').innerHTML='<div class="res" style="margin-top:14px;text-align:center"><b>'+(a&&b?'Правильно!':'Правильні форми:')+'</b><div style="font-size:20px;margin:6px 0">'+esc(r[0])+' – '+esc(r[1])+' – '+esc(r[2])+'</div></div>';
      $('#dck').textContent=i<pool.length-1?'Далі':'Результат'}
    $('#dck').onclick=check;d2.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();d3.focus()}};d3.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();check()}}}
  function res(){$('#main').innerHTML='<div class="prog"><i style="width:100%"></i></div><div class="res" style="text-align:center"><div class="big">'+sc+' / '+pool.length+'</div><p style="color:var(--mute)">'+(miss.length?'Повторіть ці дієслова:':'Усі форми правильні!')+'</p></div>'+
    (miss.length?'<div class="irr"><div class="ih"><span></span><b>V1</b><b>V2</b><b>V3</b><b>Переклад</b></div>'+miss.map(function(o){var r=o.r;return '<div class="ir"><button class="btn sm ia" data-a="'+o.i+'">▶</button><span class="v1">'+esc(r[0])+'</span><span class="v2">'+esc(r[1])+'</span><span class="v3">'+esc(r[2])+'</span><span class="ut">'+esc(r[3])+'</span></div>'}).join('')+'</div>':'')+
    '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" id="dagain">Ще раунд</button><button class="btn" id="dback">До списку</button></div>';
    $('#dagain').onclick=function(){irrDrill(mode)};$('#dback').onclick=function(){irregular()};
    $('#main').onclick=function(e){var b=e.target.closest('[data-a]');if(b){var r=D[+b.dataset.a];playA('audio/i'+b.dataset.a+'.mp3',r[0]+', '+r[1].split(' / ')[0]+', '+r[2].split(' / ')[0])}}}
  if(!pool.length){$('#main').innerHTML='<p>Немає дієслів для цього фільтра.</p>';return}show()}
function irregular(){var D=window.IRREG,mode='all',test=false,q='';
  var sh=function(){return $('#out')};
  $('#main').innerHTML=listSw('i')+'<h2 style="margin:0 0 4px">Неправильні дієслова</h2><p style="color:var(--mute);margin:0 0 12px">Три форми: інфінітив (V1) · минулий час (V2) · дієприкметник минулого часу (V3). Зірочка — дієслова, що часто трапляються у військовій мові.</p><input class="inp search" id="iq" placeholder="Пошук: англійською або українською" style="font-size:20px;text-align:left"><div class="chips2" id="ic"></div><div id="out"></div>';listSwBind();
  var F=[['all','Усі'],['mil','★ Військові'],['aaa','V1 = V2 = V3'],['abb','V2 = V3'],['abc','Усі різні']];
  function chips(){$('#ic').innerHTML=F.map(function(f){return '<button class="chip2'+(mode===f[0]?' on':'')+'" data-f="'+f[0]+'">'+f[1]+'</button>'}).join('')+'<button class="chip2 on" id="idrill" style="font-weight:700">✎ Тренажер V2 / V3</button><button class="chip2'+(test?' on':'')+'" id="itest">Перевірити себе: '+(test?'так':'ні')+'</button>';
    document.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){mode=b.dataset.f;chips();draw()}});$('#itest').onclick=function(){test=!test;chips();draw()};$('#idrill').onclick=function(){irrDrill(mode)}}
  function draw(){var fu=q.toLowerCase().trim(),n=0,h='<div class="irr"><div class="ih"><span></span><b>V1</b><b>V2</b><b>V3</b><b>Переклад</b></div>';
    D.forEach(function(r,i){if(mode==='mil'&&!r[4])return;if(mode!=='all'&&mode!=='mil'&&irrPat(r)!==mode)return;if(fu&&r[0].indexOf(fu)<0&&r[3].toLowerCase().indexOf(fu)<0&&r[1].indexOf(fu)<0&&r[2].indexOf(fu)<0)return;n++;
      var kn=IR[r[0]]?' kn':'';h+='<div class="ir'+kn+'" data-i="'+i+'"><button class="btn sm ia" data-a="'+i+'" title="Прослухати">▶</button><span class="v1">'+(r[4]?'★ ':'')+esc(r[0])+'</span><span class="v2'+(test?' hid':'')+'">'+esc(r[1])+'</span><span class="v3'+(test?' hid':'')+'">'+esc(r[2])+'</span><span class="ut">'+esc(r[3])+'</span></div>'});
    $('#out').innerHTML=n?h+'</div><p style="color:var(--mute);margin-top:10px">'+n+' дієслів'+(test?'. Натисніть на рядок, щоб показати форми; подвійне натискання позначає дієслово як відоме.':'. Натисніть на рядок, щоб позначити дієслово як вивчене.')+'</p>':'<p style="color:var(--mute)">Нічого не знайдено.</p>'}
  $('#iq').oninput=function(){q=this.value;draw()};
  $('#out').onclick=function(e){var b=e.target.closest('[data-a]');if(b){var r=D[+b.dataset.a];playA('audio/i'+b.dataset.a+'.mp3',r[0]+', '+r[1].split(' / ')[0]+', '+r[2].split(' / ')[0]);return}
    var row=e.target.closest('.ir');if(!row)return;var r=D[+row.dataset.i];
    if(test){var hs=row.querySelectorAll('.hid');if(hs.length){hs.forEach(function(x){x.classList.remove('hid')});return}}
    IR[r[0]]=IR[r[0]]?0:1;save(IRK,IR);row.classList.toggle('kn',!!IR[r[0]])};
  chips();draw()}
function quickBlock(){var l=quickPick();if(!l)return '';var w=l.theory.when,r=w.split('. ')[0].replace(/\.$/,'');return '<div class="quick"><div class="ql"><span class="tag">Швидкий урок · '+GX.length+' питань · близько 3 хвилин</span><b>'+esc(l.title)+' <span>· '+esc(l.uk)+'</span> '+gpill(l.id)+'</b><small>'+esc(r)+'.</small></div><button class="btn pri" id="qk">Пройти урок</button></div>'}
var PROF=[['uav','Безпілотні системи',1,'delivery-drone'],['','ППО',0,'anti-aircraft-gun'],['ew','РЕБ',1,'aerial-signal'],['comm','Зв\'язок',1,'walkie-talkie'],['arty','Артилерія',1,'cannon'],['recon','Розвідка',1,'binoculars'],['','Логістика',0,'truck'],['med','Тактична медицина',1,'first-aid-kit']];
function setTrack(code){try{localStorage.setItem('milen_last',code||'gen');if(code)localStorage.setItem('milen_track',code);else localStorage.removeItem('milen_track')}catch(e){}location.reload()}
function betaBlock(){var t='<span class="tki"><b>Це бета-версія застосунку.</b> Пропозиції щодо покращення та помилки, які ви помітили, надсилайте в Telegram: <a href="https://t.me/+380500148087" target="_blank" rel="noopener">+380500148087</a></span>';return '<div class="betab"><span class="beta">BETA</span><div class="tk"><div class="tkin">'+t+t+'</div></div></div>'}
function dirBlock(){var gen=LAST==='gen';var SPL=!!LAST&&LAST!=='gen';
  return '<section class="dirb"><h2>Обери свій напрямок або вивчай загальновійськову англійську</h2><div class="dirg">'+
  '<button class="dsub dgen'+(gen?' on':'')+'" id="dgen"><span class="dst">'+(gen?'Зараз обрано':'Обрати')+'</span><b class="gt">Загальновійськова англійська</b><span class="gd">Базова лексика для всіх: звання, підрозділи, зброя, накази, зв\'язок.</span><svg class="gi" viewBox="0 0 512 512" aria-hidden="true">'+(window.ICONS.s['brodie-helmet']||'')+'</svg></button>'+
  '<div class="dsub dprof'+(SPL?' on':'')+'"><span class="dst">'+(SPL?'Зараз обрано':'Спеціалізація')+'</span><b>Англійська для твоєї професії</b><span>Слова, тексти й вправи за твоєю спеціальністю.</span><div class="dchips">'+
  PROF.map(function(p){var on=p[2]===1&&p[0]===LAST;return '<button class="dchip'+(on?' on':'')+(p[2]?'':' soon')+'" data-p="'+(p[2]?p[0]:'')+'"><svg class="ci" viewBox="0 0 512 512" aria-hidden="true">'+(window.ICONS.s[p[3]]||'')+'</svg>'+p[1]+(p[2]===2?' <small>гра</small>':p[2]?'':' <small>скоро</small>')+'</button>'}).join('')+'</div><div class="dnote" id="dnote"></div></div></div></section>'}
var LAST=(function(){try{return localStorage.getItem('milen_last')||(TRK?TRK.slice(1):'')}catch(e){return ''}})();
function pickDir(code){var cur=TRK?TRK.slice(1):'';try{localStorage.setItem('milen_last',code||'gen')}catch(e){}LAST=code||'gen';if(code===cur)go('home');else setTrack(code)}
var SUMDEF={'':784,uav:134,med:124,comm:132,arty:152,recon:150,ew:150};
function sumOf(code){var d=null;try{d=JSON.parse(localStorage.getItem('milen_sum'+(code?'_'+code:'')))}catch(e){}if(!d)d={t:SUMDEF[code]||0,d:0};return d}
function profOf(code){return code?PROF.filter(function(x){return x[0]===code})[0]:['','Загальновійськова англійська',1,'brodie-helmet']}
function progCard(code){var d=sumOf(code),pc=d.t?Math.round(d.d/d.t*100):0,p=profOf(code),on=(LAST==='gen'?'':LAST)===code;
  return '<button class="pcard'+(on?' on':'')+'" data-c="'+code+'"><svg class="sci" viewBox="0 0 512 512" aria-hidden="true">'+(window.ICONS.s[p[3]]||'')+'</svg><span class="pgx"><span class="dst">'+(on?'Продовжити':'Відкрити')+'</span><b>'+p[1]+'</b><span class="pgn">'+d.d+' із '+d.t+' слів · '+pc+'%</span><span class="pbar"><i style="width:'+pc+'%"></i></span></span></button>'}
function hub(){var cur=LAST==='gen'||(!LAST&&!TRK)?'':LAST,all=['','uav','med','comm','arty','recon','ew'].filter(function(c){return c!==cur});all.unshift(cur);
  $('#main').innerHTML=dirBlock()+(LAST?'<section class="hub"><div class="hs">Твій прогрес за напрямами</div><div class="pgrid">'+all.map(progCard).join('')+'</div></section>':'')+mainHtml();
  document.querySelectorAll('.pcard').forEach(function(b){b.onclick=function(){pickDir(b.dataset.c)}});bindDir();bindMain()}
function bindDir(){var dg=$('#dgen');if(dg)dg.onclick=function(){pickDir('')};document.querySelectorAll('.dchip').forEach(function(b){b.onclick=function(){if(b.dataset.p){pickDir(b.dataset.p)}else{var n=$('#dnote');if(n)n.textContent='Напрямок «'+b.textContent.replace('скоро','').trim()+'» у підготовці. Зараз доступні загальна англійська, безпілотні системи, тактична медицина та зв\'язок.'}}});}
var SPECG={uav:['drone','Конструктор дронів','Зберіть FPV-дрон, називаючи деталі англійською.'],med:['medkit','Збери свою аптечку','Build your first aid kit: складіть аптечку й вивчіть назви.'],comm:['radio','Радіообмін','Складайте радіоповідомлення за процедурою й диктуйте коди за алфавітом НАТО.']};
function genHead(){return '<section class="spec"><div class="spech"><svg class="sci" viewBox="0 0 512 512" aria-hidden="true">'+(window.ICONS.s['brodie-helmet']||'')+'</svg><div><span class="dst">Напрям</span><h2>Загальновійськова англійська</h2><span class="spd">Базова лексика для всіх: звання, підрозділи, зброя, накази, зв\'язок.</span></div></div></section>'}
function specHead(){var c=TRK.slice(1),p=profOf(c),g=SPECG[c];
  return '<section class="spec"><div class="spech"><svg class="sci" viewBox="0 0 512 512" aria-hidden="true">'+(window.ICONS.s[p[3]]||'')+'</svg><div class="spt"><span class="dst">Напрям</span><h2>'+p[1]+'</h2><span class="spd">Слова, тексти й вправи за твоєю спеціальністю.</span></div>'+
  (g?'<button class="btn pri specgame" data-g="'+g[0]+'">Грати в гру<br>«'+g[1]+'»</button>':'')+'</div></section>'}
function mainHtml(){var tot=W.length,done=W.filter(function(w){return st(w.id)==='done'}).length,pc=tot?Math.round(done/tot*100):0;
  var okSum=0;for(var k in P)okSum+=P[k].ok||0;var r=70,cir=2*Math.PI*r;
  var tiles=[['match','Пари','Знайдіть відповідність слова й перекладу. Найшвидший спосіб розім\'ятися.'],['cards','Картки','Переверніть картку й позначте, чи знаєте слово.'],['quiz','Тест','10 питань із чотирма варіантами відповіді.'],['type','Вписати','Побачте переклад і напишіть слово англійською.'],['grammar','Граматика','Наступний урок із теорією та п\'ятьма вправами. Усі уроки — у меню «Граматика» вгорі.'],['listen','Слухання','Прослухайте уривок і позначте твердження як True або False.'],['sent','Переклад речень','Складайте англійські речення за українським текстом: структура підрозділів.'],['list','Словник','Усі слова за темами, пошук і ваш прогрес.'],['add','Нові слова','Додайте слова, які задали на занятті.']];
  if(TRK&&SPECG[TRK.slice(1)])tiles.splice(4,0,[SPECG[TRK.slice(1)][0],SPECG[TRK.slice(1)][1],SPECG[TRK.slice(1)][2]]);
  return quickBlock()+todayBlock()+'<div class="tiles">'+tiles.map(function(t){return '<button class="tile" data-g="'+t[0]+'"><b>'+t[1]+'</b><span>'+t[2]+'</span></button>'}).join('')+'</div>'+
  '<div class="facts"><div><b>'+tot+'</b>слів у словнику</div><div><b>'+CUSTOM.length+'</b>власних слів</div><div><b>'+okSum+'</b>правильних відповідей</div></div>'+
  '<div class="io"><button class="btn sm" id="exp">Зберегти прогрес у файл</button><label class="btn sm">Завантажити прогрес<input type="file" id="imp" accept=".json,application/json" hidden></label><span class="tag" id="iomsg"></span></div>';}
function bindMain(){var td=$('#tdy');if(td)td.onclick=function(){var q=todayQ();override=shuffle(q.due.concat(q.fresh));go('cards')};
  var qk=$('#qk');if(qk)qk.onclick=function(){var l=quickPick();nav(function(){quickIntro(l.id)},'q:'+l.id)};var ex=$('#exp');if(ex)ex.onclick=exportP;var im=$('#imp');if(im)im.onchange=importP;
  document.querySelectorAll('.tile').forEach(function(b){b.onclick=function(){if(b.dataset.g==='grammar'){var l=quickPick();if(l)return nav(function(){lesson(l.id)},'l:'+l.id)}go(b.dataset.g)}});var qb=$('.quick');if(qb)qb.onclick=function(e){if(!e.target.closest('button'))$('#qk').click()}}
function home(){$('#main').innerHTML=(TRK?specHead():genHead())+poolBlock();
  poolBind();document.querySelectorAll('.tile,.specgame').forEach(function(b){b.onclick=function(){go(b.dataset.g)}})}

function exportP(){var o={app:'MEI',v:1,at:new Date().toISOString(),progress:P,custom:CUSTOM,grammar:GP,daily:DK,pool:PL},t=JSON.stringify(o),m=$('#iomsg');try{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='MEI-progress-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();m.textContent='Файл збережено (папка «Завантаження»).'}catch(e){m.textContent='Не вдалося зберегти файл.'}}
function importP(e){var f=e.target.files[0],m=$('#iomsg');if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(o.app!=='MEI'||!o.progress)throw 0;P=o.progress;CUSTOM=o.custom||[];GP=o.grammar||{};DK=o.daily||{};PL=o.pool||{ids:[],s:0,r:{},n:0};if(!PL.r)PL.r={};savePL();save(KEY,P);save(CKEY,CUSTOM);save(GKEY,GP);save(DKEY,DK);rebuild();buildTopics();stat();home();backBtn();var mm=$('#iomsg');if(mm)mm.textContent='Прогрес завантажено.'}catch(x){m.textContent='Це не файл прогресу MEI.'}};r.readAsText(f)}
/* ---------- grammar ---------- */
var GR=window.GRAMMAR.lessons,GL={'new':'Не розпочато','learn':'Вчу','hard':'Складно','done':'Засвоєно'};
function gst(id){var p=GP[id];if(!p||!p.h||!p.h.length)return 'new';var h=p.h.slice(-10),a=h.reduce(function(x,y){return x+y},0)/h.length;if(h.length>=10){if(a>=.8)return 'done';if(a<.5)return 'hard'}return 'learn'}
function gpill(id){var x=gst(id);return '<span class="pill s-'+x+'">'+GL[x]+'</span>'}
function gmark(id,ok){var p=GP[id]||(GP[id]={ok:0,bad:0,h:[]});if(ok)p.ok++;else p.bad++;p.ts=Date.now();p.h.push(ok?1:0);if(p.h.length>30)p.h=p.h.slice(-30);save(GKEY,GP)}
function gnorm(s){return s.toLowerCase().replace(/[’`]/g,"'").replace(/won't/g,'will not').replace(/can't/g,'cannot').replace(/n't/g,' not').replace(/'ll/g,' will').replace(/'m/g,' am').replace(/'re/g,' are').replace(/'ve/g,' have').replace(/[.,!?;:]/g,' ').replace(/\s+/g,' ').trim()}
function chips(arr){return arr.map(function(c){return '<span class="chip c-'+c[0]+'">'+esc(c[1])+'</span>'}).join(' ')}
function grammar(){var by={},order=[];GR.forEach(function(l){if(!by[l.group]){by[l.group]=[];order.push(l.group)}by[l.group].push(l)});
  var h='<h2 style="margin:0 0 4px">Граматика: часи англійської</h2><p style="color:var(--mute);margin:0 0 18px">Від найпростіших до складніших. У кожному уроці: коротка теорія й вправи. Статус залежить від останніх 10 відповідей: 8 і більше правильних дають «Засвоєно».</p>';
  order.forEach(function(g){h+='<div class="th" style="border-radius:10px;margin:18px 0 10px">'+esc(g)+'</div><div class="gl">'+by[g].map(function(l){var pl=l.ready?gpill(l.id):'<span class="pill">Незабаром</span>';var p=GP[l.id],acc=p&&p.h&&p.h.length?Math.round(p.h.slice(-10).reduce(function(x,y){return x+y},0)/Math.min(10,p.h.length)*100):null;
    return '<button class="gc'+(l.ready?'':' off')+'" data-l="'+l.id+'"'+(l.ready?'':' disabled')+'><div class="gh"><span class="gn">'+l.n+'</span>'+pl+'</div><b>'+esc(l.title)+'</b><span class="gu">'+esc(l.uk)+'</span><span class="gd">'+esc(l.desc)+'</span>'+(acc!==null?'<span class="gd">Останні відповіді: '+acc+'% правильних</span>':'')+'</button>'}).join('')+'</div>'});
  $('#main').innerHTML=h;document.querySelectorAll('.gc').forEach(function(b){b.onclick=function(){if(!b.disabled){var id=b.dataset.l;nav(function(){lesson(id)},'l:'+id)}}})}
var GX=window.GRAMMAR.exercises||[];
function gx(id,k){var p=GP[id];return (p&&p.x&&p.x[k])||null}
function gdone(id,k,sc,n){var p=GP[id]||(GP[id]={ok:0,bad:0,h:[]});p.x=p.x||{};var o=p.x[k]||(p.x[k]={b:0,n:n,t:0});o.t++;if(sc>o.b)o.b=sc;o.n=n;save(GKEY,GP)}
function gpass(id,k){var r=gx(id,k);return !!r&&r.b>=Math.ceil(r.n*.7)}
function gopen(id,k){return k<=1||gpass(id,k-1)}
function gall(id){return GX.every(function(g){return gpass(id,g.k)})}
function gdiff(x){return x.q.length+(Array.isArray(x.a)?x.a[0].length:x.o?x.o[x.a].length:0)+Math.random()*18}
function gsort(a){return shuffle(a).map(function(x){return [gdiff(x),x]}).sort(function(p,q){return p[0]-q[0]}).map(function(p){return p[1]})}
function lesson(id){var l=GR.filter(function(x){return x.id===id})[0],t=l.theory,p=GP[id]||{ok:0,bad:0,h:[]};
  var h='<div class="lh"><div><div class="tag">Урок '+l.n+' · '+esc(l.group)+'</div><h2 style="margin:4px 0 0">'+esc(l.title)+' <span style="color:var(--mute);font-weight:500;font-size:20px">· '+esc(l.uk)+'</span></h2></div>'+gpill(id)+'</div>'+
  '<div class="th0"><div class="forms">'+t.forms.map(function(f){return '<div class="fr"><b class="sg">'+f[0]+'</b>'+chips(f[1])+'</div>'}).join('')+'</div>'+
  '<p><b>Коли:</b> '+esc(t.when)+'</p><p><b>Маркери:</b> '+esc(t.markers)+'</p>'+t.notes.map(function(n){return '<p class="note">'+esc(n)+'</p>'}).join('')+
  '<div class="exs">'+t.ex.map(function(e){return '<div><b>'+esc(e[0])+'</b><br><span style="color:var(--mute)">'+esc(e[1])+'</span></div>'}).join('')+'</div></div>'+
  '<h3 style="margin:22px 0 10px">Вправи</h3><div class="exl">'+GX.map(function(g){var n=l.ex.filter(function(e){return e.g===g.k}).length,r=gx(id,g.k);var op=gopen(id,g.k);return '<button class="exb'+(op?'':' lock')+'" data-k="'+g.k+'"'+(op?'':' disabled')+'><span class="en">'+g.k+'</span><span class="et"><b>'+esc(g.t)+'</b><small>'+esc(g.d)+' · '+n+' пит.</small></span>'+(!op?'<span class="eb off">закрито</span>':r?'<span class="eb'+(gpass(id,g.k)?' full':'')+'">'+r.b+'/'+r.n+'</span>':'<span class="eb off">нова</span>')+'</button>'}).join('')+'</div>'+
  '<div class="row" style="justify-content:flex-start;margin-top:14px">'+(gall(id)?'<button class="btn pri" id="gstart">Підсумковий раунд: '+(GX.length*2)+' питань від простих до складних</button>':'<span class="tag">Підсумковий раунд відкриється, коли ви пройдете всі вправи</span>')+'</div>'+
  '<p style="color:var(--mute);margin-top:12px">Усього відповідей: '+(p.ok+p.bad)+', правильних: '+p.ok+'. У банку '+l.ex.length+' питань. Вправи йдуть від простих до складних: наступна відкривається, коли в попередній правильно щонайменше 70%. Число біля вправи — найкращий результат.</p>';
  $('#main').innerHTML=h;var gs=$('#gstart');if(gs)gs.onclick=function(){nav(function(){round(id,0)},'r:'+id+':0')};
  document.querySelectorAll('.exb:not(.lock)').forEach(function(b){b.onclick=function(){var k=+b.dataset.k;nav(function(){round(id,k)},'r:'+id+':'+k)}})}
function pickMix(l,per){var q=[];GX.forEach(function(g){q=q.concat(gsort(l.ex.filter(function(e){return e.g===g.k})).slice(0,per))});return q}
function quickPick(){var R=GR.filter(function(l){return l.ready});if(!R.length)return null;var pr={'new':0,hard:1,learn:2,done:3},now=Date.now(),rec=function(l){var t=(GP[l.id]&&GP[l.id].ts)||0;return t>now-6*36e5?1:0};R.sort(function(a,b){return rec(a)-rec(b)||pr[gst(a.id)]-pr[gst(b.id)]||(((GP[a.id]&&GP[a.id].ts)||0)-((GP[b.id]&&GP[b.id].ts)||0))||a.n-b.n});return R[0]}
function quickIntro(id){var l=GR.filter(function(x){return x.id===id})[0],t=l.theory;
  $('#main').innerHTML='<div class="tag">Швидкий урок · '+GX.length+' питань</div><h2 style="margin:4px 0 14px">'+esc(l.title)+' <span style="color:var(--mute);font-weight:500;font-size:20px">· '+esc(l.uk)+'</span></h2><div class="th0"><div class="forms">'+t.forms.map(function(f){return '<div class="fr"><b class="sg">'+f[0]+'</b>'+chips(f[1])+'</div>'}).join('')+'</div><p><b>Коли:</b> '+esc(t.when)+'</p><p><b>Маркери:</b> '+esc(t.markers)+'</p><p class="note">'+esc(t.notes[0])+'</p></div><div class="row" style="justify-content:flex-start"><button class="btn pri" id="qgo" style="font-size:19px;padding:14px 28px">Почати: '+GX.length+' питань</button></div>';
  $('#qgo').onclick=function(){round(id,0,true)}}
function round(id,k,quick){var l=GR.filter(function(x){return x.id===id})[0],q=k?gsort(l.ex.filter(function(e){return e.g===k})):(quick?pickMix(l,1):pickMix(l,2)),i=0,score=0,ge=k?GX.filter(function(g){return g.k===k})[0]:null;
  function render(){if(i>=q.length){if(k)gdone(id,k,score,q.length);var pas=k&&score>=Math.ceil(q.length*.7),nxt=k&&k<GX.length&&pas;$('#main').innerHTML='<div class="res"><div class="big">'+score+' / '+q.length+'</div><p>'+(k&&!pas?'Для переходу до наступної вправи потрібно щонайменше '+Math.ceil(q.length*.7)+'. Повторіть теорію й спробуйте ще.':k&&k===GX.length&&pas?'Усі вправи пройдено. Відкрився підсумковий раунд.':score>=q.length*.8?'Дуже добре!':score>=q.length*.5?'Непогано, повторіть теорію й спробуйте ще.':'Варто повернутися до теорії.')+'</p><p>Статус уроку: '+gpill(id)+'</p><div class="row">'+(quick?'<button class="btn pri" id="qnext">Ще один урок</button><button class="btn" id="qhome">На головну</button>':(nxt?'<button class="btn pri" id="nx">Далі: вправа '+(k+1)+'</button><button class="btn" id="again">Ще раз</button>':'<button class="btn'+(k&&!pas?' pri':'')+'" id="again">Ще раз</button>')+'<button class="btn" id="th">До теорії</button><button class="btn" id="all">Усі часи</button>')+'</div></div>';
      var A=function(i2,f){var e=$(i2);if(e)e.onclick=f};
      A('#again',function(){round(id,k,quick)});A('#nx',function(){nav(function(){round(id,k+1)},'r:'+id+':'+(k+1))});A('#th',function(){nav(function(){lesson(id)},'l:'+id)});A('#all',function(){nav(grammar,'m:grammar')});
      A('#qnext',function(){var n=quickPick();nav(function(){quickIntro(n.id)},'q:'+n.id)});A('#qhome',function(){go('home')});return}
    var x=q[i],done=false,body='',head=(quick?'Швидкий урок · ':'')+esc(l.title)+(ge?' · вправа '+k+': '+esc(ge.t):'')+' · '+(i+1)+' з '+q.length;
    if(x.t==='mc')body='<div class="opts">'+shuffle(x.o.map(function(o,j){return {o:o,k:j}})).map(function(c){return '<button class="opt" data-k="'+c.k+'">'+esc(c.o)+'</button>'}).join('')+'</div>';
    else if(x.t==='order'||x.t==='blocks')body='<div class="oans" id="oans"></div><div class="opool" id="opool"></div><div class="row"><button class="btn" id="oclr">Скинути</button><button class="btn pri" id="gchk">Перевірити (Enter)</button></div>';
    else body='<input class="inp" id="ginp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(x.t==='fix'?'Перепишіть речення правильно':'Введіть відповідь')+'"><div class="row"><button class="btn pri" id="gchk">Перевірити (Enter)</button></div>';
    var qt=x.t==='fix'?'<div class="tag" style="text-align:center;margin-top:10px">Знайдіть помилку й перепишіть правильно</div><div class="q wrongq">'+esc(x.q)+'</div>':x.t==='blocks'?'<div class="tag" style="text-align:center;margin-top:10px">Складіть речення з блоків (зайві блоки — пастки)</div><div class="q" style="font-size:clamp(22px,3.4vw,32px)">'+esc(x.q)+'</div><div class="leg"><i class="r-s">підмет</i><i class="r-a">допоміжне</i><i class="r-v">дієслово</i><i class="r-o">решта</i></div>':x.t==='order'?'<div class="tag" style="text-align:center;margin-top:10px">Складіть англійське речення</div><div class="q" style="font-size:clamp(22px,3.4vw,32px)">'+esc(x.q)+'</div>':'<div class="q" style="font-size:clamp(22px,3.6vw,34px)">'+esc(x.q).replace('___','<span class="blank">_____</span>')+'</div>';
    $('#main').innerHTML='<div class="prog"><i style="width:'+(i/q.length*100)+'%"></i></div><div class="tag" style="text-align:center">'+head+'</div>'+qt+body+'<div class="msg" id="gm"></div><div class="exp" id="gx"></div><div class="row"><button class="btn pri" id="gnext" style="display:none">Далі (Enter)</button></div>';
    function fin(ok,shown){done=true;gmark(id,ok);if(ok)score++;$('#gm').className='msg '+(ok?'ok':'bad');$('#gm').textContent=ok?'Правильно':'Правильна відповідь: '+shown;$('#gx').textContent=x.e;$('#gnext').style.display='';$('#gnext').onclick=function(){i++;render()}}
    if(x.t==='mc'){document.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){if(done)return;var ok=+b.dataset.k===x.a;document.querySelectorAll('.opt').forEach(function(o){if(+o.dataset.k===x.a)o.classList.add('ok');o.disabled=true});if(!ok)b.classList.add('bad');fin(ok,x.o[x.a])}})}
    else if(x.t==='order'||x.t==='blocks'){var bl=x.t==='blocks',toks=bl?[]:x.a[0].replace(/[.?!]+$/,'').split(' ').map(function(w,j){return j===0&&w!=='I'&&!/^[A-Z]{2,}$/.test(w)?w.toLowerCase():w}),pool=bl?shuffle(x.b.map(function(p,j){return {w:p[0],j:j,r:p[1]}}).concat(x.x.map(function(w,j){return {w:w,j:50+j,r:'x'}}))):shuffle(toks.map(function(w,j){return {w:w,j:j}})),sel=[];
      function dr(){$('#oans').innerHTML=sel.length?sel.map(function(c){return '<button class="wt in'+(done&&c.r?' bk r-'+c.r:'')+'" data-j="'+c.j+'">'+esc(c.w)+'</button>'}).join(''):'<span class="oph">Натискайте слова нижче по порядку</span>';$('#opool').innerHTML=pool.filter(function(c){return sel.indexOf(c)<0}).map(function(c){return '<button class="wt" data-j="'+c.j+'">'+esc(c.w)+'</button>'}).join('');
        if(done){document.querySelectorAll('.wt').forEach(function(b){b.disabled=true});return}
        document.querySelectorAll('#opool .wt').forEach(function(b){b.onclick=function(){sel.push(pool.filter(function(c){return c.j===+b.dataset.j})[0]);dr()}});document.querySelectorAll('#oans .wt').forEach(function(b){b.onclick=function(){var c=sel.filter(function(c){return c.j===+b.dataset.j})[0];sel.splice(sel.indexOf(c),1);dr()}})}
      dr();$('#oclr').onclick=function(){if(!done){sel=[];dr()}};
      var chk=function(){if(done){i++;render();return}if(!sel.length)return;var v=gnorm(sel.map(function(c){return c.w}).join(' ')),ok=x.a.some(function(a){return gnorm(a)===v});fin(ok,x.a[0]);dr()};$('#gchk').onclick=chk;
      window._ok=function(){chk()}}
    else{var inp=$('#ginp');inp.focus();var chk2=function(){if(done){i++;render();return}var v=gnorm(inp.value);if(!v)return;var ok=x.a.some(function(a){return gnorm(a)===v});inp.disabled=true;$('#gchk').textContent='Далі (Enter)';fin(ok,x.a[0])};$('#gchk').onclick=chk2;inp.onkeydown=function(e){if(e.key==='Enter'){e.stopPropagation();chk2()}}}
    window._gk=function(e){if(e.key!=='Enter')return;if(done){i++;render()}else if((x.t==='order'||x.t==='blocks')&&window._ok)window._ok()}}
  var hk=function(e){if(window._gk)window._gk(e)};document.addEventListener('keydown',hk);cleanup=function(){document.removeEventListener('keydown',hk);window._gk=null;window._ok=null};render()}

stat();go(!LAST&&!TRK?'hub':(S.mode==='hub'?'home':S.mode));

/* ---------- PWA ---------- */
var PWA=/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator;
if(PWA){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
function offlineAudio(){var b=$('#offb');if(!b||!PWA)return;b.hidden=false;
  b.onclick=function(){b.disabled=true;b.textContent='Завантаження…';fetch('audio-list.json').then(function(r){return r.json()}).then(function(L){var n=0,k=0,fail=0;function next(){if(k>=L.length)return;var u='audio/'+L[k++];return fetch(u).then(function(r){if(!r.ok)fail++}).catch(function(){fail++}).then(function(){n++;if(n%25===0||n===L.length)b.textContent='Завантажено '+n+' з '+L.length;return next()})}
    var w=[];for(var i=0;i<6;i++)w.push(next());Promise.all(w).then(function(){b.disabled=false;b.textContent=fail?'Готово, помилок: '+fail+'. Повторити':'Озвучку збережено офлайн ✓'})}).catch(function(){b.disabled=false;b.textContent='Не вдалося. Повторити'})}}
offlineAudio();
var VER='3.53',VDATE='2026-12-12';window.MEIVER=VER;var ve=document.getElementById('ver');if(ve)ve.textContent='Версія '+VER+' · '+VDATE;
var gt=document.getElementById('gate');if(gt&&typeof firebase==='undefined')gt.hidden=true;if(typeof firebase==='undefined'){var lg=document.querySelector('.lg');if(lg)lg.hidden=true}
})();
