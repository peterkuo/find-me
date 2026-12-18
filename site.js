'use strict';

// Keep website-only services out of the portable file.
const requested = new URLSearchParams(location.search).get('lang');
const alternate = [...document.querySelectorAll('link[hreflang]')].find(link => link.hreflang === requested);
if (alternate) document.querySelector('link[rel="canonical"]').href = alternate.href;

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));
}
