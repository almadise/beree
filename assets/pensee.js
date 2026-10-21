/* Pensée du jour (date d'Africa/Douala) et pensées récentes. Le choix se fait dans le navigateur. */
function penseeIndex(y, m, d, n) {
  return Math.floor(Date.UTC(y, m, d) / 86400000) % n;
}

/* Date civile à Douala (UTC+1, sans heure d'été) ; repli sur un décalage fixe si Intl est indisponible. */
function jourDouala(now) {
  try {
    var o = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(now).forEach(function (p) { o[p.type] = p.value; });
    var r = { y: +o.year, m: +o.month - 1, d: +o.day };
    if (isNaN(r.y) || isNaN(r.m) || isNaN(r.d)) throw new Error('date');
    return r;
  } catch (e) {
    var t = new Date(now.getTime() + 3600000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  }
}

/* Les `k` derniers jours (aujourd'hui compris), sans doublon s'il y a moins de `k` pensées. */
function penseesRecentes(liste, now, k) {
  var j = jourDouala(now), out = [];
  var n = liste.length;
  for (var i = 0; i < Math.min(k, n); i++) {
    var dt = new Date(Date.UTC(j.y, j.m, j.d - i));
    var y = dt.getUTCFullYear(), m = dt.getUTCMonth(), d = dt.getUTCDate();
    out.push({ y: y, m: m, d: d, p: liste[penseeIndex(y, m, d, n)] });
  }
  return out;
}

function dateFr(y, m, d) {
  return new Date(Date.UTC(y, m, d)).toLocaleDateString('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
}

function lienWhatsApp(p, base) {
  var texte = '« ' + p.t + ' »' + (p.s ? ', ' + p.s : '') + (base ? ' ' + base : '');
  return 'https://wa.me/?text=' + encodeURIComponent(texte);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var accueil = document.getElementById('pensee');
    var recentes = document.getElementById('pensees-recentes');
    if (!accueil && !recentes) return;
    var root = document.body.getAttribute('data-root') || '';
    var base = document.body.getAttribute('data-base') || '';
    fetch(root + 'assets/pensees.json').then(function (r) { return r.json(); }).then(function (liste) {
      if (!liste.length) return;
      var now = new Date();
      if (accueil) {
        var j = jourDouala(now);
        var p = liste[penseeIndex(j.y, j.m, j.d, liste.length)];
        accueil.querySelector('.texte').textContent = p.t;
        accueil.querySelector('.titre').textContent = p.s;
        var dt = document.getElementById('pensee-date');
        if (dt) dt.textContent = dateFr(j.y, j.m, j.d);
        var wa = document.getElementById('pensee-wa');
        if (wa) { wa.href = lienWhatsApp(p, base); wa.hidden = false; }
      }
      if (recentes) {
        penseesRecentes(liste, now, 7).forEach(function (r) {
          var li = document.createElement('li');
          li.className = 'pensee-jour';
          var t = document.createElement('p'); t.textContent = '« ' + r.p.t + ' »';
          var m = document.createElement('small'); m.textContent = dateFr(r.y, r.m, r.d) + (r.p.s ? ' · ' + r.p.s : '');
          var a = document.createElement('a'); a.className = 'share-btn'; a.textContent = 'Partager sur WhatsApp';
          a.href = lienWhatsApp(r.p, base); a.target = '_blank'; a.rel = 'noopener';
          li.appendChild(t); li.appendChild(m); li.appendChild(a);
          recentes.appendChild(li);
        });
        var vide = document.getElementById('pensees-vide'); if (vide) vide.hidden = true;
      }
    }).catch(function () { /* pensée indisponible : la page reste lisible */ });
  });
}
if (typeof module !== 'undefined') module.exports = { penseeIndex: penseeIndex, jourDouala: jourDouala, penseesRecentes: penseesRecentes, lienWhatsApp: lienWhatsApp };
