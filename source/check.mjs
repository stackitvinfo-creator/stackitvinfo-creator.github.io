import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import '../releases.js';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8').replace(/\r\n/g,'\n');
const languages = ['de','en','fr','it','pl','ru'];
const pages = languages.map(code => code === 'de' ? 'index.html' : code+'/index.html');
const checked = new Set();
const updates = JSON.parse(read('source/updates.json'));
assert.equal(new Set(updates.map(item => item.id)).size, updates.length, 'Duplicate update ID');

function checkFile(ref, file) {
  if (/^(https:|#)/.test(ref)) return;
  const target = new URL(ref,new URL(file,root));
  assert.ok(target.href.startsWith(root.href),`${file}: ${ref}`);
  assert.ok(statSync(target).isFile(), `${file}: ${ref}`);
  checked.add(target.pathname);
}

for (const [i,file] of pages.entries()) {
  const page = read(file);
  const lang = languages[i];
  assert.ok(page.includes(`<html lang="${lang}">`));
  assert.doesNotMatch(page,/undefined|\[object Object\]/);
  assert.equal(page.match(/rel="alternate"/g).length,languages.length);
  const copy = JSON.parse(read('source/'+lang+'.json'));
  assert.doesNotMatch(page,/data-preview="arena"|\/arena\//);
  const prefix = lang === 'de' ? './' : '../';
  const previews = [...page.matchAll(/data-preview="([^"]+)" data-title="([^"]+)" href="([^"]+)"/g)];
  assert.equal(previews.length,4);
  for (const [type,title,folder] of [['game','Katzenhai · Deep Dive','deep-dive'],['app','PureRecord','purerecord']]) {
    const links = previews.filter(match => match[1] === type);
    assert.equal(links.length,2);
    for (const [, ,label,url] of links) {
      assert.equal(label,title);
      assert.equal(url,`${prefix}${folder}/index.html?lang=${lang}`);
    }
  }
  const hero = page.match(/<article class="slide katzenhai"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  const card = page.match(/<article id="katzenhai"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  for (const part of [hero,card]) {
    assert.ok(part?.includes('data-preview="game"') && part.includes(copy.play), 'Missing Deep Dive link in '+file);
  }
  assert.ok(hero.includes('/media/katzenhai-0.1.20.mp4"') && card.includes('data-release="katzenhai"'));
  assert.equal(page.split('data-release="drone-harvest"').length,3);
  assert.equal(page.split('/media/drone-harvest.mp4"').length,3);
  for (const update of updates) {
    assert.ok(copy.news[update.id]?.title && copy.news[update.id]?.body, update.id+' missing in '+lang);
    assert.ok(page.includes(`id="${update.id}"`) && page.includes(copy.news[update.id].title), 'Missing update in '+file);
    assert.ok(['katzenhai','drone-harvest'].includes(update.game));
    if (update.screens) {
      const item = copy.news[update.id];
      assert.equal(update.screens.length,2);
      assert.ok(item.path && page.includes(item.path) && page.includes(item.more));
      assert.ok(page.includes(`data-gallery="${update.id}"`) && page.includes(`data-pictures="${update.screens.map(name=>prefix+'media/'+name).join(' ')}"`));
      if (updates.find(entry => entry.game === update.game) === update && item.introLink) {
        assert.ok(hero.includes(`href="#${update.id}"`) && hero.includes(item.introLink));
      }
    } else {
      const url = update.video+'.mp4'+(update.start?'#t='+update.start:'');
      assert.ok(page.includes('/media/'+url+'"'), 'Missing clip in '+file);
    }
  }
  assert.ok(page.includes('class="release viewer-store" href="'+globalThis.releases.purerecord.url+'"'));
  for (const [id,target] of Object.entries(globalThis.releases)) {
    assert.ok(page.includes(`href="${target.url}" target="_blank" rel="noopener" data-release="${id}"`),`Rebuild ${file} after editing releases.js`);
    assert.equal(new URL(target.url).hostname,target.store?'play.google.com':'docs.google.com');
  }
  for(const [,photos] of page.matchAll(/data-pictures="([^"]+)"/g)){
    for(const src of photos.split(' ')) checkFile(src,file);
  }
  for(const [,id] of page.matchAll(/href="#([^"]+)"/g)){
    assert.ok(page.includes(`id="${id}"`), `${file}: #${id}`);
  }
}
for (const file of [...pages,'deep-dive/index.html','arena/index.html','purerecord/index.html']) {
  for(const [,ref] of read(file).matchAll(/(?:href|src)="([^"]+)"/g)) checkFile(ref,file);
}
for (const file of ['style.css','purerecord/preview.css','deep-dive/dive.css']) {
  for(const [,ref] of read(file).matchAll(/url\(["']?([^)"']+)/g)) checkFile(ref,file);
}
const game = read('deep-dive/dive.js');
for (const asset of ['dive.css','dive.js','main.js','main.pck','main.wasm','main.audio.worklet.js','main.audio.position.worklet.js','godot-license.txt']) {
  checkFile(asset,'deep-dive/index.html');
  if (asset.endsWith('.pck') || asset.endsWith('.wasm')) {
    const size = statSync(new URL('deep-dive/'+asset,root)).size;
    assert.ok(size > 0 && game.includes(`'${asset}':${size}`), 'Update download size for '+asset);
  }
}
console.log(`Checked ${pages.length} languages and ${checked.size} local files.`);
