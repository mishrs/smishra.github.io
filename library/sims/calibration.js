'use strict';
// calibration: the width of the window you promise; trips that miss it against minutes of window; lever: how variable your trips are
LIB.sims['calibration'] = () => {
  const {COL, rng, gauss, clamp, el} = LIB, K = LIB.kit;
  const N = 40, AIM = 0.8;                                 // forty trips; the promise should hold eight times in ten
  const tx = K.lin(-40, 40, 90, 690), RX0 = 730, RX1 = 950, RY = 250, wx = K.lin(4, 60, RX0, RX1);
  const r = rng(9), trips = []; for (let i = 0; i < N; i++) trips.push({z: clamp(gauss(r), -3, 3), j: r()});
  const late = (t, sd) => sd * t.z;                       // minutes off from your planned arrival
  const missed = (w, sd) => trips.filter(t => Math.abs(late(t, sd)) > w / 2).length;
  const best = sd => { for (let w = 4; w <= 60; w += 2) if (N - missed(w, sd) >= N * AIM) return w; return 60; };
  let E = {};
  return {
    counters: [{label: 'trips outside your window', sub: 'promise broken', col: COL.PINK},
      {label: 'window width', sub: 'minutes your friends must allow', col: COL.BLUE}],
    lever: {name: 'how variable your trips are', min: 3, max: 20, step: 1, fmt: v => '±' + v + ' min'},
    init: {x: 10, lever: 10, show: false, win: false, ctl: false, bench: false, slider: false},
    track: {x0: wx(4), x1: wx(60), toX: s => wx(s.x), fromX: px => Math.round(clamp(wx.inv(px), 4, 60) / 2) * 2},
    decision: {"key": "Early arrivals on the left, late on the right. Centre means on time.", "step": 3, "label": "Window width min", "ask": "Would a promise covering all forty trips be the most useful one?", "choices": ["Yes", "Only if narrow"], "why": "A wide promise is easy to keep. Your friends also care how long they must wait."},
    beats: [
      {set: {show: true}, cap: 'Forty trips to meet friends. Each dot is when you actually arrived, early or late against your plan.'},
      {set: {win: true}, cap: 'You promise a window: "I\'ll be there between 7:25 and 7:35." Dots outside it are broken promises.'},
      {set: {ctl: true}, cap: 'You want the window to hold eight times in ten. This sets its width.'},
      {set: {x: 50}, cap: "A fifty-minute window covers all forty trips in this sample. How much does that tell your friends?"},
      {set: {bench: true}, cap: "The marker is the narrowest even-minute window covering at least 32 of these 40 trips."},
      {set: {x: 'best'}, cap: "This window covers 34 of 40. A new set of trips will tell you how close the promise comes to 80% in practice."},
      {set: {slider: true}, cap: 'What if your trips were steadier? Try the slider.'},
      {set: {lever: 4}, cap: 'With steadier trips, the same eight-in-ten promise can be much narrower.'},
      {set: {x: 'best'}, cap: "Here a ten-minute window covers 34 of 40 trips. A steadier journey lets you make a more useful promise."},
      {explore: true, cap: "At ±15 minutes find the narrowest window covering 32 trips. Try two minutes less."}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({missed: missed(s.x, s.lever), best: best(s.lever)}),
    build(svg) {
      E.band = el('rect', {class: 'mv', x: 0, y: 100, width: 0, height: 200, fill: '#EEF4FB'}, svg);
      E.axis = K.axisX(svg, {x0: tx(-40), x1: tx(40), y: 300, ticks: [[tx(-40), '40 min early'], [tx(0), 'on time'], [tx(40), '40 min late']]});
      E.dots = K.dots(svg, N, 6.5);
      E.waxis = K.axisX(svg, {x0: wx(4), x1: wx(60), y: RY, ticks: [[wx(4), '4 min'], [wx(60), '60 min']], title: 'window width'});
      E.bench = K.marker(svg, {y: RY - 30, label: '80% minimum', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      trips.forEach((t, i) => { const v = late(t, s.lever), out = s.win && Math.abs(v) > s.x / 2;
        LIB.moveTo(E.dots[i], tx(clamp(v, -40, 40)), 120 + t.j * 160); K.paint(E.dots[i], {fill: out ? COL.PINK : COL.MID, vis: s.show}); });
      K.show(E.axis, s.show);
      E.band.setAttribute('x', tx(-s.x / 2)); E.band.setAttribute('width', tx(s.x / 2) - tx(-s.x / 2)); K.show(E.band, s.win);
      K.show([E.waxis, E.knob], s.ctl); LIB.moveTo(E.knob, wx(s.x), 0); K.set(E.knob, s.x + ' min');
      LIB.moveTo(E.bench, wx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const m = missed(s.x, s.lever);
      return {counts: [m, s.x], show: s.win, total: `holds ${N - m} of ${N}`};
    }};
};
