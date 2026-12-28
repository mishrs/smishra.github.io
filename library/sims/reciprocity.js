'use strict';
// reciprocity (repeated prisoner's dilemma with noise): forty roommates; 40% never cover, the rest cover back but miss by accident
// 10% of weeks. Your rule: stop covering after k + 1 misses in a row (k forgiven). Each week you share the flat again with chance δ.
// Covering costs 1, being covered is worth 3. Drag k; best k maximises your total; lever: δ
LIB.sims['reciprocity'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, KMAX = 5, WMAX = 36, COST = 1, GAIN = 3, SLIP = 0.1;
  const wx = w => 100 + w * 15, RX0 = 720, RX1 = 950, RY = 340, kx = K.lin(0, KMAX, RX0, RX1);
  const r = rng(131), mates = []; for (let i = 0; i < N; i++) { const miss = []; for (let w = 0; w < 200; w++) miss.push(r() < SLIP);
    mates.push({cheat: r() < 0.4, u: r(), miss}); }
  const weeks = (m, d) => Math.max(1, 1 + Math.floor(Math.log(1 - m.u) / Math.log(d)));
  // week by week: 'both' (both covered), 'stiffed' (you covered, they didn't), 'over' (you stopped)
  const play = (m, k, d) => { const L = weeks(m, d), out = []; let run = 0, stopped = false;
    for (let w = 0; w < L; w++) { if (stopped) { out.push('over'); continue; }
      const theyCover = !m.cheat && !m.miss[w]; out.push(theyCover ? 'both' : 'stiffed');
      run = theyCover ? 0 : run + 1; if (run > k) stopped = true; } return out; };
  const tally = (k, d) => { let stiffed = 0, ended = 0, total = 0; for (const m of mates) { const p = play(m, k, d);
    for (const w of p) { if (w === 'both') total += GAIN - COST; if (w === 'stiffed') { total -= COST; if (m.cheat) stiffed++; } }
    if (!m.cheat && p.includes('over')) ended++; } return {stiffed, ended, total}; };
  const best = d => K.argbest(k => -tally(k, d).total, K.range(0, KMAX, 1));
  let E = {};
  return {
    counters: [{label: 'weeks covering for a freeloader', sub: 'you did their dishes, they never did yours', col: COL.CORAL},
      {label: 'good partnerships you ended', sub: 'over an honest slip or two', col: COL.BLUE}],
    lever: {name: 'chance you share the flat next week', min: 0.5, max: 0.97, step: 0.01, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 3, lever: 0.9, show: false, ctl: false, bench: false, slider: false},
    track: {x0: kx(0), x1: kx(KMAX), toX: s => kx(s.x), fromX: px => Math.round(clamp(kx.inv(px), 0, KMAX))},
    decision: {"key": "Read each row from the left. Bar = both helped. Cross = only you helped. Dot = you stopped.", "step": 2, "label": "Misses forgiven", "ask": "Someone misses their turn once. Would you stop covering immediately?", "choices": ["Stop", "Give another chance"], "why": "A missed turn can be an accident. Another chance can rescue a long partnership or reward a freeloader."},
    beats: [
      {set: {show: true}, cap: 'Forty roommates, one row each. Every week you cover their dishes; a green bar means they covered yours too, a rust cross means they didn\'t.'},
      {set: {ctl: true}, cap: 'Your rule: how many misses in a row you forgive before you stop covering. Dots mark the weeks after you stopped.'},
      {set: {x: 0}, cap: 'Forgive nothing and freeloaders cost you a week each, but honest slips end good partnerships too.'},
      {set: {x: KMAX}, cap: 'Forgive five in a row and you keep the good ones, but you do weeks of freeloaders\' dishes.'},
      {set: {bench: true}, cap: 'The best rule forgives two slips in a row, then stops. Reciprocity pays because the partnership will probably go on.'},
      {set: {x: 'best'}, cap: 'Here you lose least to freeloaders and to your own impatience together.'},
      {set: {slider: true}, cap: 'What if you were less likely to share the flat next week? Try the slider.'},
      {set: {lever: 0.6}, cap: 'When the partnership will likely end soon, a freeloader costs as much but a good partner is worth less.'},
      {set: {x: 'best'}, cap: "Here the best rule forgives less. With fewer weeks left, there is less time for a rescued partnership to repay the cost."},
      {explore: true, cap: "Shorten the likely tenancy. When does forgiving one more slip stop paying for you?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...tally(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.rows = mates.map(() => { const g = K.group(svg); const cells = []; for (let w = 0; w < WMAX; w++) cells.push(el('path', {transform: 'translate('+wx(w)+' 0)'}, g)); return {g, cells}; });
      E.lab = K.label(svg, wx(0), 98, 'week 1 →', {size: 12.5});
      E.kaxis = K.axisX(svg, {x0: kx(0), x1: kx(KMAX), y: RY, ticks: K.range(0, KMAX, 1).map(k => [kx(k), String(k)]), title: 'misses in a row you forgive'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      mates.forEach((m, i) => { const R = E.rows[i], p = play(m, s.ctl ? s.x : 99, s.lever); LIB.moveTo(R.g, 0, 108 + i * 7);
        R.cells.forEach((c, w) => { const v = p[w]; K.show(c, w < p.length);
          if(!v || c.dataset.outcome===v)return;
          c.dataset.outcome=v;
          c.setAttribute('d',v==='both'?'M0 1h12v4H0Z':v==='stiffed'?'M2 0h3l1 1.4L7 0h3L7.7 3 10 6H7L6 4.6 5 6H2l2.3-3Z':'M6 1.4a1.6 1.6 0 1 0 .01 0Z');
          c.setAttribute('fill', v === 'both' ? COL.MINT : v === 'stiffed' ? COL.CORAL : COL.MID); });
        K.show(R.g, s.show); });
      K.show(E.lab, s.show);
      K.show([E.kaxis, E.knob], s.ctl); LIB.moveTo(E.knob, kx(s.x), 0); K.set(E.knob, String(s.x));
      LIB.moveTo(E.bench, kx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.stiffed, t.ended], show: s.ctl, total: `net ${t.total} for you`};
    }};
};
