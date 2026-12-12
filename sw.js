var V='mei-v3.41';var CORE=["./", "index.html", "style.css", "i18n.js", "app.js", "data.js", "grammar-data.js", "icons.js", "examples.js", "forms.js", "sentences.js", "listening.js", "irregular.js", "uav-data.js", "med-data.js", "comm-data.js", "track.js", "drone.js", "medkit.js", "logo.svg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "audio-list.json", "sync.js", "privacy.html", "terms.html", "contact.html", "credits.html", "fb-config.js", "vendor/firebase-app-compat.js", "vendor/firebase-app-check-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-firestore-compat.js"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  var audio=/\/audio\/.+\.mp3$/.test(u.pathname);
  function put(n){if(n&&n.ok){var cp=n.clone();caches.open(V).then(function(c){c.put(r,cp)})}return n}
  if(audio){e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){return m||fetch(r).then(put)}));return}
  e.respondWith(fetch(r).then(put).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}))});
