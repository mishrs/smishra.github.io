'use strict';
// informational cascades (Bikhchandani, Hirshleifer & Welch 1992): two food stalls, one better (green). Twenty people choose in turn; each
// gets a private hint that is right with chance p (lever) and sees the earlier choices. Everyone follows their hint until one stall leads
// by k, then copies the line (drag k). For each person, copying at a lead of two is right (BHW); the line then stops carrying news.
// Counted over forty evenings: people who copied a wrong line, and people whose hint led them away from a line that was right
LIB.sims['informational-cascades'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, Q = 20, KMAX = 8;
  const cx = j => 100 + j * 26, RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(1, KMAX, RX0, RX1);
  const r = rng(167), eve = []; for (let i = 0; i < N; i++) { const u = []; for (let j = 0; j < Q; j++) u.push(r()); eve.push(u); }
  const line = (u, p, k) => { const ch = []; let lead = 0, copiedWrong = 0, ignoredRight = 0;
    for (let j = 0; j < Q; j++) { const hint = u[j] < p ? 1 : -1, copy = Math.abs(lead) >= k, c = copy ? Math.sign(lead) : hint;
      if (copy && c === -1) copiedWrong++; if (!copy && lead >= 2 && c === -1) ignoredRight++; ch.push(c); lead += c; }
    return {ch, copiedWrong, ignoredRight, right: ch.filter(c => c === 1).length}; };
  const tally = (k, p) => { let copiedWrong = 0, ignoredRight = 0, right = 0, lastRight = 0; for (const u of eve) { const l = line(u, p, k);
    copiedWrong += l.copiedWrong; ignoredRight += l.ignoredRight; right += l.right; if (l.ch[Q - 1] === 1) lastRight++; } return {copiedWrong, ignoredRight, right, lastRight}; };
  const best = p => K.argbest(k => -tally(k, p).right, K.range(1, KMAX, 1));
  let E = {};
  return {
    counters: [{label: 'people who copied a wrong line', sub: 'the line carried little information', col: COL.CORAL},
      {label: 'people who ignored a right line', sub: 'their own hint led them astray', col: COL.BLUE}],
    lever: {name: 'how good each person\'s hint is', min: 0.55, max: 0.9, step: 0.05, fmt: v => 'right ' + Math.round(v * 100) + '% of the time'},
    init: {x: KMAX, lever: 0.65, show: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(1), x1: kx(KMAX), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 1, KMAX))},
    decision: {"key": "Each row is a queue. Read from the first chooser on the left.", "step": 2, "label": "Lead needed to copy", "ask": "If seven people follow the first two, do you have nine independent hints?", "choices": ["Nine", "Possibly only two"], "why": "After the lead becomes decisive, followers may reveal nothing about their own hints."},
    beats: [
      {set: {show: true}, cap: 'Forty evenings at two food stalls; green is the better one. Twenty people choose in turn, each with a private hint and a view of who went where.'},
      {set: {ctl: true}, cap: 'This is the lead at which people stop trusting their hint and copy the line. Here everyone holds out for a lead of eight.'},
      {set: {x: 2}, cap: 'For any one person, copying once a stall leads by two is right: two people\'s hints outweigh your one.'},
      {set: {bench: true}, cap: 'But once everyone does that, the line freezes after a few people: an informational cascade. The rest copy, and their hints are never heard.'},
      {set: {x: 3}, cap: 'If everyone held out for a lead of three, more hints would be heard, and more people would end at the better stall.'},
      {set: {x: 1}, cap: 'Copy any lead at all, and the first chooser decides the evening, right or wrong.'},
      {set: {slider: true}, cap: 'What if each person\'s hint were better? Try the slider.'},
      {set: {lever: 0.85}, cap: 'With better hints, lines go wrong less often, but they still stop carrying news once they freeze.'},
      {explore: true, cap: "Find a queue that locks onto the wrong stall. What happens when private hints improve?"}],
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.rows = eve.map(() => { const g = K.group(svg); const cells = []; for (let j = 0; j < Q; j++) cells.push(el('rect', {x: cx(j), y: 0, width: 21, height: 5, rx: 1}, g)); return {g, cells}; });
      E.lab = K.label(svg, cx(0), 98, '1st chooser →', {size: 12.5});
      E.kaxis = K.axisX(svg, {x0: kx(1), x1: kx(KMAX), y: RY, ticks: K.range(1, KMAX, 1).map(k => [kx(k), String(k)]), title: 'lead at which people copy'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'each person\'s best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      eve.forEach((u, i) => { const R = E.rows[i], {ch} = line(u, s.lever, s.x); LIB.moveTo(R.g, 0, 108 + i * 7);
        R.cells.forEach((c, j) => c.setAttribute('fill', ch[j] === 1 ? COL.MINT : COL.CORAL)); K.show(R.g, s.show); });
      K.show(E.lab, s.show);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, kx(2), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.copiedWrong, t.ignoredRight], show: s.ctl, total: `${t.right} of ${N * Q} chose the better stall`};
    }};
};
