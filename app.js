'use strict';

const el = id => document.getElementById(id);
const show = (id, visible) => { el(id).toggleAttribute('hidden',!visible); };
const storageKey = 'webFindMe.language';
const storageSchemaVersion = 1;
const appShareUrl = 'https://peterkuo.github.io/find-me/';
const language = el('language');

function readStoredLanguage() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    if (raw.trim().startsWith('{')) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (parsed.schemaVersion === storageSchemaVersion && typeof parsed.language === 'string') {
        return matchLanguage(parsed.language);
      }
      if (typeof parsed.language === 'string') return matchLanguage(parsed.language);
      return;
    }
    const legacy = matchLanguage(raw);
    if (legacy) {
      try { localStorage.setItem(storageKey, JSON.stringify({ schemaVersion: storageSchemaVersion, language: legacy })); } catch {}
    }
    return legacy;
  } catch {
    return;
  }
}

function writeStoredLanguage(code) {
  try {
    if (code) localStorage.setItem(storageKey, JSON.stringify({ schemaVersion: storageSchemaVersion, language: code }));
    else localStorage.removeItem(storageKey);
  } catch {}
}

let toastTimer, helpToastTimer, toastExpire;
function hideToast() {
  clearTimeout(toastTimer);
  toastExpire = null;
  const node = el('toast');
  if (!node) return;
  delete node.dataset.open;
  delete node.dataset.interactive;
  show('toastAction', false);
  el('toastAction').onclick = null;
  show('toast', false);
}
function showToast(text, inHelp = false, options = null) {
  if (inHelp) {
    const node = el('helpToast');
    if (!node) return;
    clearTimeout(helpToastTimer);
    node.textContent = text;
    show('helpToast', true);
    node.dataset.open = '';
    helpToastTimer = setTimeout(() => {
      delete node.dataset.open;
      show('helpToast', false);
    }, 1800);
    return;
  }
  const node = el('toast');
  if (!node) return;
  clearTimeout(toastTimer);
  if (toastExpire) {
    const prevExpire = toastExpire;
    toastExpire = null;
    prevExpire();
  }
  const textNode = el('toastText');
  if (textNode) textNode.textContent = text;
  else node.textContent = text;
  const actionBtn = el('toastAction');
  const hasAction = Boolean(options?.actionLabel && options?.onAction && actionBtn);
  if (hasAction) {
    actionBtn.textContent = options.actionLabel;
    actionBtn.onclick = () => {
      const fn = options.onAction;
      toastExpire = null;
      hideToast();
      fn();
    };
    show('toastAction', true);
    node.dataset.interactive = '';
    toastExpire = options.onExpire || null;
  } else {
    if (actionBtn) {
      actionBtn.onclick = null;
      show('toastAction', false);
    }
    delete node.dataset.interactive;
    toastExpire = null;
  }
  show('toast', true);
  node.dataset.open = '';
  toastTimer = setTimeout(() => {
    const expire = toastExpire;
    hideToast();
    if (expire) expire();
  }, options?.duration || 1800);
}

function showCrashGuard() {
  try { show('crashGuard', true); } catch {}
}
window.addEventListener('error', () => showCrashGuard());
window.addEventListener('unhandledrejection', event => {
  if (event?.reason?.name === 'AbortError') return;
  showCrashGuard();
});

