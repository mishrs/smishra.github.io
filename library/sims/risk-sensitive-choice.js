'use strict';
// risk-sensitive choice (relative state): safe shifts pay about $1000 (±80); a commission gig pays about $950 (±400).
// For each month's rent you take whichever has the better chance of covering it; drag the rent above which you gamble;
// lever: how widely the gig varies
LIB.sims['risk-sensitive-choice'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const MS = 1000, SS = 80, MG = 950, M = 40;
  const rx = K.lin(600, 1500, 100, 900), py = K.lin(0, 1, 330, 110);
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  function erf(v) { const t = 1 / (1 + 0.3275911 * Math.abs(v)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
    - 0.284496736) * t + 0.254829592) * t * Math.exp(-v * v); return v >= 0 ? y : -y; }
  const pSafe = need => 1 - Phi((need - MS) / SS), pGig = (need, sg) => 1 - Phi((need - MG) / sg);
  const r = rng(43), months = []; for (let i = 0; i < M; i++) months.push({need: 650 + 800 * r(), j: r()});
  const cross = sg => { let lo = 900, hi = 1500; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (pGig(m, sg) > pSafe(m)) hi = m; else lo = m; } return (lo + hi) / 2; };
  const tally = (c, sg) => { let safeWrong = 0, gigWrong = 0; for (const m of months) { const gig = m.need > c, ps = pSafe(m.need), pg = pGig(m.need, sg);
    if (!gig && pg > ps + 0.02) safeWrong++; if (gig && ps > pg + 0.02) gigWrong++; } return {safeWrong, gigWrong}; };
  let E = {};
  return {
    counters: [{label: 'gig had better odds', sub: 'chose shifts · gap over 2 pts', col: COL.BLUE},
      {label: 'shifts had better odds', sub: 'chose gig · gap over 2 pts', col: COL.CORAL}],
    lever: {name: 'how widely the gig pays', min: 150, max: 700, step: 25, fmt: v => '±$' + v},
    init: {x: 1400, lever: 400, show: false, curves: false, line: false, bench: false, slider: false},
    track: {x0: rx(600), x1: rx(1500), toX: s => rx(s.x), fromX: px => Math.round(clamp(rx.inv(px), 600, 1500) / 10) * 10},
    decision: {"key": "Right · higher rent. Higher · better chance of covering it.", "step": 3, "label": "Switch rent $", "ask": "At $1,040 rent, which job gives a better chance of covering it at the opening spread?", "choices": ["Shifts", "Commission"], "why": "Shifts cover it about 31% of the time and commission about 41%. Either job can fall short."},
    beats: [
      {set: {show: true}, cap: 'Forty months, each with a different rent to cover. Steady shifts pay about $1000; a commission gig pays a little less on average, but swings widely.'},
      {set: {curves: true}, cap: 'The curves are each option\'s chance of covering a given rent: blue for the shifts, rust for the gig.'},
      {set: {line: true}, cap: 'Your rule: take the gig when the rent is above this line. Outlined months chose the option with the worse chance.'},
      {set: {x: 700}, cap: "Take the gig for almost any rent. You give up a good chance of covering lower rents with shifts."},
      {set: {bench: true}, cap: "At the crossing both jobs give the same chance. Above it commission is more likely to cover rent. Shifts can still succeed."},
      {set: {x: 'best'}, cap: "Choose the better probability. We only count mistakes when the options differ by more than two percentage points."},
      {set: {slider: true}, cap: 'What if the gig swung less widely? Try the slider.'},
      {set: {lever: 200}, cap: 'A tamer gig rarely reaches beyond the shifts, so the switch moves to higher rents.'},
      {set: {x: 'best'}, cap: 'Where you switch depends on your need relative to what safe can deliver: your relative state.'},
      {explore: true, cap: "Find the crossing. Narrow the gig’s spread and see whether the threshold moves."}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(cross(s.lever) / 10) * 10; },
    coverage: (rent,sd) => [pSafe(rent),pGig(rent,sd)],
    probe: s => ({...tally(s.x, s.lever), cross: cross(s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: rx(600), x1: rx(1500), y: 360, ticks: [600, 800, 1000, 1200, 1400].map(v => [rx(v), '$' + v]), title: ''});
      LIB.txt(E.axis, rx(1500), 402, 'this month\'s rent →', {size: 12.5, anchor: 'end'});
      E.cs = K.curve(svg, {col: COL.BLUE, w: 3}); E.cg = K.curve(svg, {col: COL.CORAL, w: 3});
      E.ls = K.label(svg, rx(640), py(0.97) - 8, 'shifts', {size: 13, fill: COL.BLUE}); E.lg = K.label(svg, rx(1300), 0, 'gig', {size: 13, fill: COL.CORAL});
      E.dots = K.dots(svg, M, 6);
      E.bench = K.marker(svg, {y: 386, label: 'curves cross'});
      E.h = K.handle(svg, {y0: 100, y1: 352, label: 'gig →', knobY: 360});
    },
    render(s) {
      const sg = s.lever, ps = [], pg = []; for (let v = 600; v <= 1500; v += 10) { ps.push([rx(v), py(pSafe(v))]); pg.push([rx(v), py(pGig(v, sg))]); }
      E.cs.setAttribute('d', K.pathD(ps)); E.cg.setAttribute('d', K.pathD(pg)); K.show([E.cs, E.cg, E.ls, E.lg], s.curves);
      LIB.moveTo(E.lg, 0, py(pGig(1300, sg)) - 10);
      months.forEach((m, i) => { const gig = m.need > s.x, p = gig ? pGig(m.need, sg) : pSafe(m.need), q = gig ? pSafe(m.need) : pGig(m.need, sg);
        LIB.moveTo(E.dots[i], rx(m.need), 340 - m.j * 30);
        K.paint(E.dots[i], {fill: !s.line ? COL.MID : gig ? COL.CORAL : COL.BLUE, ring: s.line && q > p + 0.02 ? 2 : 0, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.h, rx(s.x), 0); K.show(E.h, s.line);
      LIB.moveTo(E.bench, rx(cross(sg)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, sg);
      return {counts: [t.safeWrong, t.gigWrong], show: s.line, total: `At $1,040 rent · shifts ${Math.round(pSafe(1040)*100)}% · gig ${Math.round(pGig(1040,s.lever)*100)}%`};
    }};
};
