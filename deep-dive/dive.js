(() => {
  'use strict';
  const labels = {
    de: {
      title: 'Schaffst du 250 m?', start: 'Abtauchen', pause: 'Pause', resume: 'Weiter',
      hint: 'Zieh Lampi oder nutze ← →.\nSammle Fische und Sterne. Weiche den Stacheln aus.',
      replay: 'Noch mal spielen', more: 'Lust auf mehr?', test: 'Für den Android-Test bewerben',
      bronze: 'Bronze geschafft!', hearts: 'Herzen', catch: 'Fische', points: 'Punkte',
      retry: 'Erneut laden'
    },
    en: {
      title: 'Can you reach 250 m?', start: 'Dive in', pause: 'Pause', resume: 'Resume',
      hint: 'Drag Lampi or use ← →.\nCollect fish and stars. Dodge the spikes.',
      replay: 'Play again', more: 'Want more?', test: 'Apply for the Android playtest',
      bronze: 'Bronze earned!', hearts: 'Hearts', catch: 'Fish', points: 'Points', retry: 'Reload'
    },
    fr: {
      title: 'Tu peux atteindre 250 m ?', start: 'Plonger', pause: 'Pause', resume: 'Reprendre',
      hint: 'Fais glisser Lampi ou utilise ← →.\nAttrape les poissons et les étoiles. Évite les piquants.',
      replay: 'Rejouer', more: 'Envie d’aller plus loin ?', test: 'Postuler au test Android',
      bronze: 'Médaille de bronze !', hearts: 'Cœurs', catch: 'Poissons', points: 'Points', retry: 'Recharger'
    },
    pl: {
      title: 'Dasz radę zejść na 250 m?', start: 'Nurkuj', pause: 'Pauza', resume: 'Wznów',
      hint: 'Przeciągaj Lampi lub użyj ← →.\nŁap ryby i gwiazdki. Omijaj kolce.',
      replay: 'Zagraj ponownie', more: 'Chcesz więcej?', test: 'Zgłoś się do testów na Androidzie',
      bronze: 'Masz brąz!', hearts: 'Serca', catch: 'Ryby', points: 'Punkty', retry: 'Odśwież'
    },
    ru: {
      title: 'Сможешь достичь 250 м?', start: 'Нырнуть', pause: 'Пауза', resume: 'Продолжить',
      hint: 'Веди Лампи пальцем, мышью или стрелками ← →. Лови рыбок и звёзды. Избегай шипов.',
      replay: 'Сыграть ещё', more: 'Хочешь ещё?', test: 'Записаться на тест для Android',
      bronze: 'Бронза получена!', hearts: 'Сердца', catch: 'Рыбки', points: 'Очки', retry: 'Обновить'
    },
    it: {
      title: 'Riesci a raggiungere i 250 m?', start: 'Immergiti', pause: 'Pausa', resume: 'Riprendi',
      hint: 'Trascina Lampi o usa ← →.\nRaccogli pesci e stelle. Evita le spine.',
      replay: 'Gioca ancora', more: 'Vuoi continuare?', test: 'Candidati al test Android',
      bronze: 'Hai vinto il bronzo!', hearts: 'Cuori', catch: 'Pesci', points: 'Punti', retry: 'Ricarica'
    }
  };
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = Object.hasOwn(labels, requested) ? requested : 'de';
  const copy = labels[lang];
  const unit = lang === 'ru' ? ' м' : ' m';
  document.documentElement.lang = lang;
  const get = id => document.getElementById(id);
  const game = get('game');
  const canvas = get('ocean');
  const ctx = canvas.getContext('2d', { alpha: false });
  const start = get('start');
  const pause = get('pause');
  const more = get('more');
  const medal = get('medal');
  const release = window.releases?.katzenhai;
  if (release?.url) {
    more.href = release.url;
    more.textContent = release.store ? 'Google Play' : copy.test;
  }
  get('title').textContent = copy.title;
  get('hint').textContent = copy.hint;
  pause.setAttribute('aria-label', copy.pause);
  get('hearts').setAttribute('role', 'img');

  // The web challenge ends at the first Deep Dive medal.
  const width = 390, pixelsPerMetre = 40, target = 250;
  const zones = [
    { start: 0, id: 'bucht', light: '#4fae9d', dark: '#145864', fish: ['goldfisch', 'streifling', 'segelchen', 'teekessel'] },
    { start: 50, id: 'korallen', light: '#ea7f6c', dark: '#872a4a', fish: ['kofferfisch', 'falterfisch', 'tinti'] },
    { start: 100, id: 'bernstein', light: '#d9a63f', dark: '#5b6029', fish: ['schirmchen', 'kalmar', 'eulenfisch'] },
    { start: 160, id: 'tinte', light: '#4486d8', dark: '#193a80', fish: ['funzel', 'krabbe', 'schreiberling'] },
    { start: 230, id: 'sterne', light: '#bd6391', dark: '#432558', fish: ['mondfisch', 'sternwal', 'saturnling'] }
  ];
  const layers = ['hinten', 'mitte', 'vorne'];
  const today = new Date();
  const port = today.getMonth() === 11 && today.getDate() <= 27 ? 'hafen-winter' : 'hafen';
  const boat = [
    ['boot-zeitung-hinten', -118, -174, 200, 170],
    ['schwanz-mio', -54, -80, 62, 72],
    ['mantel-gelb', -30, -72, 98, 70],
    ['angel-bambus', 8, -136, 134, 128],
    ['pfoten-mio', 20, -74, 54, 52],
    ['kopf-mio-muffig', -32, -140, 96, 94],
    ['hut-gelb', -32, -140, 96, 94],
    ['boot-zeitung-vorne', -114, -60, 230, 96]
  ];
  const assets = ['igel', 'ranke', 'lampi-an-froh', 'lampi-an-ruhig', 'lampi-aus-angst',
    port, 'wellenband', ...boat.map(part => part[0]),
    'funke', 'herz', 'blase', 'schild', 'bronze',
    ...zones.flatMap(zone => [...zone.fish, ...layers.map(layer => zone.id + '-' + layer)])];
  const art = {};
  Promise.all(assets.map(name => {
    const img = art[name] = new Image();
    img.src = 'art/' + name + '.webp';
    return img.decode();
  })).then(() => {
    get('action').textContent = copy.start;
    start.disabled = false;
    resize();
  }).catch(() => {
    get('action').textContent = copy.retry;
    start.disabled = false;
    game.dataset.state = 'error';
  });

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const zoneAt = m => zones.findLast(z => z.start <= m);
  const keys = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let height, anchor, pointer, lastTime, frame, run;

  // The same route on each attempt lets players learn the safe line.
  function makeCourse() {
    const objects = [];
    let seed = 9841;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let x = width / 2, y = 110;
    for (let row = 0; y < target * pixelsPerMetre; row++) {
      const m = y / pixelsPerMetre;
      const level = Math.min(m / 230, 1);
      const spacing = (250 + m) * (.98 - level * .36);
      const next = clamp(x + (random() * 2 - 1) * (125 + 65 * level), 74, 316);
      const gap = 80 - 22 * level;
      for (let i = 1; i <= 4; i++) {
        const q = i / 5;
        objects.push({ id: 'funke', x: x + (next - x) * q * q * (3 - 2 * q), y: y + q * spacing });
      }
      const fish = zoneAt(m).fish;
      const bonus = row === 10 || row === 26 ? 'herz' : row === 17 ? 'blase' : '';
      const species = bonus ? (bonus === 'herz' ? 'schirmchen' : 'segelchen') : fish[Math.floor(random() * fish.length)];
      objects.push({ id: species, bonus, x: bonus ? next : 48 + random() * 294, y: y + spacing * .47,
        velocity: (random() < .5 ? 1 : -1) * (bonus ? 22 : 24 + random() * 30 + .1 * m) });
      y += spacing;
      if (row % 4 === 2 || row % 7 === 5) {
        const left = next > width / 2;
        const length = (left ? next : width - next) - gap;
        objects.push({ id: 'ranke', x: left ? 0 : width, y, length, left });
      } else {
        for (const side of [-1, 1]) {
          const a = side < 0 ? 34 : next + gap + 24;
          const b = side < 0 ? next - gap - 24 : width - 34;
          if (a > b) continue;
          const center = a + random() * (b - a);
          objects.push({ id: 'igel', x: center, center, y,
            shift: m < 22 ? 0 : Math.min(center - a, b - center, 70), phase: random() * 6 });
        }
      }
      x = next;
    }
    return objects;
  }

  function updateHud() {
    const depth = Math.floor(run.y / pixelsPerMetre) + unit;
    if (get('depth').textContent !== depth) get('depth').textContent = depth;
    if (get('points').textContent !== String(run.score)) get('points').textContent = run.score;
    const hearts = get('hearts');
    if (hearts.dataset.count === String(run.hearts)) return;
    hearts.dataset.count = run.hearts;
    hearts.setAttribute('aria-label', copy.hearts + ' ' + run.hearts);
    hearts.replaceChildren();
    for (let i = 0; i < Math.max(run.hearts, 5); i++) {
      const heart = new Image();
      heart.src = art.herz.src;
      heart.alt = '';
      if (i >= run.hearts) heart.className = 'empty';
      hearts.append(heart);
    }
  }

  function play() {
    if (game.dataset.state === 'error') return location.reload();
    if (game.dataset.state !== 'paused') {
      run = { x: 195, targetX: 195, y: 0, vx: 0, time: 0, score: 0, fish: 0, hearts: 5,
        invincible: 0, shield: 0, smile: 0, course: makeCourse(), particles: [] };
    }
    game.dataset.state = 'playing';
    get('overlay').hidden = true;
    get('hud').hidden = false;
    canvas.focus({ preventScroll: true });
    updateHud();
    lastTime = performance.now();
    frame = requestAnimationFrame(loop);
  }

  function stop(finished) {
    if (game.dataset.state !== 'playing') return;
    cancelAnimationFrame(frame);
    keys.clear();
    pointer = null;
    const won = run.y >= pixelsPerMetre * target;
    const depth = Math.floor(run.y / pixelsPerMetre) + unit;
    game.dataset.state = finished ? 'finished' : 'paused';
    get('hud').hidden = true;
    get('overlay').hidden = false;
    medal.hidden = false;
    medal.src = !finished ? art['lampi-an-ruhig'].src : won ? art.bronze.src : art['lampi-an-froh'].src;
    get('title').textContent = finished ? copy.more : copy.pause;
    get('hint').textContent = finished
      ? (won ? copy.bronze + '\n' : '') + depth + '   ·   ' + copy.catch + ' ' + run.fish + '   ·   ' + copy.points + ' ' + run.score
      : copy.hint;
    get('action').textContent = finished ? copy.replay : copy.resume;
    more.hidden = !(finished && release?.url);
    start.focus({ preventScroll: true });
  }

  function advance(dt) {
    const r = run;
    const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    r.time += dt;
    r.y = Math.min(target * pixelsPerMetre, r.y + dt * (250 + .9 * r.y / pixelsPerMetre));
    r.targetX = clamp(r.targetX + direction * dt * 440, 28, width - 28);
    const speed = clamp((r.targetX - r.x) * 15, -980, 980);
    r.vx += (speed - r.vx) * Math.min(1, dt * 22);
    r.x = clamp(r.x + r.vx * dt, 26, width - 26);
    for (const item of r.course) {
      const dy = item.y - r.y;
      if (item.taken || dy < -anchor - 65 || dy > height - anchor + 65) continue;
      if (item.velocity) {
        item.x += dt * item.velocity;
        if (item.x < 30 || item.x > width - 30) item.velocity *= -1;
      }
      if (item.id === 'igel') item.x = item.center + item.shift * Math.sin(r.time * 1.65 + item.phase);
      if (Math.abs(dy) > 60) continue;
      const dx = Math.abs(r.x - item.x);
      const distance = Math.hypot(dx, dy);
      if (item.id === 'igel' || item.id === 'ranke') {
        const hit = item.id === 'igel' ? distance < 37 : dx < item.length + 10 && Math.abs(dy) < 25;
        if (!hit || r.time < r.invincible) continue;
        if (r.time >= r.shield) {
          r.hearts--;
          r.invincible = r.time + 1.4;
        }
      } else if (item.id === 'funke') {
        if (distance > 33) continue;
        r.score++;
      } else {
        if (dx > 46) continue;
        r.fish++;
        r.score += 5;
        r.smile = r.time + .5;
        if (item.bonus === 'herz') r.hearts = Math.min(6, r.hearts + 1);
        if (item.bonus === 'blase') r.shield = r.time + 5;
      }
      item.taken = true;
      if (!reduced) r.particles.push({ x: r.x, y: r.y, time: r.time, hazard: item.id === 'igel' || item.id === 'ranke' });
      if (r.hearts <= 0) return;
    }
    r.particles = r.particles.filter(p => r.time - p.time < .42);
  }

  function sprite(id, x, y, size, flip = false, rotation = 0) {
    const img = art[id];
    const scale = size / Math.max(img.width, img.height);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(flip ? -scale : scale, scale);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  function harbor() {
    const surface = Math.min(700, height * .47);
    scene(zones[0], 1, 0);
    ctx.drawImage(art[port], 0, surface - 780, width, 780);
    ctx.drawImage(art.wellenband, -38, surface - 23, 482, 53);
    ctx.save();
    ctx.translate(150, surface);
    ctx.scale(.92, .92);
    for (const [name, x, y, w, h] of boat) ctx.drawImage(art[name], x, y, w, h);
    ctx.fillStyle = '#fff1cb';
    ctx.fillRect(127, -113, 1.5, 34);
    sprite('lampi-an-ruhig', 128, -58, 60);
    ctx.restore();
    const wave = art.wellenband;
    for (let i = 0; i < 32; i++) {
      ctx.globalAlpha = Math.min(1, (32 - i) / 22);
      ctx.drawImage(wave, 0, wave.height * i / 32, wave.width, wave.height / 32, -46, surface - 3 + i * 1.7, 482, 2);
    }
    ctx.globalAlpha = 1;
    if (game.clientHeight < 485 || get('panel').offsetTop < game.clientHeight * .6) return;
    const pool = height * .13;
    sprite('streifling', 100, surface + pool, 74);
    sprite('goldfisch', 195, surface + pool * .75, 65);
    sprite('segelchen', 282, surface + pool, 67, true);
  }

  function scene(zone, alpha, depth = run.y) {
    ctx.globalAlpha = alpha;
    const bg = ctx.createRadialGradient(width / 2, height * .48, 25, width / 2, height * .48, height * .57);
    bg.addColorStop(0, zone.light);
    bg.addColorStop(1, zone.dark);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    // Each original paper strip packs the left and right edges side by side.
    layers.forEach((layer, i) => {
      const img = art[zone.id + '-' + layer];
      const half = img.width / 2;
      const strip = 960;
      const w = strip * half / img.height;
      const parallax = reduced ? .55 : [.55, .8, 1.12][i];
      const offset = (depth * parallax) % strip;
      for (let top = -offset; top < height; top += strip) {
        ctx.drawImage(img, 0, 0, half, img.height, 0, top, w, strip + 1);
        ctx.drawImage(img, half, 0, half, img.height, width - w, top, w, strip + 1);
      }
    });
    ctx.globalAlpha = 1;
  }

  function render() {
    const r = run;
    const m = r.y / pixelsPerMetre;
    const current = zoneAt(m);
    const next = zones[zones.indexOf(current) + 1];
    scene(current, 1);
    if (next && next.start - m < 6) scene(next, 1 - (next.start - m) / 6);
    if (!reduced) {
      ctx.fillStyle = '#fff8d859';
      for (let i = 0; i < 32; i++) {
        const x = (113 * i) % width + Math.sin(r.time + i) * 8;
        const y = height - (i * 181 + r.y * .38 + r.time * (i % 7 + 4)) % height;
        ctx.beginPath();
        ctx.arc(x, y, .8 + i % 4 * .42, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    const glow = ctx.createRadialGradient(r.x, anchor, 0, r.x, anchor, 150);
    glow.addColorStop(0, '#fff2bda6');
    glow.addColorStop(.4, '#fff1b83b');
    glow.addColorStop(1, '#fff0d000');
    ctx.fillStyle = glow;
    ctx.fillRect(r.x - 150, anchor - 150, 300, 300);
    for (const item of r.course) {
      const y = anchor + item.y - r.y;
      if (item.taken || y < -68 || y > height + 68) continue;
      if (item.id === 'ranke') {
        const half = item.length / 2;
        sprite(item.id, item.left ? half : width - half, y, item.length, !item.left);
      } else if (item.id === 'igel') {
        sprite(item.id, item.x, y, 72, false, reduced ? 0 : .18 * Math.sin(item.phase + r.time * 2));
      } else if (item.id === 'funke') {
        sprite(item.id, item.x, y, reduced ? 24 : 24 + 3 * Math.sin(r.time * 5 + item.y));
      } else {
        sprite(item.id, item.x, y, 60, item.velocity < 0);
        if (item.bonus) sprite(item.bonus, item.x, y - 32, 29);
      }
    }
    const tilt = reduced ? 0 : clamp(-r.vx / 2300, -.33, .33);
    ctx.beginPath();
    ctx.moveTo(195, -180);
    ctx.quadraticCurveTo(r.x - r.vx * .08, anchor * .38, r.x + 23 * Math.sin(tilt), anchor - 22);
    ctx.strokeStyle = '#fff2cece';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    const hurt = r.time < r.invincible;
    const face = hurt ? 'lampi-aus-angst' : r.time < r.smile ? 'lampi-an-froh' : 'lampi-an-ruhig';
    ctx.globalAlpha = hurt ? .8 : 1;
    sprite(face, r.x, anchor, 65, false, tilt);
    ctx.globalAlpha = 1;
    if (r.time < r.shield) sprite('schild', r.x, anchor, 98);
    for (const p of r.particles) {
      const t = (r.time - p.time) / .42;
      ctx.beginPath();
      ctx.arc(p.x, anchor - (r.y - p.y) * .5, 6 + 38 * Math.sqrt(t), 0, 2 * Math.PI);
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = p.hazard ? 6 : 2;
      ctx.strokeStyle = p.hazard ? '#ff8e7c' : '#ffe9a8';
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function loop(now) {
    if (game.dataset.state !== 'playing') return;
    let remaining = Math.min(.09, (now - lastTime) / 1000);
    lastTime = now;
    while (remaining > 0 && run.hearts && run.y < target * pixelsPerMetre) {
      const dt = Math.min(1 / 90, remaining);
      advance(dt);
      remaining -= dt;
    }
    updateHud();
    render();
    if (run.hearts === 0 || run.y >= target * pixelsPerMetre) return stop(true);
    frame = requestAnimationFrame(loop);
  }

  function resize() {
    const bounds = game.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    height = width * bounds.height / bounds.width;
    anchor = Math.max(108, height * .32);
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    if (run) render();
    else if (!start.disabled && game.dataset.state === 'intro') harbor();
  }
  resize();
  new ResizeObserver(resize).observe(game);
  start.addEventListener('click', play);
  pause.addEventListener('click', () => stop(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(false) });
  window.addEventListener('blur', () => stop(false));
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && window.parent !== window) {
      window.parent.postMessage('close-preview', location.protocol === 'file:' ? '*' : location.origin);
    } else if (game.dataset.state === 'playing') {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        keys.add(e.key);
      } else if (!e.repeat && (e.code === 'Space' || e.code === 'KeyP' || e.key === 'Escape')) {
        e.preventDefault();
        stop(false);
      }
    } else if (game.dataset.state === 'paused' && !e.repeat && e.code === 'KeyP') {
      play();
    }
  });
  window.addEventListener('keyup', e => keys.delete(e.key));
  function steer(e) {
    if (game.dataset.state !== 'playing' || pointer !== e.pointerId) return;
    const bounds = canvas.getBoundingClientRect();
    run.targetX = (e.clientX - bounds.left) * width / bounds.width;
  }
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    steer(e);
  });
  canvas.addEventListener('pointermove', steer);
  canvas.addEventListener('lostpointercapture', () => { pointer = null });
})();
