'use strict';
// availability (utility-weighted sampling): judged frequency ∝ frequency × vividness^w; drag w; lever: how vivid the vivid ones are
LIB.sims['availability'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  // illustrative risks: log10 of how often each happens (relative), and how vivid it is (0 quiet to 1 vivid)
  const R = [['plane crash', -3.2, 1], ['shark attack', -3.6, 0.95], ['lightning', -2.8, 0.7], ['terror attack', -2.6, 1],
    ['house fire', -1.6, 0.75], ['drowning', -1.4, 0.55], ['car crash', -0.6, 0.6], ['food poisoning', -0.9, 0.2],
    ['a fall at home', -0.5, 0.1], ['flu', 0.1, 0.15], ['heart disease', 0.6, 0.1], ['bee sting', -2.2, 0.2]];
  const lx = K.lin(-4, 1.5, 110, 650), ly = K.lin(-4, 1.5, 380, 96), RX0 = 730, RX1 = 950, RY = 250, wx = K.lin(0, 2, RX0, RX1);
  // judged log frequency: true + w·c·(vividness − mean vividness), so the average judgment stays on the truth
  const vbar = R.reduce((a, r) => a + r[2], 0) / R.length;
  const judged = (r, w, c) => r[1] + w * c * (r[2] - vbar);
  const tally = (w, c) => { let over = 0, under = 0; for (const r of R) { const d = judged(r, w, c) - r[1];
    if (d >= Math.log10(2)) over++; if (d <= -Math.log10(2)) under++; } return {over, under}; };
  let E = {};
  return {
    counters: [{label: 'vivid risks overrated', sub: 'judged twice as common or more', col: COL.PINK},
      {label: 'quiet risks underrated', sub: 'judged half as common or less', col: COL.CYAN}],
    lever: {name: 'how much more vivid the vivid ones are', min: 0.5, max: 4, step: 0.25, fmt: v => '×' + v},
    init: {x: 0, lever: 2, show: false, diag: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(0), x1: wx(2), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 0, 2) * 20) / 20},
    decision: {"key": "Right means more frequent. Higher means more memorable.", "step": 3, "label": "Vividness weight", "ask": "If sharks get more airtime, does the actual risk change here?", "choices": ["Yes", "No"], "why": "The frequencies stay fixed. Only the weight memory gives a vivid event changes."},
    beats: [
      {set: {show: true}, cap: "Each dot is a risk. These example frequencies are invented to isolate what vivid memories do to our judgments."},
      {set: {diag: true}, cap: 'On this diagonal, a risk feels exactly as common as it is.'},
      {set: {ctl: true}, cap: 'Memory does not sample cases at random: it brings back the ones that mattered most. This sets how much vividness weighs.'},
      {set: {x: 1}, cap: 'Weigh vividness fully: plane crashes and sharks swell, falls at home and heart disease shrink.'},
      {set: {bench: true}, cap: 'For judging how often something happens, vividness should weigh nothing. The availability heuristic lets it weigh in.'},
      {set: {slider: true}, cap: 'What if the vivid risks were more vivid still? Try the slider.'},
      {set: {lever: 3.5}, cap: "Watch how far the dots move. The same five risks can clear the doubling threshold even as the size of their errors grows."},
      {explore: true, cap: "Make a shark attack look twice as common. Which quiet risks shrink?"}],
    probe: s => tally(s.x, s.lever),
    build(svg) {
      E.axes = K.group(svg);
      el('line', {x1: lx(-4), x2: lx(1.5), y1: ly(-4), y2: ly(-4), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      el('line', {x1: lx(-4), x2: lx(-4), y1: ly(-4), y2: ly(1.5), stroke: COL.LIGHT, 'stroke-width': 2}, E.axes);
      LIB.txt(E.axes, lx(1.5), ly(-4) + 20, 'how often it happens →', {size: 12.5, anchor: 'end'});
      LIB.txt(E.axes, lx(-4) + 8, ly(1.5) + 4, '↑ how often it feels', {size: 12.5});
      E.diag = el('line', {class: 'mv', x1: lx(-4), y1: ly(-4), x2: lx(1.5), y2: ly(1.5), stroke: COL.DARK, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, svg);
      E.pts = R.map(r => { const g = K.group(svg); el('circle', {r: 7}, g); g.t = LIB.txt(g, 10, 4, r[0], {size: 12}); return g; });
      E.waxis = K.axisX(svg, {x0: wx(0), x1: wx(2), y: RY, ticks: [[wx(0), 'none'], [wx(1), 'full'], [wx(2), 'double']], title: 'how much vividness weighs'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'for counting', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      // each name goes right, left, above or below its dot, whichever first clears the dots and the names already placed
      const at = R.map(r => [lx(r[1]), ly(clamp(judged(r, s.x, s.lever), -4, 1.5))]), boxes = at.map(([x, y]) => [x - 8, y - 8, x + 8, y + 8]);
      const hit = b => boxes.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
      R.forEach((r, i) => { const [x, y] = at[i], w = r[0].length * 6.6 + 4, t = E.pts[i].t;
        const opts = [[10, 4, 'start', x + 9, y - 8, x + 10 + w, y + 6], [-10, 4, 'end', x - 10 - w, y - 8, x - 9, y + 6],
          [0, -12, 'middle', x - w / 2, y - 25, x + w / 2, y - 10], [0, 22, 'middle', x - w / 2, y + 9, x + w / 2, y + 25]];
        const o = opts.find(o => !hit(o.slice(3))) || opts[0]; boxes.push(o.slice(3));
        t.setAttribute('x', o[0]); t.setAttribute('y', o[1]); t.setAttribute('text-anchor', o[2]); });
      R.forEach((r, i) => { const j = judged(r, s.x, s.lever), d = j - r[1];
        LIB.moveTo(E.pts[i], lx(r[1]), ly(clamp(j, -4, 1.5)));
        E.pts[i].firstChild.setAttribute('fill', d >= Math.log10(2) ? COL.PINK : d <= -Math.log10(2) ? COL.CYAN : COL.MID);
        K.show(E.pts[i], s.show); });
      K.show(E.axes, s.show); K.show(E.diag, s.diag);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, s.x.toFixed(2));
      LIB.moveTo(E.bench, wx(0), 0); K.show(E.bench, s.bench);
      const t = tally(s.x, s.lever);
      return {counts: [t.over, t.under], show: s.ctl, total: `Shark attack · judged ${Math.pow(10,judged(R[1],s.x,s.lever)-R[1][1]).toFixed(1)}× its example frequency`};
    }};
};