// Safari can pan the visual viewport after its keyboard resize. Leave manual
// document scrolling alone and refit only when the visible frame changes.
if (window.visualViewport) {
  const view = window.visualViewport;
  const fields = [...new Set([el('input'), el('pickInput'), el('pickName'), el('sentName')].filter(Boolean))];
  let frame, offset = view.offsetTop;
  function fitInput() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const active = fields.includes(document.activeElement) ? document.activeElement : null;
      const editing = Boolean(active);
      document.body.toggleAttribute('data-editing',editing);
      const covered = editing ? innerHeight - view.height : 0;
      document.documentElement.style.paddingBottom = covered > 1 ? covered + 'px' : '';
      document.body.style.minHeight = covered > 1 ? view.height + 'px' : '';
      // A keyboard can also resize both viewports. No spacer is needed
      // then, but the focused field can still be outside the visible area.
      if (!active) return;
      const box = (active.closest?.('form') || active).getBoundingClientRect();
      const error = el('status');
      const end = error.textContent ? error.getBoundingClientRect().bottom : box.bottom;
      const area = end-box.top+16 <= view.height ? {top:box.top,bottom:end}
        : box.height + 16 <= view.height ? box : active.getBoundingClientRect();
      const top = view.offsetTop + 8, bottom = view.offsetTop + view.height - 8;
      if (area.bottom > bottom) window.scrollBy(0, area.bottom - bottom);
      else if (area.top < top) window.scrollBy(0, area.top - top);
    });
  }
  for (const field of fields) {
    field.addEventListener('focus', fitInput);
    field.addEventListener('blur', fitInput);
    field.addEventListener('input', fitInput);
  }
  // Keep the keyboard and button in place until the tap becomes a click.
  for (const button of [...new Set([el('submitPoint'),el('createPoint'),el('back')].filter(Boolean))]) {
    button.addEventListener('pointerdown',event=>{
      if (fields.includes(document.activeElement)) event.preventDefault();
    });
  }
  for (const form of [...new Set([el('paste'),el('pickForm')].filter(Boolean))]) {
    form.addEventListener('submit',fitInput);
  }
  window.addEventListener('resize', fitInput);
  view.addEventListener('resize', fitInput);
  view.addEventListener('scroll',()=>{
    if (offset !== view.offsetTop && fields.includes(document.activeElement)) fitInput();
    offset = view.offsetTop;
  });
}

const dialog = document.querySelector('dialog');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
choice ||= readStoredLanguage();
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

const video = el('preview');
let stream, frameTimer, startupTimer;
let t, mode = 'home', note = '', target, lastTarget = null, fix, payload = '', watch, timer, heading = null;
let session = 0, rotation = 0, pointer = 0;
let compassState = 'idle', compassTimer, compassRun = 0;
let editingSentName = false, autoFilledPickName = '';

function clearInputHints() {
  for (const id of ['pickHint', 'pasteHint']) {
    const hint = el(id);
    if (!hint) continue;
    hint.textContent = '';
    delete hint.dataset.state;
    show(id, false);
  }
  autoFilledPickName = '';
}

