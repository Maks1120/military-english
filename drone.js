/* Конструктор дронів: гра для напряму «БпЛА». Режим 1: за назвою знайти деталь і поставити на місце.
   Режим 2: побачити деталь і вибрати її англійську назву. Підключається в app.js через MEIGame.open(API). */
(function(){
'use strict';
var MC=[[80,80,45],[320,80,-45],[80,320,-45],[320,320,45]];
function motor(x,y){return '<g><circle cx="'+x+'" cy="'+y+'" r="23" fill="#9aa5ad" stroke="#4a545b" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="14" fill="#6b7780"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#2a2f33"/></g>'}
function prop(x,y,r,spin){var b='<ellipse cx="0" cy="0" rx="62" ry="9" fill="#3e8ef7" fill-opacity=".62" stroke="#1d5fb8" stroke-width="1.5"/><circle r="6" fill="#222"/>';
 if(spin)return '<g transform="translate('+x+','+y+')"><g><animateTransform attributeName="transform" type="rotate" from="'+r+'" to="'+(r+360)+'" dur=".28s" repeatCount="indefinite"/>'+b+'</g></g>';
 return '<g transform="translate('+x+','+y+') rotate('+r+')">'+b+'</g>'}
var PARTS=[
 {k:'frame',en:'frame',box:[60,60,280,280],d:function(){return '<g><path d="M200 200L80 80M200 200L320 80M200 200L80 320M200 200L320 320" stroke="#2d3238" stroke-width="17" stroke-linecap="round"/><rect x="128" y="128" width="144" height="144" rx="18" fill="#3a4047" stroke="#1f2327" stroke-width="3"/><g fill="#8b949b"><circle cx="142" cy="142" r="4"/><circle cx="258" cy="142" r="4"/><circle cx="142" cy="258" r="4"/><circle cx="258" cy="258" r="4"/></g></g>'}},
 {k:'motor',en:'motor',n:4,box:[50,50,60,60],icon:function(){return motor(80,80)},d:function(){return MC.map(function(m){return motor(m[0],m[1])}).join('')}},
 {k:'esc',en:'electronic speed controller',box:[154,138,92,92],d:function(){return '<g><rect x="164" y="148" width="72" height="72" rx="5" fill="#2e7d32" stroke="#1b5e20" stroke-width="2"/><g fill="#c9a227"><rect x="158" y="160" width="8" height="12"/><rect x="234" y="160" width="8" height="12"/><rect x="158" y="196" width="8" height="12"/><rect x="234" y="196" width="8" height="12"/></g><g fill="#37474f"><circle cx="180" cy="210" r="6"/><circle cx="220" cy="210" r="6"/></g><path d="M172 156h56" stroke="#a5d6a7" stroke-width="2"/></g>'}},
 {k:'fc',en:'flight controller',box:[166,148,68,68],d:function(){return '<g><rect x="176" y="158" width="48" height="48" rx="4" fill="#1e3a5f" stroke="#0d2036" stroke-width="2"/><rect x="190" y="172" width="20" height="20" rx="2" fill="#111"/><circle cx="184" cy="166" r="3" fill="#e53935"/><circle cx="216" cy="166" r="3" fill="#43a047"/><g fill="#b0bec5"><circle cx="182" cy="200" r="2.5"/><circle cx="218" cy="200" r="2.5"/></g></g>'}},
 {k:'rx',en:'receiver',box:[230,160,40,50],d:function(){return '<g><rect x="238" y="168" width="22" height="34" rx="3" fill="#00838f" stroke="#005662" stroke-width="2"/><rect x="243" y="176" width="12" height="12" fill="#111"/><path d="M249 168v-10" stroke="#222" stroke-width="2"/></g>'}},
 {k:'vtx',en:'video transmitter',box:[128,160,44,50],d:function(){return '<g><rect x="138" y="168" width="24" height="34" rx="3" fill="#6a1b9a" stroke="#38006b" stroke-width="2"/><path d="M143 174h14M143 180h14M143 186h14M143 192h14" stroke="#ce93d8" stroke-width="2"/></g>'}},
 {k:'cam',en:'FPV camera',box:[168,84,64,60],d:function(){return '<g><rect x="178" y="100" width="44" height="36" rx="6" fill="#263238" stroke="#000" stroke-width="2"/><path d="M188 100a12 12 0 0 1 24 0z" fill="#0d47a1" stroke="#000" stroke-width="2"/><circle cx="200" cy="94" r="3" fill="#90caf9"/></g>'}},
 {k:'ant',en:'antenna',box:[186,262,28,82],d:function(){return '<g><path d="M200 272v66" stroke="#212121" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="272" r="7" fill="#546e7a"/><circle cx="200" cy="338" r="4.5" fill="#e53935"/></g>'}},
 {k:'gps',en:'GPS module',box:[230,124,34,34],d:function(){return '<g><circle cx="247" cy="141" r="14" fill="#78909c" stroke="#455a64" stroke-width="2"/><rect x="238" y="132" width="18" height="18" rx="2" fill="#b0bec5"/><circle cx="247" cy="141" r="3" fill="#455a64"/></g>'}},
 {k:'prop',en:'propeller',n:4,box:[14,14,132,132],icon:function(){return prop(80,80,45)},d:function(s){return MC.map(function(m){return prop(m[0],m[1],m[2],s)}).join('')}},
 {k:'bat',en:'battery',box:[134,218,138,60],d:function(){return '<g><rect x="144" y="226" width="112" height="44" rx="6" fill="#263238" stroke="#000" stroke-width="2"/><rect x="144" y="238" width="112" height="18" fill="#fdd835"/><text x="200" y="252" text-anchor="middle" font-size="14" font-weight="800" font-family="sans-serif" fill="#111">LiPo 4S</text><path d="M256 248h14" stroke="#d32f2f" stroke-width="4" stroke-linecap="round"/><path d="M168 226v44M232 226v44" stroke="#111" stroke-width="3" opacity=".5"/></g>'}}
];
var EXTRA=['transmitter','camera','sensor','charger','circuit board','connector','gimbal','compass','wire','goggles'];
var G=null,A=null,timers=[];
function T(f,ms){var t=setTimeout(f,ms);timers.push(t);return t}
function clr(){timers.forEach(clearTimeout);timers=[]}
function wid(en){var w=A.words().filter(function(x){return x.en===en})[0];return w||null}
function uk(en){var w=wid(en);return w?w.uk:''}
function say(en){var w=wid(en);if(w)A.playA('audio/w'+w.id+'.mp3',en);else A.speak(en)}
function best(){try{return JSON.parse(localStorage.getItem('milen_drone_v1')||'{}')}catch(e){return {}}}
function saveBest(m,e,sec){var b=best(),o=b['m'+m];if(!o||e<o.e||(e===o.e&&sec<o.s))b['m'+m]={e:e,s:sec};try{localStorage.setItem('milen_drone_v1',JSON.stringify(b))}catch(x){}}
function svg(parts,placed,cur,spin){var h='<svg class="dsvg" viewBox="0 0 400 400" role="img" aria-label="Схема FPV-дрона">';
 h+='<rect width="400" height="400" rx="16" fill="#dfe6e9"/><path d="M0 40h400M0 120h400M0 200h400M0 280h400M0 360h400M40 0v400M120 0v400M200 0v400M280 0v400M360 0v400" stroke="#c3ced3" stroke-width="1"/>';
 parts.forEach(function(p,i){var on=placed.indexOf(i)>=0;
  if(on)h+='<g class="pl'+(G.fresh===i?' in':'')+'">'+p.d(spin)+'</g>';else h+='<g class="gh'+(cur===i?' cur':'')+'">'+p.d(false)+'</g>'});
 return h+'</svg>'}
function icon(p,size){var b=p.box,m=p.icon?p.icon():p.d(false);return '<svg viewBox="'+b[0]+' '+b[1]+' '+b[2]+' '+b[3]+'" width="'+size+'" height="'+size+'" aria-hidden="true">'+m+'</svg>'}
function fmt(s){var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
function menu(){clr();var b=best();var h='<div class="dg"><h2 style="margin:0 0 6px">Конструктор дронів</h2><p style="color:var(--mute);margin:0 0 14px">Дрон лежить розібраним. Збирайте FPV-дрон крок за кроком і вчіть англійські назви його деталей.</p><div class="dmodes">';
 h+='<button class="dm" data-m="1"><b>Режим 1. Збери за назвою</b><span>Ви чуєте й бачите назву англійською та вибираєте потрібну деталь.</span>'+(b.m1?'<em>Найкраще: помилок '+b.m1.e+', '+fmt(b.m1.s)+'</em>':'')+'</button>';
 h+='<button class="dm" data-m="2"><b>Режим 2. Назви деталь</b><span>Бачите деталь на дроні та вибираєте її англійську назву з чотирьох.</span>'+(b.m2?'<em>Найкраще: помилок '+b.m2.e+', '+fmt(b.m2.s)+'</em>':'')+'</button></div>';
 h+='<div class="dlist">'+PARTS.map(function(p){return '<button class="dp" data-s="'+p.en+'" title="Прослухати">'+icon(p,40)+'<span>'+p.en+'</span></button>'}).join('')+'</div></div>';
 A.$('#main').innerHTML=h;
 A.$('#main').querySelectorAll('.dm').forEach(function(b){b.onclick=function(){start(+b.dataset.m)}});
 A.$('#main').querySelectorAll('.dp').forEach(function(b){b.onclick=function(){say(b.dataset.s)}})}
function start(mode){clr();G={mode:mode,i:0,placed:[],err:0,t0:Date.now(),tries:0,fresh:-1,tray:PARTS.map(function(_,i){return i}),firstTry:true};render()}
function render(){var p=PARTS[G.i],h='<div class="dg"><div class="dtop"><button class="btn sm" id="dback">‹ Режими</button><span class="tag">Крок '+(G.i+1)+' з '+PARTS.length+'</span><span class="tag" id="derr">Помилок: '+G.err+'</span></div>';
 h+='<div class="dcan">'+svg(PARTS,G.placed,G.mode===2?G.i:-1,false)+'</div>';
 if(G.mode===1){h+='<div class="dask"><div class="dq">Install the <b>'+p.en+'</b>'+(p.n?' <span class="tag">×'+p.n+'</span>':'')+' <button class="btn sm" id="dsay" aria-label="Прослухати">🔊</button> <button class="btn sm" id="dhint">Підказка</button></div><div class="dsub" id="dsub"></div>';
  h+='<div class="dtray">'+G.tray.filter(function(i){return G.placed.indexOf(i)<0}).map(function(i){return '<button class="dpart'+(G.hl===i?' hl':'')+'" data-i="'+i+'" aria-label="Деталь">'+icon(PARTS[i],64)+'</button>'}).join('')+'</div></div>'}
 else{var opts=options(p);h+='<div class="dask"><div class="dq">What is this part? <button class="btn sm" id="dsay" aria-label="Прослухати">🔊</button></div><div class="dbig">'+icon(p,110)+(p.n?'<span class="tag">×'+p.n+'</span>':'')+'</div><div class="dsub" id="dsub"></div><div class="dopts">'+opts.map(function(o){return '<button class="dopt" data-o="'+o+'">'+o+'</button>'}).join('')+'</div></div>'}
 A.$('#main').innerHTML=h+'</div>';
 A.$('#dback').onclick=menu;
 var sb=A.$('#dsay');if(sb)sb.onclick=function(){say(p.en)};
 if(G.mode===1){say(p.en);A.$('#dhint').onclick=function(){var s=A.$('#dsub');s.textContent=uk(p.en);G.hl=G.i;mark1()};
  A.$('#main').querySelectorAll('.dpart').forEach(function(b){b.onclick=function(){pick1(+b.dataset.i,b)}})}
 else A.$('#main').querySelectorAll('.dopt').forEach(function(b){b.onclick=function(){pick2(b.dataset.o,b)}})}
function mark1(){var h=A.$('.dpart.hl');if(h)return;var el=A.$('#main').querySelector('.dpart[data-i="'+G.i+'"]');if(el)el.classList.add('hl')}
function options(p){var o=[p.en],pool=PARTS.map(function(x){return x.en}).concat(EXTRA).filter(function(x){return x!==p.en&&A.words().some(function(w){return w.en===x})});A.shuffle(pool);while(o.length<4&&pool.length)o.push(pool.shift());return A.shuffle(o)}
function wrong(el){G.err++;if(G.firstTry){G.firstTry=false;var w=wid(PARTS[G.i].en);if(w)A.mark(w.id,false)}A.$('#derr').textContent='Помилок: '+G.err;if(el){el.classList.add('bad');T(function(){el.classList.remove('bad')},450)}}
function pick1(i,el){if(i===G.i)return good();wrong(el);G.tries++;var s=A.$('#dsub');if(G.tries>=2){G.hl=G.i;mark1();s.textContent='Підказка: '+uk(PARTS[G.i].en)}else s.textContent='Не ця деталь. Спробуйте ще.'}
function pick2(o,el){if(o===PARTS[G.i].en)return good();wrong(el);A.$('#dsub').textContent='Ні, це не «'+o+'». Спробуйте ще.'}
function good(){var p=PARTS[G.i],w=wid(p.en);if(G.firstTry&&w)A.mark(w.id,true);G.placed.push(G.i);G.fresh=G.i;
 var sub=A.$('#dsub');if(sub)sub.innerHTML='✓ <b>'+p.en+'</b> — '+uk(p.en);
 A.$('#main').querySelectorAll('.dpart,.dopt').forEach(function(b){b.disabled=true});
 A.$('.dcan').innerHTML=svg(PARTS,G.placed,-1,false);
 G.i++;G.tries=0;G.firstTry=true;G.hl=-1;
 T(function(){if(G.i>=PARTS.length)done();else render()},G.i>=PARTS.length?700:900)}
function done(){clr();var sec=Math.round((Date.now()-G.t0)/1000);saveBest(G.mode,G.err,sec);
 var h='<div class="dg"><div class="dcan dfin">'+svg(PARTS,PARTS.map(function(_,i){return i}),-1,true)+'</div><div class="res"><div class="big">Дрон зібрано!</div><p>Помилок: <b>'+G.err+'</b> · Час: <b>'+fmt(sec)+'</b></p><div class="row"><button class="btn" id="dagain">Ще раз</button><button class="btn" id="dother">Інший режим</button><button class="btn" id="dmenu">До списку деталей</button></div></div>';
 h+='<div class="dlist">'+PARTS.map(function(p){return '<button class="dp" data-s="'+p.en+'" title="Прослухати">'+icon(p,40)+'<span>'+p.en+'<small>'+uk(p.en)+'</small></span></button>'}).join('')+'</div></div>';
 A.$('#main').innerHTML=h;var m=G.mode;
 A.$('#dagain').onclick=function(){start(m)};A.$('#dother').onclick=function(){start(m===1?2:1)};A.$('#dmenu').onclick=menu;
 A.$('#main').querySelectorAll('.dp').forEach(function(b){b.onclick=function(){say(b.dataset.s)}})}
window.MEIGame={open:function(api){A=api;A.setCleanup(clr);menu()},_parts:PARTS};
})();
