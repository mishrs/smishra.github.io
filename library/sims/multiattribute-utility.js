'use strict';
// multiattribute utility (Keeney & Raiffa 1976), additive form: forty apartments with rent and commute; cheaper ones tend to be farther,
// along a curve bowed toward cheap-and-close, with scatter away from it (the lever sets how tightly they follow it). Utility = −(w·rent′ + (1 − w)·commute′) on each attribute scaled 0 to 1; w, the drag, is the weight on rent.
// The top-ranked apartment is the one with the highest utility. The Pareto frontier: apartments no other beats on both attributes;
// for any weights, the winner lies on it
LIB.sims['multiattribute-utility'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40;
  const rentX = K.lin(900, 2100, 120, 620), comY = K.lin(0, 70, 385, 110), RX0 = 720, RX1 = 950, RY = 340, wx = K.lin(0, 1, RX0, RX1);
  const r = rng(241), A = []; for (let i = 0; i < N; i++) A.push({u: r(), z1: gauss(r), z2: gauss(r)});
  // cheapness t places an apartment on a curve bowed toward the corner (cheap and close is rare); noise pushes some inward from it
  const apts = rho => A.map(a => { const t = a.u, k = 1 - rho + 0.12;
    return {rent: clamp(1000 + 1000 * (1 - t) ** 2 + 320 * k * Math.abs(a.z1), 920, 2080), com: clamp(5 + 55 * t * t + 22 * k * Math.abs(a.z2), 3, 68)}; });
  const front = P => P.map((p, i) => !P.some((q, j) => j !== i && q.rent <= p.rent && q.com <= p.com && (q.rent < p.rent || q.com < p.com)));
  const span = P => { const rs = P.map(p => p.rent), cs = P.map(p => p.com); return {r0: Math.min(...rs), r1: Math.max(...rs), c0: Math.min(...cs), c1: Math.max(...cs)}; };
  const cost = (p, w, sp) => w * (p.rent - sp.r0) / (sp.r1 - sp.r0) + (1 - w) * (p.com - sp.c0) / (sp.c1 - sp.c0);   // each attribute scaled to its range here
  const top = (P, w) => { const sp = span(P); return K.argbest(i => cost(P[i], w, sp), K.range(0, N - 1, 1)); };
  const tally = (w, rho) => { const P = apts(rho), t = top(P, w), b = P[t];
    return {cheaper: P.filter(p => p.rent < b.rent).length, closer: P.filter(p => p.com < b.com).length, onFront: front(P).filter(Boolean).length, top: t}; };
  let E = {};
  return {
    counters: [{label: 'apartments cheaper than your pick', sub: 'rent you chose to pay for a shorter commute', col: COL.CORAL},
      {label: 'apartments closer than your pick', sub: 'commute you chose to accept for lower rent', col: COL.BLUE}],
    lever: {name: 'how tightly cheap goes with far', min: 0, max: 0.95, step: 0.05, fmt: v => Math.round(v * 100) + '% tight'},
    init: {x: 0.5, lever: 0.6, show: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(0), x1: wx(1), toX: s => wx(s.x), fromX: p => Math.round(clamp(wx.inv(p), 0, 1) * 20) / 20},
    decision: {"key": "Right · higher rent. Higher · longer commute.", "step": 2, "label": "Rent weight %", "ask": "Can an apartment lose on rent and commute yet be the best choice using only those two costs?", "choices": ["Yes", "No"], "why": "A place worse on both loses to the cheaper, closer option at every positive weighting."},
    beats: [
      {set: {show: true}, cap: 'Forty apartments for rent. Across, the monthly rent; up, the commute in minutes. Cheaper ones tend to be farther out.'},
      {set: {ctl: true}, cap: 'This sets how much rent matters to you against commute. Each apartment\'s score adds the two, weighted by how much each matters; the ringed apartment scores best.'},
      {set: {x: 1}, cap: 'Care only about rent: the cheapest wins, and with it a long ride.'},
      {set: {x: 0}, cap: 'Care only about commute: the closest wins, at a high rent.'},
      {set: {bench: true}, cap: 'Green apartments form the frontier: no other is both cheaper and closer. Multiattribute utility says that whatever your weights, the winner is one of them.'},
      {set: {x: 0.6}, cap: 'Weights state your goals; the model only makes choosing consistent with them. The counters show the trade you accept.'},
      {set: {slider: true}, cap: 'What if cheap apartments were reliably far away? Try the slider.'},
      {set: {lever: 0.95}, cap: "The model puts rent and travel on comparable scales. An apartment can avoid being worse on both and still never win at any weight."},
      {explore: true, cap: "Sweep from commute to rent. Does every apartment on the frontier become your pick?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.ax = K.axisX(svg, {x0: rentX(900), x1: rentX(2100), y: comY(0), ticks: [1000, 1500, 2000].map(v => [rentX(v), '$' + v.toLocaleString('en-US')]), title: 'rent a month'});
      E.ay = K.axisY(svg, {x: rentX(900), y0: comY(0), y1: comY(70), ticks: [0, 30, 60].map(v => [comY(v), String(v)]), title: 'commute, minutes'});
      E.iso = el('line', {stroke: COL.PURPLE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, svg);
      E.dots = K.dots(svg, N, 7);
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(1), y: RY, ticks: [[wx(0), 'commute'], [wx(0.5), 'equal'], [wx(1), 'rent']], title: 'what matters to you'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const P = apts(s.lever), F = front(P), t = top(P, s.x);
      P.forEach((p, i) => { LIB.moveTo(E.dots[i], rentX(p.rent), comY(p.com));
        K.paint(E.dots[i], {fill: s.bench && F[i] ? COL.MINT : COL.MID, ring: s.ctl && i === t ? 3 : 0, vis: s.show}); });
      K.show([E.ax, E.ay], s.show);
      // the line of equal utility through the winner: w·Δrent/(rent range) + (1 − w)·Δcommute/(commute range) = 0
      const b = P[t], w = s.x, sp = span(P), slope = (w / (sp.r1 - sp.r0)) / Math.max(1e-6, (1 - w) / (sp.c1 - sp.c0)), x0 = 900, x1 = 2100;
      // clip the line to the plot: walk along it in rent and keep the part where the commute stays between 0 and 70
      const yAt = x => b.com - slope * (x - b.rent), pts = [];
      if (w >= 0.999) pts.push([b.rent, 0], [b.rent, 70]);
      else for (let k = 0; k <= 240; k++) { const x = x0 + (x1 - x0) * k / 240, y = yAt(x); if (y >= 0 && y <= 70) pts.push([x, y]); }
      const [p0, p1] = [pts[0] || [b.rent, b.com], pts[pts.length - 1] || [b.rent, b.com]];
      E.iso.setAttribute('x1', rentX(p0[0])); E.iso.setAttribute('y1', comY(p0[1])); E.iso.setAttribute('x2', rentX(p1[0])); E.iso.setAttribute('y2', comY(p1[1]));
      K.show(E.iso, s.ctl);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '% rent');
      const c = tally(s.x, s.lever);
      return {counts: [c.cheaper, c.closer], show: s.ctl, total: `pick: $${Math.round(b.rent).toLocaleString('en-US')}, ${Math.round(b.com)} min · ${c.onFront} apartments on the frontier`};
    }};
};