function updateInputHint(inputId, hintId, autoFillName = false) {
  const input = el(inputId);
  const hint = el(hintId);
  if (!input || !hint) return;
  const raw = input.value.trim();
  if (!raw) {
    hint.textContent = '';
    delete hint.dataset.state;
    show(hintId, false);
    if (autoFillName && autoFilledPickName && el('pickName')?.value === autoFilledPickName) {
      el('pickName').value = '';
      autoFilledPickName = '';
    }
    return;
  }
  const parsed = readPoint(raw);
  if (parsed) {
    const coordsText = [parsed.latitude, parsed.longitude].map(n => n.toFixed(6)).join(', ');
    hint.textContent = '✓ ' + (parsed.name ? parsed.name + ' (' + coordsText + ')' : coordsText);
    hint.dataset.state = 'ok';
    show(hintId, true);
    if (autoFillName && parsed.name) {
      const nameInput = el('pickName');
      if (nameInput && (!nameInput.value.trim() || nameInput.value === autoFilledPickName)) {
        nameInput.value = parsed.name;
        autoFilledPickName = parsed.name;
      }
    }
    if (note === 'invalid' || note === 'shortUrl') {
      note = '';
      el('status').textContent = '';
    }
  } else if (isShortMapUrl(raw)) {
    hint.textContent = t.shortUrl;
    hint.dataset.state = 'warn';
    show(hintId, true);
    if (note === 'invalid' || note === 'shortUrl') {
      note = '';
      el('status').textContent = '';
    }
  } else {
    hint.textContent = '';
    delete hint.dataset.state;
    show(hintId, false);
  }
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  t = messages[code];
  document.documentElement.lang = code;
  updateInstallName(code);
  if (el('brandName')) el('brandName').textContent = (typeof homeNames !== 'undefined' && homeNames[code]) || 'Meetup compass';
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language','help','close']) el(id).setAttribute('aria-label',t[id]);
  el('qr').setAttribute('aria-label',t.send + ' QR');
  el('submitPoint').setAttribute('aria-label',t.start);
  el('submitPoint').title = t.start;
  el('manual').setAttribute('aria-label',t.copy);
  el('pickName').setAttribute('aria-label',t.namePlaceholder);
  el('sentName').setAttribute('aria-label',t.namePlaceholder);
  el('crashClose').setAttribute('aria-label',t.close);
  el('shareAppFallback').setAttribute('aria-label',t.shareApp);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of document.querySelectorAll('[data-placeholder]')) node.placeholder = t[node.dataset.placeholder];
  updateInputHint('pickInput', 'pickHint', false);
  updateInputHint('input', 'pasteHint', false);
  render();
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  writeStoredLanguage(choice);
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  try { history.replaceState(null,'',url); } catch {}
  translate();
};
window.addEventListener('languagechange',()=>{ if (!choice) translate(); });
el('help').onclick = () => {
  if (mode === 'scanning') closeScanner();
  show('shareAppFallback', false);
  dialog.showModal();
};
el('shareApp').onclick = async () => {
  show('shareAppFallback', false);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: document.title, url: appShareUrl });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(appShareUrl);
    showToast(t.shareAppCopied, true);
  } catch {
    const fallback = el('shareAppFallback');
    fallback.value = appShareUrl;
    show('shareAppFallback', true);
    fallback.select();
    showToast(t.shareAppManual, true);
  }
};
el('crashReset').onclick = () => {
  writeStoredLanguage(null);
  show('crashGuard', false);
  location.reload();
};
el('crashReload').onclick = () => location.reload();
el('crashClose').onclick = () => show('crashGuard', false);

function engrave() {
  const ns = 'http://www.w3.org/2000/svg';
  function draw(parent, name, attrs, text = '') {
    const node = document.createElementNS(ns, name);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    node.textContent = text;
    el(parent).append(node);
  }
  for (let i=0; i<360; i+=2) {
    const major = i%30 === 0, mid = i%10 === 0;
    draw('ticks','path',{d:'M0 -164v'+(major ? 16 : mid ? 10 : 5),
      transform:'rotate('+i+')', stroke:mid ? '#787a72' : '#b1b1a8',
      'stroke-width': major ? 2.6 : mid ? 1.8 : 1});
    if (i%90 === 0) {
      const a = i*Math.PI/180;
      draw('scale','text',{x:132*Math.sin(a), y:-132*Math.cos(a)+8}, 'NESW'[i/90]);
    }
  }
  // Faint contour lines only at the edges of the paper.
  for (let i=0; i<30; i++) {
    const r = 60 + i*14;
    let d = '';
    for (let j=0; j<=180; j++) {
      const a = Math.PI*j/90;
      const s = r*(1+.10*Math.sin(3*a+r/160)+.06*Math.cos(5*a-r/220)+.028*Math.sin(9*a));
      d += (j?'L':'M') + (-155+s*Math.cos(a)).toFixed(1)+' '+(594+s*Math.sin(a)).toFixed(1);
    }
    draw('terrain','path',{d});
    draw('terrain','path',{d,transform:'rotate(180 500 400)'});
  }
}

function aim() {
  const active = mode === 'active' && fix;
  const route = active && course(fix,target);
  const valid = heading !== null;
  el('scale').style.visibility = valid ? 'visible' : 'hidden';
  el('needle').style.visibility = valid && active && !route.uncertain ? 'visible' : 'hidden';
  if (!valid) return;
  const north = -heading;
  rotation += wrap(north-rotation+180)-180;
  el('scale').style.transform = 'rotate('+rotation+'deg)';
  for (const label of el('scale').children) label.style.transform = 'rotate('+(-rotation)+'deg)';
  el('ticks').style.transform = 'rotate('+rotation+'deg)';
  if (!active || route.uncertain) return;
  pointer += wrap(north+route.bearing-pointer+180)-180;
  el('needle').style.transform = 'rotate('+pointer+'deg)';
}

