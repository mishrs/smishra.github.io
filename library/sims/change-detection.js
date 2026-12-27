'use strict';
// change detection: an alarm on how many recent plans were kept; false alarms against nights of delay; lever: how much they changed
LIB.sims['change-detection'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 20, T = 24, W = 6, P0 = 0.3, FA = 4;          // a false alarm costs as much as four nights of delay
  const CW = 15, RH = 13.2, X0 = 70, Y0 = 100, RX0 = 560, RX1 = 900, RY = 270;
  const kx = K.lin(1, W, RX0, RX1);
  const r = rng(3), fr = [];
  for (let i = 0; i < N; i++) { const u = []; for (let t = 0; t < T; t++) u.push(r()); fr.push({u, ch: i % 2 === 0, at: 8 + Math.floor(r() * 9), key: r()}); }
  fr.sort((a, b) => a.key - b.key);
  const kept = (f, p1) => f.u.map((v, t) => v < (f.ch && t >= f.at ? p1 : P0));
  const alarm = (f, k, p1) => { const h = kept(f, p1); for (let t = 0; t < T; t++) { let c = 0; for (let u = Math.max(0, t - W + 1); u <= t; u++) c += h[u];
    if (c >= k) return t; } return null; };
  const tally = (k, p1) => { let fa = 0, delay = 0; for (const f of fr) { const a = alarm(f, k, p1);
    if (!f.ch) { if (a != null) fa++; } else if (a == null || a < f.at) { if (a == null) delay += T - f.at; else delay += 0, fa += a < f.at ? 1 : 0; }
    else delay += a - f.at; } return {fa, delay}; };
  const best = p1 => K.argbest(k => { const t = tally(k, p1); return FA * t.fa + t.delay; }, K.range(1, W, 1));
  let E = {};
  return {
    counters: [{label: 'false alarms', sub: 'decided they changed, too soon or wrongly', col: COL.CYAN},
      {label: 'nights before you noticed', sub: 'after a real change', col: COL.PINK}],
    lever: {name: 'how reliable a changed friend becomes', min: 0.45, max: 0.95, step: 0.05, fmt: v => 'keeps ' + Math.round(v * 100) + '% of plans'},
    init: {x: 2, lever: 0.8, one: false, all: false, line: false, reveal: false, bench: false, slider: false},
    track: {x0: kx(1), x1: kx(W), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 1, W))},
    decision: {"key": "Read each friendship from left to right. A filled square means they showed up.", "step": 2, "label": "Kept plans required", "ask": "A friend keeps one plan. Is that enough to trust the change?", "choices": ["Trust now", "Wait for evidence"], "why": "One kept plan can be luck. Waiting costs time when the change is genuine."},
    beats: [
      {set: {one: true}, cap: 'A friend who used to cancel on you. Each square is a plan: dark if they showed up, pale if they cancelled.'},
      {set: {all: true}, cap: 'Twenty such friends over twenty-four plans. Some of them have changed partway; the rest still cancel seven times in ten.'},
      {set: {line: true}, cap: 'Your alarm: decide they\'ve changed once they keep this many of their last six plans. The indigo tick marks when it goes off.'},
      {set: {reveal: true}, cap: 'Now the truth. Wine rows really changed, at the marked plan; teal rows never did. At two of six, the alarm goes off for almost everyone, often too soon.'},
      {set: {x: 6}, cap: 'Demand all six: false alarms all but vanish, and you notice real change many plans late, or never.'},
      {set: {bench: true}, cap: 'If a false alarm costs as much as four nights of delay, the best change-detection alarm sits here.'},
      {set: {x: 'best'}, cap: 'Every alarm trades noticing early against crying wolf. Waiting for proof is itself a choice to notice late.'},
      {set: {slider: true}, cap: 'What if a changed friend became more reliable? Try the slider.'},
      {set: {lever: 0.95}, cap: 'A bigger change shows sooner, so the same alarm catches it faster.'},
      {explore: true, cap: "Price a false alarm at four nights. Find a rule that minimizes delay plus that cost."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.rows = fr.map((f, i) => { const g = K.group(svg); LIB.moveTo(g, X0, Y0 + i * RH);
        const cells = []; for (let t = 0; t < T; t++) cells.push(el('rect', {x: t * CW, y: 0, width: CW - 3, height: RH - 4, rx: 1.5}, g));
        const chg = el('line', {y1: -2, y2: RH - 2, stroke: COL.PINK, 'stroke-width': 2.5}, g);
        const tick = el('path', {d: 'M0,-2 l0,' + RH, stroke: COL.PURPLE, 'stroke-width': 3}, g);
        return {g, cells, chg, tick}; });
      E.ruler = K.axisX(svg, {x0: kx(1), x1: kx(W), y: RY, ticks: K.range(1, W, 1).map(k => [kx(k), String(k)]), title: 'kept plans out of the last six'});
      E.bench = K.marker(svg, {y: RY + 56, label: 'fewest costly mistakes'});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      fr.forEach((f, i) => { const R = E.rows[i], h = kept(f, s.lever), a = alarm(f, s.x, s.lever);
        R.g.style.visibility = (i === 0 ? s.one : s.all) ? 'visible' : 'hidden';
        R.cells.forEach((c, t) => c.setAttribute('fill', h[t] ? (s.reveal ? (f.ch ? COL.PINK : COL.CYAN) : COL.DARK) : COL.LIGHT));
        R.chg.setAttribute('x1', f.at * CW - 1.5); R.chg.setAttribute('x2', f.at * CW - 1.5); K.show(R.chg, s.reveal && f.ch);
        R.tick.setAttribute('transform', `translate(${a == null ? 0 : (a + 1) * CW - 1.5},0)`); K.show(R.tick, s.line && a != null);
        const wrong = s.reveal && ((!f.ch && a != null) || (f.ch && a != null && a < f.at));
        R.g.style.opacity = s.reveal && !wrong && !(f.ch) ? 0.45 : 1; });
      K.show([E.ruler, E.knob], s.line); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, s.x + ' of 6');
      LIB.moveTo(E.bench, kx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.fa, t.delay], show: s.reveal, total: ''};
    }};
};
