/* ───────────────────────── INSTALLAZIONE ───────────────────────── */
{
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  const inside = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (apple && !inside) $('inst').hidden = false;
  if (window.instEv && !inside) $('inst').hidden = false;
  addEventListener('instready', () => { if (!inside) $('inst').hidden = false; });
  addEventListener('appinstalled', () => { window.instEv = null; $('inst').hidden = true; });
  $('inst').onclick = async () => { const e = window.instEv; if (e) { window.instEv = null; $('inst').hidden = true; e.prompt(); } else $('ios').hidden = false; };
  $('iosok').onclick = () => $('ios').hidden = true;
}