function render() {
  const sending = mode === 'sent';
  const choosing = mode === 'chooseSend';
  const active = mode === 'active';
  const p = sending ? fix : target;
  document.body.dataset.screen = mode;
  show('home',mode==='home');
  show('chooseSend',choosing);
  show('pinMark',choosing);
  show('entry',mode==='entry');
  show('scan',mode==='entry');
  show('viewfinder',mode==='scanning');
  show('guidance',mode==='scanning');
  const compassButton = (mode==='home' || active) && heading===null;
  show('enableCompass',compassButton);
  el('enableCompass').dataset.state = compassState;
  el('enableCompass').textContent = compassState==='idle' ? t.enableCompass
    : compassState==='pending' ? '…' : t.noHeading;
  el('enableCompass').disabled = compassState==='pending';
  show('dial',mode!=='entry' && mode!=='scanning' && !choosing);
  show('qr',sending);
  show('point',mode!=='home' && mode!=='entry' && mode!=='scanning' && !choosing);
  show('actions',sending);
  show('share',typeof navigator.share === 'function');
  show('start',mode==='target');
  show('retry',mode==='error');
  show('back',mode!=='home');
  el('back').textContent = active || mode==='waiting' ? t.stop : t.back;
  const cameraError = note === 'cameraBlocked' || note === 'cameraError';
  el('guidance').textContent = mode === 'scanning' ? t[note] : '';
  el('cameraError').textContent = cameraError ? t[note] : '';
  el('status').textContent = mode === 'scanning' || cameraError ? '' : t[note] || '';
  el('title').textContent = mode==='waiting' ? t.wait
    : target ? (target.name || t.find)
    : sending ? (fix?.name || (fix?.time ? t.send : t.preset))
    : t.send;
  const showTargetName = Boolean((active && fix || mode === 'waiting') && target?.name);
  show('placeName', showTargetName);
  el('placeName').textContent = showTargetName ? target.name : '';
  el('coords').textContent = p ? [p.latitude,p.longitude].map(n=>n.toFixed(6)).join(', ') : '';
  el('stamp').textContent = p ? (p.time ? new Date(p.time).toLocaleString(document.documentElement.lang,{dateStyle:'short',timeStyle:'short'})+' · ±'+Math.ceil(p.accuracy)+' m' : p.time === 0 ? t.presetDetail : t.unknown) : '';
  el('details').textContent = sending ? (payload.startsWith('https:') ? t.private : t.portable) : target ? t.privacy : '';
  el('refresh').textContent = sending && fix && !fix.time ? t.changePoint : t.refresh;
  show('sentName', sending && editingSentName);
  show('editSentName', sending && !editingSentName);
  if (sending && !editingSentName) el('editSentName').textContent = fix?.name ? t.editPlaceName : t.addPlaceName;
  if (sending && document.activeElement !== el('sentName')) el('sentName').value = fix?.name || '';
  if (active && fix) {
    const route = course(fix,target);
    const distance = route.distance < 1000 ? Math.round(route.distance)+' m' : (route.distance/1000).toFixed(2)+' km';
    el('title').textContent = '≈ '+distance;
    el('title').dir = 'ltr';
    el('coords').textContent = '±'+route.uncertainty+' m';
    el('details').textContent = route.uncertain ? t.near : heading===null ? t.enableCompass : t.arrow;
  } else el('title').removeAttribute('dir');
  aim();
}

