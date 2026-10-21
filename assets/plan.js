/* Plan « Bible en un an » : jours lus mémorisés dans le navigateur seulement. */
(function () {
  'use strict';
  var cases = document.querySelectorAll('input[data-jour]');
  var total = document.getElementById('plan-total');
  if (!cases.length || !total) return;
  var cle = 'beree-plan';
  var lus = [];
  try { lus = JSON.parse(localStorage.getItem(cle) || '[]'); } catch (e) { lus = []; }
  if (!Array.isArray(lus)) lus = [];

  function maj() {
    var n = lus.length;
    total.textContent = n + (n > 1 ? ' jours lus' : ' jour lu') + ' sur ' + cases.length;
  }
  Array.prototype.forEach.call(cases, function (c) {
    var j = +c.getAttribute('data-jour');
    c.checked = lus.indexOf(j) !== -1;
    c.addEventListener('change', function () {
      lus = lus.filter(function (x) { return x !== j; });
      if (c.checked) lus.push(j);
      try { localStorage.setItem(cle, JSON.stringify(lus)); } catch (e) { /* non mémorisé */ }
      maj();
    });
  });
  maj();
})();
