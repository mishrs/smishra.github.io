'use strict';
// One decision per screen. Only mount the original walkthrough when the student opens it.
LIB.playCase = (host,p) => {
  const {h}=LIB, sim=LIB.sims[p.id](), rows=LIB.cases(p.id,sim);
  const frame=h('section','caseplay'), model=h('div','modelbody');
  const illustrate=LIB.choiceArt?.(p.id,sim);
  host.append(frame,model);
  let mounted, history=[], pending=null;
  const action=(title,kind,fn)=>{
    const b=h('button',kind,title);b.type='button';b.onclick=fn;return b;
  };
  const focus=el=>{
    el.tabIndex=-1;el.focus({preventScroll:true});
    host.scrollIntoView({block:'start',behavior:'instant'});
  };
  function openModel(){
    frame.hidden=true;model.hidden=false;
    const bar=h('div','casebar');
    bar.append(h('strong','','Full model'),action(history.length?'Your decisions':'Try the case','returncase',()=>{
      mounted.destroy();mounted=null;model.replaceChildren();model.hidden=true;frame.hidden=false;focus(frame);
    }));
    const stage=h('div','modelstage');model.append(bar,stage);
    mounted=LIB.mountStage(stage,sim,p.id);focus(bar);
  }
  function receipt(entry,i,summary=false,comparison){
    const line=h('div','ledger');
    if(summary)line.append(h('small','','Decision '+(i+1)),h('p','caseprompt',entry.prompt));
    if(illustrate)line.append(illustrate(i,entry.index,true,entry.value,entry.label));
    line.append(h('b','',entry.label),h('p','',entry.outcome));
    const proof=LIB.evidence(p.id,entry,i,sim,comparison);
    if(proof)line.append(proof);
    if(entry.options){
      const others=h('details','');
      others.append(h('summary','','What if I chose differently?'));
      entry.options.forEach((label,k)=>{
        if(k%2===0&&k!==2*entry.index)others.append(h('b','',label),h('p','',entry.options[k+1]));
      });
      line.append(others);
    }
    return line;
  }
  function render(move=false){
    frame.replaceChildren();
    const last=history.at(-1), n=history.length, complete=n===rows.length;
    const top=h('div','casebar');
    top.append(h('strong','',complete?'Your decisions':'Decision '+(n+1)+' of '+rows.length),
      action('Open model','openmodel',openModel));
    frame.append(top);
    const lead=h('div','situation');
    if(!illustrate)lead.append(LIB.thumb(p));
    if(complete) lead.append(h('h2','','What changed?'));
    else{
      const r=rows[n], row=typeof r==='function'?r(history[0]):r;
      const parts=typeof row==='string'?row.split('|'):null;
      pending=parts?{prompt:parts[0],options:parts.slice(1)}:row;
      lead.append(h('p','',pending.prompt));
    }
    frame.append(lead);
    if(complete){
      if(illustrate){
        const pair=h('div','case-pair');
        const graphs=[];
        history.forEach((entry,i)=>pair.append(receipt(entry,i,true,graphs)));
        if(graphs.length===2){
          const scale=Math.max(...graphs.map(graph=>graph.max));
          graphs.forEach(graph=>graph.paint(scale));
        }
        frame.append(pair);
      } else {
        frame.append(receipt(history[1],1,true));
        const past=h('details','prior');
        past.append(h('summary','','First decision · '+history[0].label),receipt(history[0],0,true));
        frame.append(past);
      }
      const f=h('div','caseactions');
      f.append(action('See how the model works →','primary',openModel),
        action('Try another path','retry',()=>{history=[];render(true)}));
      frame.append(f);
    } else {
      const form=h('form','caseactions');
      const commit=entry=>{
        entry.prompt=pending.prompt;entry.options=pending.options;history.push(entry);
        if(history.length===rows.length){render(true);return}
        form.remove();
        const result=receipt(entry,0);
        const f=h('div','caseactions');
        f.append(action('Next decision →','primary',()=>render(true)),action('Change my choice','retry',()=>{history.pop();render(true)}));
        frame.append(result,f);focus(result);
      };
      if(pending.options){
        const o=pending.options;
        if(illustrate){
          form.classList.add('case-plates');
          if(o.length===6)form.classList.add('three');
        }
        for(let i=0;i<o.length;i+=2){
          const button=action(o[i],'act',()=>commit({label:o[i],outcome:o[i+1],index:i/2}));
          if(illustrate)button.prepend(illustrate(n,i/2,false,null,o[i]));
          form.append(button);
        }
      } else {
        if(illustrate){
          form.classList.add('case-quantity');
          form.append(illustrate(n,0));
        }
        const input=h('input','');Object.assign(input,{type:'number',required:true,min:pending.min,max:pending.max,step:pending.step,inputMode:pending.step<1?'decimal':'numeric'});
        const lab=h('label','',pending.label+' ('+pending.min+'–'+pending.max+(pending.step!==1?', steps of '+pending.step:'')+')');
        lab.append(input);
        const b=h('button','primary','Commit →');b.type='submit';
        form.append(lab,b);
        form.onsubmit=e=>{e.preventDefault();if(!form.reportValidity())return;
          const x=input.valueAsNumber;commit({label:pending.label+' · '+x,value:x,outcome:pending.outcome(x,last)})};
      }
      frame.append(form);
      if(n) frame.append(action('← Revisit '+last.label,'retry',()=>{history.pop();render(true)}));
    }
    if(move)focus(frame);
  }
  render();
  return {destroy(){if(mounted)mounted.destroy()}};
};