function stop() {
  session++;
  clearTimeout(frameTimer);
  clearTimeout(startupTimer);
  if (stream) {
    for (const track of stream.getTracks()) track.stop();
    video.srcObject = null;
    stream = null;
  }
  if (watch !== undefined) navigator.geolocation.clearWatch(watch);
  watch = undefined;
  clearTimeout(timer);
  stopCompass();
  fix = null;
  editingSentName = false;
  payload = el('manual').value = el('sentName').value = '';
  show('manual',false);
  el('qr').width = 1;
}
function enter(next, message = '') {
  mode = next;
  note = message;
  render();
}
function home() {
  stop();
  target = null;
  el('input').value = '';
  el('pickInput').value = '';
  el('pickName').value = '';
  clearInputHints();
  enter('home');
  listen(false);
}
function loadPoint(text) {
  stop();
  lastTarget = null;
  hideToast();
  target = readPoint(text);
  el('input').value = '';
  clearInputHints();
  if (target) enter('target');
  else enter('entry', isShortMapUrl(text) ? 'shortUrl' : 'invalid');
}
function handleLink() {
  if (!location.hash) return home();
  const hash = location.hash;
  try { history.replaceState(null,'',location.pathname+location.search); } catch {}
  loadPoint(hash);
}
window.addEventListener('hashchange',handleLink);
window.addEventListener('pagehide',()=>{ lastTarget = null; hideToast(); home(); stopCompass(); });
window.addEventListener('pageshow',event=>{ if (event.persisted) listen(false); });
el('back').onclick = () => {
  if (mode === 'scanning') return closeScanner();
  const stoppedTarget = (mode === 'active' || mode === 'waiting') && target ? { ...target } : null;
  home();
  if (stoppedTarget) {
    lastTarget = stoppedTarget;
    showToast(t.stopped, false, {
      actionLabel: t.undo,
      duration: 5500,
      onAction: () => {
        if (!lastTarget) return;
        target = lastTarget;
        lastTarget = null;
        locate();
      },
      onExpire: () => { lastTarget = null; }
    });
  }
};
el('send').onclick = () => {
  lastTarget = null;
  hideToast();
  target = null;
  el('pickInput').value = '';
  el('pickName').value = '';
  clearInputHints();
  enter('chooseSend');
};
el('useCurrent').onclick = () => { target = null; locate(); };
el('retry').onclick = el('start').onclick = locate;
el('refresh').onclick = () => {
  if (mode === 'sent' && fix && !fix.time) {
    const prevCoords = [fix.latitude, fix.longitude].map(n => n.toFixed(6)).join(', ');
    const prevName = fix.name || '';
    stop();
    el('pickInput').value = prevCoords;
    el('pickName').value = prevName;
    updateInputHint('pickInput', 'pickHint', false);
    enter('chooseSend');
  } else locate();
};
el('pickInput').oninput = () => updateInputHint('pickInput', 'pickHint', true);
el('input').oninput = () => updateInputHint('input', 'pasteHint', false);
el('editSentName').onclick = () => {
  if (mode !== 'sent') return;
  editingSentName = true;
  render();
  el('sentName').focus();
};
el('sentName').onblur = () => {
  if (mode === 'sent') {
    editingSentName = false;
    render();
  }
};
el('pickForm').onsubmit = event => {
  event.preventDefault();
  const raw = el('pickInput').value;
  const parsed = readPoint(raw);
  if (!parsed) return enter('chooseSend', isShortMapUrl(raw) ? 'shortUrl' : 'invalid');
  el('pickInput').blur();
  el('pickName').blur();
  const label = cleanName(el('pickName').value) || parsed.name || '';
  stop();
  target = null;
  fix = { latitude: parsed.latitude, longitude: parsed.longitude, accuracy: 0, time: 0 };
  if (label) fix.name = label;
  payload = pointText(fix, location.href);
  drawQR(payload);
  el('sentName').value = label;
  enter('sent');
  listen(false);
};
el('sentName').oninput = () => {
  if (mode !== 'sent' || !fix) return;
  const label = cleanName(el('sentName').value);
  if (label) fix.name = label;
  else delete fix.name;
  payload = pointText(fix, location.href);
  drawQR(payload);
  if (!el('manual').hidden) el('manual').value = payload;
  el('title').textContent = fix.name || (fix.time ? t.send : t.preset);
  if (note === 'copied') {
    note = '';
    el('status').textContent = '';
  }
};
el('find').onclick = () => { lastTarget = null; hideToast(); clearInputHints(); stopCompass(); enter('entry'); };
el('paste').onsubmit = event => {
  event.preventDefault();
  const value = el('input').value;
  if (!readPoint(value)) return enter('entry', isShortMapUrl(value) ? 'shortUrl' : 'invalid');
  el('input').blur();
  loadPoint(value);
  el('start').focus();
};

