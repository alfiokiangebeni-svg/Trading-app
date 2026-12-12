/* Académie SMC & ICT — Outils : les fonctions de l'ancienne app « Alerte Trading », gardées intactes et regroupées ici,
   et montage du Tableau d'analyse quand on ouvre sa section. */
(function () {
  'use strict';
  const items = [
    ['trading', 'chart', 'Alertes et analyse en direct', 'Or et bitcoin : signaux SMC / CRT / price action, backtest rapide, alertes en direct et calcul du risque.'],
    ['news', 'calendar', 'Annonces économiques', 'Calendrier des annonces qui font bouger l\'or (NFP, CPI, FOMC…).'],
    ['lab', 'flask', 'Labo · bot de recherche', 'Le bot Python qui teste les règles SMC / ICT sur des années de données.'],
    ['foot', 'ball', 'Analyse football', 'Le bot d\'analyse des matchs.']
  ];
  function renderTools() {
    const root = document.getElementById('view-tools'); if (!root) return;
    root.innerHTML = `<div class="sec-h"><h2>Outils</h2><p>Les autres fonctions de l'application, toujours disponibles</p></div>
      <div class="tl-grid">${items.map(([go, ic, t, d]) => `<a class="card tl-item" href="#${go}"><span class="tl-ic">${window.ATIcon(ic, 20)}</span><b>${t}</b><span class="sub">${d}</span><span class="tl-go">Ouvrir ${window.ATIcon('arrow', 14)}</span></a>`).join('')}</div>`;
  }
  let boardOn = false;
  window.addEventListener('at:view', e => {
    const v = e.detail;
    if (v === 'tools') renderTools();
    if (v === 'board' && !boardOn && window.ATBoard) { boardOn = true; window.ATBoard.mount(document.getElementById('view-board')); }
    if (v !== 'board' && boardOn) { boardOn = false; window.ATBoard.unmount(); }
  });
  const v = document.body.dataset.view;
  if (v === 'tools') renderTools();
  if (v === 'board' && window.ATBoard) { boardOn = true; window.ATBoard.mount(document.getElementById('view-board')); }
})();
