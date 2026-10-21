/* Page de chapitre : surlignage d'une plage (#v21-26), choix d'un verset et partage WhatsApp. */
(function () {
  'use strict';
  var panneau = document.querySelector('.chapter-panel');
  if (!panneau) return;
  var base = document.body.getAttribute('data-base') || '';
  var livre = panneau.getAttribute('data-livre');
  var chap = panneau.getAttribute('data-chap');
  var chemin = panneau.getAttribute('data-path');
  var barre = document.getElementById('share-bar');

  function surligner(nums) {
    Array.prototype.forEach.call(document.querySelectorAll('.scripture-verse.hl'), function (p) { p.classList.remove('hl'); });
    nums.forEach(function (n) {
      var p = document.getElementById('v' + n);
      if (p) p.classList.add('hl');
    });
  }

  var depart = window.beree.versets(location.hash);
  if (depart.length) {
    surligner(depart);
    var premier = document.getElementById('v' + depart[0]);
    if (premier) premier.scrollIntoView();
  }

  if (!barre) return;
  var wa = document.getElementById('sb-wa');
  var copie = document.getElementById('sb-copy');
  var champ = document.getElementById('sb-url');
  var libelle = document.getElementById('sb-ref');
  var adresse = '';

  document.querySelector('.scripture-text').addEventListener('click', function (e) {
    var bouton = e.target.closest ? e.target.closest('button.v') : null;
    if (!bouton) return;
    var p = bouton.parentNode;
    var n = p.id.slice(1);
    surligner([+n]);
    history.replaceState(null, '', '#v' + n);
    var texte = p.lastElementChild.textContent;
    var ref = livre + ' ' + chap + ':' + n;
    adresse = base ? base + chemin + '#v' + n : location.href;
    var message = '« ' + texte + ' », ' + ref + ' (J. N. Darby)' + (base ? ' ' + adresse : '');
    libelle.textContent = ref;
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(message);
    champ.hidden = true;
    copie.textContent = 'Copier le lien';
    barre.hidden = false;
  });

  copie.addEventListener('click', function () {
    var url = location.href;
    function secours() { champ.value = url; champ.hidden = false; champ.select(); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { copie.textContent = 'Lien copié'; }, secours);
    } else {
      secours();
    }
  });
})();