function stopCompass() {
  compassRun++;
  clearTimeout(compassTimer);
  window.removeEventListener('deviceorientationabsolute',orient);
  window.removeEventListener('deviceorientation',orient);
  compassState = 'idle';
  heading = null;
}
function noHeading() {
  clearTimeout(compassTimer);
  if (compassState==='unavailable') return;
  heading = null;
  compassState = 'unavailable';
  render();
}
function orient(event) {
  // Chrome can emit relative and absolute events concurrently.
  if (event.type==='deviceorientation' && !event.absolute && event.webkitCompassHeading == null) return;
  const next = compassHeading(event,window.screen.orientation?.angle ?? window.orientation ?? 0);
  if (next === null) {
    if (heading!==null) noHeading();
    return;
  }
  const first = heading === null;
  heading = next;
  compassState = 'ready';
  clearTimeout(compassTimer);
  compassTimer = setTimeout(noHeading,5000);
  first ? render() : aim();
}
async function listen(request) {
  if (document.hidden) return;
  const run = ++compassRun;
  if (request) {
    window.removeEventListener('deviceorientationabsolute',orient);
    window.removeEventListener('deviceorientation',orient);
    compassState = 'pending';
    render();
    try {
      if (typeof window.DeviceOrientationEvent?.requestPermission === 'function' &&
          await window.DeviceOrientationEvent.requestPermission() !== 'granted') {
        if (run===compassRun) noHeading();
        return;
      }
    } catch {
      if (run===compassRun) noHeading();
      return;
    }
    if (run!==compassRun) return;
    clearTimeout(compassTimer);
    compassTimer = setTimeout(noHeading,4000);
  }
  window.addEventListener('deviceorientationabsolute',orient);
  window.addEventListener('deviceorientation',orient);
}
el('enableCompass').onclick = () => listen(true);

function locate() {
  const knownHeading = heading;
  stop();
  const id = session;
  enter('waiting');
  if (!navigator.geolocation || !window.isSecureContext) return enter('error','unsupported');
  listen(knownHeading===null);
  if (knownHeading!==null) {
    heading = knownHeading;
    compassState = 'ready';
    compassTimer = setTimeout(noHeading,5000);
    render();
  }
  const fail = error => {
    if (session !== id) return;
    stop();
    enter('error',error?.code === 1 ? 'denied' : 'lost');
  };
  const update = position => {
    if (id !== session) return;
    const {latitude,longitude,accuracy} = position.coords;
    const next = {latitude,longitude,accuracy,time:position.timestamp};
    if (!validPoint(next) || Date.now()-next.time > 30000) return fail();
    fix = next;
    if (target) {
      clearTimeout(timer);
      // Some devices only report movement. Refresh a stationary fix
      // before timing out, and ignore a response overtaken by a new fix.
      timer = setTimeout(() => {
        if (session !== id || fix !== next) return;
        enter('waiting');
        navigator.geolocation.getCurrentPosition(
          fresh => { if (fix === next) update(fresh); },
          error => { if (fix === next) fail(error); }, opts);
      }, 30000);
      enter('active');
    } else {
      payload = pointText(fix,location.href);
      drawQR(payload);
      enter('sent');
    }
  };
  const opts = {enableHighAccuracy:true,maximumAge:0,timeout:20000};
  try {
    if (target) watch = navigator.geolocation.watchPosition(update,fail,opts);
    else navigator.geolocation.getCurrentPosition(update,fail,opts);
  } catch { fail(); }
}

function drawQR(text) {
  const rows = QR.encode(text,'raw',{border:4,scale:1});
  const canvas = el('qr');
  canvas.width = canvas.height = rows.length*10;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#17201d';
  rows.forEach((row,y) => row.forEach((v,x) => { if (v) ctx.fillRect(x*10,y*10,10,10); }));
}

