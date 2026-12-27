'use strict';
// volunteer's dilemma (Diekmann 1985): n neighbours notice the broken elevator; reporting costs you 1, a fixed elevator is worth 5 to
// everyone. Everyone reports with chance p; the mixed equilibrium is p* = 1 − (1/5)^(1/(n − 1)). Forty breakdowns; drag p;
// show your chance and the building's chance that anyone reports, separately; lever: n
LIB.sims['volunteers-dilemma'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, NMAX = 40, C = 1, B = 5;
  const RX0 = 720, RX1 = 950, RY = 340, px = K.lin(0, 1, RX0, RX1), gx = i => 100 + (i % 8) * 66, gy = i => 128 + Math.floor(i / 8) * 52;
  const r = rng(151), U = []; for (let i = 0; i < N; i++) { const u = []; for (let k = 0; k < NMAX; k++) u.push(r()); U.push(u); }
  const pStar = n => 1 - Math.pow(C / B, 1 / (n - 1));
  const anyone = (p, n) => 1 - Math.pow(1 - p, n);
  const tally = (p, n) => { let mine = 0, broken = 0; for (const u of U) { let k = 0; for (let j = 0; j < n; j++) if (u[j] < p) k++;
    if (u[0] < p) mine++; if (!k) broken++; } return {mine, broken}; };
  let E = {};
  return {
    counters: [{label: 'times you reported', sub: 'your time spent', col: COL.CORAL},
      {label: 'breakdowns nobody reported', sub: 'days the elevator stayed broken', col: COL.BLUE}],
    lever: {name: 'neighbours who notice', min: 2, max: 40, step: 1, fmt: v => v + ' people'},
    init: {x: 0.5, lever: 4, show: false, ctl: false, bench: false, group: false, slider: false},
    track: {x0: px(0), x1: px(1), toX: s => px(s.x), fromX: p2 => Math.round(clamp(px.inv(p2), 0, 1) * 100) / 100},
    decision: {"key": "Each group is one opportunity for somebody to report.", "step": 2, "label": "Chance of reporting %", "ask": "In a larger crowd, must the chance that someone reports the problem rise?", "choices": ["Yes", "No"], "why": "If each person relies more on the others, individual reporting can fall enough to offset the extra people."},
    beats: [
      {set: {show: true}, cap: 'Forty times the elevator breaks, and four neighbours notice. Reporting costs whoever does it a little time; a working elevator is worth far more to all of them.'},
      {set: {ctl: true}, cap: 'This sets everyone\'s chance of reporting. An indigo outline means you reported; green means someone did.'},
      {set: {bench: true}, cap: 'The volunteer\'s dilemma has a stable mix: each neighbour reports just often enough that reporting and waiting pay the same, here about four times in ten.'},
      {set: {x: 'best'}, cap: 'At that chance, no one gains by reporting more often or less.'},
      {set: {group: true}, cap: 'Your chance is one number; the building\'s chance that anyone reports is another. Here it is high.'},
      {set: {slider: true}, cap: 'What if more neighbours noticed? Try the slider.'},
      {set: {lever: 30}, cap: 'With thirty watching, each one\'s best chance of reporting drops to a few percent.'},
      {set: {x: 'best'}, cap: "With independent choices and no assigned caller, a larger group can be less likely to act. What would change if you asked one person directly?"},
      {explore: true, cap: "Grow the group and compare the chance of any report. Would assigning one person change the game?"}],
    resolve(s) { if (s.x === 'best') s.x = Math.round(pStar(s.lever) * 100) / 100; },
    probe: s => ({...tally(s.x, s.lever), pStar: pStar(s.lever), anyone: anyone(s.x, s.lever)}),
    build(svg) {
      E.cells = U.map((_, i) => { const g = K.group(svg); LIB.moveTo(g, gx(i), gy(i));
        const sq = el('rect', {x: -4, y: -20, width: 54, height: 40, rx: 4}, g), you = el('rect', {x: -4, y: -20, width: 54, height: 40, rx: 4, fill: 'none', stroke: COL.PURPLE, 'stroke-width': 3}, g);
        const n = LIB.txt(g, 23, 5, '', {size: 13, anchor: 'middle'}); n.style.stroke = 'none'; return {g, sq, you, n}; });
      E.grp = K.label(svg, RX0, 160, '', {size: 15}); E.yours = K.label(svg, RX0, 136, '', {size: 15, fill: COL.PURPLE});
      E.paxis = K.axisX(svg, {x0: px(0), x1: px(1), y: RY, ticks: [[px(0), 'never'], [px(0.5), 'half the time'], [px(1), 'always']], title: 'chance each reports'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'stable mix', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const n = s.lever;
      U.forEach((u, i) => { const R = E.cells[i]; let k = 0; for (let j = 0; j < n; j++) if (u[j] < s.x) k++;
        R.sq.setAttribute('fill', s.ctl ? (k ? COL.MINT : COL.LIGHT) : COL.LIGHT); K.set(R.n, s.ctl ? k + ' of ' + n : n + ' see it');
        K.show(R.you, s.ctl && u[0] < s.x); K.show(R.g, s.show); });
      K.set(E.yours, `your chance: ${Math.round(s.x * 100)}%`); K.set(E.grp, `chance anyone reports: ${Math.round(anyone(s.x, n) * 100)}%`);
      K.show(E.yours, s.ctl); K.show(E.grp, s.group);
      K.show([E.paxis, E.knob], s.ctl); LIB.moveTo(E.knob, px(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, px(pStar(n)), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, n);
      return {counts: [t.mine, t.broken], show: s.ctl, total: ''};
    }};
};
