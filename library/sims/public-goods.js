'use strict';
// public goods: an allocation of your hours; two costs; lever: how much the others match you
LIB.sims['public-goods'] = () => {
  const {COL, rng, gauss, clamp, el, txt, moveTo} = LIB;
  const B = 3, M = 0.4, PX = [150, 290, 430, 570], NAMES = ['you', 'Ana', 'Ben', 'Cy'];
  const others = s => Math.round(clamp((1 - s.lever) * B + s.lever * s.x, 0, 10));
  const pay = (c, k) => { const o = Math.round(clamp((1 - k) * B + k * c, 0, 10)); return 10 - c + M * (c + 3 * o); };
  const bestYou = k => { let bc = 0; for (let c = 0; c <= 10; c++) if (pay(c, k) > pay(bc, k) + 1e-9) bc = c; return bc; };
  const TX0 = 150, TX1 = 570, tx = c => TX0 + (TX1 - TX0) * c / 10;
  let E = {};
  return {
    counters: [{label: 'your cost of giving', sub: 'against giving nothing', col: COL.BLUE},
      {label: 'the group\'s loss', sub: 'against everyone giving all', col: COL.CORAL}],
    lever: {name: 'how much the others match what you put in', min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 3, lever: 0, people: false, pot: false, ctl: false, bench: false, slider: false},
    track: {x0: TX0, x1: TX1, toX: s => tx(s.x), fromX: px => Math.round(clamp((px - TX0) / (TX1 - TX0), 0, 1) * 10)},
    decision: {"key": "Each dot is one hour. The group divides the multiplied pot equally.", "step": 3, "label": "Hours given", "ask": "If others stay at three hours, who gains from your next hour?", "choices": ["Me personally", "The group overall"], "why": "You give up one and get 0.4 back. Across all four people the return is 1.6."},
    beats: [
      {set: {people: true}, cap: 'A group project: four of you, ten hours each. Each dot is an hour.'},
      {set: {pot: true}, cap: 'Hours given go into a pot that is multiplied by 1.6 and shared by all four. Right now everyone gives three.'},
      {set: {ctl: true}, cap: 'So your rule is how many hours you give. The others stay at three.'},
      {set: {x: 10}, cap: 'Give all ten: the group\'s grade rises, but each of your hours returns only 0.4 to you.'},
      {set: {x: 0}, cap: 'Give nothing: you finish ahead of the others, and the grade the group could have had is lost.'},
      {set: {bench: true}, cap: 'In a public goods game, best for you alone is zero; best for the group is ten.'},
      {set: {slider: true}, cap: 'What would change that? What if the others matched what you give? Try the slider.'},
      {set: {lever: 0.8}, cap: 'Turn it up: since you give nothing, they now give almost nothing too.'},
      {set: {x: 10}, cap: 'Give ten and they follow, so giving everything is now best for you too. When others respond to what you give, cooperation pays the giver.'},
      {explore: true, cap: "Compare zero and ten hours with fixed partners. Then let them respond. When does giving pay you?"}],
    build(svg) {
      E.labels = NAMES.map((n, i) => txt(svg, PX[i], 112, n, {size: 14, anchor: 'middle', fill: i ? COL.MID : COL.BLUE, weight: i ? 400 : 600}));
      E.ends = PX.map(x => txt(svg, x, 300, '', {size: 13, anchor: 'middle'}));
      E.potbox = el('rect', {class: 'mv', x: 700, y: 96, width: 250, height: 200, rx: 10, fill: '#F7F3EF'}, svg);
      E.pottxt = txt(svg, 825, 118, 'the pot: ×1.6, shared by all four', {size: 13, anchor: 'middle'});
      E.potsum = txt(svg, 825, 288, '', {size: 13, anchor: 'middle', fill: COL.DARK});
      E.dots = [];
      for (let p = 0; p < 4; p++) for (let h = 0; h < 10; h++) {
        const g = el('g', {class: 'mv'}, svg); el('circle', {class: 'dot', r: 9, fill: p ? COL.MID : COL.BLUE}, g); E.dots.push({g, p, h}); }
      el('line', {x1: TX0, x2: TX1, y1: 352, y2: 352, stroke: COL.LIGHT, 'stroke-width': 2}, svg);
      E.trk = el('g', {}, svg);
      txt(E.trk, TX0, 380, '0 hours', {size: 12.5, anchor: 'middle'}); txt(E.trk, TX1, 380, '10 hours', {size: 12.5, anchor: 'middle'});
      E.mGroup = el('g', {class: 'mv'}, svg); el('path', {d: 'M-7 338 L7 338 L0 348 Z', fill: COL.CORAL}, E.mGroup);
      txt(E.mGroup, 0, 330, 'best for the group', {size: 12.5, anchor: 'middle', fill: COL.CORAL});
      E.mYou = el('g', {class: 'mv'}, svg); el('path', {d: 'M-7 366 L7 366 L0 356 Z', fill: COL.BLUE}, E.mYou);
      txt(E.mYou, 0, 400, 'best for you alone', {size: 12.5, anchor: 'middle', fill: COL.BLUE});
      E.h = el('g', {class: 'mv handle'}, svg);
      el('rect', {x: -18, y: 334, width: 36, height: 36, fill: 'transparent'}, E.h);
      el('circle', {cx: 0, cy: 352, r: 12, fill: COL.BLUE}, E.h);
    },
    render(s) {
      const c = s.x, o = others(s), give = [c, o, o, o]; let k = 0;
      for (const d of E.dots) { const inPot = s.pot && d.h < give[d.p];
        let x, y;
        if (inPot) { x = 726 + (k % 8) * 28; y = 142 + Math.floor(k / 8) * 28; k++; }
        else { x = PX[d.p] + (d.h % 2 ? 13 : -13); y = 140 + Math.floor(d.h / 2) * 30; }
        moveTo(d.g, x, y); d.g.style.opacity = s.people ? 1 : 0; }
      const total = s.pot ? c + 3 * o : 0;
      E.potbox.style.opacity = E.pottxt.style.opacity = s.pot ? 1 : 0;
      E.potsum.textContent = s.pot ? `${total} hours in: ${(total * 1.6).toFixed(1)} points, ${(total * M).toFixed(1)} back to each` : '';
      E.ends.forEach((t, i) => { const g = give[i]; t.textContent = s.pot ? `ends with ${(10 - g + M * total).toFixed(1)}` : ''; });
      for (const g of [E.h, E.trk]) g.style.opacity = s.ctl ? 1 : 0;
      moveTo(E.h, tx(c), 0);
      moveTo(E.mGroup, tx(10), 0); moveTo(E.mYou, tx(bestYou(s.lever)), 0);
      E.mGroup.style.opacity = E.mYou.style.opacity = s.bench ? 1 : 0;
      const cost = Math.max(0, pay(0, s.lever) - pay(c, s.lever)), lost = 0.6 * (40 - total);
      const gain = pay(c, s.lever) - pay(0, s.lever) > 0.05;
      return {counts: [cost.toFixed(1), lost.toFixed(1)], show: s.ctl,
        total: gain ? `giving pays you +${(pay(c, s.lever) - pay(0, s.lever)).toFixed(1)}` : ''};
    }};
};
