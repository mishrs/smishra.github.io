'use strict';
// coordination (Granovetter 1978 threshold model): forty parties, each with 29 other guests whose thresholds (how many must already
// be dancing before they join) are normal with mean 7 and spread σ. You join once k others dance. A night catches on when 15 or more dance.
// Drag k; lever: σ, how much guests differ
LIB.sims['coordination'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, G = 29, MEAN = 7, ON = 15, KMAX = 10;
  const nx = i => 100 + (i % 10) * 54, ny = i => 128 + Math.floor(i / 10) * 66, RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(0, KMAX, RX0, RX1);
  const r = rng(137), parties = []; for (let i = 0; i < N; i++) { const z = []; for (let g = 0; g < G; g++) z.push(gauss(r)); parties.push(z); }
  // the crowd: keep adding everyone whose threshold is met, until no one else joins
  const crowd = (z, sd, k) => { const th = z.map(v => Math.round(MEAN + sd * v)); if (k != null) th.push(k);
    let n = 0; for (;;) { const m = th.filter(t => t <= n).length; if (m === n) return {n, you: k != null && k <= n}; n = m; } };
  const tally = (k, sd) => { let alone = 0, missed = 0, caught = 0; for (const z of parties) { const c = crowd(z, sd, k), first = crowd(z, sd, 0);
    if (c.you && c.n < ON) alone++; if (first.n >= ON && c.n < ON) missed++; if (c.n >= ON) caught++; } return {alone, missed, caught}; };
  const best = sd => K.argbest(k => { const t = tally(k, sd); return t.alone + t.missed; }, K.range(0, KMAX, 1));
  let E = {};
  return {
    counters: [{label: 'nights you danced alone', sub: 'you got up and it never caught on', col: COL.CORAL},
      {label: 'nights you let fizzle', sub: 'getting up first would have started it', col: COL.BLUE}],
    lever: {name: 'how much guests differ', min: 1, max: 6, step: 0.5, fmt: v => '± ' + v + ' dancers'},
    init: {x: 5, lever: 3, show: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(0), x1: kx(KMAX), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, KMAX))},
    decision: {"key": "One party per group. Watch for the first dancer.", "step": 2, "label": "Dancers needed", "ask": "Can a few guests willing to dance first change the whole room?", "choices": ["Yes", "No"], "why": "One dancer can meet somebody else’s threshold. If nobody starts, the chain never begins."},
    beats: [
      {set: {show: true}, cap: 'Forty parties of thirty. Each guest dances once enough others are: a few need nobody, most want six or seven first. Each bar is how many end up dancing.'},
      {set: {ctl: true}, cap: 'You join once this many are dancing. Waiting for five, most nights stay dead: nobody goes first.'},
      {set: {x: 0}, cap: 'Get up first, and one extra dancer tips many rooms into a full floor. On the rest, you dance alone.'},
      {set: {bench: true}, cap: 'In a threshold cascade one dancer often decides the night, so the best rule is to go first or almost first.'},
      {set: {x: 'best'}, cap: 'Here you balance dancing alone against letting nights fizzle.'},
      {set: {slider: true}, cap: 'What if guests differed less in what they need to see? Try the slider.'},
      {set: {lever: 1}, cap: "Here no party starts. You made zero mistakes by this score, yet nobody danced. Could you start a chain by going first?"},
      {explore: true, cap: "When nobody dances, go first. Compare nights that take off with nights spent alone."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.bars = parties.map((_, i) => { const g = K.group(svg); LIB.moveTo(g, nx(i), ny(i));
        el('line', {x1: -2, x2: 38, y1: 0, y2: 0, stroke: COL.LIGHT, 'stroke-width': 1.5}, g);
        const b = el('rect', {x: 6, width: 24, rx: 2}, g), you = el('circle', {cx: 18, r: 5, fill: COL.PURPLE}, g); return {g, b, you}; });
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(KMAX), y: RY, ticks: [0, 2, 4, 6, 8, 10].map(k => [kx(k), String(k)]), title: 'dancers before you get up'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      parties.forEach((z, i) => { const R = E.bars[i], c = crowd(z, s.lever, s.ctl ? s.x : null), h = c.n * 1.6;
        R.b.setAttribute('y', -h); R.b.setAttribute('height', h); R.b.setAttribute('fill', c.n >= ON ? COL.MINT : COL.MID);
        R.you.setAttribute('cy', -h - 7); K.show(R.you, s.ctl && c.you); K.show(R.g, s.show); });
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, kx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.alone, t.missed], show: s.ctl, total: `${t.caught} of ${N} nights caught on`};
    }};
};
