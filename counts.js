// Aggregate counts only. No visitor IDs, cookies or browser storage.
(() => {
  if (location.origin !== 'https://victor-punk.github.io' ||
      !/^\/efootball-portfolio\/(?:index\.html)?$/.test(location.pathname)) return;
  const check = new URLSearchParams(location.search).get('check') === '1';
  if (!check && (navigator.globalPrivacyControl || navigator.doNotTrack === '1')) return;
  const endpoint = 'https://victor-araujo-efootball.workspace-de-9336.chatgpt.site/api/portfolio/event';
  function count(event) {
    try {
      fetch(endpoint, {
        method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
        referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
        body: (check ? 'test_' : '') + event
      }).catch(() => {});
    } catch {} // Always leave navigation and downloads alone.
  }
  function whenVisible() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', whenVisible);
    count('view');
  }
  document.addEventListener('visibilitychange', whenVisible);
  whenVisible();
  document.querySelector('a.download[download]')?.addEventListener('click', event => {
    if (event.isTrusted && !event.defaultPrevented) count('pdf');
  });
})();
