// stage: the player every simulation runs in. The drawing is one SVG that scales to the column's width; the caption,
// counters and controls are ordinary text at full size underneath it.
// A simulation (sims/*.js) supplies: counters, lever, init, beats, track, build(svg), render(state), and optionally resolve, tick.
// THE RULE: every step changes exactly one thing (one key of the state, to a new value). A simulation has as many steps
// as its explanation needs; the last one opens explore mode and changes nothing. checkSteps() enforces this on load.
'use strict';
LIB.mountStage = (host, sim, opts = {}) => {   // opts.keys = false: the page that hosts the player handles the arrow keys
  const {h, clamp} = LIB;
  host.innerHTML = '';
  const wrap = h('div', 'stagewrap'), box = h('div', 'stagebox');
  wrap.appendChild(box); host.appendChild(wrap);
  box.innerHTML = `
    <div class="caption" aria-live="polite"></div>
    <div class="stagemain"><svg class="stage" viewBox="50 56 940 386" role="img" aria-label="simulation"></svg><ul class="legend" aria-label="what the marks mean"></ul></div>
    <div class="row">
      <div class="counter"><b></b><span class="clab"></span><span class="csub"></span></div>
      <div class="counter"><b></b><span class="clab"></span><span class="csub"></span></div>
      <div class="lever"><span class="levname"></span><span class="levval"></span><input type="range"></div>
    </div>
    <div class="tally" aria-live="polite"></div>
    <div class="controls">
      <button class="back" aria-label="previous step">◀ back</button>
      <button class="play">▶ play</button>
      <button class="next" aria-label="next step">next ▶</button>
      <div class="pips"></div>
      <span class="mode"></span>
    </div>`;
  const q = s => box.querySelector(s), svg = q('svg'), counters = [...box.querySelectorAll('.counter')], inp = q('.lever input');
  let st, beat = 0, explore = false, timer = null, dragging = false, alive = true, last = performance.now();

  sim.build(svg);
  counters.forEach((c, i) => { if (i >= sim.counters.length) c.remove(); });   // a simulation may use fewer than two
  counters.length = sim.counters.length;
  sim.counters.forEach((c, i) => { counters[i].style.borderColor = c.col; counters[i].querySelector('.clab').textContent = c.label;
    counters[i].querySelector('.csub').textContent = c.sub; });
  // when a step changes the lever's value, the slider's knob glides there and its number counts along, so the audience sees what
  // moved (a reader dragging it, or reduced motion, gets the value at once)
  let gl = null;
  const glide = to => {
    cancelAnimationFrame(gl); const from = +inp.value, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = v => { inp.value = v; q('.levval').textContent = sim.lever.fmt(+inp.value); };
    if (still || explore || from === to || isNaN(from)) { set(to); return; }
    const t0 = performance.now(), D = 900;
    const f = now => { const k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      set(k < 1 ? from + (to - from) * e : to); if (k < 1) gl = requestAnimationFrame(f); };
    gl = requestAnimationFrame(f);
  };
  q('.levname').textContent = sim.lever.name; inp.setAttribute('aria-label', sim.lever.name); inp.min = sim.lever.min; inp.max = sim.lever.max; inp.step = sim.lever.step;
  sim.beats.forEach((b, i) => { const p = h('button', 'pip'); p.setAttribute('aria-label', 'step ' + (i + 1));
    p.onclick = () => { stop(); go(i); }; q('.pips').appendChild(p); });

  function checkSteps() {
    const bad = [], last = sim.beats.length - 1;
    sim.beats.forEach((b, i) => {
      const keys = Object.keys(b.set || {});
      if (b.explore && i !== last) bad.push(`step ${i + 1}: explore must be the last step`);
      if (i === last && !b.explore) bad.push('the last step must open explore mode');
      if (b.explore && keys.length) bad.push(`step ${i + 1}: the explore step must change nothing`);
      if (!b.explore && keys.length !== 1) bad.push(`step ${i + 1}: changes ${keys.length} things, not one`);
      if (!b.explore && keys.length === 1 && i > 0) { const a = stateAt(i - 1), c = stateAt(i), k = keys[0];
        if (JSON.stringify(a[k]) === JSON.stringify(c[k])) bad.push(`step ${i + 1}: ${k} does not change`); }
    });
    return bad;
  }
  function stateAt(i) { const s = Object.assign({}, sim.init);
    for (let k = 0; k <= i; k++) { Object.assign(s, sim.beats[k].set || {}); if (sim.resolve) sim.resolve(s); }
    if (st && 'q' in st) s.q = st.q;                       // a responding crowd carries on from where it was
    return s; }
  function go(i) { beat = clamp(i, 0, sim.beats.length - 1); st = stateAt(beat); explore = !!sim.beats[beat].explore; draw(); }
  LIB.lastCheck = checkSteps;                                  // for tests
  const shown = [null, null], tweens = [0, 0];
  function count(i, target) {                                // counters count up or down to their new value
    const el = counters[i].querySelector('b'), dec = (String(target).split('.')[1] || '').length, to = +target, from = shown[i];
    cancelAnimationFrame(tweens[i]);
    if (from == null || isNaN(to) || from === to) { el.textContent = target; shown[i] = to; return; }
    const t0 = performance.now(), dur = 550;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(dec); shown[i] = k < 1 ? v : to; if (k < 1) tweens[i] = requestAnimationFrame(step); };
    tweens[i] = requestAnimationFrame(step);
  }
  // a crowd that appears arrives in order, a few milliseconds apart, so the eye reads it as a row filling in
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isOn = e => e.style.visibility !== 'hidden' && e.style.opacity !== '0';
  let revealTimer = 0;
  function reveal(before) {
    const fresh = [...svg.querySelectorAll('.mv')].filter(e => !before.get(e) && isOn(e) && !e.closest('.handle'));
    const crowd = fresh.filter(e => e.parentNode === svg || fresh.includes(e.parentNode) === false);
    if (reduce || crowd.length < 6) return;
    const gap = Math.min(28, 900 / crowd.length);
    crowd.forEach(e => { e.dataset.op = e.style.opacity || ''; e.style.transition = 'none'; e.style.opacity = 0; });
    svg.getBoundingClientRect();
    crowd.forEach((e, i) => { e.style.transition = ''; e.style.transitionDelay = `${Math.round(i * gap)}ms, ${Math.round(i * gap)}ms`;
      e.style.opacity = e.dataset.op || 1; });
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => crowd.forEach(e => { e.style.transitionDelay = ''; }), crowd.length * gap + 700);
  }
  function draw() {
    const before = new Map([...svg.querySelectorAll('.mv')].map(e => [e, isOn(e)]));
    const b = sim.beats[beat], out = sim.render(st);
    q('.caption').textContent = b.cap;
    q('.caption').classList.toggle('final', !!b.explore);   // the last step's caption is the simulation's conclusion: set in bold
    if (b.explore) q('.caption').insertAdjacentHTML('beforeend', ' <span class="tryit" title="your turn: use the controls" aria-label="your turn">'
      + '<svg viewBox="0 0 34 16" width="34" height="16" aria-hidden="true">'
      + '<line x1="3" y1="8" x2="31" y2="8" stroke="#D9D4CF" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="3" y1="8" x2="20" y2="8" stroke="#3D3935" stroke-width="4" stroke-linecap="round"/>'
      + '<circle cx="20" cy="8" r="6" fill="#3D3935"/></svg></span>');   // the explore step: a small copy of the slider below (dark fill, pale track), no words
    counters.forEach((c, i) => { c.classList.toggle('off', !out.show); count(i, out.counts[i]); });
    legend(out.legend);
    const lev = st.slider || explore || !!out.slider;   // a simulation may show its slider from the step where its value first matters
    q('.lever').classList.toggle('off', !lev); inp.disabled = !lev;
    glide(st.lever);
    const ta = q('.tally'); ta.textContent = out.total || ''; ta.classList.toggle('off', !(out.show && out.total));
    box.querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('on', i === beat));
    q('.back').disabled = beat === 0; q('.next').disabled = beat === sim.beats.length - 1;
    q('.mode').textContent = explore ? 'explore' : `${beat + 1} / ${sim.beats.length}`;
    if (problems.length) q('.caption').textContent = 'this simulation breaks the one-change rule: ' + problems.join('; ');
    if (!dragging) reveal(before);
  }
  // the legend: one entry per kind of mark on screen, in the order the marks appeared; it stays while its mark is visible
  const sw = {dot: c => `<circle cx="10" cy="10" r="7" fill="${c}"/>`,
    ring: c => `<circle cx="10" cy="10" r="7" fill="#fff" stroke="${c}" stroke-width="2.5"/>`,
    dashring: c => `<circle cx="10" cy="10" r="7" fill="#fff" stroke="${c}" stroke-width="2.5" stroke-dasharray="3 2.5"/>`,
    line: c => `<line x1="10" y1="1" x2="10" y2="19" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`};
  function legend(items) {
    const ul = q('.legend'); box.classList.toggle('haslegend', !!(items && items.length));
    ul.innerHTML = (items || []).map(it => `<li><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">${sw[it.mark](it.col)}</svg><span>${it.label}</span></li>`).join('');
  }
  // autoplay waits for the motion to settle, then for the caption to be read
  const dwell = () => 1400 + 55 * sim.beats[beat].cap.length;
  function stop() { clearTimeout(timer); timer = null; q('.play').textContent = '▶ play'; }
  function play() { if (timer) return stop(); if (beat === sim.beats.length - 1) go(0);
    q('.play').textContent = '❚❚ pause';
    const tick = () => { if (beat >= sim.beats.length - 1) return stop(); go(beat + 1); timer = setTimeout(tick, dwell()); };
    timer = setTimeout(tick, dwell()); }

  svg.addEventListener('pointerdown', e => { if (!e.target.closest('.handle')) return;
    dragging = true; svg.classList.add('dragging'); svg.setPointerCapture(e.pointerId); stop(); explore = true; e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!dragging) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    st.x = sim.track.fromX(clamp(p.x, sim.track.x0, sim.track.x1)); draw(); });
  const endDrag = () => { dragging = false; svg.classList.remove('dragging'); };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  inp.addEventListener('input', () => { stop(); explore = true; st.lever = +inp.value; draw(); });   // touching the slider, like dragging, hands control to the reader
  q('.back').onclick = () => { stop(); go(beat - 1); };
  q('.next').onclick = () => { stop(); go(beat + 1); };
  q('.play').onclick = play;
  const onKey = e => { if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { stop(); go(beat + 1); } else if (e.key === 'ArrowLeft') { stop(); go(beat - 1); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); } };
  if (opts.keys !== false) document.addEventListener('keydown', onKey);


  function loop(t) { if (!alive) return; const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (sim.tick && sim.tick(st, dt)) draw(); requestAnimationFrame(loop); }
  const problems = checkSteps(); if (problems.length) console.error('one-change rule:', problems);
  go(0); requestAnimationFrame(loop);
  return {destroy() { alive = false; stop(); clearTimeout(revealTimer); document.removeEventListener('keydown', onKey); },
    next() { stop(); go(beat + 1); }, back() { stop(); go(beat - 1); }, end() { stop(); go(sim.beats.length - 1); },
    atEnd: () => beat === sim.beats.length - 1, atStart: () => beat === 0};
};
