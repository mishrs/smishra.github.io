'use strict';
// noise and bias: average squared error = offset squared + scatter squared; drag the correction; lever: how much the scale scatters
LIB.sims['noise-and-bias'] = () => {
  const {COL, rng, gauss, clamp} = LIB, K = LIB.kit;
  const N = 30, TRUE = 1000, OFF = 40;
  const xg = K.lin(880, 1120, 100, 900), cx = K.lin(-20, 80, 300, 700), AX = 290, CY = 372;
  const r = rng(4), days = [];
  for (let i = 0; i < N; i++) days.push({e: clamp(gauss(r), -2.5, 2.5), j: r()});
  const read = (d, s) => TRUE + OFF + s.lever * d.e - s.x;
  const stats = s => { const v = days.map(d => read(d, s)), m = v.reduce((a, b) => a + b, 0) / N;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / N); return {m, off: m - TRUE, sd}; };
  let E = {};
  return {
    counters: [{label: 'absolute sample offset', sub: 'grams from 1000 on average', col: COL.CORAL},
      {label: 'day-to-day scatter', sub: 'grams, typical spread', col: COL.BLUE}],
    lever: {name: 'how much the scale scatters', min: 4, max: 50, step: 1, fmt: v => '±' + v + ' g'},
    init: {x: 0, lever: 25, show: false, target: false, mean: false, ctl: false, bench: false, slider: false},
    track: {x0: cx(-20), x1: cx(80), toX: s => cx(s.x), fromX: px => Math.round(clamp(cx.inv(px), -20, 80))},
    decision: {"key": "Left · too light. Right · too heavy. The bag weighs 1,000 g.", "step": 4, "label": "Correction g", "ask": "After subtracting the known 40 g bias, will this month average exactly 1000 g?", "choices": ["Exactly", "Not necessarily"], "why": "The daily errors still average about 2 g above zero this month. The fixed bias is gone."},
    beats: [
      {set: {show: true}, cap: 'You weigh the same kilogram bag of flour every morning for a month. Each dot is one morning\'s reading.'},
      {set: {target: true}, cap: 'The bag weighs exactly 1000 g. Every reading misses it.'},
      {set: {mean: true}, cap: "The scale adds 40 g every day. In this month the errors average another 2 g, so the observed offset is 42 g."},
      {set: {ctl: true}, cap: 'You can correct the scale by subtracting a fixed amount from every reading.'},
      {set: {bench: true}, cap: 'Subtracting the offset is the best a fixed correction can do: it removes the bias and leaves the noise.'},
      {set: {x: 40}, cap: "Removing the fixed 40 g leaves 2 g of sample offset. The daily scatter is unchanged."},
      {set: {slider: true}, cap: 'Scatter is fixed only by a steadier scale. What if the scale scattered less? Try the slider.'},
      {set: {lever: 6}, cap: 'A steadier scale: now the readings sit close to the truth. Average squared error is offset squared plus scatter squared.'},
      {explore: true, cap: "Try to remove scatter with a fixed correction. Now change the scale’s precision."}],
    build(svg) {
      E.axis = K.axisX(svg, {x0: xg(880), x1: xg(1120), y: AX, ticks: [900, 950, 1000, 1050, 1100].map(v => [xg(v), v + ' g'])});
      E.target = K.vline(svg, {y0: 104, y1: AX, label: 'the real weight', labelY: 96});
      E.dots = K.dots(svg, N, 7);
      E.mean = K.vline(svg, {y0: 118, y1: AX, label: '', col: COL.CORAL, dash: true});
      E.meantxt = K.label(svg, 0, 0, 'average reading', {size: 12.5, fill: COL.CORAL, anchor: 'middle'});
      E.caxis = K.axisX(svg, {x0: cx(-20), x1: cx(80), y: CY, ticks: [[cx(0), 'no correction'], [cx(80), 'subtract 80 g']]});
      E.bench = K.marker(svg, {y: CY - 30, label: 'best fixed correction', up: false});
      E.knob = K.knob(svg, {y: CY, label: ''});
    },
    render(s) {
      days.forEach((d, i) => { LIB.moveTo(E.dots[i], xg(clamp(read(d, s), 880, 1120)), 130 + d.j * 140);
        K.paint(E.dots[i], {fill: COL.MID, vis: s.show}); });
      const st = stats(s);
      K.show(E.axis, s.show); LIB.moveTo(E.target, xg(TRUE), 0); K.show(E.target, s.target);
      LIB.moveTo(E.mean, xg(st.m), 0); LIB.moveTo(E.meantxt, xg(st.m), 112); K.show([E.mean, E.meantxt], s.mean);
      K.show([E.caxis, E.knob], s.ctl); LIB.moveTo(E.knob, cx(s.x), 0); K.set(E.knob, `−${s.x} g`);
      LIB.moveTo(E.bench, cx(Math.round(OFF + s.lever * days.reduce((a, d) => a + d.e, 0) / N)), 0); K.show(E.bench, s.bench);
      return {counts: [Math.abs(st.off).toFixed(0), st.sd.toFixed(0)], show: s.mean,
        total: `typical miss ${Math.sqrt(st.off ** 2 + st.sd ** 2).toFixed(0)} g`};
    }};
};
