'use strict';

function cleanName(text) {
  if (typeof text !== 'string') return '';
  const collapsed = text.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return [...collapsed].slice(0, 40).join('').trim();
}

// Keep the point in the fragment, out of ordinary HTTP requests. A portable
// file or loopback URL has no address another device can open.
function pointText(point, page) {
  const { latitude, longitude, accuracy = 0, time = 0, name = '' } = point;
  const sec = time ? Math.floor(time / 1000) : 0;
  const label = cleanName(name);
  let hash = '#p=' + [latitude.toFixed(6), longitude.toFixed(6), Math.ceil(accuracy), sec].join(',');
  if (label) hash += '&n=' + encodeURIComponent(label);
  const url = new URL(page);
  if (url.protocol !== 'https:' || /^(localhost|127\..*|\[::1\])$/.test(url.hostname))
    return 'webFindMe ' + hash;
  return new URL('./', url).href + hash;
}

function validPoint(p) {
  return Number.isFinite(p.latitude) && Math.abs(p.latitude) <= 90 &&
    Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180 &&
    Number.isFinite(p.accuracy) && p.accuracy >= 0 && p.accuracy <= 40075000 &&
    Number.isFinite(p.time) && p.time > 0 && p.time < 1e13;
}

function parsePair(text) {
  const match = /^\s*(?:loc:)?(-?\d{1,3}(?:\.\d{1,12})?)[,\uFF0C]\s*(-?\d{1,3}(?:\.\d{1,12})?)(?:\s*\(.*\))?\s*$/.exec(text || '');
  if (!match) return null;
  const latitude = +match[1], longitude = +match[2];
  return validPoint({ latitude, longitude, accuracy: 0, time: 1 }) ? { latitude, longitude } : null;
}

function mapPlaceName(raw) {
  if (!raw) return '';
  let decoded;
  try { decoded = decodeURIComponent(raw.replaceAll('+', ' ')); } catch { return ''; }
  const label = cleanName(decoded);
  if (!label || parsePair(label) || /^\d+°/.test(label)) return '';
  return label;
}

function readMapUrl(text) {
  const trimmed = text.trim();
  if (/^geo:/i.test(trimmed)) {
    const body = trimmed.slice(4);
    const [coords, query = ''] = body.split('?');
    const pair = parsePair(coords.split(';')[0]) || parsePair(new URLSearchParams(query).get('q'));
    if (!pair) return null;
    const q = new URLSearchParams(query).get('q') || '';
    const paren = /\(([^)]+)\)\s*$/.exec(q);
    const label = paren ? mapPlaceName(paren[1]) : '';
    return label ? { ...pair, accuracy: 0, time: null, name: label } : { ...pair, accuracy: 0, time: null };
  }
  const urlMatch = /https?:\/\/[^\s<>"]+/.exec(trimmed);
  if (!urlMatch) return null;
  let url;
  try { url = new URL(urlMatch[0]); } catch { return null; }
  const host = url.hostname.toLowerCase();
  const isGoogle = /(?:^|\.)google\.[a-z.]+$/.test(host) && (/^\/maps(?:\/|$)/.test(url.pathname) || host.startsWith('maps.'));
  const isApple = host === 'maps.apple.com';
  const isOsm = host === 'openstreetmap.org' || host === 'www.openstreetmap.org' || host === 'osm.org';
  if (!isGoogle && !isApple && !isOsm) return null;

  let pair = null;
  let label = '';

  if (isGoogle) {
    // Prefer exact pin coordinates (!3d<lat>!4d<lng>) over viewport center (@lat,lng).
    const pins = [...url.href.matchAll(/!3d(-?\d{1,3}(?:\.\d{1,12})?)!4d(-?\d{1,3}(?:\.\d{1,12})?)/g)];
    if (pins.length) {
      const last = pins.at(-1);
      pair = parsePair(last[1] + ',' + last[2]);
    }
    if (!pair) {
      for (const key of ['q', 'query', 'll', 'daddr', 'destination', 'center']) {
        pair = parsePair(url.searchParams.get(key));
        if (pair) break;
      }
    }
    if (!pair) {
      const at = /@(-?\d{1,3}(?:\.\d{1,12})?),(-?\d{1,3}(?:\.\d{1,12})?)/.exec(url.pathname + url.hash);
      if (at) pair = parsePair(at[1] + ',' + at[2]);
    }
    const place = /\/maps\/place\/([^/@]+)/.exec(url.pathname);
    if (place) label = mapPlaceName(place[1]);
  } else if (isApple) {
    for (const key of ['ll', 'sll', 'q', 'daddr']) {
      pair = parsePair(url.searchParams.get(key));
      if (pair) break;
    }
    if (pair) label = mapPlaceName(url.searchParams.get('q') || url.searchParams.get('name') || '');
  } else if (isOsm) {
    const mlat = url.searchParams.get('mlat'), mlon = url.searchParams.get('mlon');
    if (mlat && mlon) pair = parsePair(mlat + ',' + mlon);
    if (!pair) {
      const hashMap = /#map=\d+(?:\.\d+)?\/(-?\d{1,3}(?:\.\d{1,12})?)\/(-?\d{1,3}(?:\.\d{1,12})?)/.exec(url.hash);
      if (hashMap) pair = parsePair(hashMap[1] + ',' + hashMap[2]);
    }
  }

  if (!pair) return null;
  return label ? { ...pair, accuracy: 0, time: null, name: label } : { ...pair, accuracy: 0, time: null };
}

