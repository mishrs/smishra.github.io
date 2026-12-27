'use strict';
// ambiguity aversion (maxmin expected utility, Gilboa & Schmeidler 1989): the unknown jar is judged by its worst plausible share;
// drag how wide a range you fear (the premium you'd pay to avoid it); counters: what that costs over forty draws; lever: the known jar's share
LIB.sims['ambiguity-aversion'] = () => {
  const {COL, rng, clamp, el} = LIB, K = LIB.kit;
  const N = 40, PRIZE = 100;                               // forty draws; a favourite is worth 100 cents
  const sx = K.lin(0, 1, 110, 650), RX0 = 720, RX1 = 950, RY = 300, ax = K.lin(0, 0.5, RX0, RX1);
  const r = rng(73), jars = []; for (let i = 0; i < N; i++) jars.push({q: r(), u: r(), j: r()});      // each unknown jar's real share, uniform
  // you take the unknown jar only if its worst plausible share (0.5 − a) beats the known jar's share k
  const takeUnknown = (a, k) => 0.5 - a > k;
  const tally = (a, k) => { let paid = 0, missed = 0; for (const jr of jars) { if (!takeUnknown(a, k)) { if (jr.q > k) missed++; paid += Math.max(0, 0.5 - k); } }
    return {paid: Math.round(paid * PRIZE) / 100, missed}; };
  let E = {};
  return {
    counters: [{label: 'paid to avoid not knowing', sub: 'dollars over forty draws', col: COL.CORAL},
      {label: 'richer jars passed up', sub: 'unknown jars with more favourites', col: COL.BLUE}],
    lever: {name: 'the known jar\'s share of favourites', min: 0.2, max: 0.6, step: 0.02, fmt: v => Math.round(v * 100) + '%'},
    init: {x: 0, lever: 0.44, show: false, known: false, ctl: false, bench: false, slider: false},
    track: {x0: ax(0), x1: ax(0.5), toX: s => ax(s.x), fromX: px => Math.round(clamp(ax.inv(px), 0, 0.5) * 50) / 50},
    decision: {"key": "Each jar ranges from 0% to 100% favourites.", "step": 2, "label": "Downside allowance %", "ask": "Would you draw from a jar with 44% favourites or take an unknown mix?", "choices": ["Known 44%", "Unknown mix"], "why": "With all mixes equally likely, the unknown jar averages 50%. A cautious chooser may value its worst plausible mix more."},
    beats: [
      {set: {show: true}, cap: 'Forty times you draw one candy from a jar you know nothing about. Each dot is one unknown jar\'s real share of your favourite: on average, half.'},
      {set: {known: true}, cap: 'Or draw from a jar you can see: 44% favourites. On average the unknown jar is better.'},
      {set: {ctl: true}, cap: "Assume every mix is equally likely. Over many draws the unknown jar averages half favourites. The cost below compares your choice with that average."},
      {set: {x: 0.2}, cap: 'Fear it could be as low as 30%: you take the known jar every time, paying six cents a draw for certainty, and pass up every richer jar.'},
      {set: {bench: true}, cap: 'Someone who goes by the average alone fears nothing: half beats 44%, so they take the unknown jar.'},
      {set: {slider: true}, cap: 'What if the jar you can see held fewer favourites? Try the slider.'},
      {set: {lever: 0.28}, cap: 'Make the known jar poor enough and even a wary chooser takes the unknown one. This is a preference, not an error: the counters are what it costs.'},
      {explore: true, cap: "Find the smallest downside allowance that changes your choice. What does that caution cost?"}],
    probe: s => ({...tally(s.x, s.lever), unknown: takeUnknown(s.x, s.lever)}),
    build(svg) {
      E.axis = K.axisX(svg, {x0: sx(0), x1: sx(1), y: 300, ticks: [0, 0.25, 0.5, 0.75, 1].map(v => [sx(v), Math.round(v * 100) + '%']), title: 'share of favourites'});
      E.dots = K.dots(svg, N, 6.5);
      E.known = K.vline(svg, {y0: 108, y1: 300, label: 'the jar you can see', labelY: 100, col: COL.BLUE});
      E.worst = el('rect', {class: 'mv', y: 112, height: 188, fill: '#FBEFEA'}, svg);
      E.wlab = K.label(svg, 0, 0, 'feared range', {size: 12.5, fill: COL.CORAL});
      E.aaxis = K.axisX(svg, {x0: ax(0), x1: ax(0.5), y: RY, ticks: [[ax(0), 'no fear'], [ax(0.5), 'none']], title: 'how far below half you fear'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'expected value', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const unk = takeUnknown(s.x, s.lever);
      jars.forEach((jr, i) => { LIB.moveTo(E.dots[i], sx(jr.q), 120 + jr.j * 160);
        K.paint(E.dots[i], {fill: s.ctl && !unk && jr.q > s.lever ? COL.BLUE : COL.MID, op: s.ctl && unk ? 1 : s.ctl ? 0.8 : 1, vis: s.show}); });
      K.show(E.axis, s.show); LIB.moveTo(E.known, sx(s.lever), 0); K.show(E.known, s.known);
      E.worst.setAttribute('x', sx(0.5 - s.x)); E.worst.setAttribute('width', sx(0.5) - sx(0.5 - s.x)); LIB.moveTo(E.wlab, sx(0.5 - s.x) + 4, 128);
      K.show([E.worst, E.wlab], s.ctl && s.x > 0);
      K.show([E.aaxis, E.knob], s.ctl); LIB.moveTo(E.knob, ax(s.x), 0); K.set(E.knob, Math.round((0.5 - s.x) * 100) + '%');
      LIB.moveTo(E.bench, ax(0), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.paid.toFixed(2), t.missed], show: s.ctl, total: unk ? 'you take the unknown jar' : 'you take the jar you can see'};
    }};
};
