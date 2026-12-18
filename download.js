'use strict';

// Both the shortcut and the touch target save the same clean, static document.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.shiftKey ||
      event.ctrlKey === event.metaKey || event.key.toLowerCase() !== 's') return;
  const link = document.getElementById('offline');
  if (!link || !event.cancelable) return;
  event.preventDefault();
  if (!event.repeat) link.click();
});
