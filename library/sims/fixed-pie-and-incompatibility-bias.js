'use strict';
// fixed-pie bias (Thompson & Hastie 1990): forty issues across your lease talks. Each has your priority p_y and the other side's p_t;
// a quarter are compatible (both want the same outcome). You see their priority as m·p_y + (1 − m)·p_t (m, the drag: how far you
// assume their priorities mirror yours), and you see a compatible issue as shared only if its clarity u > m.
// A trade is available where priorities differ by more than 0.2; you see it only if the gap you perceive, (1 − m)|p_y − p_t|, exceeds 0.2.
// lever: how far their priorities really sit from yours
LIB.sims['fixed-pie-and-incompatibility-bias'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, GAP = 0.2;
  const px = K.lin(0, 1, 150, 430), py = K.lin(0, 1, 380, 110), RX0 = 720, RX1 = 950, RY = 340, mx = K.lin(0, 1, RX0, RX1);
  const r = rng(229), I = []; for (let i = 0; i < N; i++) I.push({y: 0.08 + 0.84 * r(), z: gauss(r), comp: r() < 0.25, u: r()});
  const theirs = (it, sp) => clamp(it.y + sp * it.z, 0.02, 0.98);
  const seen = (it, m, sp) => m * it.y + (1 - m) * theirs(it, sp);
  const tally = (m, sp) => { let fought = 0, missed = 0, trades = 0;
    for (const it of I) { if (it.comp) { if (it.u <= m) fought++; continue; }
      const g = Math.abs(it.y - theirs(it, sp)); if (g > GAP) { trades++; if ((1 - m) * g <= GAP) missed++; } }
    return {fought, missed, trades}; };
  let E = {};
  return {
    counters: [{label: 'issues fought over needlessly', sub: 'you both wanted the same thing', col: COL.CORAL},
      {label: 'trades missed', sub: 'priorities differed; you saw them as equal', col: COL.BLUE}],
    lever: {name: 'how far their priorities sit from yours', min: 0.1, max: 0.6, step: 0.05, fmt: v => '± ' + v.toFixed(2)},
    init: {x: 0, lever: 0.35, show: false, kind: false, zone: false, ctl: false, bench: false, slider: false},
    track: {x0: mx(0), x1: mx(1), toX: s => mx(s.x), fromX: p => Math.round(clamp(mx.inv(p), 0, 1) * 20) / 20},
    decision: {"key": "Right · more important to you. Higher · more important to them.", "step": 2, "label": "Assumed similarity %", "ask": "Does wanting different things always mean a harder negotiation?", "choices": ["Yes", "No"], "why": "Different priorities let each side give up something inexpensive to gain something valuable."},
    beats: [
      {set: {show: true}, cap: 'Forty issues from your lease talks: rent, parking, pets, painting, lease length. Each dot is one issue: across, how much it matters to you; up, how much it matters to the other side.'},
      {set: {kind: true}, cap: 'Green issues are ones you both want the same outcome on. Grey ones pull in opposite directions.'},
      {set: {zone: true}, cap: 'In the shaded zones your priorities differ enough to trade: give on what matters little to you, get what matters a lot.'},
      {set: {ctl: true}, cap: 'This sets how far you assume their priorities mirror yours. Here you see them as they are.'},
      {set: {x: 0.8}, cap: 'Assume the pie is fixed: their priorities look like yours, the dots slide onto the diagonal, trades vanish from view, and shared interests look like fights.'},
      {set: {bench: true}, cap: 'Thompson and Hastie found negotiators assume the pie is fixed far more often than it is, and settle for less because of it.'},
      {set: {x: 0.3}, cap: 'Even partly mirroring their priorities hides trades and turns some shared interests into fights.'},
      {set: {slider: true}, cap: 'What if their priorities differed more from yours? Try the slider.'},
      {set: {lever: 0.55}, cap: 'When priorities really differ more, there are more trades to find, and seeing their priorities as they are is worth more.'},
      {explore: true, cap: "Compare what you think the landlord values with their real priorities. Count hidden trades."}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.zones = K.group(svg);
      el('path', {d: `M${px(0)},${py(GAP)} L${px(1 - GAP)},${py(1)} L${px(0)},${py(1)} Z`, fill: COL.BLUE, 'fill-opacity': 0.08}, E.zones);
      el('path', {d: `M${px(GAP)},${py(0)} L${px(1)},${py(0)} L${px(1)},${py(1 - GAP)} Z`, fill: COL.BLUE, 'fill-opacity': 0.08}, E.zones);
      E.diag = K.group(svg); el('line', {x1: px(0), y1: py(0), x2: px(1), y2: py(1), stroke: COL.LIGHT, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, E.diag);
      LIB.txt(E.diag, px(1) + 6, py(1) + 4, 'same priority', {size: 12.5});
      E.ax = K.axisX(svg, {x0: px(0), x1: px(1), y: py(0), ticks: [[px(0), 'low'], [px(1), 'high']], title: 'matters to you'});
      E.ay = K.axisY(svg, {x: px(0), y0: py(0), y1: py(1), ticks: [[py(0), 'low'], [py(1), 'high']], title: 'to them, as you see it'});
      E.dots = K.dots(svg, N, 7);
      E.maxis = K.axisX(svg, {x0: mx(0), x1: mx(1), y: RY, ticks: [[mx(0), 'as they are'], [mx(1), 'mirrored']], title: 'how you see their priorities'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'accurate', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      I.forEach((it, i) => { const sharedSeen = it.comp && it.u > s.x;
        LIB.moveTo(E.dots[i], px(it.y), py(seen(it, s.x, s.lever)));
        K.paint(E.dots[i], {fill: s.kind ? (it.comp ? (sharedSeen || !s.ctl ? COL.MINT : '#fff') : COL.MID) : COL.MID, ring: s.kind && it.comp && s.ctl && !sharedSeen ? 2.5 : 0, vis: s.show}); });
      K.show([E.ax, E.ay, E.diag], s.show); K.show(E.zones, s.zone);
      K.show([E.maxis, E.knob], s.ctl); LIB.moveTo(E.knob, mx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, mx(0), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.fought, t.missed], show: s.ctl, total: `${t.trades - t.missed} of ${t.trades} trades in view`};
    }};
};
