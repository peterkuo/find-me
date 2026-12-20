'use strict';

// Keep the point in the fragment, out of ordinary HTTP requests. A portable
// file or loopback URL has no address another device can open.
function pointText(point, page) {
  const { latitude, longitude, accuracy, time } = point;
  const hash = '#p=' + [latitude.toFixed(6), longitude.toFixed(6), Math.ceil(accuracy), Math.floor(time / 1000)].join(',');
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

function readPoint(text) {
  const match = /^(?:(?:https?:\/\/[^\s#]+|webFindMe )?#p=)?(-?\d{1,3}(?:\.\d{1,12})?),\s*(-?\d{1,3}(?:\.\d{1,12})?)(?:,(\d{1,8}),(\d{10}))?$/.exec(text.trim());
  if (!match || (text.includes('#p=') && !match[4])) return null;
  const p = {latitude:+match[1], longitude:+match[2], accuracy:+match[3] || 0, time:match[4] ? +match[4]*1000 : null};
  return validPoint({...p,time:p.time ?? 1}) ? p : null;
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

if (typeof module !== 'undefined') module.exports = {pointText, readPoint, validPoint, course, compassHeading};
