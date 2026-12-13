import { readFileSync, writeFileSync } from 'node:fs';
import { icon } from './icons.mjs';
import { harbor } from './scene.mjs';
import '../releases.js';

const locales = {de:'Deutsch', en:'English', fr:'Français', it:'Italiano', pl:'Polski', ru:'Русский'};
const base = 'https://stackitvinfo-creator.github.io';
const path = lang => lang === 'de' ? '/' : `/${lang}/`;
const ids = ['katzenhai','drone-harvest','purerecord'];
const names = ['Katzenhai','Drone Harvest','PureRecord'];
const social = 'https://x.com/Stacki91';
const updates = JSON.parse(readFileSync(new URL('./updates.json',import.meta.url),'utf8'));
const mark = `<span aria-hidden="true" class="record-mark"><i></i></span>`;
const logo = `<a class="brand" href="#start"><img src="/media/mk-forge-games.webp" alt="MK Forge Games" width="640" height="360"></a>`;

function render(lang, t) {
  const root = lang === 'de' ? './' : '../';
  const ui = ['de','en','fr','it'].includes(lang) ? lang : 'en';
  const screens = ['home','timeline','audio','transitions','mixer','export'].map(name=>`/purerecord/images/${ui}-${name}.webp`);
  const pictures = ids.map((id,i)=>i===2 ? screens : [1,2,3,4].map(n=>`/media/${id}-${n}.webp`));
  const genre=[t.khGenre,t.dhGenre,t.prGenre];
  const intro=[t.kh,t.dh,t.pr];
  const phones=`<span class="phones" aria-hidden="true"><img src="${screens[1]}" alt="" width="720" height="1440"><img src="${screens[0]}" alt="" width="720" height="1440"></span>`;
  const visual=[
    harbor,
    '<img class="cabin" src="/media/drone-harvest-cabin.webp" width="1672" height="941" alt="" loading="lazy">',
    phones
  ];
  const covers=[
    `<span class="ocean"><img class="fish" src="/media/katzenhai/goldfisch.webp" alt=""><img class="lamp" src="/media/katzenhai/lampi-an-froh.webp" alt=""><img class="small-fish" src="/media/katzenhai/streifling.webp" alt=""></span>`,
    '<img class="steppe" src="/media/drone-harvest-steppe.webp" alt="" width="1600" height="534">',
    phones + mark
  ];
  const titles=['Katzenhai','<img src="/media/drone-harvest-logo.webp" loading="lazy" alt="Drone Harvest">',mark+'PureRecord'];
  function release(i,cls=''){
    const target=globalThis.releases[ids[i]];
    return `<a class="release ${cls}" href="${target.url}" target="_blank" rel="noopener" data-release="${ids[i]}"><span>${target.store?t.store:t.test}</span>${icon('external')}</a>`;
  }
  function primary(i, cls) {
    if (i === 0) return `<a class="${cls}" data-preview="game" data-title="Katzenhai · Deep Dive" href="${root}deep-dive/index.html?lang=${lang}">${icon('play')}${t.play}</a>`;
    if (i !== 2) return trailer(i,cls);
    return `<a class="${cls}" data-preview="app" data-title="PureRecord" href="${root}purerecord/index.html?lang=${lang}">${icon('apps')}${t.preview}</a>`;
  }
  function trailer(i,cls) {
    const label=i===2?t.editor:t.video;
    const file=i===0?'katzenhai-0.1.20':ids[i];
    return `<a class="${cls}" data-video data-title="${names[i]} · ${i===2?t.editor:'Trailer'}" href="/media/${file}.mp4">${icon(i===1?'play':'film')}${label}</a>`;
  }
  function gallery(i,cls) {
    return `<a class="${cls}" href="${pictures[i][0]}" data-gallery="${ids[i]}" aria-label="${names[i]} · ${t.gallery}">${icon('gallery')}${t.gallery}</a>`;
  }
  function directions(type){
    return ['previous','next'].map(key=>`<button class="circle" type="button" aria-label="${t[key]}" data-${type}="${key==='next'?1:-1}">${icon(key)}</button>`).join('');
  }
  function kicker(id,i) {
    const latest = updates.find(update => update.game === id);
    const link = latest && t.news[latest.id].introLink;
    if (link) return `<a class="kicker news-link" href="#${latest.id}">${icon('games')}Android<span></span>${link}${icon('down')}</a>`;
    return `<p class="kicker">${icon(i===2?'apps':'games')}${genre[i]}<span></span>Android</p>`;
  }
  const slides = ids.map((id,i)=>`
    <article class="slide ${id}" aria-label="${names[i]}"${i?' hidden':''}>
      <div class="scene">${visual[i]}</div>
      <div class="wrap pitch">
        ${kicker(id,i)}
        <h2>${titles[i]}</h2>
        <p class="intro">${intro[i]}</p>
        <div class="actions">${primary(i,'btn primary')}${i===1?release(i,'btn secondary'):trailer(i,'btn secondary')}</div>
      </div>
    </article>`).join('');
  const cards = ids.map((id,i)=>`
      <article id="${id}" class="project" data-type="${i===2?'apps':'games'}" data-pictures="${pictures[i].join(' ')}">
        <a class="cover" href="${pictures[i][0]}" data-gallery="${id}" aria-label="${names[i]} · ${t.gallery}">
          ${covers[i]}
          <span class="count">${icon('gallery')} ${pictures[i].length}</span>
        </a>
        <div class="copy">
          <h3>${names[i]}</h3>
          <p>${genre[i]} · Android</p>
          <div class="links">${primary(i,'play-link')}${release(i)}</div>
        </div>
      </article>`).join('');
  const news = updates.map(update => {
    const item = t.news[update.id];
    const name = names[ids.indexOf(update.game)];
    const date = new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(update.date));
    const time = `<time datetime="${update.date}">${date}</time>`;
    const video = update.video && `/media/${update.video}.mp4${update.start ? '#t='+update.start : ''}`;
    if (update.art || update.screens) {
      const photos = update.screens?.map(file => '/media/'+file);
      const media = photos ? `
        <a class="update-art stills" data-gallery="${update.id}" data-title="${name} · ${t.gallery}" href="${photos[0]}">
          <div>${photos.map(src=>`<img loading="lazy" alt="" src="${src}">`).join('')}</div>
          <span>${icon('gallery')}${t.gallery}</span>
        </a>` : `
        <a class="update-art" data-video data-title="${name} · ${item.title}" href="${video}">
          <div>${update.art.map(src=>`<img loading="lazy" alt="" src="/media/${src}.webp">`).join('')}</div>
          <span>${icon('play')}${item.watch}</span>
        </a>`;
      return `
      <article class="highlight" id="${update.id}"${photos ? ` data-pictures="${photos.join(' ')}"` : ''}>
        <div class="update-copy">
          <div class="byline"><span>${name} · Android ${update.version}</span>${time}</div>
          <h3>${item.title}</h3>
          <p>${item.body}</p>
        </div>${media}
        <div class="update-actions">
          <details>
            <summary>${item.more}${icon('down')}</summary>
            ${item.path ? `<p class="settings-path">${item.path}</p>` : `<ul>${item.notes.map(note=>`<li>${note}</li>`).join('')}</ul>`}
          </details>
        </div>
      </article>`;
    }
    return `
      <article class="update" id="${update.id}">
        <a class="clip" data-video href="${video}" data-title="${t.archive} · ${item.title}" aria-label="${item.watch}">
          <img loading="lazy" alt="" src="/media/${update.poster}.webp">
          <span>${icon('play')} ${update.duration}</span>
        </a>
        <div><small>${name} · ${time}</small>
        <h3>${item.title}</h3><p>${item.body}</p>
        <a href="${social}/status/${update.post}" target="_blank" rel="noopener">${item.link} ${icon('external')}</a></div>
      </article>`;
  }).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.title}</title>
  <meta name="description" content="${t.meta}">
  <link rel="canonical" href="${base+path(lang)}">
  ${Object.keys(locales).map(l=>`<link rel="alternate" hreflang="${l}" href="${base+path(l)}">`).join('\n  ')}
  <meta name="theme-color" content="#090e16">
  <meta property="og:title" content="MK Forge Games">
  <meta property="og:description" content="${t.meta}">
  <meta property="og:image" content="${base}/media/katzenhai-2.webp">
  <link rel="icon" href="/media/katzenhai/lampi-an-froh.webp">
  <link rel="stylesheet" href="/style.css?v=4">
  <script defer src="/releases.js"></script>
  <script defer src="/site.js?v=3"></script>
