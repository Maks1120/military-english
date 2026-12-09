/* Напрям навчання: '' = загальна військова англійська, 'uav' = БпЛА.
   Вибір зберігається в localStorage ('milen_track'); дані підміняються до запуску app.js. */
(function(){var t='';try{t=localStorage.getItem('milen_track')||''}catch(e){}
 if(t==='uav'&&window.UAV){var U=window.UAV;window.VOCAB=U.VOCAB;window.EXAMPLES=U.EXAMPLES;window.FORMS=U.FORMS||{};window.SENTENCES=U.SENTENCES;window.LISTEN=U.LISTEN;window.TRK='_uav';window.TRKNAME='БпЛА'}
 else{window.TRK='';window.TRKNAME=''}})();
