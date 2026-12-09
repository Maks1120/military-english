/* Збери свою аптечку / Build your first aid kit. Гра для напряму «Тактична медицина».
   Склад: індивідуальна аптечка за алгоритмом M.A.R.C.H.; позначено, що входить до АМЗІ (наказ МОУ № 506 від 24.07.2024), а що додається за TCCC. */
(function(){
'use strict';
var ITEMS=[
 {en:'tourniquet',uk:'турнікет',tag:'M',use:'зупиняє масивну кровотечу з кінцівки',src:1,n:2,art:'<ellipse cx="35" cy="46" rx="25" ry="19" fill="none" stroke="#1f1f1f" stroke-width="9"/><rect x="31" y="6" width="9" height="46" rx="4" fill="#e6e6e6" stroke="#777" stroke-width="1.5"/><rect x="27" y="62" width="16" height="13" rx="3" fill="#d32f2f"/>'},
 {en:'hemostatic gauze',uk:'гемостатичний бинт',tag:'M',use:'тампонує рану й допомагає зупинити кровотечу',src:1,art:'<rect x="11" y="12" width="48" height="56" rx="5" fill="#f5f5f5" stroke="#2e7d32" stroke-width="2.5"/><rect x="11" y="12" width="48" height="12" rx="4" fill="#2e7d32"/><path d="M35 30c-7 9-10 13-10 18a10 10 0 0 0 20 0c0-5-3-9-10-18z" fill="#d32f2f"/><path d="M19 62h32" stroke="#9e9e9e" stroke-width="2"/>'},
 {en:'gauze bandage',uk:'бинт марлевий стерильний',tag:'C',use:'для перев\'язки та утримання пов\'язки',src:1,art:'<ellipse cx="35" cy="22" rx="24" ry="9" fill="#fafafa" stroke="#9e9e9e" stroke-width="2"/><rect x="11" y="22" width="48" height="34" fill="#fafafa" stroke="#9e9e9e" stroke-width="2"/><ellipse cx="35" cy="56" rx="24" ry="9" fill="#eeeeee" stroke="#9e9e9e" stroke-width="2"/><ellipse cx="35" cy="22" rx="9" ry="3.5" fill="#cfd8dc"/><path d="M11 34h48M11 44h48" stroke="#cfd8dc" stroke-width="1.5"/>'},
 {en:'pressure bandage',uk:'ізраїльський бандаж',tag:'C',use:'тисна пов\'язка, що зупиняє кровотечу',src:0,art:'<rect x="8" y="26" width="54" height="30" rx="6" fill="#d7ccc8" stroke="#8d6e63" stroke-width="2"/><rect x="14" y="31" width="22" height="20" rx="3" fill="#6d7f45"/><rect x="42" y="30" width="14" height="22" rx="3" fill="#fff" stroke="#9e9e9e" stroke-width="1.5"/><path d="M62 41h6" stroke="#8d6e63" stroke-width="3"/>'},
 {en:'chest seal',uk:'оклюзійна наліпка',tag:'R',use:'закриває відкриту рану грудної клітки',n:2,src:1,art:'<rect x="9" y="12" width="52" height="52" rx="8" fill="#b3e5fc" fill-opacity=".75" stroke="#0288d1" stroke-width="2.5"/><circle cx="35" cy="38" r="9" fill="#fff" stroke="#01579b" stroke-width="2.5"/><circle cx="35" cy="38" r="3" fill="#01579b"/><rect x="26" y="64" width="18" height="8" rx="2" fill="#0288d1"/>'},
 {en:'nasopharyngeal airway',uk:'носоглотковий повітровод',tag:'A',use:'утримує дихальні шляхи відкритими',src:0,art:'<path d="M17 66C14 40 28 22 50 14" fill="none" stroke="#ffcc80" stroke-width="10" stroke-linecap="round"/><path d="M17 66C14 40 28 22 50 14" fill="none" stroke="#f57c00" stroke-width="2" stroke-linecap="round" opacity=".6"/><ellipse cx="53" cy="13" rx="8" ry="11" transform="rotate(30 53 13)" fill="#ffb74d" stroke="#e65100" stroke-width="2"/><circle cx="17" cy="67" r="5" fill="#ffe0b2" stroke="#e65100" stroke-width="1.5"/>'},
 {en:'emergency blanket',uk:'термоковдра',tag:'H',use:'запобігає переохолодженню',src:1,art:'<rect x="9" y="12" width="52" height="56" rx="4" fill="#cfd8dc" stroke="#78909c" stroke-width="2"/><path d="M9 12l52 56" stroke="#fbc02d" stroke-width="0"/><path d="M14 20l14 4-8 12 16 4-10 12 20 4M44 18l8 8-6 6 10 6" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><rect x="9" y="56" width="52" height="12" fill="#fbc02d"/>'},
 {en:'medical gloves',uk:'медичні рукавички',tag:'+',use:'захищають від крові та інфекцій',src:1,art:'<path d="M18 44V18a5 5 0 0 1 10 0v14M28 30V10a5 5 0 0 1 10 0v22M38 32V12a5 5 0 0 1 10 0v24M48 36V20a5 5 0 0 1 9 0v30c0 14-8 22-20 22S20 66 16 52l-7-14a5 5 0 0 1 9-4z" fill="#4fc3f7" stroke="#0277bd" stroke-width="2.2" stroke-linejoin="round"/>'},
 {en:'trauma shears',uk:'ножиці для одягу',tag:'+',use:'розрізати одяг, щоб побачити рану',src:1,art:'<path d="M26 58L44 8M44 58L26 8" stroke="#90a4ae" stroke-width="6" stroke-linecap="round"/><path d="M26 58L44 8" stroke="#cfd8dc" stroke-width="2.5" stroke-linecap="round"/><circle cx="23" cy="64" r="8" fill="none" stroke="#f57c00" stroke-width="5"/><circle cx="47" cy="64" r="8" fill="none" stroke="#f57c00" stroke-width="5"/>'},
 {en:'medical tape',uk:'лейкопластир (скотч)',tag:'+',use:'фіксує пов\'язки',src:1,art:'<circle cx="35" cy="40" r="27" fill="#fff9c4" stroke="#a1887f" stroke-width="2.5"/><circle cx="35" cy="40" r="11" fill="#e0e0e0" stroke="#a1887f" stroke-width="2.5"/><path d="M58 52l10 10-10 4z" fill="#fff9c4" stroke="#a1887f" stroke-width="2"/>'},
 {en:'marker',uk:'маркер',tag:'+',use:'записати час накладання турнікета',src:0,art:'<g transform="rotate(35 35 40)"><rect x="26" y="8" width="18" height="52" rx="4" fill="#212121"/><rect x="26" y="8" width="18" height="16" rx="4" fill="#d32f2f"/><path d="M26 60l9 12 9-12z" fill="#212121"/><path d="M33 68l2 4 2-4z" fill="#eee"/></g>'},
 {en:'casualty card',uk:'картка військовослужбовця',tag:'+',use:'фіксує час турнікета, поранення та введені препарати',src:1,art:'<rect x="9" y="8" width="52" height="64" rx="4" fill="#fffde7" stroke="#8d6e63" stroke-width="2"/><rect x="14" y="13" width="14" height="14" fill="#d32f2f"/><path d="M21 15v10M16 20h10" stroke="#fff" stroke-width="3"/><path d="M33 17h22M33 23h18" stroke="#8d6e63" stroke-width="2"/><path d="M15 36h40M15 44h40M15 52h40M15 60h28" stroke="#bcaaa4" stroke-width="2"/>'}
];
var TAGS={M:'M · масивна кровотеча',A:'A · дихальні шляхи',R:'R · дихання',C:'C · кровообіг',H:'H · переохолодження','+':'допоміжний засіб'};
var EXTRA=['splint','decompression needle','antiseptic wipes','burn dressing','triangular bandage','pill pack'];
var CW=78,CH=96,X0=36,DX=84,Y0=44,DY=112;
function cell(i){return {x:X0+(i%4)*DX,y:Y0+Math.floor(i/4)*DY}}
function itemG(i,cls){var c=cell(i);return '<g class="'+cls+'" transform="translate('+(c.x+4)+','+(c.y+8)+')">'+ITEMS[i].art+'</g>'}
var G=null,A=null,timers=[];
function T(f,ms){var t=setTimeout(f,ms);timers.push(t);return t}
function clr(){timers.forEach(clearTimeout);timers=[]}
function say(i){A.playA('audio/m'+i+'.mp3',ITEMS[i].en)}
function best(){try{return JSON.parse(localStorage.getItem('milen_medkit_v1')||'{}')}catch(e){return {}}}
function saveBest(m,e,sec){var b=best(),o=b['m'+m];if(!o||e<o.e||(e===o.e&&sec<o.s))b['m'+m]={e:e,s:sec};try{localStorage.setItem('milen_medkit_v1',JSON.stringify(b))}catch(x){}}
function svg(placed,cur){var h='<svg class="dsvg" viewBox="0 0 400 400" role="img" aria-label="Аптечка">';
 h+='<rect width="400" height="400" rx="16" fill="#dfe6e9"/><rect x="18" y="18" width="364" height="364" rx="26" fill="#6b7a45" stroke="#3e4a26" stroke-width="4"/><rect x="26" y="26" width="348" height="348" rx="20" fill="none" stroke="#a3b06f" stroke-width="2" stroke-dasharray="7 6"/><rect x="176" y="2" width="48" height="22" rx="6" fill="#3e4a26"/>';
 ITEMS.forEach(function(_,i){var c=cell(i);h+='<rect x="'+c.x+'" y="'+c.y+'" width="'+CW+'" height="'+CH+'" rx="10" fill="#566330" stroke="#3e4a26" stroke-width="2"/>'});
 ITEMS.forEach(function(_,i){h+=placed.indexOf(i)>=0?itemG(i,'pl'+(G&&G.fresh===i?' in':'')):itemG(i,'gh'+(cur===i?' cur':''))});
 return h+'</svg>'}
function icon(i,size){return '<svg viewBox="0 0 70 80" width="'+size+'" height="'+size+'" aria-hidden="true">'+ITEMS[i].art+'</svg>'}
function fmt(s){var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
function info(i){var it=ITEMS[i];return '<b>'+it.en+'</b> — '+it.uk+(it.n?' (×'+it.n+')':'')+'<br><small>'+TAGS[it.tag]+': '+it.use+'. '+(it.src?'Входить до АМЗІ.':'Додатково за TCCC.')+'</small>'}
function menu(){clr();var b=best();var h='<div class="dg"><h2 style="margin:0">Збери свою аптечку</h2><div class="tag" style="margin:2px 0 8px">Build your first aid kit</div><p style="color:var(--mute);margin:0 0 14px">Складіть індивідуальну аптечку за алгоритмом M.A.R.C.H. і вивчіть англійські назви її вмісту.</p><div class="dmodes">';
 h+='<button class="dm" data-m="1"><b>Режим 1. Поклади за назвою</b><span>Ви чуєте й бачите назву англійською та вибираєте потрібний засіб.</span>'+(b.m1?'<em>Найкраще: помилок '+b.m1.e+', '+fmt(b.m1.s)+'</em>':'')+'</button>';
 h+='<button class="dm" data-m="2"><b>Режим 2. Назви засіб</b><span>Бачите засіб і вибираєте його англійську назву з чотирьох.</span>'+(b.m2?'<em>Найкраще: помилок '+b.m2.e+', '+fmt(b.m2.s)+'</em>':'')+'</button></div>';
 h+=list()+'</div>';A.$('#main').innerHTML=h;
 A.$('#main').querySelectorAll('.dm').forEach(function(b){b.onclick=function(){start(+b.dataset.m)}});bindList()}
function list(){return '<div class="dlist">'+ITEMS.map(function(it,i){return '<button class="dp" data-i="'+i+'" title="Прослухати">'+icon(i,40)+'<span>'+it.en+'<small>'+it.uk+(it.src?'':' · додатково')+'</small></span></button>'}).join('')+'</div><p class="dnote2">Склад АМЗІ регламентовано наказом Міноборони № 506 від 24.07.2024 (за повідомленням Міноборони). Позначка «додатково» — засоби, які часто додають за стандартом TCCC. Перевіряйте актуальний перелік у вашому підрозділі. Це навчальна гра, а не медична інструкція.</p>'}
function bindList(){A.$('#main').querySelectorAll('.dp').forEach(function(b){b.onclick=function(){say(+b.dataset.i)}})}
function start(mode){clr();G={mode:mode,i:0,placed:[],err:0,t0:Date.now(),tries:0,fresh:-1,firstTry:true,hl:-1};render()}
function render(){var i=G.i,it=ITEMS[i],h='<div class="dg"><div class="dtop"><button class="btn sm" id="dback">‹ Режими</button><span class="tag">Крок '+(i+1)+' з '+ITEMS.length+'</span><span class="tag" id="derr">Помилок: '+G.err+'</span></div>';
 h+='<div class="dcan">'+svg(G.placed,G.mode===2?i:-1)+'</div>';
 if(G.mode===1){h+='<div class="dask"><div class="dq">Pack the <b>'+it.en+'</b>'+(it.n?' <span class="tag">×'+it.n+'</span>':'')+' <button class="btn sm" id="dsay" aria-label="Прослухати">🔊</button> <button class="btn sm" id="dhint">Підказка</button></div><div class="dsub" id="dsub"></div><div class="dtray">'+ITEMS.map(function(_,k){return k}).filter(function(k){return G.placed.indexOf(k)<0}).map(function(k){return '<button class="dpart" data-i="'+k+'" aria-label="Засіб">'+icon(k,64)+'</button>'}).join('')+'</div></div>'}
 else{h+='<div class="dask"><div class="dq">What is this item? <button class="btn sm" id="dsay" aria-label="Прослухати">🔊</button></div><div class="dbig">'+icon(i,110)+(it.n?'<span class="tag">×'+it.n+'</span>':'')+'</div><div class="dsub" id="dsub"></div><div class="dopts">'+options(i).map(function(o){return '<button class="dopt" data-o="'+o+'">'+o+'</button>'}).join('')+'</div></div>'}
 A.$('#main').innerHTML=h+'</div>';A.$('#dback').onclick=menu;A.$('#dsay').onclick=function(){say(i)};
 if(G.mode===1){say(i);A.$('#dhint').onclick=function(){A.$('#dsub').textContent=it.uk;hl()};A.$('#main').querySelectorAll('.dpart').forEach(function(b){b.onclick=function(){pick1(+b.dataset.i,b)}})}
 else A.$('#main').querySelectorAll('.dopt').forEach(function(b){b.onclick=function(){pick2(b.dataset.o,b)}})}
function hl(){var e=A.$('#main').querySelector('.dpart[data-i="'+G.i+'"]');if(e)e.classList.add('hl')}
function options(i){var o=[ITEMS[i].en],pool=ITEMS.map(function(x){return x.en}).concat(EXTRA).filter(function(x){return x!==ITEMS[i].en});A.shuffle(pool);while(o.length<4)o.push(pool.shift());return A.shuffle(o)}
function wrong(el){G.err++;G.firstTry=false;A.$('#derr').textContent='Помилок: '+G.err;if(el){el.classList.add('bad');T(function(){el.classList.remove('bad')},450)}}
function pick1(k,el){if(k===G.i)return good();wrong(el);G.tries++;var s=A.$('#dsub');if(G.tries>=2){hl();s.textContent='Підказка: '+ITEMS[G.i].uk}else s.textContent='Не цей засіб. Спробуйте ще.'}
function pick2(o,el){if(o===ITEMS[G.i].en)return good();wrong(el);A.$('#dsub').textContent='Ні, це не «'+o+'». Спробуйте ще.'}
function good(){var i=G.i;G.placed.push(i);G.fresh=i;var s=A.$('#dsub');if(s)s.innerHTML='✓ '+info(i);
 A.$('#main').querySelectorAll('.dpart,.dopt').forEach(function(b){b.disabled=true});A.$('.dcan').innerHTML=svg(G.placed,-1);
 G.i++;G.tries=0;G.firstTry=true;T(function(){if(G.i>=ITEMS.length)done();else render()},G.i>=ITEMS.length?800:1700)}
function done(){clr();var sec=Math.round((Date.now()-G.t0)/1000);saveBest(G.mode,G.err,sec);var m=G.mode;
 var h='<div class="dg"><div class="dcan dfin">'+svg(ITEMS.map(function(_,i){return i}),-1)+'</div><div class="res"><div class="big">Аптечку зібрано!</div><p>Помилок: <b>'+G.err+'</b> · Час: <b>'+fmt(sec)+'</b></p><div class="row"><button class="btn" id="dagain">Ще раз</button><button class="btn" id="dother">Інший режим</button><button class="btn" id="dmenu">До списку засобів</button></div></div>'+list()+'</div>';
 A.$('#main').innerHTML=h;A.$('#dagain').onclick=function(){start(m)};A.$('#dother').onclick=function(){start(m===1?2:1)};A.$('#dmenu').onclick=menu;bindList()}
window.MEIMed={open:function(api){A=api;A.setCleanup(clr);menu()},_items:ITEMS};
})();