</head>
<body id="start" data-store="${t.store}" data-test="${t.test}">
<header>
  <div class="wrap top">
    ${logo}
    <nav id="nav" aria-label="${t.nav}">
      <a href="#start" aria-current="location">${t.home}</a>
      <a href="#projekte">${t.projects}</a>
      <a href="#updates">${t.shortNews}</a>
      <a href="#studio">${t.about}</a>
    </nav>
    <div class="tools">
      <a class="social" aria-label="MK Forge Games · X" href="${social}" target="_blank" rel="noopener">${icon('x')}</a>
      <details class="locale">
        <summary aria-label="${t.lang}">${icon('globe')}${lang.toUpperCase()} ${icon('down')}</summary>
        <ul>${Object.entries(locales).map(([l,name])=>`<li><a href="${root}${path(l).slice(1)}index.html" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${name}</a></li>`).join('')}</ul>
      </details>
      <button id="menu" aria-label="${t.nav}" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button>
    </div>
  </div>
</header>
<main>
  <h1 class="sr">MK Forge Games · ${t.projects}</h1>
  <section class="feature" aria-label="${t.focus}">
    <div aria-live="polite">${slides}
    </div>
    <div class="wrap reel">
      <div class="controls" hidden>
        ${directions('turn')}
        <div class="ticks">${names.map((n,i)=>`<button type="button" data-slide="${i}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}</div>
      </div>
      ${ids.map((_,i)=>gallery(i,'shots'+(i?' off':''))).join('')}
    </div>
  </section>
  <section class="wrap shelf" id="projekte" aria-labelledby="catalog">
    <div class="section-head">
      <h2 id="catalog">${t.projects}</h2>
      <div class="filters" role="group" aria-labelledby="catalog" hidden>
        ${['all','games','apps'].map(k=>`<button type="button" data-filter="${k}" aria-pressed="${k==='all'}">${k==='all'?'':icon(k)}${t[k]}</button>`).join('')}
      </div>
    </div>
    <div class="grid">${cards}
    </div>
  </section>
  <section class="wrap news" id="updates" aria-labelledby="posts">
    <h2 id="posts">${t.press}</h2>
    <div class="news-grid">${news}
    </div>
  </section>
  <section id="studio">
    <div class="wrap">
      <h2>MK Forge Games</h2><p>${t.studio}</p>
      <a href="${social}" target="_blank" rel="noopener">${icon('x')} @Stacki91 ${icon('external')}</a>
    </div>
  </section>
</main>
<footer class="wrap">
  ${logo}
  <div class="privacy"><span>${t.privacy}</span>${ids.map((id,i)=>`<a href="${base}/${id}-datenschutz/">${names[i]}</a>`).join('')}</div>
  <a href="#start">${t.back}${icon('up')}</a>
</footer>
<dialog id="viewer" aria-labelledby="caption">
  <div class="bar"><h2 id="caption"></h2>${release(2,'viewer-store')}<button class="circle" autofocus aria-label="${t.close}">${icon('close')}</button></div>
  <div class="screen"></div>
  <div class="paging">${directions('page')}<div class="thumbs"></div><output></output></div>
</dialog>
</body>
</html>
`;
}

for(const locale of Object.keys(locales)){
  const content = JSON.parse(readFileSync(new URL(`./${locale}.json`, import.meta.url),'utf8'));
  // Keep the published pages usable from a local checkout, even without a web server.
  const root = locale === 'de' ? './' : '../';
  const html = render(locale,content)
    .replace(/([" ])\/(?=media\/|purerecord\/|fonts\/|style\.css|site\.js|releases\.js)/g, '$1'+root);
  writeFileSync(new URL(`..${path(locale)}index.html`, import.meta.url), html);
}
