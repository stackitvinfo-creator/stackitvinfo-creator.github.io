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
  assert.doesNotMatch(page,/data-preview="(?:game|arena)"|\/(arena|deep-dive)\//);
  const previews=[...page.matchAll(/data-preview="app"[^>]+href="([^"]+)"/g)];
  assert.equal(previews.length,2);
  for (const [,url] of previews) assert.equal(url,`${lang === 'de' ? './' : '../'}purerecord/index.html?lang=${lang}`);
  for (const [id,clip] of [['katzenhai','katzenhai-0.1.20'],['drone-harvest','drone-harvest']]) {
    assert.equal(page.split('data-release="'+id+'"').length,3);
    assert.equal(page.split('/media/'+clip+'.mp4"').length,3);
  }
  const copy = JSON.parse(read('source/'+lang+'.json'));
  for (const update of updates) {
    assert.ok(copy.news[update.id]?.title && copy.news[update.id]?.body, update.id+' missing in '+lang);
    assert.ok(page.includes(`id="${update.id}"`) && page.includes(copy.news[update.id].title), 'Missing update in '+file);
    const url = update.video+'.mp4'+(update.start?'#t='+update.start:'');
    assert.ok(page.includes('/media/'+url+'"'), 'Missing clip in '+file);
    assert.ok(['katzenhai','drone-harvest'].includes(update.game));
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
for (const file of ['style.css','purerecord/preview.css']) {
  for(const [,ref] of read(file).matchAll(/url\(["']?([^)"']+)/g)) checkFile(ref,file);
}
console.log(`Checked ${pages.length} languages and ${checked.size} local files.`);