function closeScanner(message = '') {
  stop();
  enter('entry',message);
  el('camera').focus();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'scanning') closeScanner();
  if (document.hidden) {
    stopCompass();
    render();
  } else if (['home','active','waiting','sent'].includes(mode)) listen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open) {
    if (mode === 'scanning') {
      closeScanner();
      return;
    }
    if (['chooseSend', 'entry', 'target', 'sent', 'error'].includes(mode)) {
      home();
      return;
    }
  }
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const active = document.activeElement;
    const tag = active?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) return;
    if (mode === 'scanning') closeScanner();
    if (!dialog.open) {
      event.preventDefault();
      show('shareAppFallback', false);
      dialog.showModal();
    }
  }
});

el('camera').onclick = async () => {
  stop();
  const id = session;
  const current = () => id === session && mode === 'scanning';
  const fail = () => { if (current()) closeScanner('cameraError'); };
  enter('scanning','opening');
  el('back').focus();
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return fail();
  try {
    const acquired = await navigator.mediaDevices.getUserMedia({
      audio:false, video:{ facingMode:{ideal:'environment'}, width:{ideal:1280}, height:{ideal:720} }
    });
    // Permission can resolve after Back, a tab switch, or a new scan.
    if (!current()) {
      for (const track of acquired.getTracks()) track.stop();
      return;
    }
    stream = acquired;
    const track = stream.getVideoTracks()[0];
    if (!track || track.readyState === 'ended') return fail();
    track.addEventListener('ended',fail,{once:true});
    startupTimer = setTimeout(fail,12000);
    video.srcObject = stream;
    await video.play();
    if (!current()) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    if (!ctx) return fail();
    function scanFrame() {
      if (!current()) return;
      const w = video.videoWidth, h = video.videoHeight;
      if (video.readyState >= 2 && w && h) {
        clearTimeout(startupTimer);
        if (note === 'opening') enter('scanning','aim');
        // Match the square, center-cropped preview even after rotation.
        const side = Math.min(w,h);
        const size = Math.min(side,600);
        if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
        let pixels;
        try {
          ctx.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,size,size);
          pixels = ctx.getImageData(0,0,size,size);
        } catch { return fail(); }
        let text;
        try { text = QR.decode(pixels); } catch { /* No complete QR in this frame. */ }
        if (text && readPoint(text)) {
          loadPoint(text);
          el('start').focus();
          return;
        }
        if (text && note !== 'wrongQR') enter('scanning','wrongQR');
      }
      frameTimer = setTimeout(scanFrame,180);
    }
    scanFrame();
  } catch (error) {
    if (current()) closeScanner(error.name === 'NotAllowedError' ? 'cameraBlocked' : 'cameraError');
  }
};

el('photo').onclick = () => el('file').click();
el('file').onchange = async () => {
  const file = el('file').files[0];
  if (!file) return;
  el('file').value = '';
  const id = ++session;
  const url = URL.createObjectURL(file);
  try {
    if (!/^image\/(png|webp|jpe?g|gif|bmp|heic|heif|avif)$/i.test(file.type)) throw Error();
    const image = new Image();
    image.setAttribute('src',url);
    await image.decode();
    if (id !== session) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1,1800/Math.max(image.width,image.height));
    canvas.width = Math.round(image.width*scale);
    canvas.height = Math.round(image.height*scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    loadPoint(QR.decode(ctx.getImageData(0,0,canvas.width,canvas.height)));
  } catch {
    if (session === id) enter('entry','invalid');
  } finally { URL.revokeObjectURL(url); }
};
function manual() {
  enter('sent','manual');
  show('manual',true);
  el('manual').value = payload;
  el('manual').select();
}
el('copy').onclick = async () => {
  const id = session;
  try {
    await navigator.clipboard.writeText(payload);
    if (id===session) {
      if (note === 'manual') {
        show('manual', false);
        enter('sent');
      }
      showToast(t.copied, false);
    }
  } catch { if (id===session) manual(); }
};
el('share').onclick = async () => {
  const id = session;
  enter('sent');
  try {
    await navigator.share(payload.startsWith('https:') ? {url:payload} : {text:payload});
  } catch (error) {
    if (id===session && error.name!=='AbortError') manual();
  }
};
engrave();
translate();
handleLink();
