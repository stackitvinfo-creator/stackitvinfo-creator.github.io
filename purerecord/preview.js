'use strict';

const translations = {
  de: {
    title: 'App-Vorschau',
    hint: 'Tippe auf die Tasten im Handy. Die Vorschau nimmt nichts auf.',
    labels: ['Video aufnehmen', 'Audio aufnehmen', 'Schnitt', 'Übergänge', 'Mischpult', 'Export'],
    arrows: ['Zurück', 'Weiter']
  },
  en: {
    title: 'App preview',
    hint: 'Tap the buttons on the phone. This preview won’t record anything.',
    labels: ['Record video', 'Record audio', 'Timeline', 'Transitions', 'Mixer', 'Export'],
    arrows: ['Previous', 'Next']
  },
  fr: {
    title: 'Aperçu de l’appli',
    hint: 'Touchez les boutons du téléphone. Rien ne sera enregistré.',
    labels: ['Capture vidéo', 'Enregistrement audio', 'Montage', 'Transitions', 'Mixeur', 'Export'],
    arrows: ['Précédent', 'Suivant']
  },
  it: {
    title: 'Anteprima dell’app',
    hint: 'Tocca i tasti del telefono. L’anteprima non registra nulla.',
    labels: ['Registra video', 'Registra audio', 'Montaggio', 'Transizioni', 'Mixer', 'Esportazione'],
    arrows: ['Indietro', 'Avanti']
  },
  pl: {
    title: 'Podgląd aplikacji',
    hint: 'Dotykaj przycisków na telefonie. Podgląd niczego nie nagrywa.',
    labels: ['Nagrywanie wideo', 'Nagrywanie dźwięku', 'Montaż', 'Przejścia', 'Mikser', 'Eksport'],
    arrows: ['Wstecz', 'Dalej']
  },
  ru: {
    title: 'Обзор приложения',
    hint: 'Нажимайте на кнопки телефона. Запись не ведётся.',
    labels: ['Запись видео', 'Запись аудио', 'Монтаж', 'Переходы', 'Микшер', 'Экспорт'],
    arrows: ['Назад', 'Далее']
  }
};

const requested = new URLSearchParams(location.search).get('lang');
const lang = Object.hasOwn(translations, requested) ? requested : 'de';
const copy = translations[lang];
const imageLang = ['pl', 'ru'].includes(lang) ? 'en' : lang;
const screens = ['home', 'audio', 'timeline', 'transitions', 'mixer', 'export'];
const icons = [
  'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M8 21h8m-4-3v3',
  'M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6',
  'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 8l13 13M8 16 21 3',
  'M3 5v14l9-7zM21 5v14l-9-7z',
  'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
  'M12 16V3m-6 6 6-6 6 6M3 14v6h18v-6'
];

const phone = document.querySelector('#phone');
const controls = document.querySelector('#controls');
const menu = document.querySelector('#screens');
const picture = phone.querySelector('img');
const counter = document.querySelector('output');
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
let current = 0;

document.documentElement.lang = lang;
document.title = 'PureRecord · ' + copy.title;
document.querySelector('h1').textContent = copy.title;
document.querySelector('p').textContent = copy.hint;
menu.setAttribute('aria-label', copy.title);
previous.setAttribute('aria-label', copy.arrows[0]);
next.setAttribute('aria-label', copy.arrows[1]);

const buttons = screens.map((screen, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[index]}"/></svg>`;
  button.append(copy.labels[index]);
  button.onclick = () => show(screen);
  menu.append(button);
  return button;
});

// Hotspots use the pixel coordinates of the 720 × 1440 Store captures.
function hotspot(to, x, y, width, height) {
  if (to === screens[current]) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', copy.labels[screens.indexOf(to)]);
  Object.assign(button.style, {
    left: x / 7.2 + '%', top: y / 14.4 + '%',
    width: width / 7.2 + '%', height: height / 14.4 + '%'
  });
  button.onclick = () => show(to);
  controls.append(button);
}

function show(screen) {
  current = screens.indexOf(screen);
  const label = copy.labels[current];
  picture.alt = 'PureRecord · ' + label;
  picture.src = `images/${imageLang}-${screen}.webp`;
  buttons.forEach((button, index) => {
    if (index === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  const count = document.createElement('small');
  count.textContent = `${current + 1} / ${screens.length}`;
  counter.replaceChildren(label, count);
  if (controls.contains(document.activeElement)) phone.focus({preventScroll: true});
  controls.replaceChildren();

  if (screen === 'home' || screen === 'audio') {
    hotspot('home', 20, 120, 340, 100);
    hotspot('audio', 360, 120, 340, 100);
    hotspot(screen === 'home' ? 'timeline' : 'mixer', 270, 705, 180, 155);
    hotspot('timeline', 20, 1040, 680, 190);
    hotspot('timeline', 180, 1230, 360, 130);
  } else if (screen === 'timeline') {
    hotspot('home', 0, 38, 100, 100);
    hotspot('export', 450, 38, 270, 100);
    hotspot('mixer', 75, 640, 90, 90);
    hotspot('transitions', 90, 845, 520, 85);
    hotspot('mixer', 0, 993, 720, 215);
    hotspot('mixer', 230, 1260, 110, 100);
    hotspot('transitions', 565, 1260, 110, 100);
  } else if (screen === 'transitions') {
    hotspot('timeline', 585, 42, 135, 120);
    hotspot('timeline', 10, 1260, 700, 100);
  } else if (screen === 'mixer') {
    hotspot('timeline', 0, 40, 720, 360);
    hotspot('timeline', 600, 400, 120, 125);
  } else if (screen === 'export') {
    hotspot('timeline', 0, 38, 720, 140);
    hotspot('home', 15, 1230, 690, 118);
  }
  hotspot(['mixer','transitions','export'].includes(screen) ? 'timeline' : 'home', 45, 1360, 200, 80);
  hotspot('home', 260, 1360, 200, 80);
}

function step(offset) {
  show(screens[(current + offset + screens.length) % screens.length]);
}
previous.onclick = () => step(-1);
next.onclick = () => step(1);
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape' && self !== parent) {
    parent.postMessage('close-preview', location.protocol === 'file:' ? '*' : location.origin);
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
    if (menu.contains(document.activeElement)) buttons[current].focus();
  }
});

let start;
phone.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
phone.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > Math.max(42, Math.abs(end.clientY - start.clientY))) {
    if (event.cancelable) event.preventDefault();
    step(dx < 0 ? 1 : -1);
  }
  start = null;
});
show(screens[0]);
