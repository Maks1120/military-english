(function(){
'use strict';
var KEYS=['milen_progress_v1','milen_settings_v1','milen_custom_v1','milen_grammar_v1','milen_daily_v1','milen_pool_v1','milen_sent_v1','milen_listen_v1','milen_irr_v1','milen_irrd_v1','milen_reset_v1'];
var TSK='milen_ts_v1',LWW={"milen_settings_v1":1};
var ts={};try{ts=JSON.parse(localStorage.getItem(TSK)||'{}')||{}}catch(e){}
var _set=Storage.prototype.setItem,applying=false,timer=null,user=null,busy=false,db=null,auth=null,ready=false;
function ok(){return typeof firebase!=='undefined'&&window.FBCFG&&/^https?:$/.test(location.protocol)}
Storage.prototype.setItem=function(k,v){var prev=null;if(this===localStorage&&KEYS.indexOf(k)>=0){try{prev=localStorage.getItem(k)}catch(e){}}_set.call(this,k,v);if(this===localStorage&&!applying&&KEYS.indexOf(k)>=0&&prev!==String(v)){ts[k]=Date.now();try{_set.call(localStorage,TSK,JSON.stringify(ts))}catch(e){}if(user)sched()}};
function sched(){clearTimeout(timer);timer=setTimeout(function(){sync(false)},3000)}
function isO(x){return x&&typeof x==='object'&&!Array.isArray(x)}
function canon(x){if(Array.isArray(x))return '['+x.map(canon).join(',')+']';if(isO(x))return '{'+Object.keys(x).sort().map(function(k){return JSON.stringify(k)+':'+canon(x[k])}).join(',')+'}';return JSON.stringify(x)}
function gen(a,b,bn){if(a===undefined)return b;if(b===undefined)return a;if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);if(isO(a)&&isO(b)){var r={},k;for(k in a)r[k]=gen(a[k],b[k],bn);for(k in b)if(!(k in a))r[k]=b[k];return r}return bn?b:a}
function prog(a,b){var r={},k;a=a||{};b=b||{};for(k in a)r[k]=a[k];for(k in b){var x=r[k],y=b[k];if(!x){r[k]=y;continue}var ax=(x.ok||0)+(x.bad||0),ay=(y.ok||0)+(y.bad||0);if(ay>ax||(ay===ax&&(y.due||0)>(x.due||0)))r[k]=y}return r}
function daily(a,b){if(!a)return b;if(!b)return a;var n=(b.d>a.d||(b.d===a.d&&(b.n||0)>(a.n||0)))?b:a,r={d:n.d,n:n.n||0},l=(b.last||0)>(a.last||0)?b:a;if(l.last!==undefined){r.last=l.last;r.streak=l.streak||0}return r}
function cust(a,b){var r=(a||[]).slice(),seen={};r.forEach(function(c){seen[c.id]=1});(b||[]).forEach(function(c){if(!seen[c.id]){r.push(c);seen[c.id]=1}});return r}
function poolm(a,b){a=a||{};b=b||{};if((b.n||0)!==(a.n||0))return (b.n||0)>(a.n||0)?b:a;if((b.s||0)!==(a.s||0))return (b.s||0)>(a.s||0)?b:a;var ka=Object.keys(a.r||{}).length,kb=Object.keys(b.r||{}).length;return kb>ka?b:a}
function pj(s){try{return s==null?undefined:JSON.parse(s)}catch(e){return undefined}}
function merge(rd,rt){var out={},lr=+(localStorage.getItem('milen_reset_v1')||0),rr=+(pj(rd['milen_reset_v1'])||0);
 KEYS.forEach(function(k){var L=pj(localStorage.getItem(k)),R=pj(rd[k]),m;
  if(R===undefined)m=L;else if(L===undefined)m=R;
  else if(k==='milen_progress_v1')m=lr>rr?L:rr>lr?R:prog(L,R);
  else if(k==='milen_daily_v1')m=daily(L,R);
  else if(k==='milen_custom_v1')m=cust(L,R);
  else if(k==='milen_pool_v1')m=poolm(L,R);
  else if(k==='milen_reset_v1')m=Math.max(lr,rr);
  else if(LWW[k])m=((rt&&rt[k])||0)>(ts[k]||0)?R:L;
  else m=gen(L,R,((rt&&rt[k])||0)>(ts[k]||0));
  if(m!==undefined)out[k]=m});return out}
function status(t,err){var e=document.getElementById('syncst');if(e){e.textContent=t;e.className=err?'err':''}var c=document.getElementById('acc');if(c){c.dataset.st=err?'err':/^(Синхронізація|Вхід)/.test(t)?'busy':'ok';c.title=(user?(user.email||'Обліковий запис')+(t?' · '+t:''):'Не авторизовано · натисніть, щоб увійти')}}
function ui(){var a=document.getElementById('acct');if(!a)return;a.hidden=false;var i=document.getElementById('gin'),o=document.getElementById('gout'),u=document.getElementById('syncu');
 i.hidden=!!user;o.hidden=!user;u.hidden=!user;if(user)u.textContent=(user.displayName?user.displayName+' · ':'')+(user.email||'акаунт');admBtn();var dl=gel('gdel');if(dl)dl.hidden=!user;if(!user){var dc=gel('gdc');if(dc)dc.hidden=true}if(!user)status('');var c=document.getElementById('acc');if(c){c.hidden=false;c.className='acc'+(user?' in':'');var nm=user?(user.displayName||user.email||'?'):'';c.querySelector('.av').innerHTML=user?(user.photoURL?'<img alt="" referrerpolicy="no-referrer" src="'+esc2(user.photoURL)+'">':'<b>'+nm.trim().charAt(0).toUpperCase().replace(/[<>&]/g,'?')+'</b>'):'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg>';c.querySelector('.am').textContent=user?(user.displayName||user.email||'акаунт'):'Увійти';c.onclick=function(ev){ev.stopPropagation();var p=gel('accm');if(p)p.hidden=!p.hidden}}}
function sync(reload){if(!user||busy||!db)return;busy=true;status('Синхронізація…');
 var ref=db.collection('users').doc(user.uid);
 ref.get().then(function(snap){var d=snap.exists?snap.data():{},rd=d.d||{},rt=d.t||{},m=merge(rd,rt),chL=false,chR=false,k;
  KEYS.forEach(function(k){if(m[k]===undefined)return;var cur=pj(localStorage.getItem(k));if(canon(cur)!==canon(m[k]))chL=true;if(canon(pj(rd[k]))!==canon(m[k]))chR=true});
  var nd={},nt={};KEYS.forEach(function(k){if(m[k]!==undefined){nd[k]=JSON.stringify(m[k]);nt[k]=Math.max(ts[k]||0,rt[k]||0)||Date.now()}});
  var rc=d.c,lc=locConsent(),nc=(lc&&(!rc||rc.v!==lc.v))?lc:rc,obj={d:nd,t:nt,u:Date.now()};if(nc)obj.c=nc;var p=(chR||!snap.exists||nc!==rc)?ref.set(obj):Promise.resolve();
  return p.then(function(){if(chL&&reload){applying=true;try{KEYS.forEach(function(k){if(nd[k]!==undefined){_set.call(localStorage,k,nd[k])}});_set.call(localStorage,TSK,JSON.stringify(nt))}finally{applying=false}
    var last=+(sessionStorage.getItem('mei_rl')||0);if(Date.now()-last>15000){sessionStorage.setItem('mei_rl',String(Date.now()));location.reload();return}}
   var t=new Date();status('Синхронізовано '+('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2))})
 }).catch(function(e){status('Не вдалося синхронізувати'+(e&&e.code?' ('+e.code+')':''),1)}).then(function(){busy=false})}
function login(){var pr=new firebase.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});gmsg('');status('Вхід…');
 auth.signInWithPopup(pr).catch(function(e){var c=e&&e.code||'';if(/popup-blocked|operation-not-supported|web-storage|cancelled-popup/.test(c)){auth.signInWithRedirect(pr)}else if(c!=='auth/popup-closed-by-user'){gmsg(aerr(c,e),1);status('Помилка входу: '+c,1)}else status('')})}
/* ---------- consent ---------- */
var TV='2026-12-08';
function locConsent(){try{if(localStorage.getItem('mei_consent_v')===TV)return {v:TV,t:+(localStorage.getItem('mei_consent_t')||0)||Date.now()}}catch(e){}return null}
function setConsent(t){try{localStorage.setItem('mei_consent_v',TV);localStorage.setItem('mei_consent_t',String(t||Date.now()))}catch(e){}}
function enter(){hideGate();ui();sync(true);probeAdmin()}
/* ---------- access allowlist (collection "allowed", doc id = lower-case email) ---------- */
var isAdm=false;
function lcm(u){return String(u&&u.email||'').trim().toLowerCase()}
function accFlag(u,v){try{if(v===undefined)return localStorage.getItem('mei_consent_acc')===lcm(u);if(v)localStorage.setItem('mei_consent_acc',lcm(u));else localStorage.removeItem('mei_consent_acc')}catch(e){}}
function checkAccess(u){render('load');var em=lcm(u);
 u.getIdToken(true).catch(function(){}).then(function(){return db.collection('allowed').doc(em).get()}).then(function(sn){
  if(sn.exists){accFlag(u,1);checkConsent(u);return}
  return db.collection('allowed').limit(1).get().then(function(){isAdm=true;accFlag(u,1);checkConsent(u)},function(){accFlag(u,0);render('denied')})
 }).catch(function(e){var c=e&&e.code||'';if((c==='unavailable'||c==='failed-precondition'||!navigator.onLine)&&accFlag(u)){checkConsent(u);return}render('denied',c==='permission-denied'?'':'net')})}
function probeAdmin(){if(isAdm){admBtn();return}try{if(sessionStorage.getItem('mei_adm')==='0'){return}}catch(e){}
 db.collection('allowed').limit(1).get().then(function(){isAdm=true;admBtn()},function(){try{sessionStorage.setItem('mei_adm','0')}catch(e){}})}
function admBtn(){var b=gel('gadm');if(b)b.hidden=!(user&&isAdm)}
function admOpen(){var p=gel('accm');if(p)p.hidden=true;var o=gel('adm');if(!o){o=document.createElement('div');o.id='adm';document.body.appendChild(o)}
 o.hidden=false;o.innerHTML='<div class="gbox admbox"><h1>Дозволені пошти</h1><p class="gs">Увійти й користуватися хмарою можуть лише ці адреси.</p><textarea id="adma" class="inp" rows="2" placeholder="name@gmail.com (можна кілька через кому або з нового рядка)"></textarea><div class="gerr" id="admm"></div><button class="btn pri" id="admadd">Додати</button><div id="admc" class="su"></div><div id="adml" class="adml">Завантаження…</div><button class="btn" id="admx">Закрити</button></div>';
 gel('admx').onclick=function(){o.hidden=true};
 gel('admadd').onclick=function(){var m=gel('admm'),raw=gel('adma').value.split(/[\s,;]+/).map(function(x){return x.trim().toLowerCase()}).filter(Boolean),bad=raw.filter(function(x){return !/^[^@\s\/]+@[^@\s\/]+\.[^@\s\/]+$/.test(x)});
  if(!raw.length){m.textContent='Введіть адресу.';m.className='gerr';return}if(bad.length){m.textContent='Некоректно: '+bad.join(', ');m.className='gerr';return}
  m.textContent='Збереження…';m.className='gerr gok';var b=db.batch();raw.forEach(function(x){b.set(db.collection('allowed').doc(x),{a:Date.now(),by:lcm(user)})});
  b.commit().then(function(){gel('adma').value='';m.textContent='Додано: '+raw.length;m.className='gerr gok';admList()}).catch(function(e){m.textContent='Не вдалося: '+(e&&e.code||e&&e.message);m.className='gerr'})};
 admList()}
function admList(){var l=gel('adml');if(!l)return;db.collection('allowed').get().then(function(q){var a=[];q.forEach(function(d){a.push(d.id)});a.sort();gel('admc').textContent='Усього: '+a.length;
  l.innerHTML=a.length?a.map(function(x){return '<div class="admr"><span>'+esc2(x)+'</span><button class="btn" data-e="'+esc2(x)+'" aria-label="Видалити">✕</button></div>'}).join(''):'<p class="gs">Список порожній.</p>';
  Array.prototype.forEach.call(l.querySelectorAll('button[data-e]'),function(b){b.onclick=function(){var e=b.getAttribute('data-e');if(e===lcm(user)){gel('admm').textContent='Свою адресу видаляти не потрібно: адмін має доступ завжди.';gel('admm').className='gerr';return}b.disabled=true;db.collection('allowed').doc(e).delete().then(admList).catch(function(er){gel('admm').textContent='Не вдалося: '+(er&&er.code||'');gel('admm').className='gerr';b.disabled=false})}})
 }).catch(function(e){l.textContent='Помилка: '+(e&&e.code||e&&e.message)})}
function checkConsent(u){if(locConsent()){enter();return}
 db.collection('users').doc(u.uid).get().then(function(sn){var c=sn.exists&&sn.data().c;if(c&&c.v===TV){setConsent(c.t);enter()}else render('consent')}).catch(function(){render('consent')})}
function ckHtml(){return '<label class="gck"><input type="checkbox" id="gc"><span>Я прочитав(ла) і погоджуюся з <a href="terms.html" target="_blank" rel="noopener">Умовами користування</a> та <a href="privacy.html" target="_blank" rel="noopener">Політикою конфіденційності</a></span></label>'}
/* ---------- login gate ---------- */
var ERR={'auth/email-already-in-use':'Ця адреса вже зареєстрована. Увійдіть або скористайтеся «Забули пароль?».','auth/invalid-email':'Некоректна адреса електронної пошти.','auth/weak-password':'Пароль закороткий: потрібно щонайменше 8 символів.','auth/wrong-password':'Невірна пошта або пароль.','auth/invalid-credential':'Невірна пошта або пароль.','auth/user-not-found':'Невірна пошта або пароль.','auth/too-many-requests':'Забагато спроб. Зачекайте кілька хвилин і повторіть.','auth/network-request-failed':'Немає з\'єднання з інтернетом.','auth/operation-not-allowed':'Цей спосіб входу ще не увімкнено в налаштуваннях проєкту.','auth/user-disabled':'Обліковий запис вимкнено.','auth/missing-password':'Введіть пароль.','auth/unauthorized-domain':'Цей сайт не дозволено для входу (Authorized domains).','auth/popup-blocked':'Браузер заблокував вікно входу.'};
function aerr(c,e){return ERR[c]||('Помилка: '+(c||(e&&e.message)||'невідома'))}
function gel(id){return document.getElementById(id)}
function gmsg(t,bad){var m=gel('gmsg');if(m){m.textContent=t||'';m.className='gerr'+(t&&!bad?' gok':'')}}
function hideGate(){var g=gel('gate');if(g)g.hidden=true}
function needsVerify(u){if(!u)return false;var p=u.providerData||[];return p.some(function(x){return x.providerId==='password'})&&!p.some(function(x){return x.providerId==='google.com'})&&!u.emailVerified}
function esc2(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(view,pref){var g=gel('gate');if(!g)return;g.hidden=false;var pv='<p class="gs" style="margin:12px 0 0;font-size:13px"><a href="terms.html" target="_blank" rel="noopener">Умови</a> · <a href="privacy.html" target="_blank" rel="noopener">Конфіденційність</a> · <a href="contact.html" target="_blank" rel="noopener">Зв\'язок з оператором</a></p>';var logo=(document.querySelector('header .logo')||{outerHTML:''}).outerHTML,h='<div class="gbox">'+logo+'<h1>Military English Instructor</h1>';
 if(view==='load'){h+='<p class="gs">Перевірка входу…</p></div>';g.innerHTML=h;return}
 if(view==='verify'){var em=user&&user.email||'';h+='<p class="gs">Підтвердіть електронну пошту</p><p style="font-size:15px;text-align:center;margin:0 0 14px">Ми надіслали лист на <b>'+esc2(em)+'</b>. Відкрийте його, перейдіть за посиланням, а потім натисніть кнопку нижче. Перевірте також папку «Спам».</p><div class="gerr" id="gmsg"></div><button class="btn pri" id="gv1">Я підтвердив(ла)</button><button class="btn" id="gv2">Надіслати лист ще раз</button><button class="btn" id="gv3">Використати іншу адресу</button></div>';g.innerHTML=h;
  gel('gv1').onclick=function(){gmsg('');user.reload().then(function(){var u=auth.currentUser;if(u&&!needsVerify(u)){user=u;checkAccess(u)}else gmsg('Пошту ще не підтверджено. Перейдіть за посиланням у листі.',1)}).catch(function(e){gmsg(aerr(e&&e.code,e),1)})};
  gel('gv2').onclick=function(){gmsg('');user.sendEmailVerification().then(function(){gmsg('Лист надіслано повторно.')}).catch(function(e){gmsg(aerr(e&&e.code,e),1)})};
  gel('gv3').onclick=function(){auth.signOut()};return}
 if(view==='denied'){var em=user&&user.email||'';h+='<p class="gs">'+(pref==='net'?'Не вдалося перевірити доступ':'Доступ лише за запрошенням')+'</p><p style="font-size:15px;text-align:center;margin:0 0 14px">'+(pref==='net'?'Перевірте інтернет і спробуйте ще раз.':'Адреси <b>'+esc2(em)+'</b> немає в списку дозволених. Зверніться до оператора, щоб вас додали.')+'</p><button class="btn pri" id="gdr">Перевірити ще раз</button><button class="btn" id="gdo">Вийти</button>'+pv+'</div>';g.innerHTML=h;
  gel('gdr').onclick=function(){if(user)checkAccess(user)};gel('gdo').onclick=function(){auth.signOut()};return}
 if(view==='consent'){h+='<p class="gs">Умови користування</p><p style="font-size:15px;text-align:center;margin:0 0 14px">Щоб користуватися застосунком, потрібно погодитися з Умовами та Політикою конфіденційності.</p>'+ckHtml()+'<div class="gerr" id="gmsg"></div><button class="btn pri" id="gca">Продовжити</button><button class="btn" id="gco">Вийти</button>'+pv+'</div>';g.innerHTML=h;
  gel('gca').onclick=function(){if(!gel('gc').checked){gmsg('Поставте позначку згоди, щоб продовжити.',1);return}setConsent();enter()};gel('gco').onclick=function(){auth.signOut()};return}
 var reg=view==='register',rst=view==='reset';
 h+='<p class="gs">'+(rst?'Відновлення пароля':reg?'Реєстрація':'Вхід в обліковий запис')+'</p>';
 if(!rst){h+='<div class="gt"><button class="btn'+(reg?'':' pri')+'" id="gtl">Вхід</button><button class="btn'+(reg?' pri':'')+'" id="gtr">Реєстрація</button></div><button class="btn" id="gg">Продовжити через Google</button><div class="gor">або електронною поштою</div>'}
 h+='<input class="inp" id="ge" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="Електронна пошта" value="'+esc2(pref||'')+'">';
 if(!rst)h+='<input class="inp" id="gp" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="Пароль'+(reg?' (мінімум 8 символів)':'')+'">';
 if(reg)h+='<input class="inp" id="gp2" type="password" autocomplete="new-password" placeholder="Повторіть пароль">';
 if(!rst)h+=ckHtml();h+='<div class="gerr" id="gmsg"></div><button class="btn pri" id="gsub">'+(rst?'Надіслати лист для відновлення':reg?'Зареєструватися':'Увійти')+'</button>';
 h+=rst?'<button class="gl2" id="gback">Назад до входу</button>':(reg?'<p class="gs" style="margin:6px 0 0">Після реєстрації ми надішлемо лист для підтвердження пошти.</p>':'<button class="gl2" id="gfor">Забули пароль?</button>');h+=pv+'</div>';g.innerHTML=h;
 var E=gel('ge');
 if(!rst){gel('gtl').onclick=function(){render('login',E.value)};gel('gtr').onclick=function(){render('register',E.value)};gel('gg').onclick=function(){if(!gel('gc').checked){gmsg('Для входу через Google потрібна згода з Умовами та Політикою конфіденційності.',1);return}setConsent();login()}}
 if(gel('gfor'))gel('gfor').onclick=function(){render('reset',E.value)};if(gel('gback'))gel('gback').onclick=function(){render('login',E.value)};
 function go(){var em=E.value.trim();gmsg('');
  if(rst){if(!em){gmsg('Введіть адресу електронної пошти.',1);return}auth.sendPasswordResetEmail(em).then(function(){gmsg('Якщо така адреса зареєстрована, лист для відновлення вже надіслано.')}).catch(function(e){gmsg(aerr(e&&e.code,e),1)});return}
  var pw=gel('gp').value;if(!em||!pw){gmsg('Введіть пошту та пароль.',1);return}
  if(reg){if(!gel('gc').checked){gmsg('Для реєстрації потрібна згода з Умовами та Політикою конфіденційності.',1);return}if(pw.length<8){gmsg(ERR['auth/weak-password'],1);return}if(pw!==gel('gp2').value){gmsg('Паролі не збігаються.',1);return}
   auth.createUserWithEmailAndPassword(em,pw).then(function(c){user=c.user;setConsent();return c.user.sendEmailVerification()}).then(function(){render('verify')}).catch(function(e){gmsg(aerr(e&&e.code,e),1)})}
  else auth.signInWithEmailAndPassword(em,pw).catch(function(e){gmsg(aerr(e&&e.code,e),1)})}
 gel('gsub').onclick=go;[E,gel('gp'),gel('gp2')].forEach(function(x){if(x)x.onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();go()}}})}
function delAll(){var m=gel('gdm'),u=auth.currentUser;if(!u)return;m.textContent='Видалення…';m.className='su';
 var ref=db.collection('users').doc(u.uid);
 ref.delete().then(function(){return u.delete()}).then(function(){wipe()}).catch(function(e){var c=e&&e.code||'';
  if(c==='auth/requires-recent-login'){m.textContent='Для безпеки увійдіть знову, а потім повторіть видалення.';m.className='su err';auth.signOut()}
  else{m.textContent='Не вдалося видалити: '+(c||(e&&e.message)||'помилка');m.className='su err'}})}
function wipe(){applying=true;try{Object.keys(localStorage).filter(function(k){return /^(milen_|mei_consent)/.test(k)}).forEach(function(k){localStorage.removeItem(k)});sessionStorage.removeItem('mei_rl')}catch(e){}location.reload()}
document.addEventListener('click',function(ev){var p=gel('accm');if(p&&!p.hidden&&!p.contains(ev.target))p.hidden=true});
function init(){if(!ok()){hideGate();return}try{firebase.initializeApp(window.FBCFG);try{if(window.FBCFG.appCheckKey&&firebase.appCheck){if(/^(localhost|127\.)/.test(location.hostname)&&window.FBCFG.appCheckDebug)self.FIREBASE_APPCHECK_DEBUG_TOKEN=window.FBCFG.appCheckDebug;firebase.appCheck().activate(window.FBCFG.appCheckKey,true)}}catch(e){}auth=firebase.auth();db=firebase.firestore();db.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(e){hideGate();return}
 ready=true;render('load');ui();var gi=gel('gin');if(gi)gi.onclick=login;
 gel('gout').onclick=function(){isAdm=false;try{sessionStorage.removeItem('mei_adm')}catch(e){}auth.signOut()};gel('gadm').onclick=admOpen;gel('gdel').onclick=function(){gel('gdc').hidden=false;gel('gdm').textContent=''};gel('gdn').onclick=function(){gel('gdc').hidden=true};gel('gdy').onclick=delAll;
 auth.getRedirectResult().catch(function(e){gmsg(aerr(e&&e.code,e),1)});
 auth.onAuthStateChanged(function(u){user=u;ui();if(!u){render('login');return}if(needsVerify(u)){render('verify');return}checkAccess(u)});
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&user&&!needsVerify(user))sync(true)});
 window.addEventListener('online',function(){if(user&&!needsVerify(user))sync(false)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
