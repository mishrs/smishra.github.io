'use strict';
// cheap talk (Crawford & Sobel 1982, uniform-quadratic case): candidates' skill is uniform on [0, S] points (S, the lever); a candidate
// wants to be rated b points higher than the truth (b, the drag). The most informative equilibrium partitions [0, S] into
// N = ⌈(−1 + √(1 + 2S/b)) / 2⌉ bands with edges a_i = S(i/N) + 2b·i(i − N); every candidate in a band makes the same claim, and the
// employer reads the band's middle. At b = 0 every candidate is read exactly (drawn as one band each); for b ≥ S/4, N = 1: talk says nothing
LIB.sims['signaling'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, BMAX = 30;
  const kx = K.lin(0, 100, 100, 640), RX0 = 720, RX1 = 950, RY = 340, bx = K.lin(0, BMAX, RX0, RX1);
  const r = rng(227), cand = Array.from({length: N}, (_, i) => ({u: (i + 0.15 + 0.7 * r()) / N, j: r()}));
  const bands = (b, S) => { if (b <= 0) return N; return Math.min(N, Math.ceil((-1 + Math.sqrt(1 + 2 * S / b)) / 2)); };
  const edges = (b, S) => { const n = bands(b, S); if (b <= 0) return cand.map((_, i) => S * i / N).concat([S]);
    return Array.from({length: n + 1}, (_, i) => S * i / n + 2 * b * i * (i - n)); };
  const read = (sk, e) => { for (let i = 1; i < e.length; i++) if (sk <= e[i] + 1e-9) return b0 => (e[i - 1] + e[i]) / 2; return () => sk; };
  const tally = (b, S) => { const e = edges(b, S); let miss = 0;
    cand.forEach((c, i) => { const sk = c.u * S, rd = b <= 0 ? sk : read(sk, e)(); miss += Math.abs(sk - rd); });
    return {bands: bands(b, S), miss: miss / N}; };
  let E = {};
  return {
    counters: [{label: 'claims the employer can tell apart', sub: 'distinct bands of skill', col: COL.BLUE},
      {label: 'average misread of skill', sub: 'points, between true skill and what the claim conveys', col: COL.CORAL}],
    lever: {name: 'how widely candidates\' skills range', min: 30, max: 100, step: 5, fmt: v => '0 to ' + v + ' points'},
    init: {x: 0, lever: 100, show: false, ctl: false, bench: false, slider: false},
    track: {x0: bx(0), x1: bx(BMAX), toX: s => bx(s.x), fromX: px => Math.round(clamp(bx.inv(px), 0, BMAX))},
    decision: {"key": "True skill increases to the right. Each band shares a claim.", "step": 2, "label": "Conflict in points", "ask": "If everyone wants a higher rating, can words still carry useful information?", "choices": ["Yes", "No"], "why": "Small conflicts can leave several credible skill bands. Greater conflict can collapse them into one."},
    beats: [
      {set: {show: true}, cap: 'Forty job candidates, each dot one candidate\'s true skill. Each tells the employer how skilled they are, and nobody can check.'},
      {set: {ctl: true}, cap: 'This sets how far candidates\' interests diverge from the employer\'s: how many points higher they want to be rated than they are. With no conflict, every claim is believed.'},
      {set: {x: 3}, cap: "The bands show the most information sustainable here. Candidates in a band make the same claim. Less informative talk is possible too."},
      {set: {x: 10}, cap: 'More conflict, fewer bands. Talk still carries information, just coarser.'},
      {set: {bench: true}, cap: 'Crawford and Sobel\'s result: the more interests diverge, the fewer distinctions free talk can carry. Past a quarter of the range, it carries none.'},
      {set: {x: 26}, cap: 'Here every candidate makes the same claim, and the employer learns nothing. Cheap talk works only as far as interests line up.'},
      {set: {slider: true}, cap: 'What if candidates\' skills ranged more narrowly? Try the slider.'},
      {set: {lever: 40}, cap: 'The same conflict is larger next to a narrow range: bands merge, and back at a conflict of ten…'},
      {set: {x: 10}, cap: '…only one band survives. What matters is the conflict relative to the differences worth telling apart.'},
      {explore: true, cap: "Find the first conflict level that leaves one band. Increase the range of skill and try again."}],
    probe: s => ({...tally(s.x, s.lever)}),
    build(svg) {
      E.bandG = K.group(svg); E.bandRects = Array.from({length: N}, () => el('rect', {y: 120, height: 255, class: 'mv'}, E.bandG));
      E.axis = K.axisX(svg, {x0: kx(0), x1: kx(100), y: 380, ticks: [0, 25, 50, 75, 100].map(v => [kx(v), String(v)]), title: 'true skill, points'});
      E.dots = K.dots(svg, N, 7);
      E.baxis = K.axisX(svg, {x0: bx(0), x1: bx(BMAX), y: RY, ticks: [0, 10, 20, 30].map(v => [bx(v), String(v)]), title: 'conflict of interest, points'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'talk says nothing', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const S = s.lever, e = edges(s.x, S), many = s.x <= 0;
      E.bandRects.forEach((rc, i) => { const on = s.ctl && !many && i < e.length - 1;
        if (on) { rc.setAttribute('x', kx(e[i])); rc.setAttribute('width', Math.max(0, kx(e[i + 1]) - kx(e[i]))); rc.setAttribute('fill', i % 2 ? '#EEF3FC' : '#DDE7F8'); }
        K.show(rc, on); });
      cand.forEach((c, i) => { LIB.moveTo(E.dots[i], kx(c.u * S), 140 + c.j * 220); K.paint(E.dots[i], {fill: COL.MID, vis: s.show}); });
      K.show(E.axis, s.show);
      K.show([E.baxis, E.knob], s.ctl); LIB.moveTo(E.knob, bx(s.x), 0); K.set(E.knob, s.x + ' pts');
      LIB.moveTo(E.bench, bx(Math.min(BMAX, S / 4)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, S);
      return {counts: [t.bands, t.miss.toFixed(1)], show: s.ctl, total: many ? 'every claim believed' : t.bands === 1 ? 'every claim the same' : `${t.bands} bands`};
    }};
};
