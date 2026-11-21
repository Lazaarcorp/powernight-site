/*
 * Power Night — mesure Google Ads (compte My Pitch Academy, AW-11143195580)
 * - Mode Consentement Google v2 : tout est refusé par défaut, jusqu'au choix du visiteur.
 * - Bandeau Accepter / Refuser (choix mémorisé 6 mois dans le navigateur).
 * - Conversion « Power Night - Clic Réserver ma place » envoyée à chaque clic
 *   sur un bouton de billetterie (liens portant data-payment="billet").
 */
(function () {
  var AW_ID = 'AW-11143195580';
  var SEND_TO = 'AW-11143195580/HGVoCKDT9bwdELzXvsEp';
  var TICKET_VALUE = 69;
  var STORE_KEY = 'pn_consent_ads';
  var MAX_AGE = 1000 * 60 * 60 * 24 * 182; // ~6 mois

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  function readChoice() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.t || Date.now() - data.t > MAX_AGE) return null;
      return data.v === 'granted' ? 'granted' : 'denied';
    } catch (e) { return null; }
  }
  function saveChoice(v) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }
  function consentState(v) {
    return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
  }

  // Par défaut : refusé (aucun cookie publicitaire avant accord)
  gtag('consent', 'default', Object.assign(consentState('denied'), { wait_for_update: 500 }));
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', true);

  var previous = readChoice();
  if (previous === 'granted') gtag('consent', 'update', consentState('granted'));

  gtag('js', new Date());
  gtag('config', AW_ID);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW_ID;
  document.head.appendChild(s);

  // Conversion : clic sur « Réserver ma place »
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-payment="billet"]') : null;
    if (!a) return;
    gtag('event', 'conversion', {
      send_to: SEND_TO,
      value: TICKET_VALUE,
      currency: 'EUR',
      transport_type: 'beacon'
    });
  }, true);

  // Bandeau de consentement
  function showBanner() {
    if (document.getElementById('pn-consent')) return;
    var box = document.createElement('div');
    box.id = 'pn-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Choix des cookies');
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
      'background:#120d33;color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:16px 18px;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.45);font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';
    box.innerHTML =
      '<p style="margin:0 0 12px">Nous utilisons un cookie Google Ads pour mesurer l’efficacité de nos publicités. ' +
      'Vous pouvez l’accepter ou le refuser. <a href="mentions-legales.html" style="color:#9fb4ff">En savoir plus</a></p>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">' +
      '<button type="button" data-c="denied" style="cursor:pointer;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:inherit">Refuser</button>' +
      '<button type="button" data-c="granted" style="cursor:pointer;padding:9px 16px;border-radius:999px;border:0;background:linear-gradient(90deg,#6d3bff,#2f7bff);color:#fff;font:inherit;font-weight:600">Accepter</button>' +
      '</div>';
    box.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute ? e.target.getAttribute('data-c') : null;
      if (!v) return;
      saveChoice(v);
      gtag('consent', 'update', consentState(v));
      box.remove();
    });
    document.body.appendChild(box);
  }

  // Permet de rouvrir le bandeau (lien « Gérer les cookies »)
  window.pnOpenConsent = showBanner;

  if (!previous) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBanner);
    else showBanner();
  }
})();
