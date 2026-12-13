(() => {
  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

  // Keep the hero, catalogue and app preview in sync with releases.js.
  for (const link of all('[data-release]')) {
    const target = window.releases?.[link.dataset.release];
    if (!target) continue;
    link.href = target.url;
    link.querySelector('span').textContent = document.body.dataset[target.store ? 'store' : 'test'];
  }
  // Godot fetches its WebAssembly and game data over HTTP. A local checkout
  // keeps the trailer and playtest available without contacting a game server.
  if (location.protocol === 'file:' && find('[data-preview="game"]')) {
    const trailer = find('.katzenhai [data-video]');
    const release = find('#katzenhai [data-release]').cloneNode(true);
    release.classList.add('btn','secondary');
    for (const link of all('[data-preview="game"]')) {
      const local = trailer.cloneNode(true);
      local.className = link.className;
      link.replaceWith(local);
    }
    trailer.replaceWith(release);
  }
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() <= 27) {
    for (const image of all('.port')) image.setAttribute('href',image.getAttribute('href').replace('hafen.webp','hafen-winter.webp'));
  }

  const menu = find('#menu');
  const locale = find('.locale');
  const setMenu = open => menu.setAttribute('aria-expanded', String(open));
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('click', e => {
    if (!locale.contains(e.target)) locale.open = false;
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (locale.open) {
      locale.open = false;
      locale.querySelector('summary').focus();
    }
    if (menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });

  function swipe(element, move) {
    let point;
    element.addEventListener('touchstart', e => {
      point = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    element.addEventListener('touchend', e => {
      if (!point) return;
      const dx = point.clientX - e.changedTouches[0].clientX;
      const dy = point.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) move(Math.sign(dx));
      point = null;
    });
  }

  let active = 0;
  const slides = all('.slide'), ticks = all('[data-slide]'), shots = all('.shots');
  function showSlide(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== active;
      ticks[i].setAttribute('aria-pressed',String(i===active));
      shots[i].classList.toggle('off',i !== active);
    });
  }
  ticks.forEach((button,i) => button.addEventListener('click', () => showSlide(i)));
  all('[data-turn]').forEach(button => button.addEventListener('click', () => showSlide(active + Number(button.dataset.turn))));
  find('.controls').hidden = false;
  swipe(find('.feature'), step => showSlide(active + step));

  const cards = all('.project');
  const filters = all('[data-filter]');
  function filterBy(value) {
    cards.forEach(card => card.hidden = value !== 'all' && card.dataset.type !== value);
    filters.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === value)));
  }
  filters.forEach(button => button.addEventListener('click', () => filterBy(button.dataset.filter)));
  find('.filters').hidden = false;
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (cards.includes(target) && target.hidden) {
      filterBy('all');
      target.scrollIntoView();
    }
  });

  const dialog = find('#viewer');
  if (typeof dialog.showModal !== 'function') return;
  const screen = find('.screen');
  const caption = find('#caption');
  const thumbs = find('.thumbs');
  let photos = [], photoIndex = 0;
  function showPhoto(step) {
    photoIndex = (photoIndex + step + photos.length) % photos.length;
    const photo = screen.querySelector('img');
    photo.src = photos[photoIndex];
    const count = `${photoIndex + 1} / ${photos.length}`;
    find('.paging output').textContent = count;
    photo.alt = caption.textContent + ' ' + count;
    for (const [i,button] of Array.from(thumbs.children).entries()) {
      button.setAttribute('aria-pressed',String(i===photoIndex));
    }
  }

  function openViewer(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const link = e.currentTarget;
    const data = link.dataset;
    const view = data.preview || (data.gallery ? 'gallery' : 'video');
    e.preventDefault();
    caption.textContent = data.title || link.getAttribute('aria-label');
    dialog.dataset.view = view;
    if (view === 'gallery') {
      photos = document.getElementById(data.gallery).dataset.pictures.split(' ');
      dialog.classList.toggle('landscape', data.gallery === 'drone-harvest');
      thumbs.replaceChildren(...photos.map((src,i) => {
        const button = document.createElement('button');
        const image = new Image();
        image.src = src;
        image.alt = caption.textContent + ' ' + (i+1);
        button.append(image);
        button.addEventListener('click', () => showPhoto(i - photoIndex));
        return button;
      }));
      screen.replaceChildren(new Image());
      photoIndex = 0;
      showPhoto(0);
    } else if (view === 'video') {
      const player = document.createElement('video');
      player.controls = player.playsInline = true;
      player.src = link.href;
      screen.replaceChildren(player);
      player.play().catch(() => { /* Keep native controls if autoplay is blocked. */ });
    } else {
      const frame = document.createElement('iframe');
      frame.title = data.title;
      frame.src = link.href;
      screen.replaceChildren(frame);
    }
    dialog.showModal();
  }
  all('[data-video],[data-preview],[data-gallery]').forEach(link => link.addEventListener('click',openViewer));
  all('[data-page]').forEach(button => button.addEventListener('click', () => showPhoto(Number(button.dataset.page))));
  document.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const step = {ArrowLeft:-1, ArrowRight:1}[e.key];
    if (!step) return;
    if (dialog.open) {
      if (dialog.dataset.view === 'gallery') showPhoto(step);
    } else if (find('.feature').contains(e.target)) {
      showSlide(active + step);
      ticks[active].focus({preventScroll:true});
    }
  });
  swipe(screen, step => { if (dialog.dataset.view === 'gallery') showPhoto(step); });
  find('.bar button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    screen.querySelector('video')?.pause();
    screen.replaceChildren();
    thumbs.replaceChildren();
    dialog.classList.remove('landscape');
  });
  window.addEventListener('message', e => {
    if ((e.origin === location.origin || (location.protocol === 'file:' && e.origin === 'null')) && e.data === 'close-preview' &&
        e.source === screen.querySelector('iframe')?.contentWindow) dialog.close();
  });
})();
