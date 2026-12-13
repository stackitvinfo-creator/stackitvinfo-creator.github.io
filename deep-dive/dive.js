(() => {
  'use strict';
  const words = {
    de: ['Spiel wird geladen', 'Lenke Lampi durch Ziehen oder mit den Pfeiltasten. Jeder Treffer kostet ein Herz.', 'Abtauchen', 'Pause', 'Weiter', 'Ton aus', 'Ton an', 'Fische', 'Noch mal', 'Lust auf mehr?', 'Für den Android-Test bewerben', 'Auf Google Play', 'Deep Dive konnte hier nicht starten. Schau dir den Trailer an oder probiere Katzenhai auf Android aus.', 'Trailer ansehen'],
    en: ['Loading game', 'Drag left or right or use the arrow keys. How deep can you go with five hearts?', 'Dive in', 'Paused', 'Resume', 'Mute', 'Unmute', 'Fish', 'Dive again', 'Want more?', 'Join the Android playtest', 'Get it on Google Play', 'Deep Dive couldn’t start here. Watch the trailer or try Katzenhai on Android.', 'Watch trailer'],
    fr: ['Chargement du jeu', 'Glisse à gauche ou à droite ou utilise les flèches. Jusqu’où iras-tu avec cinq cœurs ?', 'Plonger', 'Pause', 'Reprendre', 'Couper le son', 'Activer le son', 'Poissons', 'Rejouer', 'Envie de plus ?', 'Participer au test Android', 'Sur Google Play', 'Deep Dive n’a pas pu démarrer. Regarde la bande-annonce ou essaie Katzenhai sur Android.', 'Bande-annonce'],
    it: ['Caricamento', 'Trascina a destra o sinistra o usa le frecce. Quanto in profondità puoi arrivare con cinque cuori?', 'Immergiti', 'Pausa', 'Continua', 'Disattiva audio', 'Attiva audio', 'Pesci', 'Riprova', 'Vuoi di più?', 'Partecipa al test Android', 'Su Google Play', 'Impossibile avviare Deep Dive. Guarda il trailer o prova Katzenhai su Android.', 'Guarda il trailer'],
    pl: ['Wczytywanie gry', 'Przeciągaj w lewo i w prawo lub używaj strzałek. Jak głęboko zanurkujesz z pięcioma sercami?', 'Nurkuj', 'Pauza', 'Wznów', 'Wycisz', 'Włącz dźwięk', 'Ryby', 'Jeszcze raz', 'Chcesz więcej?', 'Zgłoś się do testów na Androidzie', 'W Google Play', 'Nie udało się uruchomić Deep Dive. Zobacz zwiastun lub wypróbuj Katzenhai na Androidzie.', 'Zobacz zwiastun'],
    ru: ['Загрузка игры', 'Веди пальцем влево и вправо или нажимай стрелки. Как глубоко ты нырнёшь с пятью сердцами?', 'Нырнуть', 'Пауза', 'Продолжить', 'Выключить звук', 'Включить звук', 'Рыбы', 'Ещё раз', 'Хочешь ещё?', 'Подать заявку на тест для Android', 'В Google Play', 'Не удалось запустить Deep Dive. Посмотри трейлер или попробуй Katzenhai на Android.', 'Смотреть трейлер']
  };
  const pick = new URLSearchParams(location.search).get('lang');
  const lang = Object.hasOwn(words,pick) ? pick : 'de';
  const [loading,controls,start,paused,resume,mute,unmute,fish,replay,more,apply,store,error,watch] = words[lang];
  document.documentElement.lang = lang;
  window.diveLocale = lang === 'ru' ? 'en' : lang;
  const find = selector => document.querySelector(selector);
  const canvas = find('canvas'), menu = find('main'), action = find('#action'), hint = find('#hint');
  const sound = find('#mute'), pause = find('#pause'), progress = find('progress');
  const release = window.releases.katzenhai;
  find('#release').href = release.url;
  find('#release').textContent = release.store ? store : apply;
  find('#trailer').textContent = watch;
  find('#home').href = '../' + (lang === 'de' ? '' : lang + '/') + 'index.html#katzenhai';
  find('#home').hidden = parent !== window;
  find('h2').textContent = more;
  pause.title = pause.ariaLabel = paused;
  let muted = false;
  function soundLabel() {
    sound.setAttribute('aria-pressed',String(muted));
    sound.title = sound.ariaLabel = muted ? unmute : mute;
  }
  soundLabel();
  const state = () => document.body.dataset.state;
  function screen(next, metres, count) {
    if (state() === 'error') return;
    document.body.dataset.state = next;
    const playing = next === 'playing', finished = next === 'finished';
    menu.hidden = playing;
    pause.hidden = !playing;
    sound.hidden = !playing;
    progress.hidden = next !== 'loading';
    find('#trailer').hidden = next !== 'error';
    find('#more').hidden = !finished && next !== 'error';
    action.hidden = !['ready','paused','finished'].includes(next);
    if (playing) {
      canvas.focus({preventScroll:true});
      return;
    }
    find('h1').textContent = finished ? metres.toLocaleString(lang) + ' m' : next === 'paused' ? paused : 'Deep Dive';
    hint.textContent = finished ? fish + ' · ' + count.toLocaleString(lang) :
      next === 'loading' ? loading + ' · 77 MB' : next === 'error' ? error : controls;
    action.textContent = finished ? replay : next === 'paused' ? resume : start;
    if (!action.hidden && !matchMedia('(pointer:coarse)').matches) action.focus({preventScroll:true});
  }
  window.diveStatus = screen;
  action.onclick = () => {
    const command = state() === 'paused' ? 'resume' : 'start';
    canvas.focus({preventScroll:true});
    window.deepDive(command);
    if (command === 'resume') screen('playing');
  };
  sound.onclick = () => {
    muted = !muted;
    window.deepDive(muted ? 'mute' : 'unmute');
    soundLabel();
    canvas.focus({preventScroll:true});
  };
  function suspend() {
    if (state() === 'playing') {
      window.deepDive('pause');
      screen('paused');
    }
  }
  pause.onclick = suspend;
  document.addEventListener('visibilitychange',() => { if (document.hidden) suspend(); });
  window.addEventListener('blur',suspend);
  window.addEventListener('keydown',e => {
    if (e.key !== 'Escape' || e.repeat) return;
    e.preventDefault();
    if (state() === 'playing') suspend();
    else if (parent !== window) parent.postMessage('close-preview',location.origin);
    else if (state() === 'paused') action.click();
  },true);
  function failed(reason) {
    console.error(reason);
    screen('error');
  }
  screen('loading');
  try {
    if (!window.Engine || location.protocol === 'file:' || Engine.getMissingFeatures({threads:false}).length) {
      screen('error');
      return;
    }
    const engine = new Engine({
      executable:'main', canvas, canvasResizePolicy:2, focusCanvasOnStart:false,
      persistentPaths:[], fileSizes:{'main.wasm':39513091,'main.pck':37825752},
      onProgress(current,total) {
        if (total && state() === 'loading') {
          const percent = Math.floor(100 * current / total);
          progress.value = percent;
          hint.textContent = loading + ' · ' + percent + ' %';
        }
      },
      onExit:() => screen('error')
    });
    engine.startGame().catch(failed);
  } catch (reason) { failed(reason); }
})();
