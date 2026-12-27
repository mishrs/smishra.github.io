'use strict';
// advertising goodwill (Nerlove–Arrow): goodwill G grows by weekly spend s and decays at rate δ, G' = s − δG;
// weekly profit = k·√G − s; in the long run G = s/(100δ), so the best spend is s* = k² / (400δ); drag s; lever: how fast customers forget
LIB.sims['advertising-goodwill'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const KK = 85, W = 52;                                   // what goodwill earns (margin × response); one year of weeks
  const tx = K.lin(0, W, 90, 600), gy = K.lin(0, 60, 360, 110), sx = K.lin(0, 300, 680, 950), RY = 300;
  const path = (s, d) => { const g = [0]; for (let t = 0; t < W; t++) g.push(g[t] * (1 - d) + s / 100); return g; };   // goodwill in hundreds of people
  const profit = (s, d) => KK * Math.sqrt(s / 100 / d) - s;                        // weekly dollars, at the long-run goodwill
  const best = d => K.argbest(s => -profit(s, d), K.range(0, 300, 5));
  let E = {};
  return {
    counters: [{label: 'spent beyond what returns', sub: '$ a week lost to overspending', col: COL.CORAL},
      {label: 'goodwill left to fade', sub: '$ a week lost to underspending', col: COL.BLUE}],
    lever: {name: 'how fast customers forget', min: 0.05, max: 0.4, step: 0.01, fmt: v => Math.round(v * 100) + '% a week'},
    init: {x: 20, lever: 0.15, show: false, ctl: false, bench: false, slider: false},
    track: {x0: sx(0), x1: sx(300), toX: s => sx(s.x), fromX: px => Math.round(clamp(sx.inv(px), 0, 300) / 5) * 5},
    decision: {"key": "Weeks run left to right. Height shows goodwill in hundreds of people.", "step": 2, "label": "Weekly spend $", "ask": "Will $280 a week earn more profit than $120 at 15% decay?", "choices": ["Yes", "No"], "why": "At $120 the long-run weekly profit is about $120. At $280 it falls to $87."},
    beats: [
      {set: {show: true}, cap: 'A café puts up posters each week. The line is goodwill: how many people have the café in mind. Posters add to it; each week some of it is forgotten.'},
      {set: {ctl: true}, cap: 'This sets the weekly spend. At $20, goodwill levels off low: what you add each week just covers what is forgotten.'},
      {set: {x: 280}, cap: 'Spend $280 a week: goodwill climbs high, but each extra dollar brings back less than a dollar.'},
      {set: {bench: true}, cap: 'In the Nerlove–Arrow model, the best spend is where the last dollar of posters returns exactly a dollar of profit.'},
      {set: {x: 'best'}, cap: 'Advertising is an investment in a stock that leaks: spend to hold it where its last dollar pays.'},
      {set: {slider: true}, cap: 'What if customers forgot faster? Try the slider.'},
      {set: {lever: 0.35}, cap: 'When people forget fast, goodwill drains away, and holding it high stops paying.'},
      {set: {x: 'best'}, cap: 'Move to the new best spend: faster forgetting means a smaller stock is worth keeping.'},
      {explore: true, cap: "At 5% decay compare $100 and $300. Watch goodwill grow through week 52."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({profit: profit(s.x, s.lever), best: best(s.lever), bestProfit: profit(best(s.lever), s.lever), G: s.x / 100 / s.lever}),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: tx(0), x2: tx(W), y1: gy(0), y2: gy(0), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, tx(W), gy(0) + 20, 'weeks →', {size: 12.5, anchor: 'end'}); LIB.txt(E.axes, tx(0), gy(60) - 6, '↑ goodwill (0–60)', {size: 12.5});
      E.ticks = Array.from({length: W}, () => el('line', {class: 'mv', stroke: COL.MINT, 'stroke-width': 3}, svg));
      E.curve = K.curve(svg, {col: COL.PURPLE, w: 3});
      E.saxis = K.axisX(svg, {x0: sx(0), x1: sx(300), y: RY, ticks: [0, 100, 200, 300].map(v => [sx(v), '$' + v]), title: 'spend a week'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'best', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const d = s.lever, g = path(s.x, d);
      E.curve.setAttribute('d', K.pathD(g.map((v, t) => [tx(t), gy(v)]))); K.show([E.curve, E.axes], s.show);
      E.ticks.forEach((t, i) => { t.setAttribute('x1', tx(i + 0.5)); t.setAttribute('x2', tx(i + 0.5)); t.setAttribute('y1', gy(0)); t.setAttribute('y2', gy(0) - Math.min(30, s.x / 10)); K.show(t, s.show); });
      K.show([E.saxis, E.knob], s.ctl); LIB.moveTo(E.knob, sx(s.x), 0); K.set(E.knob, '$' + s.x);
      const b = best(d); LIB.moveTo(E.bench, sx(b), 0); K.show(E.bench, s.bench);
      const lost = Math.max(0, profit(b, d) - profit(s.x, d));
      return {counts: [s.x > b ? Math.round(lost) : 0, s.x < b ? Math.round(lost) : 0], show: s.ctl, total: `long-run weekly profit $${Math.round(profit(s.x, d))} · week 52 goodwill ${g[W].toFixed(1)}`};
    }};
};
