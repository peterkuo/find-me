'use strict';

// Keep website-only services out of the portable file.
// Configure the verified production origin, path and analytics per project.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));
}
