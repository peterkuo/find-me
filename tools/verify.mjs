import './history.test.mjs';
import { homeFiles } from './home.mjs';
import './finder.test.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('a focused field stays visible when both viewports shrink together', () => {
  const view = Object.assign(new EventTarget(), {height:200,scale:1,offsetTop:0});
  let scrolled=0;
  const window = Object.assign(new EventTarget(), {visualViewport:view,scrollBy:(_,dy)=>{scrolled+=dy}});
  const field = Object.assign(new EventTarget(), {closest:()=>field,
    getBoundingClientRect:()=>({top:273-scrolled,bottom:317-scrolled,height:44})});
  const style = {};
  let editing;
  const document = {activeElement:field,documentElement:{style},body:{style:{},
    toggleAttribute(name,value){assert.equal(name,'data-editing');editing=value;}
  }};
  const source = read('app.js').match(/if \(window\.visualViewport\) \{[\s\S]*?\n\}/g).find(s=>s.includes('fitInput'));
  runInNewContext(source,{window,document,innerHeight:200,message:field,el:()=>field,
    requestAnimationFrame:fn=>fn(),cancelAnimationFrame(){}});
  window.dispatchEvent(new Event('resize'));
  assert.equal(field.getBoundingClientRect().bottom,192);
  assert.equal(editing,true);
  assert.equal(style.paddingBottom,'');
  view.height=150;
  view.dispatchEvent(new Event('resize'));
  assert.equal(field.getBoundingClientRect().bottom,142);
  assert.equal(style.paddingBottom,'50px');
  view.offsetTop=100;
  view.dispatchEvent(new Event('scroll'));
  assert.equal(field.getBoundingClientRect().top,108);
  view.scale=1.25;
  view.height=90;
  view.dispatchEvent(new Event('resize'));
  assert.ok(field.getBoundingClientRect().bottom<=182);
  const down=new Event('pointerdown',{cancelable:true});
  field.dispatchEvent(down);
  assert.equal(down.defaultPrevented,true);
  document.activeElement=null;
  field.dispatchEvent(new Event('blur'));
  assert.equal(style.paddingBottom,'');
  assert.equal(editing,false);
});

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-(?:text|placeholder)="([^"]+)"/g)) assert.ok(t[field],field);
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  assert.doesNotMatch(html, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('public links, language alternates and sitemap use the confirmed Pages path', () => {
  const base = 'https://peterkuo.github.io/find-me/';
  const html = read('index.html');
  const langs = Object.keys(messages);
  const expected = [base,...langs.map(code=>base+'?lang='+code)];
  assert.ok(html.includes('rel="canonical" href="'+base+'"'));
  const links = [...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)];
  assert.deepEqual(links.map(m=>m[1]),['x-default',...langs]);
  assert.deepEqual(links.map(m=>m[2]),expected);
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),expected);
  const { pointText,readPoint } = createRequire(import.meta.url)('../finder.js');
  const sample = {latitude:25.033,longitude:121.5654,accuracy:5,time:1797588727000};
  const link = pointText(sample,base+'?lang=ja');
  assert.equal(link,base+'#p=25.033000,121.565400,5,1797588727');
  assert.deepEqual(readPoint(new URL(link).hash),sample);
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('Help offers manual installation only on the hosted page', () => {
  const page = read('index.html');
  const offline = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.equal(messages['zh-TW'].checkUpdate, '檢查更新並安裝');
  assert.match(offline, /data-text="fixedVersion"/);
  assert.doesNotMatch(offline, /id="update"|serviceWorker/);
});

test('all localized install files match the directory and are cached', () => {
  const worker = read('sw.js');
  for (const [file, contents] of Object.entries(homeFiles())) {
    assert.equal(read(file), contents, file);
    assert.ok(worker.includes("'./" + file + "'"), file);
  }
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/find-me/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/find-me/');
    assert.equal(u.searchParams.get('t'),'find-me');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///find-me/index.html','http://localhost/find-me/',
    'https://example.org/find-me/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('R2 baseline: unique DOM ids, design tokens, Open Graph, R053 share, crash guard and safe storage', () => {
  const html = read('index.html');
  const css = read('style.css');
  const app = read('app.js');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate DOM id detected');
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min:']) {
    assert.ok(css.includes(token), 'Missing CSS token ' + token);
  }
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /property="og:type"\s+content="website"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="shareApp"[\s\S]*?<\/dialog>/);
  assert.match(html, /id="crashGuard"/);
  assert.match(read('offline.html'), /id="shareApp"/);
  assert.match(app, /addEventListener\('error'/);
  assert.match(app, /addEventListener\('unhandledrejection'/);
  assert.match(app, /storageSchemaVersion\s*=\s*1/);

  // Verify storage wrapper migrates legacy strings and degrades safely on broken JSON.
  const store = new Map();
  const storageApi = {
    getItem: k => store.has(k) ? store.get(k) : null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const helperCode = app.slice(app.indexOf('const storageKey ='), app.indexOf('let toastTimer'));
  const { readStoredLanguage, writeStoredLanguage } = runInNewContext(
    helperCode + '\n({ readStoredLanguage, writeStoredLanguage })',
    { localStorage: storageApi, el: () => ({}), document: { getElementById: () => ({}) }, matchLanguage: createRequire(import.meta.url)('../locales.js').matchLanguage }
  );
  store.set('webFindMe.language', '{broken-json');
  assert.equal(readStoredLanguage(), undefined);
  store.set('webFindMe.language', JSON.stringify({ schemaVersion: 1, language: 123 }));
  assert.equal(readStoredLanguage(), undefined);
  store.set('webFindMe.language', 'zh-TW');
  assert.equal(readStoredLanguage(), 'zh-TW');
  assert.deepEqual(JSON.parse(store.get('webFindMe.language')), { schemaVersion: 1, language: 'zh-TW' });
  writeStoredLanguage('ja');
  assert.deepEqual(JSON.parse(store.get('webFindMe.language')), { schemaVersion: 1, language: 'ja' });
  writeStoredLanguage(undefined);
  assert.equal(store.has('webFindMe.language'), false);
});
