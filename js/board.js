/* Académie SMC & ICT — Tableau d'analyse : graphique de l'or simple à utiliser, dans le style TradingView.
   Tracés automatiques (FVG avec ligne 50 %, +CISD / −CISD, structure HH / HL / LH / LL, order blocks, Haut / Bas),
   outils de dessin (projection à main levée, niveau, zone, gomme, annuler) et mode entraînement : la suite est cachée,
   on dessine sa projection puis on révèle les bougies une à une. Les tracés automatiques ne voient jamais les bougies cachées. */
window.ATBoard = (function () {
  'use strict';
  const KEY = 'at:board:v1', X = () => window.ATXau, L = () => window.AT.lib;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f2 = x => window.AT ? window.AT.fmt(x, 2) : (+x).toFixed(2);
  const TFS = [['5m', '5 min'], ['15m', '15 min'], ['1h', '1 h'], ['4h', '4 h'], ['1d', 'Jour']];
  const SHOW = [['fvg', 'FVG', 'Zones de déséquilibre, avec la ligne pointillée du milieu (50 %)'], ['cisd', 'CISD', 'Changement de livraison : +CISD haussier, −CISD baissier'],
    ['struct', 'Structure', 'Points HH, HL, LH, LL confirmés'], ['ob', 'Order blocks', 'Dernière bougie opposée avant une cassure de structure'], ['hl', 'Haut / Bas', 'Plus haut et plus bas de la partie visible']];
  const I = (n, s) => window.ATIcon ? window.ATIcon(n, s) : '';
  const TOOLS = [['pan', 'move', 'Déplacer', 'Glissez pour faire défiler, pincez ou molette pour zoomer.'],
    ['proj', 'pencil', 'Projection', 'Dessinez au doigt le chemin que vous attendez, comme sur TradingView.'],
    ['level', 'level', 'Niveau', 'Touchez le graphique : une ligne horizontale est posée à ce prix.'],
    ['zone', 'zone', 'Zone', 'Glissez d\'un coin à l\'autre pour encadrer une zone (FVG, OB, range…).'],
    ['erase', 'eraser', 'Gomme', 'Touchez un dessin pour le supprimer.']];
  const st = loadS();
  function loadS() { const d = { tf: '1h', show: { fvg: true, cisd: true, struct: false, ob: false, hl: true }, bw: true, draw: {} };
    try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return Object.assign(d, s, { show: Object.assign(d.show, s.show || {}) }); } catch (e) { return d; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  let M = null; // état monté
  function html() {
    return `<div class="bd">
      <div class="bd-head"><div><h2>Tableau d'analyse</h2><p class="sub">Or (XAUUSD) · bougies réelles · tracés SMC / ICT automatiques et vos dessins</p></div>
        <button class="iconbtn" type="button" data-b="help">${I('help', 16)}Mode d'emploi</button></div>
      <div class="card bd-help" data-b="helpbox" hidden><ol>
        <li><b>Choisissez l'unité de temps</b> (5 min à Jour).</li>
        <li><b>Allumez les tracés</b> qui vous intéressent : FVG, CISD, structure… Un toucher les allume ou les éteint.</li>
        <li><b>Dessinez</b> : choisissez un outil, puis touchez ou glissez sur le graphique. Revenez sur <b>Déplacer</b> pour faire défiler.</li>
        <li><b>Entraînez-vous</b> : « Cacher la suite » vous place à une date au hasard. Dessinez votre projection, puis révélez les bougies une à une et comparez.</li></ol>
        <p class="sub">Vos dessins sont gardés sur cet appareil, pour chaque unité de temps.</p></div>
      <div class="card bd-bar">
        <div class="bd-grp"><span class="lbl">Unité</span><div class="seg" data-b="tf">${TFS.map(([k, t]) => `<button type="button" data-tf="${k}">${t}</button>`).join('')}</div></div>
        <div class="bd-grp"><span class="lbl">Tracés auto</span><div class="bd-chips" data-b="show">${SHOW.map(([k, t, d]) => `<button type="button" class="chip" data-s="${k}" title="${esc(d)}">${t}</button>`).join('')}</div></div>
        <div class="bd-grp"><span class="lbl">Dessin</span><div class="bd-tools" data-b="tools">${TOOLS.map(([k, i, t]) => `<button type="button" data-tool="${k}" title="${esc(t)}">${I(i)}<span>${t}</span></button>`).join('')}
          <span class="bd-sep"></span><button type="button" data-b="undo" title="Annuler">${I('undo')}<span>Annuler</span></button><button type="button" data-b="clear" title="Tout effacer">${I('trash')}<span>Effacer</span></button></div></div>
      </div>
      <p class="bd-tip" data-b="tip"></p>
      <div class="card bd-chartcard"><div class="bd-chart"><div class="bd-c"></div><canvas class="bd-ov"></canvas></div>
        <div class="bd-train"><button class="btn" type="button" data-b="hide">${I('shuffle', 16)}<span>Cacher la suite</span></button>
          <span data-b="trainctl" hidden><button class="btn" type="button" data-b="step" data-n="1">${I('play', 14)}1 bougie</button><button class="btn" type="button" data-b="step" data-n="10">${I('ffwd', 14)}10 bougies</button>
          <button class="btn" type="button" data-b="live">Tout montrer</button></span>
          <span class="sub" data-b="trainlbl"></span>
          <label class="bd-bw"><input type="checkbox" data-b="bw"> Bougies noir et blanc</label></div></div>
      <p class="note" data-b="src">Chargement des bougies réelles…</p>
      <div class="bd-legend"><span><i class="lg fvg"></i>FVG (pointillé = 50 %)</span><span><i class="lg cisd"></i>+CISD / −CISD</span><span><i class="lg ob"></i>Order block</span><span><i class="lg proj"></i>Vos dessins</span></div>
    </div>`;
  }

  function mount(root) {
    unmount(); root.innerHTML = html(); const q = s => root.querySelector(`[data-b="${s}"]`);
    M = { root, q, tool: 'pan', rows: [], n: 0, train: false, drawing: null, chart: null };
    q('help').onclick = () => { q('helpbox').hidden = !q('helpbox').hidden; };
    q('tf').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.tf === st.tf) return; st.tf = b.dataset.tf; save(); loadTf(); };
    q('show').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.show[b.dataset.s] = !st.show[b.dataset.s]; save(); syncUI(); compute(); };
    q('tools').onclick = e => { const b = e.target.closest('[data-tool]'); if (!b) return; M.tool = b.dataset.tool; syncUI(); };
    q('undo').onclick = () => { const d = drawings(); d.pop(); save(); draw(); };
    q('clear').onclick = () => { if (!drawings().length || !confirm('Effacer tous vos dessins sur cette unité de temps ?')) return; setDrawings([]); draw(); };
    q('bw').checked = !!st.bw; q('bw').onchange = () => { st.bw = q('bw').checked; save(); styleSeries(); };
    q('hide').onclick = hideFuture; q('live').onclick = () => { M.train = false; M.n = M.rows.length; setData(true); syncUI(); };
    root.querySelectorAll('[data-b="step"]').forEach(b => b.onclick = () => { M.n = Math.min(M.rows.length, M.n + +b.dataset.n); if (M.n >= M.rows.length) M.train = false; setData(false); syncUI(); });
    makeChart(); syncUI(); loadTf();
  }
  function unmount() { if (!M) return; if (M.ro) M.ro.disconnect(); if (M.chart) M.chart.remove(); M = null; }

  function syncUI() {
    const { q, root } = M;
    q('tf').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tf === st.tf)));
    q('show').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(!!st.show[b.dataset.s])));
    q('tools').querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === M.tool)));
    const t = TOOLS.find(x => x[0] === M.tool); q('tip').innerHTML = `<b>${t[2]}</b> — ${t[3]}`;
    M.ov.style.pointerEvents = M.tool === 'pan' ? 'none' : 'auto'; M.ov.style.cursor = M.tool === 'pan' ? '' : 'crosshair';
    q('trainctl').hidden = !M.train; q('hide').querySelector('span').textContent = M.train ? 'Autre date au hasard' : 'Cacher la suite';
    q('trainlbl').textContent = M.train ? `Entraînement : ${M.rows.length - M.n} bougies cachées. Dessinez votre projection puis révélez.` : '';
    root.classList.toggle('bd-training', M.train);
  }

  /* ---------------- graphique ---------------- */
  function makeChart() {
    const LC = window.LightweightCharts, el = M.root.querySelector('.bd-c');
    M.el = el; M.ov = M.root.querySelector('.bd-ov'); M.g = M.ov.getContext('2d');
    const tz = X().NY, fmtT = t => X().fday(t, tz).replace(/ \d{4}$/, '') + ' ' + X().fhm(t, tz);
    M.chart = LC.createChart(el, { autoSize: true, crosshair: { mode: 0 },
      layout: { background: { type: 'solid', color: '#ffffff' }, textColor: '#131722', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 11 },
      grid: { vertLines: { color: '#f2f3f5' }, horzLines: { color: '#f2f3f5' } }, rightPriceScale: { borderColor: '#e0e3eb' },
      timeScale: { borderColor: '#e0e3eb', timeVisible: true, rightOffset: 25, tickMarkFormatter: t => X().fhm(t, tz) === '00:00' || st.tf === '1d' ? X().fday(t, tz).slice(4, 10) : X().fhm(t, tz) },
      localization: { locale: 'fr-FR', priceFormatter: p => f2(p), timeFormatter: t => fmtT(t) }, handleScroll: { vertTouchDrag: false } });
    M.series = M.chart.addCandlestickSeries({ priceLineVisible: true }); styleSeries();
    M.chart.timeScale().subscribeVisibleLogicalRangeChange(() => { schedule(); });
    M.ro = new ResizeObserver(schedule); M.ro.observe(el);
    bindDraw();
  }
  function styleSeries() {
    const o = st.bw ? { upColor: '#ffffff', downColor: '#131722', borderUpColor: '#131722', borderDownColor: '#131722', wickUpColor: '#131722', wickDownColor: '#131722' }
      : { upColor: '#089981', downColor: '#f23645', borderUpColor: '#089981', borderDownColor: '#f23645', wickUpColor: '#089981', wickDownColor: '#f23645' };
    M.series.applyOptions(o);
  }
  async function loadTf() {
    syncUI(); M.q('src').textContent = 'Chargement des bougies réelles…'; const tf = st.tf;
    try { const d = await X().load(tf); if (!M || st.tf !== tf) return;
      M.rows = d.rows; M.n = M.rows.length; M.train = false; setData(true); syncUI();
      M.q('src').textContent = `Source : ${d.label} (${d.from}), heures de New York. ${X().NOTE}`;
    } catch (e) { if (M) M.q('src').innerHTML = `<b>Graphique indisponible</b> : ${esc(e.message || e)}. Aucune donnée de remplacement n'est affichée.`; }
  }
  function setData(fit) {
    const vis = M.rows.slice(0, M.n);
    M.series.setData(vis.map(r => ({ time: r.t, open: r.o, high: r.h, low: r.l, close: r.c })));
    if (fit) { const n = vis.length, w = M.el.clientWidth < 600 ? 55 : 130; M.chart.timeScale().setVisibleLogicalRange({ from: n - w, to: n + Math.round(w / 5) }); }
    compute();
  }
  function hideFuture() {
    const N = M.rows.length; if (N < 400) return;
    M.n = 250 + Math.floor(Math.random() * (N - 400)); M.train = true; setDrawings([]); setData(true); syncUI();
  }

  /* ---------------- tracés automatiques (calculés sur les bougies visibles seulement) ---------------- */
  function compute() {
    const c = M.rows.slice(0, M.n), lib = L(), A = { fvg: [], cisd: [], sw: null, ob: [] }; M.auto = A;
    if (c.length < 30) return schedule();
    const atr = lib.atrArr(c, 14), from = Math.max(2, c.length - 1500);
    if (st.show.fvg) { const g = lib.fairValueGaps(c.slice(from - 2), atr.slice(from - 2)).map(x => Object.assign(x, { i: x.i + from - 2, created: x.created + from - 2 }));
      g.forEach(x => { x.end = -1; for (let j = x.created + 1; j < c.length; j++) if (x.dir === 1 ? c[j].l <= x.bot : c[j].h >= x.top) { x.end = j; break; } }); A.fvg = g; }
    if (st.show.cisd) A.cisd = X().cisdList(c, atr).filter(x => x.k >= from);
    if (st.show.struct || st.show.ob) { const sw = lib.findSwings(c, 3); A.sw = sw; if (st.show.ob) A.ob = lib.orderBlocks(c, lib.marketStructure(c, sw).events).filter(o => o.i >= from); }
    schedule();
  }

  /* ---------------- dessins de l'élève (ancrés en index de bougie + prix) ---------------- */
  const dkey = () => (M && M.train ? 'train' : st.tf);
  function drawings() { const k = dkey(); if (k === 'train') return M.trainD || (M.trainD = []); return st.draw[k] || (st.draw[k] = []); }
  function setDrawings(a) { if (dkey() === 'train' || (M && M.train)) M.trainD = a; else { st.draw[st.tf] = a; save(); } }
  function pt(e) { const r = M.ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const l = M.chart.timeScale().coordinateToLogical(x), p = M.series.coordinateToPrice(y); return l == null || p == null ? null : { l, p, x, y }; }
  function bindDraw() {
    const ov = M.ov;
    ov.addEventListener('pointerdown', e => { if (M.tool === 'pan') return; const a = pt(e); if (!a) return; e.preventDefault(); ov.setPointerCapture(e.pointerId);
      if (M.tool === 'erase') { eraseAt(a); return; }
      if (M.tool === 'level') { drawings().push({ k: 'level', l: a.l, p: a.p }); persist(); return; }
      M.drawing = M.tool === 'proj' ? { k: 'proj', pts: [[a.l, a.p]] } : { k: 'zone', l1: a.l, p1: a.p, l2: a.l, p2: a.p }; schedule(); });
    ov.addEventListener('pointermove', e => { const d = M.drawing; if (!d) return; const a = pt(e); if (!a) return;
      if (d.k === 'proj') { const last = d.pts[d.pts.length - 1], lx = M.chart.timeScale().logicalToCoordinate(last[0]), ly = M.series.priceToCoordinate(last[1]);
        if (lx == null || Math.hypot(a.x - lx, a.y - ly) > 4) d.pts.push([a.l, a.p]); } else { d.l2 = a.l; d.p2 = a.p; } schedule(); });
    const end = () => { const d = M.drawing; if (!d) return; M.drawing = null;
      if ((d.k === 'proj' && d.pts.length > 2) || (d.k === 'zone' && Math.abs(d.l2 - d.l1) > 0.5)) { drawings().push(d); persist(); } else schedule(); };
    ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end);
  }
  function persist() { if (!M.train) save(); schedule(); }
  function eraseAt(a) {
    const ts = M.chart.timeScale(), X_ = l => ts.logicalToCoordinate(l), Y = p => M.series.priceToCoordinate(p), d = drawings(); let best = -1, bd = 14;
    d.forEach((s, i) => { let dist = 1e9;
      if (s.k === 'level') { const x0 = X_(s.l); dist = Math.abs(a.y - Y(s.p)) + (a.x < x0 - 6 ? 1e9 : 0); }
      else if (s.k === 'zone') { const x1 = Math.min(X_(s.l1), X_(s.l2)), x2 = Math.max(X_(s.l1), X_(s.l2)), y1 = Math.min(Y(s.p1), Y(s.p2)), y2 = Math.max(Y(s.p1), Y(s.p2)); if (a.x >= x1 && a.x <= x2 && a.y >= y1 && a.y <= y2) dist = 0; }
      else s.pts.forEach(([l, p]) => { dist = Math.min(dist, Math.hypot(a.x - X_(l), a.y - Y(p))); });
      if (dist < bd) { bd = dist; best = i; } });
    if (best >= 0) { d.splice(best, 1); persist(); }
  }

  /* ---------------- rendu de la couche de dessin ---------------- */
  let raf = 0; function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
  function draw() {
    if (!M) return; const el = M.el, ov = M.ov, g = M.g, W = el.clientWidth, H = el.clientHeight, dpr = window.devicePixelRatio || 1;
    ov.width = W * dpr; ov.height = H * dpr; ov.style.width = W + 'px'; ov.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const c = M.rows.slice(0, M.n); if (!c.length) return;
    const ts = M.chart.timeScale(), rng = ts.getVisibleLogicalRange(), pw = W - (M.chart.priceScale('right').width() || 60);
    const X_ = l => ts.logicalToCoordinate(l), Y = p => M.series.priceToCoordinate(p), A = M.auto || {};
    const lo = rng ? Math.floor(rng.from) - 2 : 0, hi = rng ? Math.ceil(rng.to) : c.length, inV = (a, b) => b >= lo && a <= hi;
    g.save(); g.beginPath(); g.rect(0, 0, pw, H); g.clip();
    // FVG
    (A.fvg || []).filter(x => (x.end < 0 || x.end > c.length - 40) && inV(x.i - 1, x.end < 0 ? c.length + 8 : x.end)).slice(-14).forEach(x => { // FVG encore ouverts (ou comblés très récemment) : graphique lisible
      const x1 = X_(x.i - 1), x2 = X_(x.end < 0 ? c.length + 8 : x.end), y1 = Y(x.top), y2 = Y(x.bot); if (x1 == null || x2 == null || y1 == null || y2 == null) return;
      const open = x.end < 0; g.fillStyle = x.dir === 1 ? `rgba(76,175,80,${open ? .2 : .09})` : `rgba(242,54,69,${open ? .16 : .07})`; g.fillRect(x1, y1, x2 - x1, y2 - y1);
      const ym = Y((x.top + x.bot) / 2); g.strokeStyle = `rgba(156,39,176,${open ? .85 : .4})`; g.lineWidth = 1.2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x1, ym); g.lineTo(x2, ym); g.stroke(); g.setLineDash([]); });
    // order blocks
    (A.ob || []).filter(o => !o.broken && inV(o.i, c.length)).slice(-6).forEach(o => { const x1 = X_(o.i), x2 = X_(Math.min(c.length + 8, o.created + 40)), y1 = Y(o.top), y2 = Y(o.bot); if (x1 == null || x2 == null || y1 == null || y2 == null) return;
      g.fillStyle = o.dir === 1 ? 'rgba(41,98,255,.12)' : 'rgba(255,152,0,.14)'; g.strokeStyle = o.dir === 1 ? 'rgba(41,98,255,.6)' : 'rgba(255,152,0,.7)'; g.lineWidth = 1;
      g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeRect(x1, y1, x2 - x1, y2 - y1); g.fillStyle = g.strokeStyle; g.font = '600 10px Inter, sans-serif'; g.fillText(o.dir === 1 ? 'OB+' : 'OB−', x1 + 3, y1 + 11); });
    // CISD
    g.font = 'italic 11px Georgia, serif';
    (A.cisd || []).filter(x => inV(x.s, x.k + 10)).slice(-15).forEach(x => { const x1 = X_(x.s), x2 = X_(x.k + 6), y = Y(x.lvl); if (x1 == null || x2 == null || y == null) return;
      g.strokeStyle = '#131722'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
      g.fillStyle = x.dir === 1 ? '#089981' : '#f23645'; g.fillText(x.dir === 1 ? '+CISD' : '−CISD', x2 + 4, y + 4); });
    // structure
    if (A.sw && st.show.struct) { g.font = '600 10px Inter, sans-serif'; g.textAlign = 'center';
      [[A.sw.hs, 1], [A.sw.ls, -1]].forEach(([arr, k]) => arr.forEach((s, i) => { if (!i || s.conf >= c.length || !inV(s.i, s.i)) return; const up = s.p > arr[i - 1].p, x = X_(s.i), y = Y(s.p); if (x == null || y == null) return;
        g.fillStyle = up ? '#089981' : '#f23645'; g.fillText((up ? 'H' : 'L') + (k === 1 ? 'H' : 'L'), x, k === 1 ? y - 8 : y + 16); }));
      g.textAlign = 'left'; }
    g.restore();
    // Haut / Bas de la partie visible
    if (st.show.hl) { let h = -Infinity, l = Infinity; for (let i = Math.max(0, lo); i <= Math.min(c.length - 1, hi); i++) { h = Math.max(h, c[i].h); l = Math.min(l, c[i].l); }
      if (isFinite(h)) [['Haut', h], ['Bas', l]].forEach(([t, p]) => { const y = Y(p); if (y == null) return; g.font = '600 11px Inter, sans-serif';
        const s = `${t}  ${f2(p)}`, tw = g.measureText(s).width + 12; g.fillStyle = '#e3effd'; g.fillRect(pw - tw - 4, y - 9, tw, 18); g.fillStyle = '#131722'; g.fillText(s, pw - tw + 2, y + 4); }); }
    // dessins
    g.save(); g.beginPath(); g.rect(0, 0, pw, H); g.clip();
    drawings().concat(M.drawing ? [M.drawing] : []).forEach(s => {
      g.strokeStyle = '#131722'; g.lineWidth = 2;
      if (s.k === 'level') { const x = X_(s.l), y = Y(s.p); if (y == null) return; g.setLineDash([]); g.lineWidth = 1.4; g.strokeStyle = '#2962ff'; g.beginPath(); g.moveTo(x == null ? 0 : x, y); g.lineTo(pw, y); g.stroke();
        g.fillStyle = '#2962ff'; g.font = '600 10px Inter, sans-serif'; g.fillText(f2(s.p), Math.max(4, (x || 0) + 4), y - 4); }
      else if (s.k === 'zone') { const x1 = X_(s.l1), x2 = X_(s.l2), y1 = Y(s.p1), y2 = Y(s.p2); if ([x1, x2, y1, y2].some(v => v == null)) return;
        g.fillStyle = 'rgba(76,175,80,.22)'; g.strokeStyle = 'rgba(56,142,60,.9)'; g.lineWidth = 1; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.strokeRect(x1, y1, x2 - x1, y2 - y1);
        const ym = (y1 + y2) / 2; g.strokeStyle = 'rgba(156,39,176,.85)'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x1, ym); g.lineTo(x2, ym); g.stroke(); g.setLineDash([]); }
      else { const P = s.pts.map(([l, p]) => [X_(l), Y(p)]).filter(([x, y]) => x != null && y != null); if (P.length < 2) return;
        g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; g.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
        g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); g.stroke();
        const [ax, ay] = P[P.length - 1], [bx, by] = P[Math.max(0, P.length - 4)], an = Math.atan2(ay - by, ax - bx); g.beginPath();
        g.moveTo(ax, ay); g.lineTo(ax - 10 * Math.cos(an - .4), ay - 10 * Math.sin(an - .4)); g.moveTo(ax, ay); g.lineTo(ax - 10 * Math.cos(an + .4), ay - 10 * Math.sin(an + .4)); g.stroke(); }
    });
    g.restore();
    // limite des bougies cachées
    if (M.train) { const x = X_(M.n - 0.5); if (x != null && x < pw) { g.fillStyle = 'rgba(19,23,34,.04)'; g.fillRect(x, 0, pw - x, H); g.strokeStyle = 'rgba(19,23,34,.35)'; g.setLineDash([3, 4]);
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.setLineDash([]); g.fillStyle = '#5d606b'; g.font = '600 10px Inter, sans-serif'; g.fillText('suite cachée', x + 6, 14); } }
  }

  return { mount, unmount };
})();
