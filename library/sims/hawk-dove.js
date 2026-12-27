'use strict';
// hawk–dove: a parking spot worth V; when both insist they share damage C (C > V). Drag q, how often drivers insist;
// insisting and yielding pay the same at q* = V/C, the stable mix; lever: the damage C
LIB.sims['hawk-dove'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const V = 4, N = 40;
  const qx = K.lin(0, 1, 640, 950), py = K.lin(-6, 4, 360, 120), RY = 380;
  const r = rng(97), pairs = []; for (let i = 0; i < N; i++) pairs.push([r(), r()]);
  const payH = (q, C) => q * (V - C) / 2 + (1 - q) * V, payD = q => (1 - q) * V / 2;
  const qStar = C => clamp(V / C, 0, 1);
  const tally = (q, C) => { let crash = 0, yielded = 0; for (const [a, b] of pairs) { const ha = a < q, hb = b < q;
    if (ha && hb) crash++; else if (ha !== hb) yielded++; } return {crash, damage: crash * C / 2, yielded}; };
  let E = {};
  return {
    counters: [{label: 'damage from both insisting', sub: 'total damage across forty meetings', col: COL.CORAL},
      {label: 'spots given up', sub: 'one driver yields to the other', col: COL.BLUE}],
    lever: {name: 'damage when both insist', min: 5, max: 24, step: 1, fmt: v => v + ' (the spot is worth 4)'},
    init: {x: 0.1, lever: 10, show: false, ctl: false, pays: false, bench: false, slider: false},
    track: {x0: qx(0), x1: qx(1), toX: s => qx(s.x), fromX: px => Math.round(clamp(qx.inv(px), 0, 1) * 20) / 20},
    decision: {"key": "Compare what insisting and yielding pay against the same crowd.", "step": 2, "label": "Drivers insisting %", "ask": "If crashes cost twice as much, will the stable share insisting rise or fall?", "choices": ["Rise", "Fall"], "why": "A costlier collision makes insisting less attractive against the same population."},
    beats: [
      {set: {show: true}, cap: 'Forty times, two drivers reach the same parking spot. Each pair is drawn side by side.'},
      {set: {ctl: true}, cap: 'This sets how often a driver insists (rust) rather than yields (blue). When few insist, insisting gets you the spot.'},
      {set: {x: 0.9}, cap: 'When most insist, most meetings end in a dented bumper: damage that costs more than the spot is worth.'},
      {set: {pays: true}, cap: 'The lines show what insisting and yielding pay against the drivers out there. Whichever pays more spreads.'},
      {set: {bench: true}, cap: 'They pay the same where four drivers in ten insist, the spot\'s worth divided by the damage. Away from it the rarer choice does better and grows, so this hawk–dove mix is stable.'},
      {set: {x: 'best'}, cap: 'Here no driver gains by switching. There is no single right move: drivers insist some of the time and yield the rest.'},
      {set: {slider: true}, cap: 'What if a crash did more damage? Try the slider.'},
      {set: {lever: 20}, cap: 'With costlier crashes, insisting must be rarer to pay its way.'},
      {set: {x: 'best'}, cap: 'The stable mix is the value of the spot over the cost of the fight.'},
      {explore: true, cap: "Double the crash cost. Find where yielding and insisting pay equally."}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(qStar(s.lever) * 20) / 20; },
    probe: s => ({...tally(s.x, s.lever), qStar: qStar(s.lever), H: payH(s.x, s.lever), D: payD(s.x)}),
    build(svg) {
      E.pairs = pairs.map((p, i) => { const g = K.group(svg); LIB.moveTo(g, 80 + (i % 8) * 64, 120 + Math.floor(i / 8) * 52);
        const a = el('circle', {cx: 0, cy: 0, r: 10}, g), b = el('circle', {cx: 24, cy: 0, r: 10}, g);
        const x = el('path', {d: 'M5,-12 l14,24 M19,-12 l-14,24', stroke: COL.DARK, 'stroke-width': 2.5}, g); return {g, a, b, x}; });
      E.axes = K.group(svg);
      el('line', {x1: qx(0), x2: qx(1), y1: py(0), y2: py(0), stroke: COL.LIGHT, 'stroke-width': 1.5}, E.axes);
      LIB.txt(E.axes, qx(0), 84, 'what each choice pays', {size: 12.5});
      E.cH = K.curve(svg, {col: COL.CORAL, w: 3}); E.cD = K.curve(svg, {col: COL.BLUE, w: 3});
      E.lH = K.label(svg, qx(0) + 4, py(V) + 22, 'insist', {size: 12.5, fill: COL.CORAL}); E.lD = K.label(svg, qx(0) + 4, py(V / 2) + 22, 'yield', {size: 12.5, fill: COL.BLUE});
      E.qaxis = K.axisX(svg, {x0: qx(0), x1: qx(1), y: RY, ticks: [[qx(0), 'nobody'], [qx(1), 'everyone']], title: ''});
      E.bench = K.vline(svg, {y0: 120, y1: RY, label: 'stable mix', labelY: 104});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      pairs.forEach((p, i) => { const R = E.pairs[i], ha = p[0] < s.x, hb = p[1] < s.x;
        R.a.setAttribute('fill', s.ctl ? (ha ? COL.CORAL : COL.BLUE) : COL.MID); R.b.setAttribute('fill', s.ctl ? (hb ? COL.CORAL : COL.BLUE) : COL.MID);
        K.show(R.x, s.ctl && ha && hb); K.show(R.g, s.show); });
      const C = s.lever, h = [], d = []; for (let q = 0; q <= 1.0001; q += 0.02) { h.push([qx(q), py(clamp(payH(q, C), -6, 4))]); d.push([qx(q), py(payD(q))]); }
      E.cH.setAttribute('d', K.pathD(h)); E.cD.setAttribute('d', K.pathD(d)); K.show([E.cH, E.cD, E.axes, E.lH, E.lD], s.pays);
      K.show([E.qaxis, E.knob], s.ctl); LIB.moveTo(E.knob, qx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '% insist');
      LIB.moveTo(E.bench, qx(qStar(C)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, C);
      return {counts: [t.damage, t.yielded], show: s.ctl, total: ''};
    }};
};
