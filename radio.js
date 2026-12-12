/* Радіообмін / Radio procedure. Гра для напряму «Зв'язок».
   Режим 1: скласти радіоповідомлення з блоків у правильному порядку. Режим 2: фонетичний алфавіт НАТО. */
(function(){
'use strict';
var SC=[
 {t:'Ви — Falcon Two. Викличте Falcon One і перевірте зв\'язок.',b:['Falcon One','this is','Falcon Two','radio check','over'],x:['out']},
 {t:'Ви — Falcon One. Falcon Two викликає вас на перевірку зв\'язку. Відповідайте: чуєте чітко й гучно.',b:['Falcon Two','this is','Falcon One','I read you loud and clear','over'],x:['out']},
 {t:'Ви не розчули. Попросіть повторити останнє повідомлення.',b:['Say again','your last message','over'],x:['out','wilco']},
 {t:'Ви отримали й зрозуміли повідомлення, розмову закінчено.',b:['Message received','out'],x:['over']},
 {t:'Отримали наказ і виконаєте його. Закінчіть зв\'язок.',b:['Order received','wilco','out'],x:['over']},
 {t:'Ви — Falcon One. Falcon Two просить дані. Попросіть зачекати й завершіть передачу.',b:['Falcon Two','this is','Falcon One','wait','out'],x:['over','say again']},
 {t:'Ви — Falcon Two. Доповідайте Falcon One: бачите два танки, вони рухаються на північ.',b:['Falcon One','this is','Falcon Two','contact','two tanks','moving north','over'],x:['out','radio check']},
 {t:'Ви — Alpha Two. Запросіть у Medic One евакуацію: один важкий поранений.',b:['Medic One','this is','Alpha Two','request casevac','one urgent casualty','over'],x:['out','radio check']},
 {t:'Ви — Falcon One. Попередьте всі станції про заглушення й змініть частоту.',b:['All stations','this is','Falcon One','jamming','switch to alternate frequency','over'],x:['out','wilco']},
 {t:'Виправте помилку в координатах.',b:['Correction','grid four zero five three zero three','over'],x:['out','wilco']},
 {t:'Ви — Falcon Two. Донесіть Falcon One: противник відходить, втрат немає.',b:['Falcon One','this is','Falcon Two','situation report','enemy withdrawing','no casualties','over'],x:['out','say again']},
 {t:'Ви — Falcon Two. Доповідайте Falcon One: ви на місці, очікуєте.',b:['Falcon One','this is','Falcon Two','in position','standing by','over'],x:['out','wilco']},
 {t:'Ви — Falcon One. Вимагайте від Falcon Two підтвердити отримання наказу.',b:['Falcon Two','this is','Falcon One','acknowledge','over'],x:['out','wilco']},
 {t:'Ви — Falcon One. Попросіть Falcon Three ретранслювати повідомлення на Alpha.',b:['Falcon Three','this is','Falcon One','relay to Alpha','over'],x:['out','wilco']}
];
var NATO={A:'Alfa',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliett',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu','0':'Zero','1':'One','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Niner'};
var CODES=['TANK','B7K','FOX 21','RADIO','DRONE','GRID 305','ALPHA 9','CAMP','MEDIC','BRIDGE','H44','NORTH','SIGNAL','ROUTE 66','QUICK'];
var G=null,A=null,timers=[];
function T(f,ms){var t=setTimeout(f,ms);timers.push(t);return t}
function clr(){timers.forEach(clearTimeout);timers=[];try{speechSynthesis.cancel()}catch(e){}}
function best(){try{return JSON.parse(localStorage.getItem('milen_radio_v1')||'{}')}catch(e){return {}}}
function save(m,sc,tot){var b=best(),o=b['m'+m];if(!o||sc>o.s)b['m'+m]={s:sc,n:tot};try{localStorage.setItem('milen_radio_v1',JSON.stringify(b))}catch(x){}}
function say(t){try{A.speak(t)}catch(e){}}
function fmtMsg(a){return a.join(', ')+'.'}
function menu(){clr();var b=best();
 var h='<div class="dg"><h2 style="margin:0">Радіообмін</h2><div class="tag" style="margin:2px 0 8px">Radio procedure</div><p style="color:var(--mute);margin:0 0 14px">Складайте радіоповідомлення за процедурою й вчіть фонетичний алфавіт НАТО.</p><div class="dmodes">';
 h+='<button class="dm" data-m="1"><b>Режим 1. Склади повідомлення</b><span>З блоків фраз складіть правильну радіопередачу: позивні, «this is», текст, «over» або «out».</span>'+(b.m1?'<em>Найкраще: '+b.m1.s+' з '+b.m1.n+'</em>':'')+'</button>';
 h+='<button class="dm" data-m="2"><b>Режим 2. Фонетичний алфавіт</b><span>Введіть слово алфавіту НАТО для кожного символу коду (є підказка).</span>'+(b.m2?'<em>Найкраще: '+b.m2.s+' з '+b.m2.n+'</em>':'')+'</button></div>';
 h+='<div class="rgref"><b>Правила процедури</b><ul><li><b>over</b> — я закінчив, чекаю відповіді.</li><li><b>out</b> — зв\'язок завершено, відповіді не потрібно.</li><li>Ніколи не кажіть «over and out» разом.</li><li><b>wilco</b> — зрозумів і виконаю. <b>Roger</b> — прийняв.</li><li>Спершу позивний того, кого викликаєте, потім «this is» і свій позивний.</li></ul></div></div>';
 A.$('#main').innerHTML=h;A.$('#main').querySelectorAll('.dm').forEach(function(b){b.onclick=function(){start(+b.dataset.m)}})}
function start(m){clr();var N=m===1?8:10;
 G={m:m,i:0,score:0,n:N,err:0};
 if(m===1)G.q=A.shuffle(SC.slice()).slice(0,N);else G.q=A.shuffle(CODES.slice()).slice(0,N);
 render()}
function head(){return '<div class="dtop"><button class="btn sm" id="rback">‹ Режими</button><span class="tag">Завдання '+(G.i+1)+' з '+G.n+'</span><span class="tag">Балів: '+G.score+'</span></div>'}
function render(){G.m===1?r1():r2();A.$('#rback').onclick=menu}
/* mode 1 */
function r1(){var s=G.q[G.i];G.pool=A.shuffle(s.b.concat(s.x).map(function(t,i){return {t:t,id:i}}));G.sel=[];G.done=false;draw1()}
function draw1(){var s=G.q[G.i];
 var h='<div class="dg">'+head()+'<div class="dq">'+A.esc(s.t)+'</div>'+
  '<div class="rgline" id="rline">'+(G.sel.length?G.sel.map(function(o,k){return '<button class="rgb on" data-k="'+k+'">'+A.esc(o.t)+'</button>'}).join(''):'<span class="rgph">Торкайтеся блоків знизу, щоб скласти передачу</span>')+'</div>'+
  '<div class="rgbank">'+G.pool.filter(function(o){return G.sel.indexOf(o)<0}).map(function(o){return '<button class="rgb" data-id="'+o.id+'">'+A.esc(o.t)+'</button>'}).join('')+'</div>'+
  '<div class="dsubx" id="rfb"></div><div class="row"><button class="btn" id="rcheck"'+(G.sel.length?'':' disabled')+'>Перевірити</button><button class="btn" id="rclear">Скинути</button></div></div>';
 A.$('#main').innerHTML=h;A.$('#rback').onclick=menu;
 A.$('#main').querySelectorAll('.rgbank .rgb').forEach(function(b){b.onclick=function(){if(G.done)return;G.sel.push(G.pool.filter(function(o){return o.id===+b.dataset.id})[0]);draw1()}});
 A.$('#main').querySelectorAll('#rline .rgb').forEach(function(b){b.onclick=function(){if(G.done)return;G.sel.splice(+b.dataset.k,1);draw1()}});
 A.$('#rclear').onclick=function(){if(G.done)return;G.sel=[];draw1()};
 A.$('#rcheck').onclick=check1}
function check1(){if(G.done||!G.sel.length)return;var s=G.q[G.i],ok=G.sel.length===s.b.length&&G.sel.every(function(o,k){return o.t===s.b[k]});G.done=true;
 var fb=A.$('#rfb');
 if(ok){G.score++;fb.className='dsubx good';fb.innerHTML='✓ Правильно! <b>'+A.esc(fmtMsg(s.b))+'</b>'}
 else{G.err++;fb.className='dsubx bad';fb.innerHTML='✗ Правильний варіант: <b>'+A.esc(fmtMsg(s.b))+'</b>'}
 say(fmtMsg(s.b));A.$('#rcheck').textContent=G.i+1>=G.n?'Результат':'Далі';A.$('#rcheck').disabled=false;A.$('#rcheck').onclick=next}
/* mode 2 */
function r2(){var code=G.q[G.i];G.chars=code.replace(/ /g,'').split('');G.k=0;G.sp=[];G.mis=0;draw2()}
var ALT={Alfa:['alpha'],Juliett:['juliet'],Whiskey:['whisky'],'X-ray':['xray','x ray'],Niner:['nine'],Quebec:['quebeck','kebec']};
function norm(t){return t.toLowerCase().replace(/[^a-z ]/g,function(c){return c==='-'?'':''}).replace(/\s+/g,' ').trim()}
function okWord(c,v){v=norm(v);var w=NATO[c];if(v===norm(w))return true;return (ALT[w]||[]).some(function(a){return norm(a)===v})}
function hint(c,lv){var w=NATO[c];return w.charAt(0)+(lv>1?w.charAt(1):'')+w.slice(lv>1?2:1).replace(/[A-Za-z]/g,' _').replace(/-/g,'-')}
function draw2(){var code=G.q[G.i],c=G.chars[G.k];
 var h='<div class="dg">'+head()+'<div class="dq">Продиктуйте код за фонетичним алфавітом</div><div class="rgcode">'+code.split('').map(function(ch){return ch===' '?'<span class="rgsp"></span>':'<span>'+ch+'</span>'}).join('')+'</div>'+
  '<div class="rgline">'+(G.sp.length?G.sp.map(function(w){return '<span class="rgb on">'+w+'</span>'}).join(''):'<span class="rgph">Тут з\'являтимуться слова</span>')+'</div>'+
  '<div class="dq" style="font-size:17px">Символ: <b class="rgbig">'+c+'</b></div><div class="dsubx" id="rfb"></div>'+
  '<form id="rform" autocomplete="off"><input id="rin" class="rgin" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Введіть слово англійською" aria-label="Слово"><div class="row"><button class="btn" type="submit">Далі</button><button class="btn" type="button" id="rhint">Підказка</button></div></form></div>';
 A.$('#main').innerHTML=h;A.$('#rback').onclick=menu;G.hl=0;
 var inp=A.$('#rin');try{inp.focus()}catch(e){}
 A.$('#rhint').onclick=function(){G.hl++;G.mis+=G.hl===1?1:0;var fb=A.$('#rfb');fb.className='dsubx bad';fb.innerHTML='Підказка: <b class="rgbig">'+hint(c,G.hl)+'</b>';inp.focus()};
 A.$('#rform').onsubmit=function(e){e.preventDefault();var v=inp.value;if(!v.trim())return;
  if(okWord(c,v)){G.sp.push(NATO[c]);say(NATO[c]);G.k++;
   if(G.k>=G.chars.length){if(G.mis===0)G.score++;else G.err++;inp.disabled=true;A.$('#rhint').disabled=true;var fb=A.$('#rfb');fb.className='dsubx '+(G.mis?'bad':'good');fb.innerHTML=(G.mis?'Код складено, помилок: '+G.mis:'✓ Без помилок!')+'<br><b>'+A.esc(G.sp.join(' '))+'</b>';T(next,2000)}
   else T(draw2,300)}
  else{G.mis++;inp.value='';var fb=A.$('#rfb');fb.className='dsubx bad';fb.textContent='Не те слово. Спробуйте ще'+(G.mis>1?' або натисніть «Підказка».':'.');inp.focus()}}}
function next(){G.i++;if(G.i>=G.n)return done();render()}
function done(){clr();save(G.m,G.score,G.n);
 A.$('#main').innerHTML='<div class="dg"><div class="res"><div class="big">'+(G.score>=G.n*0.8?'Відмінний зв\'язок!':G.score>=G.n*0.5?'Зв\'язок стабільний':'Потрібне тренування')+'</div><p>Результат: <b>'+G.score+' з '+G.n+'</b></p><div class="row"><button class="btn" id="ragain">Ще раз</button><button class="btn" id="rmenu">До режимів</button></div></div></div>';
 A.$('#ragain').onclick=function(){start(G.m)};A.$('#rmenu').onclick=menu}
window.MEIRadio={open:function(api){A=api;A.setCleanup(clr);menu()}};
})();
