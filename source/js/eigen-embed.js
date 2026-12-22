(() => {
  'use strict';
  const frame = document.getElementById('eigen-frame');
  if (!frame) return;
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== window.location.origin) return;
    const data = event.data;
    if (!data || data.type !== 'eigen:resize' || !Number.isFinite(data.height)) return;
    frame.style.height = `${Math.max(400, Math.min(4000, Math.ceil(data.height)))}px`;
  });
  frame.addEventListener('load', () => {
    frame.contentWindow.postMessage({type: 'eigen:measure'}, window.location.origin);
  });
})();
