'use strict';
// rational inattention (Sims 2003), as costly information acquisition: forty trips, six cereals each, true values v ~ N(0, 1).
// Reading n label lines per box gives an estimate v + 1.5·z / √(1 + 3n). You take the box that looks best. Each line costs 1;
// a worse pick costs stakes × (best value − picked value). Drag n; best n minimises the total; lever: the stakes
LIB.sims['rational-inattention'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, B = 6, NMAX = 10, SD = 1.5;
  const cx = j => 150 + j * 52, RX0 = 720, RX1 = 950, RY = 340, nx = K.lin(0, NMAX, RX0, RX1);
  const r = rng(223), trips = []; for (let i = 0; i < N; i++) { const bx = []; for (let j = 0; j < B; j++) bx.push({v: gauss(r), z: gauss(r)}); trips.push(bx); }
  const order = (t, n) => t.map((b, j) => ({j, e: b.v + SD * b.z / Math.sqrt(1 + 3 * n)})).sort((a, b) => b.e - a.e).map(o => o.j);
  const bestOf = t => t.reduce((m, b, j) => b.v > t[m].v ? j : m, 0);
  const tally = (n, L) => { let wrong = 0, gap = 0; for (const t of trips) { const pick = order(t, n)[0], bj = bestOf(t);
    if (pick !== bj) { wrong++; gap += t[bj].v - t[pick].v; } } return {wrong, lines: N * B * n, cost: L * gap + N * B * n}; };
  // the best number of lines minimises expected cost, estimated on 1,500 trips apart from the forty shown
  const big = (() => { const r2 = rng(5), out = []; for (let i = 0; i < 1500; i++) { const bx = []; for (let j = 0; j < B; j++) bx.push({v: gauss(r2), z: gauss(r2)}); out.push(bx); } return out; })();
  const expCost = (n, L) => { let gap = 0; for (const t of big) { const pick = order(t, n)[0], bj = bestOf(t); gap += t[bj].v - t[pick].v; } return L * gap / big.length + B * n; };
  const best = L => K.argbest(n => expCost(n, L) * N, K.range(0, NMAX, 1));
  let E = {};
  return {
    counters: [{label: 'trips you took home a worse cereal', sub: 'the label held the answer; you didn\'t read it', col: COL.CORAL},
      {label: 'label lines read', sub: 'attention spent, across all trips', col: COL.BLUE}],
    lever: {name: 'what a worse cereal costs you', min: 10, max: 600, step: 10, fmt: v => v + ' lines\' worth per point of taste'},
    init: {x: 0, lever: 150, show: false, ctl: false, bench: false, slider: false},
    track: {x0: nx(0), x1: nx(NMAX), toX: s => nx(s.x), fromX: px => Math.round(clamp(nx.inv(px), 0, NMAX))},
    decision: {"key": "Each row is a trip. The first box is the one you pick.", "step": 2, "label": "Lines per box", "ask": "Reading one more line on each of six boxes costs how many lines per trip?", "choices": ["One", "Six"], "why": "The information cost repeats for every box. The gain depends on how bad a mistaken pick would be."},
    beats: [
      {set: {show: true}, cap: 'Forty trips down the cereal aisle, six boxes each. Each row is a trip, boxes in the order they appeal to you; green is the one you would actually like best.'},
      {set: {ctl: true}, cap: 'You take the leftmost box. This sets how many label lines you read per box. Reading none, you go by the front of the box and often pick wrong.'},
      {set: {x: NMAX}, cap: 'Read ten lines a box: you usually find the best, and the trip becomes an afternoon of reading.'},
      {set: {bench: true}, cap: 'Rational inattention treats attention as a budget: read until one more line is worth less than the wrong picks it would prevent.'},
      {set: {x: 'best'}, cap: 'Here you read a couple of lines a box and accept some wrong picks, because more reading would cost more than it saves.'},
      {set: {slider: true}, cap: 'What if a worse cereal cost you more? Try the slider.'},
      {set: {lever: 500}, cap: 'With more at stake, each line saves more than it costs, and attention is worth spending.'},
      {set: {x: 'best'}, cap: 'Read more when more rides on the choice. Inattention is a sensible budget, not a lapse.'},
      {explore: true, cap: "Read one more line on every box. Does the smaller shortfall repay 240 extra lines over forty trips?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.rows = trips.map(() => { const g = K.group(svg); const cells = []; for (let j = 0; j < B; j++) cells.push(el('rect', {class: 'mv', y: 0, width: 44, height: 5, rx: 1}, g));
        const ring = el('rect', {x: cx(0) - 2, y: -1.5, width: 48, height: 8, rx: 2, fill: 'none', stroke: COL.PURPLE, 'stroke-width': 1.5}, g); return {g, cells, ring}; });
      E.lab = K.label(svg, cx(0), 98, 'your pick ↓', {size: 12.5, fill: COL.PURPLE});
      E.lab2 = K.label(svg, cx(B - 1) + 44, 98, 'least appealing', {size: 12.5, anchor: 'end'});
      E.naxis = K.axisX(svg, {x0: nx(0), x1: nx(NMAX), y: RY, ticks: [0, 2, 4, 6, 8, 10].map(v => [nx(v), String(v)]), title: 'label lines read per box'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      trips.forEach((t, i) => { const R = E.rows[i], o = order(t, s.x), bj = bestOf(t); LIB.moveTo(R.g, 0, 108 + i * 7);
        o.forEach((j, pos) => { const c = R.cells[j]; LIB.moveTo(c, cx(pos), 0); c.setAttribute('fill', j === bj ? COL.MINT : COL.LIGHT); });
        K.show(R.ring, s.ctl); K.show(R.g, s.show); });
      K.show([E.lab, E.lab2], s.ctl && s.show);
      K.show([E.naxis, E.knob], s.ctl); LIB.moveTo(E.knob, nx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, nx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.wrong, t.lines], show: s.ctl, total: `total cost: ${Math.round(t.cost)} lines' worth`};
    }};
};
