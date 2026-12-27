'use strict';
// comparative advantage (Ricardo 1817): you and a roommate each have 20 hours a week. You cook a meal in 1 h and clean a room in 2 h;
// your roommate cleans in 3 h and cooks in c h (the lever). The household needs meals and cleanings one for one, so the chores done are
// "sets": min(meals, cleanings). Drag r, the share of your roommate's hours spent cleaning; you then split your own hours to balance the two.
// Doing your own (each balancing alone) gives 20/3 + 20/(c + 3) sets. Specialize by opportunity cost: whoever gives up less cleaning per meal cooks
LIB.sims['comparative-advantage'] = () => {
  const {COL, clamp, el} = LIB, K = LIB.kit;
  const H = 20, YC = 1, YL = 2, TL = 3;
  const RX0 = 720, RX1 = 950, RY = 340, rx = K.lin(0, 1, RX0, RX1), SQ = 13, ROWX = 175;
  const prod = (r, c) => { const Mr = H * (1 - r) / c, Cr = H * r / TL;
    const h = clamp((Cr + H / YL - Mr) / (1 / YC + 1 / YL), 0, H);        // your cooking hours, balancing meals and cleanings
    const My = h / YC, Cy = (H - h) / YL; return {Mr, Cr, My, Cy, sets: Math.min(Mr + My, Cr + Cy)}; };
  const own = c => H / (YC + YL) + H / (c + TL);
  const r0 = c => TL / (c + TL);                                           // the split at which your roommate balances alone
  const best = c => K.argbest(r => -prod(r, c).sets, K.range(0, 1, 0.01));
  let E = {};
  return {
    counters: [{label: 'chore sets done a week', sub: 'a meal and a cleaning each', col: COL.BLUE},
      {label: 'gained over doing your own', sub: 'sets, against each of you balancing alone', col: COL.MINT}],
    lever: {name: 'how long your roommate takes to cook a meal', min: 1, max: 6, step: 0.5, fmt: v => v + ' h (yours: 1 h)'},
    init: {x: Math.round(r0(4) * 100) / 100, lever: 4, show: false, ctl: false, bench: false, slider: false},
    track: {x0: rx(0), x1: rx(1), toX: s => rx(s.x), fromX: p => Math.round(clamp(rx.inv(p), 0, 1) * 100) / 100},
    decision: {"key": "Each set pairs a meal with a cleaning.", "step": 2, "label": "Roommate cleaning %", "ask": "Should the faster cook always do the cooking?", "choices": ["Always", "It depends"], "why": "Compare the cleaning each person gives up to cook a meal. Relative costs decide the split."},
    beats: [
      {set: {show: true}, cap: 'You and a roommate each have twenty hours a week for chores. You are faster at both: a meal takes you one hour and a cleaning two; your roommate takes four and three. Each square is one chore done.'},
      {set: {ctl: true}, cap: "Each set needs one meal and one cleaning. Think of half a set as half the work. Move your roommate’s hours between cooking and cleaning."},
      {set: {x: 0}, cap: 'Have your roommate do only cooking, the chore they are slowest at next to you, and fewer chores get done.'},
      {set: {bench: true}, cap: 'Comparative advantage: give each chore to whoever gives up the least of the other chore to do it. A meal costs your roommate one and a third cleanings; it costs you half of one.'},
      {set: {x: 'best'}, cap: 'So your roommate cleans and you cook, topping up the cleaning. More gets done, though you are faster at everything.'},
      {set: {slider: true}, cap: 'What if your roommate cooked faster? Try the slider.'},
      {set: {lever: 1.5}, cap: 'At an hour and a half a meal, a meal costs each of you half a cleaning. With the same trade-off, specializing gains nothing.'},
      {set: {lever: 1}, cap: 'Faster still, and the advantage flips: a meal now costs your roommate only a third of a cleaning.'},
      {set: {x: 'best'}, cap: 'Now your roommate does most of the cooking and you do the cleaning. Who does what follows relative costs, not who is faster.'},
      {explore: true, cap: "Move an hour toward cleaning. Which task now limits the number of complete sets?"}],
    resolve(s) { if (s.x === 'best') s.x = best(s.lever); },
    probe: s => ({...prod(s.x, s.lever), own: own(s.lever), best: best(s.lever)}),
    build(svg) {
      E.labs = K.group(svg);
      LIB.txt(E.labs, ROWX - 12, 175, 'meals', {size: 13.5, anchor: 'end'}); LIB.txt(E.labs, ROWX - 12, 295, 'cleanings', {size: 13.5, anchor: 'end'});
      E.meal = Array.from({length: 30}, (_, i) => el('rect', {x: ROWX + (i % 15) * (SQ + 4), y: 150 + Math.floor(i / 15) * (SQ + 4), width: SQ, height: SQ, rx: 2}, svg));
      E.clean = Array.from({length: 30}, (_, i) => el('rect', {x: ROWX + (i % 15) * (SQ + 4), y: 270 + Math.floor(i / 15) * (SQ + 4), width: SQ, height: SQ, rx: 2}, svg));
      E.key = K.group(svg); el('rect', {x: ROWX, y: 352, width: 12, height: 12, rx: 2, fill: COL.PURPLE}, E.key); LIB.txt(E.key, ROWX + 18, 362, 'you', {size: 12.5});
      el('rect', {x: ROWX + 70, y: 352, width: 12, height: 12, rx: 2, fill: COL.CORAL}, E.key); LIB.txt(E.key, ROWX + 88, 362, 'your roommate', {size: 12.5});
      E.raxis = K.axisX(svg, {x0: rx(0), x1: rx(1), y: RY, ticks: [[rx(0), 'all cooking'], [rx(1), 'all cleaning']], title: 'your roommate\'s hours'});
      E.bench = K.marker(svg, {y: RY - 30, label: 'most chores', up: false});
      E.knob = K.knob(svg, {y: RY, label: ''});
    },
    render(s) {
      const p = prod(s.x, s.lever), fill = (arr, mine, theirs) => arr.forEach((q, i) => { const on = i < Math.floor(mine + theirs + 1e-9);
        q.setAttribute('fill', i < Math.floor(mine + 1e-9) ? COL.PURPLE : COL.CORAL); q.style.opacity = s.show && on ? 1 : (s.show && i === Math.floor(mine + theirs + 1e-9) ? 0.15 : 0); });
      fill(E.meal, p.My, p.Mr); fill(E.clean, p.Cy, p.Cr); K.show([E.labs, E.key], s.show);
      K.show([E.raxis, E.knob], s.ctl); LIB.moveTo(E.knob, rx(s.x), 0); K.set(E.knob, Math.round(s.x * 100) + '%');
      LIB.moveTo(E.bench, rx(best(s.lever)), 0); K.show(E.bench, s.bench);
      const g = p.sets - own(s.lever);
      return {counts: [p.sets.toFixed(1), (g >= 0 ? '+' : '') + g.toFixed(1)], show: s.ctl,
        total: `${(p.My + p.Mr).toFixed(1)} meals, ${(p.Cy + p.Cr).toFixed(1)} cleanings`};
    }};
};
