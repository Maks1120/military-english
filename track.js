/* Напрям навчання: '' = загальна військова англійська, 'uav' = БпЛА, 'med' = Тактична медицина.
   Вибір зберігається в localStorage ('milen_track'); дані підміняються до запуску app.js. */
(function(){var t='';try{t=localStorage.getItem('milen_track')||''}catch(e){}
 var M={uav:{d:'UAV',n:'БпЛА'},med:{d:'MED',n:'Медицина'},comm:{d:'COMM',n:'Зв\'язок'},arty:{d:'ARTY',n:'Артилерія'},recon:{d:'RECON',n:'Розвідка'},ew:{d:'EW',n:'РЕБ'}},m=M[t];
 if(m&&window[m.d]){var U=window[m.d];window.VOCAB=U.VOCAB;window.EXAMPLES=U.EXAMPLES;window.FORMS=U.FORMS||{};window.SENTENCES=U.SENTENCES;window.LISTEN=U.LISTEN;window.TRK='_'+t;window.TRKNAME=m.n}
 else{window.TRK='';window.TRKNAME=''}})();