function isShortMapUrl(text) {
  if (typeof text !== 'string') return false;
  if (readPoint(text)) return false;
  return /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|maps\.apple\/p)\//i.test(text);
}

function readPoint(text) {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim();
  const match = /^(?:(?:https?:\/\/[^\s#]+|webFindMe )?#p=)?(-?\d{1,3}(?:\.\d{1,12})?)[,\uFF0C]\s*(-?\d{1,3}(?:\.\d{1,12})?)(?:,(\d{1,8}),(0|\d{10}))?(?:&n=([^&#\s]+))?$/.exec(trimmed);
  if (match) {
    if (trimmed.includes('#p=') && !match[4]) return null;
    let label = '';
    if (match[5] !== undefined) {
      try { label = cleanName(decodeURIComponent(match[5])); } catch { return null; }
    }
    const sec = match[4];
    const p = {
      latitude: +match[1],
      longitude: +match[2],
      accuracy: +match[3] || 0,
      time: sec === '0' ? 0 : sec ? +sec * 1000 : null
    };
    if (label) p.name = label;
    return validPoint({ ...p, time: p.time || 1 }) ? p : null;
  }
  return readMapUrl(trimmed);
}

const wrap = angle => (angle % 360 + 360) % 360;
function course(from, to) {
  const rad = Math.PI / 180;
  const a = from.latitude * rad, b = to.latitude * rad;
  const lon = (to.longitude - from.longitude) * rad;
  const h = Math.sin((b-a)/2)**2 + Math.cos(a)*Math.cos(b)*Math.sin(lon/2)**2;
  const distance = 12742000 * Math.asin(Math.sqrt(Math.min(1,h)));
  const bearing = wrap(Math.atan2(Math.sin(lon)*Math.cos(b),
    Math.cos(a)*Math.sin(b) - Math.sin(a)*Math.cos(b)*Math.cos(lon)) / rad);
  // Suppress unstable guidance when the two accuracy circles overlap.
  const uncertainty = Math.ceil(from.accuracy + to.accuracy);
  return { distance, bearing, uncertainty, uncertain: distance <= Math.max(5, uncertainty) };
}

function compassHeading(event, angle) {
  const {webkitCompassHeading:ios, webkitCompassAccuracy:accuracy, alpha, beta, gamma} = event;
  let azimuth;
  if (Number.isFinite(ios)) {
    if (ios < 0 || ios >= 360 || accuracy < 0 || accuracy > 45) return null;
    azimuth = ios;
  } else if ((event.absolute || event.type === 'deviceorientationabsolute') && Number.isFinite(alpha)) {
    azimuth = -alpha;
  } else return null;

  // Level the screen by the shortest rotation to face up. For W3C Z-X-Y
  // angles the remaining yaw is alpha + atan2(sin b sin g, cos b + cos g).
  // On iOS the north reference comes from Core Location, not relative alpha.
  let tilt = 0;
  if (Number.isFinite(beta) && Number.isFinite(gamma)) {
    const rad = Math.PI / 180, b = beta * rad, g = gamma * rad;
    if (Math.cos(b) * Math.cos(g) < -0.05) return null;
    tilt = Math.atan2(Math.sin(b)*Math.sin(g), Math.cos(b)+Math.cos(g)) / rad;
  }
  return wrap(azimuth - tilt + angle);
}

if (typeof module !== 'undefined') module.exports = {cleanName, pointText, readPoint, isShortMapUrl, validPoint, course, compassHeading};
