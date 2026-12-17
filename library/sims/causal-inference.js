'use strict';
// causal inference, the plain version: thirty-two students choose their seats and the front row scores higher. Motivated
// students both choose the front and study more. Draw the seats at random and the front row's lead shrinks to what the seat
// itself does; make the seat do nothing and random seats show no lead, while chosen seats still do.
LIB.sims['causal-inference'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 32, MOT = 8;                                   // motivation adds 8 points and pulls students to the front
  const gy = K.lin(50, 100, 330, 100), RX0 = 640, RX1 = 950, RY = 250, rx = K.lin(0, 1, RX0, RX1);
  const COLS = {front: 190, back: 420};
  const r = rng(8), st = [];
  // fixed students: in each group (16 motivated, 16 not), pairs share the same luck, so seats drawn at random split every
  // pair across the rows and the luck cancels; when students choose, 12 of 16 motivated and 4 of 16 others take the front
  const LUCK = [-1.5, -0.9, -0.5, -0.15, 0.15, 0.5, 0.9, 1.5];
  for (let i = 0; i < N; i++) { const mot = i < N / 2, k = i % 16; st.push({mot, alt: k % 2, e: LUCK[k >> 1], u: 0, pick: ((k * 7) % 16 + 0.5) / 16, j: r()}); }
  // a student's seat: with probability "random" it is assigned at random (balanced within each group); otherwise motivated students take the front 80% of the time
  const seat = (p, R) => R >= 0.5 ? (p.alt ? 'front' : 'back') : ((p.mot ? p.pick < 0.75 : p.pick < 0.25) ? 'front' : 'back');
  const grade = (p, s) => 72 + (p.mot ? MOT : 0) + (seat(p, s.x) === 'front' ? s.lever : 0) + 3 * p.e;
  const means = s => { const g = {front: [], back: []}; for (const p of st) g[seat(p, s.x)].push(grade(p, s));
    const m = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length); return {front: m(g.front), back: m(g.back)}; };
  let E = {};
  const lead = s => { const m = means(s); return m.front - m.back; };
  return {
    counters: [{label: 'front row\'s lead, in points', sub: '', col: COL.PINK}],
    lever: {name: 'what the front row really adds', min: 0, max: 6, step: 0.5, fmt: v => '+' + v + ' points'},
    init: {x: 0, lever: 1, show: false, means: false, reveal: false},
    track: {x0: rx(0), x1: rx(1), toX: s => rx(s.x), fromX: px => Math.round(clamp(rx.inv(px), 0, 1) * 20) / 20},
    beats: [
      {set: {show: true}, cap: 'each dot is one student\'s grade, front row or back'},
      {set: {means: true}, cap: 'students chose their seats: the front row leads by 5 points'},
      {set: {reveal: true}, cap: 'pink students are motivated, and most chose the front'},
      {set: {x: 1}, cap: 'draw every seat at random: the lead shrinks to 1 point'},
      {set: {lever: 0}, cap: 'if the seat added nothing, random seats would show no lead'},
      {set: {x: 0}, cap: 'let students choose again: a 4-point lead appears anyway'},
      {explore: true, cap: 'only random seats separate the seat from the student'}],
    probe: s => ({lead: lead(s)}),
    build(svg) {
      E.axis = K.axisY(svg, {x: 120, y0: gy(50), y1: gy(100), ticks: [60, 70, 80, 90].map(v => [gy(v), String(v)])});
      E.labs = [K.label(svg, COLS.front, 358, 'front row', {size: 17, anchor: 'middle'}), K.label(svg, COLS.back, 358, 'back row', {size: 17, anchor: 'middle'})];
      E.dots = K.dots(svg, N, 9);
      E.m = ['front', 'back'].map(k => el('line', {class: 'mv', x1: COLS[k] - 70, x2: COLS[k] + 70, stroke: COL.DARK, 'stroke-width': 4}, svg));
      E.mtxt = ['front', 'back'].map(k => K.label(svg, COLS[k] + 78, 0, '', {size: 17, fill: COL.DARK}));
      E.raxis = K.axisX(svg, {x0: rx(0), x1: rx(1), y: RY, ticks: [[rx(0), 'chosen'], [rx(1), 'random']], title: 'how seats are given', size: 15});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      st.forEach((p, i) => { const sx = COLS[seat(p, s.x)];
        LIB.moveTo(E.dots[i], sx - 55 + p.j * 110, gy(clamp(grade(p, s), 50, 100)));
        K.paint(E.dots[i], {fill: s.reveal ? (p.mot ? COL.PINK : COL.CYAN) : '#BDB6AF', vis: s.show}); });
      K.show([E.axis, ...E.labs], s.show);
      const m = means(s);
      ['front', 'back'].forEach((k, i) => { E.m[i].setAttribute('y1', gy(m[k])); E.m[i].setAttribute('y2', gy(m[k]));
        LIB.moveTo(E.mtxt[i], 0, gy(m[k]) + 6); K.set(E.mtxt[i], m[k].toFixed(0)); });
      K.show([...E.m, ...E.mtxt], s.means);
      const ctl = s.x > 0 || s.lever !== 1;
      K.show([E.raxis, E.knob], ctl); LIB.moveTo(E.knob, rx(s.x), 0);
      const legend = [];
      if (s.show && !s.reveal) legend.push({mark: 'dot', col: '#BDB6AF', label: 'one student'});
      if (s.reveal) legend.push({mark: 'dot', col: COL.PINK, label: 'motivated student'}, {mark: 'dot', col: COL.CYAN, label: 'other student'});
      if (s.means) legend.push({mark: 'line', col: COL.DARK, label: 'row average'});
      return {counts: [lead(s).toFixed(0)], show: s.means, legend, slider: s.lever !== 1};
    }};
};
