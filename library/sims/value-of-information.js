'use strict';
// value of information: listings scored by how good they look; buy above the band, pass below it, go and look inside it
// (a viewing reveals the truth); drag the band's half-width; lever: what a dud costs you
LIB.sims['value-of-information'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 50, PASS_GOOD = 3;                             // passing a good bike costs 3 weekends; a viewing costs 1
  const xp = K.lin(-3.2, 3.2, 100, 900), RX0 = 300, RX1 = 700, RY = 372, bx = K.lin(0, 2.5, RX0, RX1);
  const r = rng(53), ls = []; for (let i = 0; i < N; i++) { const good = r() < 0.5; ls.push({good, z: (good ? 0.7 : -0.7) + gauss(r), j: r()}); }
  const act = (l, h) => l.z > h ? 'buy' : l.z < -h ? 'pass' : 'look';
  const tally = (h, dud) => { let duds = 0, looks = 0, missed = 0;
    for (const l of ls) { const a = act(l, h); if (a === 'look') looks++; else if (a === 'buy' && !l.good) duds++; else if (a === 'pass' && l.good) missed++; }
    return {duds, looks, missed, cost: dud * duds + looks + PASS_GOOD * missed}; };
  // the best band by expected cost under the model (sound bikes score ~N(0.7, 1), duds ~N(−0.7, 1), half of each), not by this sample
  const dens = (z, m) => Math.exp(-0.5 * (z - m) ** 2) / Math.sqrt(2 * Math.PI);
  const expCost = (h, dud) => { let c = 0; for (let z = -5; z <= 5; z += 0.02) { const fg = 0.5 * dens(z, 0.7), fb = 0.5 * dens(z, -0.7);
    c += 0.02 * (z > h ? dud * fb : z < -h ? PASS_GOOD * fg : (fg + fb)); } return c; };
  const best = dud => K.argbest(h => expCost(h, dud), K.range(0, 2.5, 0.05));
  let E = {};
  return {
    counters: [{label: 'duds bought unseen', sub: 'a viewing would have caught them', col: COL.CORAL},
      {label: 'weekends on viewings', sub: 'one each', col: COL.BLUE}],
    lever: {name: 'what a dud costs you', min: 1, max: 12, step: 1, fmt: v => v + ' weekends\' worth'},
    init: {x: 0, lever: 5, show: false, reveal: false, ctl: false, bench: false, slider: false},
    track: {x0: bx(0), x1: bx(2.5), toX: s => bx(s.x), fromX: px => Math.round(clamp(bx.inv(px), 0, 2.5) * 20) / 20},
    decision: {"key": "Left · pass. Middle · inspect. Right · buy.", "step": 3, "label": "Inspection half-width", "ask": "If a bike looks certain to be a dud, is it worth losing a weekend to inspect it?", "choices": ["Inspect", "Pass"], "why": "Inspection is most useful when it could reverse the decision and avoid a costly mistake."},
    beats: [
      {set: {show: true}, cap: 'Fifty used bikes listed online. Each dot is one listing, by how good it looks from the photos.'},
      {set: {reveal: true}, cap: 'Half are sound (blue) and half are duds (rust). Duds tend to look worse, but plenty look fine.'},
      {set: {ctl: true}, cap: 'Buy what looks good, pass on what looks bad, and go see the ones in the shaded band. A viewing costs a weekend and tells you the truth.'},
      {set: {x: 2.2}, cap: 'Go see almost everything: no duds, and forty-odd weekends gone.'},
      {set: {bench: true}, cap: 'If a dud costs five weekends\' worth, the best band sits here. The value of information is highest where the listing leaves you unsure.'},
      {set: {x: 'best'}, cap: 'Information is worth gathering only where it could change what you do, and only up to what a mistake would cost.'},
      {set: {slider: true}, cap: 'What if a dud cost you more? Try the slider.'},
      {set: {lever: 12}, cap: 'When a dud is costly, more listings are worth a look.'},
      {set: {x: 'best'}, cap: 'Move to the new best band: higher stakes buy more looking.'},
      {explore: true, cap: "Raise the cost of a dud. Find the first listing you would now spend a weekend checking."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.band = el('rect', {class: 'mv', y: 96, height: 210, fill: '#EEF4FB'}, svg);
      E.lp = K.label(svg, xp(-3.2), 112, '← pass', {size: 13}); E.lb = K.label(svg, xp(3.2), 112, 'buy →', {size: 13, anchor: 'end'});
      E.axis = K.axisX(svg, {x0: xp(-3.2), x1: xp(3.2), y: 306, ticks: [[xp(-3.2), 'looks bad'], [xp(3.2), 'looks good']]});
      E.dots = K.dots(svg, N, 7);
      E.baxis = K.axisX(svg, {x0: bx(0), x1: bx(2.5), y: RY, ticks: [[bx(0), 'never look'], [bx(2.5), 'look at nearly all']], title: ''});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      ls.forEach((l, i) => { const a = act(l, s.x), wrong = s.ctl && ((a === 'buy' && !l.good) || (a === 'pass' && l.good));
        LIB.moveTo(E.dots[i], xp(clamp(l.z, -3.1, 3.1)), 130 + l.j * 160);
        K.paint(E.dots[i], {fill: s.reveal ? (l.good ? COL.BLUE : COL.CORAL) : COL.MID, ring: wrong ? 2.5 : 0, op: s.ctl && a !== 'look' && !wrong ? 0.4 : 1, vis: s.show}); });
      K.show([E.axis], s.show);
      E.band.setAttribute('x', xp(-s.x)); E.band.setAttribute('width', xp(s.x) - xp(-s.x)); K.show([E.band, E.lp, E.lb], s.ctl);
      K.show([E.baxis, E.knob], s.ctl); LIB.moveTo(E.knob, bx(s.x), 0); K.set(E.knob, '');
      LIB.moveTo(E.bench, bx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.duds, t.looks], show: s.ctl, total: `${t.missed} good bikes passed`};
    }};
};
