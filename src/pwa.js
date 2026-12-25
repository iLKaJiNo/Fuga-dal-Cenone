/* ───────────────────────── INSTALLAZIONE ─────────────────────────
   Android fuori da Chrome → schermata "Apri in Chrome"
   iPhone                  → passaggi per la schermata Home (prima il link in Safari, se serve)
   Android in Chrome, PC   → tasto Installa nella schermata iniziale                          */
{
  const web = location.protocol.startsWith('http'), ua = navigator.userAgent;
  if ('serviceWorker' in navigator && web) navigator.serviceWorker.register('sw.js').catch(() => {});
  const inside = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  const chrome = brands && brands.length ? brands.some(b => b.brand === 'Google Chrome') : /Chrome\//.test(ua) && !/; wv\)|SamsungBrowser|OPR\/|EdgA|Firefox|FBA[NV]|Instagram|YaBrowser|DuckDuckGo|MiuiBrowser|HuaweiBrowser/.test(ua);
  const safari = /Version\/[\d.]+.*Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA\/|DuckDuckGo|Instagram|FBA[NV]/.test(ua);
  const url = location.origin + location.pathname, share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2"/></svg>';
  const VIEWS = {
    chrome: ['Aprilo in Chrome', '<p>Per installare il gioco e farlo andare al meglio serve Chrome.</p>', 'Apri in Chrome', () => { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url + '#qui')};end`; }],
    menu: ['Installa il gioco', '<ol><li>Apri il menu ⋮ di Chrome.</li><li>Tocca «Installa app» o «Aggiungi a schermata Home».</li></ol><p>Se non lo trovi, forse il gioco è già installato.</p>', 'Ho capito', close],
    safari: ['Installa su iPhone', `<ol><li>Tocca Condividi ${share}. Se non lo vedi, è nel menu coi tre puntini.</li><li>Scegli «Aggiungi alla schermata Home».</li><li>Tocca «Aggiungi».</li></ol>`, 'Ho capito', close],
    altro: ['Aprilo in Safari', '<ol><li>Copia il link qui sotto.</li><li>Apri Safari e incollalo nella barra in alto.</li><li>Lì ti spiego come installarlo.</li></ol><p id="lnk"></p>', 'Copia il link', copy],
  };
  function close() { store.set('install', true); $('ios').hidden = true; }
  async function copy() { try { await navigator.clipboard.writeText(url); $('iosok').textContent = 'Copiato!'; } catch (e) { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('lnk')); s.removeAllRanges(); s.addRange(r); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} $('iosok').textContent = ok ? 'Copiato!' : 'Tieni premuto il link'; } }
  function show(k) { const [t, body, b, f] = VIEWS[k]; $('iost').textContent = t; $('iosb').innerHTML = body; if ($('lnk')) $('lnk').textContent = url; $('iosok').textContent = b; $('iosok').onclick = f; $('iosno').hidden = f === close; $('ios').hidden = false; }
  $('iosno').onclick = close;
  const view = () => android && !chrome ? 'chrome' : apple ? (safari ? 'safari' : 'altro') : 'menu';
  if (!inside && web && (android || apple)) {
    $('inst').hidden = false;
    // fuori da Chrome si ripropone a ogni apertura; su iPhone solo la prima volta
    if (location.hash !== '#qui' && ((android && !chrome) || (apple && !store.get('install', false)))) show(view());
  }
  const ready = () => { if (!inside) $('inst').hidden = false; };
  if (window.instEv) ready();
  addEventListener('instready', ready);
  addEventListener('appinstalled', () => { window.instEv = null; $('inst').hidden = true; });
  $('inst').onclick = () => { const e = window.instEv; if (e) { window.instEv = null; if (!android) $('inst').hidden = true; e.prompt(); } else show(view()); };
}

/* ───────────────────────── CONDIVIDI ─────────────────────────
   Dove c'è il pannello di condivisione del telefono si usa quello; altrimenti si copia il testo col link. */
{
  const LINK = 'https://ilkajino.github.io/Fuga-dal-Cenone/', n = v => Math.floor(v).toLocaleString('it-IT');
  const result = () => {
    const pt = $('btot').textContent + ' punti', pz = `panza al ${Math.round(G.panza)}%`, w = G.end === 'win';
    if (G.mode === 'table') return w ? `Ho fatto sparire otto piatti sotto ’o naso ’e Nonna! ${pt}, ${pz}.` : `Nonna ha vinto: scoppio al piatto ${T.n + 1} di ${MENU.length}, con ${pt}.`;
    if (G.mode === 'endless') return `${n(G.dist)} metri di fuga da Nonna! ${pt}.`;
    return w ? `Nonna seminata, cenone evitato! ${pt}, ${pz}.` : G.end === 'burst' ? `Aggia scuppià! Troppi piatti, ma ${pt}.` : `Nonna m’ha fatto assettà. Ma con ${pt}.`;
  };
  async function share(btn, text) {
    const label = btn.textContent;
    if (navigator.share) try { await navigator.share({ title: 'Fuga dal Cenone', text, url: LINK }); return; } catch (e) { if (e.name === 'AbortError') return; }
    let ok = false; try { await navigator.clipboard.writeText(text + ' ' + LINK); ok = true; } catch (e) {}
    btn.textContent = ok ? 'Copiato!' : 'Non va'; setTimeout(() => btn.textContent = label, 1800);
  }
  $('shr').onclick = () => share($('shr'), result() + ' Tu che saje fà?');
  $('shg').onclick = () => share($('shg'), 'Nonna t’aspetta a tavola. Riesci a scappare dal cenone senza scoppiare?');
}

/* ───────────────────────── INFORMAZIONI E FIRMA ───────────────────────── */
$('ver').onclick = async () => {
  $('info').hidden = false; let t = 'dalla rete';
  if (!location.protocol.startsWith('http')) t = 'aperta come file';
  else try { const c = await caches.open('cenone-{{VERSIONE}}'); if (await c.match('./')) t = 'pronta anche senza rete'; } catch (e) {}
  $('vst').textContent = 'Versione {{VERSIONE}} · ' + t;
};
$('infok').onclick = () => $('info').hidden = true;

/* ───────────────────────── IL RITO ─────────────────────────
   Sette tocchi sul titolo o sulla firma: una cartella della tombola che si riempie di fagioli fino al 25. Niente suoni. */
{
  const CART = [[4, 0, 22, 0, 48, 0, 60, 0, 82], [0, 10, 25, 32, 0, 55, 0, 77, 0], [7, 14, 0, 37, 0, 0, 65, 0, 90]];
  const ORD = [55, 4, 90, 14, 32, 60, 7, 82, 37, 10, 48, 77, 22, 65]; // il 25 esce per ultimo
  let n = 0, last = 0, back = false;
  const open = () => {
    $('cart').innerHTML = CART.flat().map(v => v === 25 ? '<i class="n">25</i>' : v ? `<i class="f" style="--d:${(.35 + ORD.indexOf(v) * .14).toFixed(2)}s;--r:${v * 37 % 50 - 25}deg">${v}</i>` : '<i class="v"></i>').join('');
    $('bigl').hidden = false; try { history.pushState({ bigl: 1 }, ''); back = true; } catch (e) { back = false; }
  };
  const shut = () => { if ($('bigl').hidden) return; $('bigl').hidden = true; if (back) { back = false; history.back(); } };
  addEventListener('popstate', () => { back = false; $('bigl').hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  $('biglk').onclick = shut;
  for (const el of [document.querySelector('#title h1'), $('firma')]) el.addEventListener('pointerup', () => {
    const t = performance.now(); n = t - last < 1200 ? n + 1 : 1; last = t; if (n < 7) return;
    n = 0; buzz([60, 90, 60]); open();
  });
}
