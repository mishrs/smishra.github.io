// A teaching example of Figure 1f. Payoffs and probabilities come from the paper preset.
'use strict';
(() => {
  const P={...FIG_BASE,...PRESETS.f[1]};
  const root=document.querySelector('#tide');
  const states=[0,1], names=['Worn net','New net'];
  const number=n=>Number(n.toFixed(2));
  const catchText=n=>(n===1?'one':number(n))+' fish';
  const odds=x=>Math.round(100*SR.p(P,x))+'%';
  const choice=['Fish offshore','Fish the inlet'];
  let serial=0, picks=[];
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  // Two plates share the same hull and tide line. The load is the catch on success.
  function print(x,offshore,summary=false){
    const id='tide'+(++serial),blue='#304B80',red='#AC411B',paper='#FAF9F6';
    const screen='url(#'+id+'s)',net='url(#'+id+'n)';
    const load=offshore?SR.Es(P,x):SR.En(P,x);
    const waves=repeat(3,i=>`<path transform="translate(${-20+8*i} ${116+i*17})" d="M0 0 ${'q18 -12 36 0t36 0 '.repeat(7)}v42H0Z" fill="${i===1?screen:blue}" stroke="${paper}" stroke-width="3"/>`);
    const coast=offshore?
      `<path fill="${screen}" d="M0 96Q36 73 50 85L94 49 120 76 139 65 203 105H0Z"/>
       <path fill="${blue}" d="M0 89L58 96 84 85 116 97 150 114H0Z"/>
       <path fill="none" stroke="${blue}" stroke-width="4" d="M55 31q10-5 17 5q7-13 18-9M95 16q8 0 12 6q7-8 14-6"/>`:
      `<path fill="${screen}" d="M0 74Q53 37 91 66L134 57 208 102H0Z"/>
       <path fill="${blue}" d="M0 97h126v9H0zM20 99h10v48H20zM93 99h11v44H93zM36 97l9-65h29l9 65Z"/>
       <path fill="${red}" d="M37 32l22-18 23 18ZM41 53h37l2 14H39Z"/><path fill="${paper}" d="M52 35h15v10H52zM53 78h13v19H53z"/>
       <path stroke="${blue}" stroke-width="2" fill="none" d="M109 95q28 22 52 0"/>`;
    const fish=repeat(load,i=>`<g transform="translate(${306+(i%2)*39+(i===4?17:0)} ${43+24*Math.floor(i/2)}) scale(.85)">
       <path d="M-18 0L-25-10V10Z M-18 0Q-3-18 17 0Q-3 18-18 0Z" fill="${red}"/><circle cx="7" cy="-1" r="2" fill="${paper}"/></g>`);
    return `<svg viewBox="0 0 400 168" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="${id}s" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="2" cy="2" r="1.24" fill="${blue}"/></pattern>
        <pattern id="${id}n" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0L12 12M0 12L12 0" stroke="${blue}" stroke-width="1.6"/></pattern>
        <filter id="${id}f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence baseFrequency=".5" type="fractalNoise" numOctaves="3" seed="19" result="grain"/>
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="3" xChannelSelector="R" yChannelSelector="G" result="ink"/>
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .94 0 0 0 -.43" result="dust"/>
          <feComposite in="dust" in2="ink" operator="atop"/>
        </filter>
      </defs>
      <g filter="url(#${id}f)">
        ${coast}
        <g transform="rotate(${offshore?-6:0} 197 105)">
          <path fill="${blue}" d="M126 89H270L247 124H149Z M163 89V58H209L219 89ZM156 58V52H212V58Z M227 88V13H232V88Z"/>
          <path fill="${paper}" d="M171 65h12v13h-12zM190 65h13l4 13h-17z"/>
          <path fill="${red}" d="M121 87h154v8H121z M226 14L186 19 226 29Z"/>
          <path stroke="${blue}" stroke-width="3" d="M229 15L265 86M229 15L203 52" fill="none"/>
        </g>
        <path fill="${net}" stroke="${blue}" stroke-width="2" d="M277 25Q325 33 374 25Q380 107 328 109Q280 105 277 25Z"/>
        ${x===0?'<path fill="'+paper+'" d="M291 53l16-6 7 13-13 12-13-7ZM329 80l16-10 12 13-11 13-17-4Z"/>':''}
        ${fish}
        ${offshore?waves:'<path fill="'+screen+'" d="M0 114H400V168H0Z"/><path stroke="'+blue+'" stroke-width="4" d="M0 114H400M26 133H100M123 147H243M279 128H375M300 157H338"/>'}
      </g>
      ${summary?repeat(10,i=>`<rect x="${12+i*38}" y="142" width="33" height="16" fill="${(!offshore?load>0:i<Math.round(10*SR.p(P,x)))?red:paper}" stroke="${paper}" stroke-width="2"/>`):''}
    </svg>`;
  }
  function receipt(i){
    const x=states[i],atSea=picks[i]===0;
    const count=atSea?Math.round(10*SR.p(P,x)):SR.En(P,x)>0?10:0;
    const amount=atSea?SR.Es(P,x):SR.En(P,x);
    const tally=count ? 'On average, '+count+' trips in 10 bring in '+catchText(amount)+' each.' : 'The worn net catches nothing in the inlet.';
    const why=i===0?'Even a small chance of a catch beats an empty inlet.':'You have four fish to lose, but the new net gives you an edge offshore.';
    return `<article class="receipt"><h3>${names[i]} · ${choice[picks[i]]}</h3>
      ${print(x,atSea,true)}
      <p>${tally}</p>
      <p>Offshore averages <b>${number(SR.wr(P,x))}</b> fish per trip, the inlet <b>${number(SR.En(P,x))}</b>. ${why}</p></article>`;
  }
  function render(move=true){
    const n=picks.length, x=states[n], complete=n===2;
    const top=`<div class="bar"><strong>${complete?'Your decisions':'Decision '+(n+1)+' of 2'}</strong><button data-go="model">Open model</button></div>`;
    let content;
    if(complete){
      content=`<h2>What changed?</h2><div class="pair">${receipt(0)}${receipt(1)}</div>
        <div class="compare"><h2>What if the net is halfway between the two?</h2>
        <p>With a repaired net, you have a ${odds(.5)} chance of catching ${SR.Es(P,.5)} fish offshore. That averages <b>${number(SR.wr(P,.5))}</b> against <b>${SR.En(P,.5)}</b> in the inlet. Now the inlet pays more.</p>
        <p>Someone heading offshore might have little to lose or a strong chance of success. Could you tell which from the boat’s direction alone?</p></div>
        <div class="actions"><button class="primary" data-go="figure">See Figure 1f</button><button data-go="reset">Try another path</button></div>`;
    }else{
      content=`<h2>${n?'You now have a new net':'One tide left with a worn net'}</h2>
        <p class="case-prompt">${n?'Same boat, same choice. Only the net has changed.':'You can fish the sheltered inlet or head offshore. Choose the spot that would bring home more fish per trip on average.'}</p>
        <div class="pair">${choice.map((name,k)=>`<button class="choice" data-go="${k}">${print(x,k===0)}
          <span><b>${name}</b><small>${k===0?odds(x)+' chance of '+catchText(SR.Es(P,x))+', otherwise none':SR.En(P,x)?catchText(SR.En(P,x))+' for certain':'No fish with this net'}</small></span></button>`).join('')}</div>
          ${n?'<p><button data-go="reset">Revisit the worn net</button></p>':''}`;
    }
    root.innerHTML='<div class="card">'+top+content+'</div>';
    if(move)focus(root);
  }
  function focus(el){
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'start',behavior:'instant'});
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const action=button.dataset.go;
    if(action==='model'||action==='figure'){
      if(action==='figure')window.__sr.figure();
      focus(document.querySelector('#stage'));
    }else if(action==='reset'){picks=[];render()}
    else if(action==='next')render();
    else{
      picks.push(Number(action));
      if(picks.length===2){render();return}
      root.innerHTML=`<div class="card single"><div class="bar"><strong>Decision 1 of 2</strong><button data-go="model">Open model</button></div>
        ${receipt(0)}<div class="actions"><button class="primary" data-go="next">Next decision</button><button data-go="reset">Change my choice</button></div></div>`;
      focus(root);
    }
  });
  render(false);
})();
