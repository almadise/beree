/* Réglages de lecture (taille, thème), service worker et utilitaires communs. Rien n'est envoyé à un serveur. */
(function () {
  'use strict';
  var d = document.documentElement;
  var root = document.body.getAttribute('data-root') || '';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage indisponible : réglage non mémorisé */ } }

  /* Versets d'une ancre : #v16, #v21-26, #v14,15, #v16,18-20 -> [16] ... */
  function versets(hash) {
    var m = /^#v(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/.exec(hash || '');
    if (!m) return [];
    var out = [];
    m[1].split(',').forEach(function (part) {
      var ab = part.split('-').map(Number);
      var a = ab[0], b = ab.length > 1 ? ab[1] : ab[0];
      for (var i = a; i <= b && out.length < 400; i++) out.push(i);
    });
    return out;
  }
  window.beree = { versets: versets, root: root, get: get, set: set };

  var btn = document.getElementById('lecture-btn');
  var panel = document.getElementById('lecture-panel');
  if (btn && panel) {
    btn.hidden = false;
    var theme = get('beree-theme') || 'auto';
    var size = get('beree-size') || 'normal';
    Array.prototype.forEach.call(panel.querySelectorAll('input'), function (r) {
      r.checked = (r.name === 'theme' && r.value === theme) || (r.name === 'size' && r.value === size);
    });
    btn.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'theme') {
        if (t.value === 'auto') delete d.dataset.theme; else d.dataset.theme = t.value;
        set('beree-theme', t.value);
      } else if (t.name === 'size') {
        if (t.value === 'normal') delete d.dataset.size; else d.dataset.size = t.value;
        set('beree-size', t.value);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register(root + 'sw.js').catch(function () { /* hors ligne non disponible */ });
  }
})();
