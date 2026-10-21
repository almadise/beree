/* Aperçu d'un verset au survol, au focus ou au premier toucher d'une référence. Le texte vient des pages du site. */
(function () {
  'use strict';
  var cache = {};
  var bulle = null, courant = null, minuterie = null;
  var tactile = window.matchMedia && window.matchMedia('(hover: none)').matches;

  function charger(url) {
    if (!cache[url]) {
      cache[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('http');
        return r.text();
      }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
    }
    return cache[url];
  }

  function fermer() {
    if (bulle) { bulle.remove(); bulle = null; courant = null; }
  }

  function afficher(a) {
    var u = new URL(a.getAttribute('href'), location.href);
    var nums = window.beree.versets(u.hash);
    return charger(u.origin + u.pathname).then(function (doc) {
      var tous = Array.prototype.slice.call(doc.querySelectorAll('.scripture-verse'));
      var choisis = nums.length ? tous.filter(function (p) { return nums.indexOf(+p.id.slice(1)) !== -1; }) : tous;
      if (!choisis.length) throw new Error('vide');
      fermer();
      bulle = document.createElement('div');
      bulle.className = 'bubble';
      bulle.setAttribute('role', 'tooltip');
      var ref = document.createElement('p');
      ref.className = 'b-ref';
      ref.textContent = a.textContent + ' · J. N. Darby';
      bulle.appendChild(ref);
      choisis.slice(0, 5).forEach(function (p) {
        var el = document.createElement('p');
        el.textContent = p.id.slice(1) + ' ' + p.lastElementChild.textContent;
        bulle.appendChild(el);
      });
      if (choisis.length > 5 || (!nums.length && tous.length > 5)) {
        var plus = document.createElement('p'); plus.textContent = '…'; bulle.appendChild(plus);
      }
      var lien = document.createElement('a');
      lien.href = a.href; lien.textContent = 'Lire le chapitre';
      bulle.appendChild(lien);
      document.body.appendChild(bulle);
      var r = a.getBoundingClientRect();
      var gauche = Math.max(8, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - bulle.offsetWidth - 8));
      bulle.style.left = gauche + 'px';
      bulle.style.top = (r.bottom + window.scrollY + 6) + 'px';
      courant = a;
    });
  }

  function reference(e) {
    return e.target.closest ? e.target.closest('a.ref') : null;
  }

  document.addEventListener('mouseover', function (e) {
    var a = reference(e);
    if (!a || tactile) return;
    clearTimeout(minuterie);
    afficher(a).catch(function () { /* le lien normal suffit */ });
  });
  document.addEventListener('mouseout', function (e) {
    if (reference(e) && !tactile) minuterie = setTimeout(fermer, 250);
  });
  document.addEventListener('focusin', function (e) {
    var a = reference(e);
    if (a) afficher(a).catch(function () { /* le lien normal suffit */ });
  });
  document.addEventListener('focusout', function (e) {
    if (reference(e)) minuterie = setTimeout(fermer, 250);
  });
  document.addEventListener('click', function (e) {
    var a = reference(e);
    if (tactile && a && courant !== a) {
      e.preventDefault();
      afficher(a).catch(function () { location.href = a.href; });
    } else if (!a && bulle && !bulle.contains(e.target)) {
      fermer();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
})();
