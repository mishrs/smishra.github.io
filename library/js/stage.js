// stage: the player every simulation runs in. The drawing is one SVG that scales to the column's width; the caption,
// counters and controls are ordinary text at full size underneath it.
// A simulation (sims/*.js) supplies: counters, lever, init, beats, track, build(svg), render(state), and optionally resolve, tick.
// THE RULE: every step changes exactly one thing (one key of the state, to a new value). A simulation has as many steps
// as its explanation needs; the last one opens explore mode and changes nothing. checkSteps() enforces this on load.
'use strict';
LIB.mountStage = (host, sim, id) => {
  const {h, clamp} = LIB;
  host.innerHTML = '';
  const wrap = h('div', 'stagewrap'), box = h('div', 'stagebox');
  wrap.appendChild(box); host.appendChild(wrap);
  box.innerHTML = `
    <div class="controls">
      <button class="back" aria-label="previous step">◀ back</button>
      <button class="play">▶ play</button>
      <button class="next" aria-label="next step">next ▶</button>
      <button class="jump">Explore</button><div class="pips"></div>
      <span class="mode"></span>
    </div>
    <div class="caption" aria-live="polite"></div>
    <div class="diagram"><svg class="stage" viewBox="50 56 940 386" role="img" aria-label="simulation"></svg></div>
    <div class="reading"></div><div class="charttools"><button class="zoom" aria-pressed="false">Enlarge chart</button><details><summary>Chart labels</summary><div class="keytext"></div></details></div>
    <label class="decision" hidden><span></span> <b></b><input type="range"></label>
    <div class="row">
      <div class="counter"><b></b><span class="clab"></span><span class="csub"></span></div>
      <div class="counter"><b></b><span class="clab"></span><span class="csub"></span></div>
      <div class="lever"><span class="levname"></span><span class="levval"></span><input type="range"></div>
    </div>
    <div class="tally" aria-live="polite"></div>
    <div class="compare" hidden><button class="pin">Save comparison</button> <button class="restore" hidden>Restore</button><p role="status"></p></div>`;
  const q = s => box.querySelector(s), svg = q('svg'), counters = [...box.querySelectorAll('.counter')], inp = q('.lever input');
  let st, beat = 0, explore = false, timer = null, dragging = false, alive = true, last = performance.now();

  sim.build(svg);
  const d = sim.decision, track = sim.track, control = q('.decision input'), lastStep = sim.beats.length-1;
  let saved = null, resume = 0, experiment = null, grid = [], gridKey, current;
  const num = n => String(+n.toFixed(3));
  function value(x) {
    if (d.label === 'Probability %') return num(100 * 10**x)+'%';
    if (d.label === 'Your vacuuming share %') return num((1+x)*50)+'%';
    if (d.label === 'First-round cutoff') return num(50+10*x);
    if (d.label === 'Cart position m') return num(x*1000)+' m';
    if (d.label === 'Night to take' && x===11) return 'never';
    if (d.label === 'Watering benefit pts') return num(x*100)+' pts';
    if (d.label.endsWith('%')) return num(100*x)+'%';
    if (d.label.endsWith('$')) return '$'+num(x);
    return num(x);
  }
  // Let the native control follow the same snapped stops as the drawing.
  function setRange() {
    const lo = track.fromX(track.x0), hi = track.fromX(track.x1);
    const key = lo+'|'+hi;
    if (key !== gridKey) {
      gridKey = key;
      const count = Math.min(1200, Math.max(500, Math.round((hi-lo)*100)));
      grid = [...new Set(Array.from({length:count+1},(_,i) =>
        +track.fromX(track.x0+(track.x1-track.x0)*i/count).toFixed(6)))];
      control.min = 0; control.max = grid.length-1; control.step = 1;
    }
    control.value = grid.reduce((a,x,i)=>Math.abs(x-st.x)<Math.abs(grid[a]-st.x)?i:a,0);
    control.setAttribute('aria-valuetext',value(st.x));
    q('.decision b').textContent = value(st.x);
  }
  control.setAttribute('aria-label',d.label);
  q('.decision span').textContent = d.label;
  q('.zoom').onclick = () => {
    const large = q('.diagram').classList.toggle('large');
    q('.zoom').textContent = large ? 'Fit chart' : 'Enlarge chart';
    if(compact.matches) q('.charttools details').open=!large;
    q('.zoom').setAttribute('aria-pressed',large);
    q('.diagram').tabIndex = large ? 0 : -1;
  };
  function focusStage() {
    const y = box.getBoundingClientRect().top;
    if (Math.abs(y-10)>25) box.scrollIntoView({block:'start'});
  }
  q('.jump').onclick = () => {
    stop();
    if (explore) { experiment = {...st}; go(resume); }
    else { resume = beat; go(lastStep); if (experiment) { st = {...experiment}; draw(); } }
    focusStage();
  };
  q('.reading').textContent = d.key;
  const trial = id==='overfitting' ? h('button','testcurve','Test this curve on 120 new days') : null;
  if(trial){
    const result=h('p','testresult');result.setAttribute('role','status');
    q('.compare').append(trial,result);
    trial.onclick=()=>{result.textContent='Degree '+st.x+' · error '+sim.check(st.x,st.lever).toFixed(2)+' on a new sample. Another test uses different days.';trial.disabled=true};
  }
  function adjust(key,v) {
    stop();
    if (!explore) {
      resume = beat;
      const prior = st;
      beat = lastStep; explore = true; st = stateAt(beat);
      st.x = prior.x; st.lever = prior.lever;
    }
    st[key] = v;
    if (sim.normalize) sim.normalize(st);
    draw();
  }
  control.oninput = () => adjust('x',grid[+control.value]);
  q('.pin').onclick = () => {
    saved = {state:{...st},summary:current,counts:latest.slice()};
    compare();
    q('.restore').hidden = false; q('.pin').textContent = 'Replace comparison';
  };
  q('.restore').onclick = () => { stop(); st = {...saved.state}; draw(); };
  let latest=[];
  function compare() {
    if(!saved)return;
    const line=(a,i)=>{
      const diff=+(Number(latest[i])-Number(a)).toFixed(3);
      return sim.counters[i].label+' '+a+' → '+latest[i]+(Number.isFinite(diff)?' ('+(diff>0?'+':'')+diff+')':'');
    };
    const summary='Saved · '+saved.summary+'\nChange · '+saved.counts.map(line).join(' · ');
    if(q('.compare p').textContent!==summary)q('.compare p').textContent=summary;
  }
  const compact=matchMedia('(max-width:760px)');
  const setLabelView=()=>{q('.charttools details').open=compact.matches&&!q('.diagram').classList.contains('large')};
  setLabelView();
  compact.addEventListener('change',setLabelView);
  function chartLabels() {
    const labels = [...svg.querySelectorAll('text')].filter(t => !t.closest('[visibility="hidden"]') &&
      !t.closest('[style*="opacity: 0;"],[style*="visibility: hidden"]') && t.textContent.trim()).map(t=>t.textContent.trim());
    const text = [...new Set(labels)].join(' · ');
    if (q('.keytext').textContent !== text) q('.keytext').textContent = text;
    svg.setAttribute('aria-label',d.label+'. '+sim.beats[beat].cap+' '+text);
  }
  q('.charttools details').ontoggle = chartLabels;

  sim.counters.forEach((c, i) => { counters[i].style.borderColor = c.col; counters[i].style.setProperty('--pigment',c.col); counters[i].querySelector('.clab').textContent = c.label;
    counters[i].querySelector('.csub').textContent = c.sub; });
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
    if (st && 'q' in st && i > beat) s.q = st.q;                       // a responding crowd carries on from where it was
    return s; }
  function go(i) { const target = clamp(i, 0, lastStep);
    if (explore && target!==lastStep) experiment = {...st};
    if (target===lastStep && !explore) resume = beat;

    st = stateAt(target); beat = target; explore = !!sim.beats[beat].explore; draw(); }
  LIB.lastCheck = checkSteps;                                  // for tests
  const shown = [null, null], tweens = [0, 0];
  function count(i, target) {                                // counters count up or down to their new value
    const el = counters[i].querySelector('b'), dec = (String(target).split('.')[1] || '').length, to = +target, from = shown[i];
    cancelAnimationFrame(tweens[i]);
    if (reduce || explore || from == null || isNaN(to) || from === to) { el.textContent = target; shown[i] = to; return; }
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
    if(trial){trial.disabled=false;q('.testresult').textContent=''}
    const before = new Map([...svg.querySelectorAll('.mv')].map(e => [e, isOn(e)]));
    const b = sim.beats[beat], out = sim.render(st);
    if(q('.caption').textContent!==b.cap) q('.caption').textContent = b.cap;
    q('.jump').textContent = explore ? 'Resume '+(resume+1) : 'Explore';
    q('.compare').hidden = !explore;
    const handle = svg.querySelector('.handle');
    const active = explore || (handle && handle.style.opacity !== '0' && handle.style.visibility !== 'hidden' && handle.getAttribute('visibility') !== 'hidden');
    q('.decision').hidden = !active;
    if (active) setRange();
    current = d.label+' '+value(st.x)+' · '+sim.lever.name+' '+sim.lever.fmt(st.lever)+' · '+
      sim.counters.map((c,i)=>c.label+' '+out.counts[i]).join(' · ')+' '+(out.total||'');
    latest=out.counts;
    if(explore)compare();
    if(active)q('.reading').textContent=d.key+' · '+d.label+' '+value(st.x);
    else q('.reading').textContent=d.key;
    chartLabels();
    q('.row').hidden = !out.show && !st.slider && !explore;
    q('.row').setAttribute('aria-label',out.show?current:d.label);
    q('.tally').hidden = !(out.show && out.total);
    counters.forEach((c, i) => { c.classList.toggle('off', !out.show); count(i, out.counts[i]); });
    q('.lever').classList.toggle('off', !(st.slider || explore)); inp.disabled = !(st.slider || explore); inp.value = st.lever;
    q('.levval').textContent = sim.lever.fmt(st.lever);
    const ta = q('.tally'); if(ta.textContent!==(out.total||'')) ta.textContent = out.total || ''; ta.classList.toggle('off', !(out.show && out.total));
    box.querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('on', i === beat));
    q('.back').disabled = beat === 0;
    if (!timer) q('.play').textContent = explore ? '↻ replay' : '▶ play';
    q('.next').textContent = 'next ▶'; q('.next').disabled = beat === sim.beats.length - 1;
    q('.mode').textContent = explore ? 'explore' : `${beat + 1} / ${sim.beats.length}`;
    if (problems.length) q('.caption').textContent = 'this simulation breaks the one-change rule: ' + problems.join('; ');
    if (!dragging) reveal(before);
  }
  // autoplay waits for the motion to settle, then for the caption to be read
  const dwell = () => 1400 + 55 * sim.beats[beat].cap.length;
  function stop() { clearTimeout(timer); timer = null; q('.play').textContent = beat===lastStep ? '↻ replay' : '▶ play'; }
  function play() { if (timer) return stop(); if (beat === sim.beats.length - 1) go(0);
    q('.play').textContent = '❚❚ pause';
    const tick = () => { if (beat >= sim.beats.length - 1) return stop(); go(beat + 1); if (explore) return stop(); timer = setTimeout(tick, dwell()); };
    timer = setTimeout(tick, dwell()); }

  svg.addEventListener('pointerdown', e => { if (q('.decision').hidden || !e.target.closest('.handle')) return;
    dragging = e.target.closest('.handle'); svg.classList.add('dragging'); svg.setPointerCapture(e.pointerId); stop(); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!dragging) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    adjust('x',sim.track.fromX(clamp(dragging.trackX ? dragging.trackX(p.x) : p.x, sim.track.x0, sim.track.x1))); });
  const endDrag = () => { dragging = false; svg.classList.remove('dragging'); };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  inp.addEventListener('input', () => { adjust('lever',+inp.value); });   // touching the slider, like dragging, hands control to the reader
  q('.back').onclick = () => { stop(); go(beat - 1); };
  q('.next').onclick = () => { stop(); go(beat + 1); };
  q('.play').onclick = () => { focusStage(); play(); };
  q('.controls').addEventListener('click',e=>{ if (e.target.closest('button') && beat===1) focusStage(); });
  const onKey = e => { if (e.target.closest('input,textarea,select,summary,a,[contenteditable=true]') || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') { stop(); go(beat + 1); } else if (e.key === 'ArrowLeft') { stop(); go(beat - 1); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(); } };
  document.addEventListener('keydown', onKey);


  function loop(t) { if (!alive) return; const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (sim.tick && sim.tick(st, dt)) draw(); requestAnimationFrame(loop); }
  const problems = checkSteps(); if (problems.length) console.error('one-change rule:', problems);
  go(0); requestAnimationFrame(loop);
  return {destroy() { alive = false; compact.removeEventListener('change',setLabelView); stop(); clearTimeout(revealTimer); document.removeEventListener('keydown', onKey); }};
};
