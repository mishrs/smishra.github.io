'use strict';
// causal inference: motivated students choose the front and score higher; drag the share of seats assigned at random;
// the apparent front-row boost falls to the real one; lever: the real boost
LIB.sims['causal-inference'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 60, MOT = 8;                                   // motivation adds 8 points and pulls students to the front
  const gy = K.lin(50, 100, 330, 100), RX0 = 640, RX1 = 950, RY = 250, rx = K.lin(0, 1, RX0, RX1);
  const COLS = {front: 190, back: 420};
  const r = rng(8), st = [];
  for (let i = 0; i < N; i++) { const mot = i < N / 2; st.push({mot, alt: i % 2, e: gauss(r), u: r(), pick: r(), j: r()}); }
  // a student's seat: with probability "random" it is assigned at random (balanced within each group); otherwise motivated students take the front 80% of the time
  const seat = (p, R) => p.u < R ? (p.alt ? 'front' : 'back') : ((p.mot ? p.pick < 0.8 : p.pick < 0.2) ? 'front' : 'back');
  const grade = (p, s) => 72 + (p.mot ? MOT : 0) + (seat(p, s.x) === 'front' ? s.lever : 0) + 3 * p.e;
  const means = s => { const g = {front: [], back: []}; for (const p of st) g[seat(p, s.x)].push(grade(p, s));
    const m = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length); return {front: m(g.front), back: m(g.back)}; };
  let E = {};
  return {
    counters: [{label: 'apparent boost', sub: 'points, front row over back', col: COL.CYAN},
      {label: 'credited to the seat wrongly', sub: 'points that belong to motivation', col: COL.PINK}],
    lever: {name: 'how much the front row really helps', min: 0, max: 6, step: 0.5, fmt: v => '+' + v + ' points'},
    init: {x: 0, lever: 1, show: false, means: false, reveal: false, ctl: false, slider: false},
    track: {x0: rx(0), x1: rx(1), toX: s => rx(s.x), fromX: px => Math.round(clamp(rx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Front row on the left, back row on the right. Height shows grades.", "step": 2, "label": "Random seats %", "ask": "Would moving the same students to the front recover the whole gap?", "choices": ["All of it", "Only part"], "why": "Motivation affects both seat choice and grades. Changing a seat leaves motivation intact."},
    beats: [
      {set: {show: true}, cap: "Sixty students choose seats. Each dot is a grade. Would the same students score higher if they sat in front?"},
      {set: {means: true}, cap: 'The front row averages well ahead. Does sitting up front raise your grade?'},
      {set: {reveal: true}, cap: 'The hidden factor: motivated students (wine) choose the front and also study more. Most of the gap is theirs.'},
      {set: {ctl: true}, cap: 'Suppose the teacher assigns some seats at random. This sets how many.'},
      {set: {x: 1}, cap: "Now seats are balanced within motivation groups. The gap is close to the true effect. Chance can still leave a small difference."},
      {set: {slider: true}, cap: 'What if the front row helped more, or not at all? Try the slider.'},
      {set: {lever: 0}, cap: 'If the seat does nothing, random seats show nothing, while chosen seats still show a gap.'},
      {set: {x: 0}, cap: 'Back to chosen seats: a big gap with no cause in the seat at all. Randomizing is what separates the seat from the student.'},
      {explore: true, cap: "Set the real boost to zero. Compare chosen and balanced seats. What caused the gap?"}],
    probe: s => { const m = means(s); return {gap: m.front - m.back}; },
    build(svg) {
      E.axis = K.axisY(svg, {x: 120, y0: gy(50), y1: gy(100), ticks: [60, 70, 80, 90].map(v => [gy(v), String(v)])});
      E.labs = [K.label(svg, COLS.front, 356, 'front row', {size: 13, anchor: 'middle'}), K.label(svg, COLS.back, 356, 'back row', {size: 13, anchor: 'middle'})];
      E.dots = K.dots(svg, N, 6);
      E.m = ['front', 'back'].map(k => el('line', {class: 'mv', x1: COLS[k] - 60, x2: COLS[k] + 60, stroke: COL.DARK, 'stroke-width': 3}, svg));
      E.mtxt = ['front', 'back'].map(k => K.label(svg, COLS[k] + 66, 0, '', {size: 13, fill: COL.DARK}));
      E.raxis = K.axisX(svg, {x0: rx(0), x1: rx(1), y: RY, ticks: [[rx(0), 'chosen'], [rx(1), 'all random']], title: 'seats assigned at random'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      st.forEach((p, i) => { const sx = COLS[seat(p, s.x)];
        LIB.moveTo(E.dots[i], sx - 50 + p.j * 100, gy(clamp(grade(p, s), 50, 100)));
        K.paint(E.dots[i], {fill: s.reveal ? (p.mot ? COL.PINK : COL.CYAN) : COL.MID, vis: s.show}); });
      K.show([E.axis, ...E.labs], s.show);
      const m = means(s);
      ['front', 'back'].forEach((k, i) => { E.m[i].setAttribute('y1', gy(m[k])); E.m[i].setAttribute('y2', gy(m[k]));
        LIB.moveTo(E.mtxt[i], 0, gy(m[k]) + 4); K.set(E.mtxt[i], m[k].toFixed(0)); });
      K.show([...E.m, ...E.mtxt], s.means);
      K.show([E.raxis, E.knob], s.ctl); LIB.moveTo(E.knob, rx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      const gap = m.front - m.back;
      return {counts: [gap.toFixed(1), Math.max(0, gap - s.lever).toFixed(1)], show: s.means, total: `real boost +${s.lever}`};
    }};
};
