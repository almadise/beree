function normaliser(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var champ = document.getElementById('q');
    var items = document.querySelectorAll('#termes li');
    var aucun = document.getElementById('aucun');
    if (!champ) return;
    champ.addEventListener('input', function () {
      var q = normaliser(champ.value.trim());
      var visibles = 0;
      items.forEach(function (li) {
        var ok = normaliser(li.getAttribute('data-t')).indexOf(q) !== -1;
        li.hidden = !ok;
        if (ok) visibles++;
      });
      aucun.hidden = visibles !== 0;
    });
  });
}
if (typeof module !== 'undefined') module.exports = { normaliser: normaliser };
