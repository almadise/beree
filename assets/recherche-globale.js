/* Recherche globale : titres, dictionnaire, étiquettes, résumés. L'index (assets/recherche-index.json) n'est chargé que sur cette page. */
function normaliser(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function sansEspaces(s) {
  return normaliser(s).replace(/[\s.]/g, '');
}

/* « Jean 3 » -> { path, label } si le livre et le chapitre existent. */
function reference(q, index) {
  var m = /^\s*((?:[1-3]\s?)?[^\d\s.][^\d]*?)\.?\s*(\d{1,3})\s*$/.exec(q);
  if (!m) return null;
  var ordre = index.a[sansEspaces(m[1])];
  if (ordre === undefined) return null;
  var livre = index.n[ordre], chap = +m[2];
  if (chap < 1 || chap > livre[1]) return null;
  return { path: 'bible/' + (ordre < 10 ? '0' : '') + ordre + '/' + chap + '.html', label: livre[0] + ' ' + chap };
}

function chercher(index, q, max) {
  var mots = normaliser(q).split(/\s+/).filter(Boolean);
  if (!mots.length) return [];
  var out = [];
  index.i.forEach(function (it) {
    var t = it.nt || (it.nt = normaliser(it[0]));
    var x = it.nx || (it.nx = normaliser(it[3] || ''));
    var score = 0;
    for (var k = 0; k < mots.length; k++) {
      var w = mots[k];
      if (t.indexOf(w) !== -1) score += t.indexOf(w) === 0 ? 3 : 2;
      else if (x.indexOf(w) !== -1) score += 1;
      else return;
    }
    out.push({ it: it, s: score });
  });
  out.sort(function (a, b) { return b.s - a.s || (a.it[0] < b.it[0] ? -1 : 1); });
  return out.slice(0, max || 80).map(function (r) { return r.it; });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var champ = document.getElementById('q');
    var liste = document.getElementById('resultats');
    var aucun = document.getElementById('aucun');
    if (!champ || !liste) return;
    var root = document.body.getAttribute('data-root') || '';
    var index = null;
    var types = { E: 'Étude', A: 'Article', D: 'Dictionnaire', T: 'Étiquette', P: 'Parcours' };

    function rendre() {
      var q = champ.value.trim();
      liste.textContent = '';
      aucun.hidden = true;
      if (!index || !q) return;
      var items = [];
      var ref = reference(q, index);
      if (ref) items.push([ref.label, ref.path, 'B', 'Chapitre de la Bible (Darby)']);
      items = items.concat(chercher(index, q, 80));
      if (!items.length) { aucun.hidden = false; return; }
      items.forEach(function (it) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = root + it[1]; a.textContent = it[0];
        var s = document.createElement('small');
        s.textContent = it[2] === 'B' ? it[3] : (types[it[2]] || '') + (it[3] ? ' · ' + it[3] : '');
        li.appendChild(a); li.appendChild(s); liste.appendChild(li);
      });
    }

    champ.addEventListener('input', rendre);
    fetch(root + 'assets/recherche-index.json').then(function (r) { return r.json(); }).then(function (j) {
      index = j; rendre();
    }).catch(function () {
      aucun.textContent = 'La recherche est indisponible pour le moment.'; aucun.hidden = false;
    });
  });
}
if (typeof module !== 'undefined') module.exports = { normaliser: normaliser, chercher: chercher, reference: reference };
