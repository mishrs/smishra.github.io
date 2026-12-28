// Draw consequences after commitment. Each pair uses a common scale and a stated unit.
// The rest of the cases use the player's action and the recorded response, not a score.
'use strict';
LIB.evidence = (id,entry,round,sim,comparison) => {
  const {h}=LIB, i=entry.index, x=entry.value, r=round, panel=h('div','evidence');
  function graph(title,rows,selected=i,scale=1){
    panel.append(h('strong','',title));
    const max=Math.max(...rows.map(row=>Math.abs(row[1])),scale);
    const bars=[];
    // A graph may be shown alone first, then alongside its counterpart.
    // Use a shared denominator only for like quantities in the final pair.
    if(comparison)comparison.push({max,paint:limit=>{
      for(const [bar,n] of bars)bar.style.width=Math.abs(n)/limit*100+'%';
    }});
    for(const [k,[label,n]] of rows.entries()){
      const line=h('div','evidenceline'+(k===selected?' picked':''));
      const track=h('div','gauge'),bar=h('div','');
      bars.push([bar,n]);bar.style.width=Math.abs(n)/max*100+'%';track.append(bar);
      line.append(h('span','',label),track,h('b','',Number(n.toFixed(2)).toLocaleString('en-US')));
      panel.append(line);
    }
    return panel;
  }
  function marks(title,total,on,detail){
    panel.append(h('strong','',title));
    const dots=h('div','outcomes');dots.setAttribute('aria-hidden','true');
    for(let j=0;j<total;j++)dots.append(h('i',on.includes(j)?'on':''));
    panel.append(dots,h('span','',detail));return panel;
  }
  switch(id){
    case 'risk-sensitive-choice':return graph('Rent covered per 100 months',sim.coverage(r?900:1040,400).map((v,k)=>[k?'Commission':'Shifts',Math.round(100*v)]));
    case 'base-rates':{
      const a=sim.probe({x:r?Math.min(...sim.fraudScores())-.001:i?-.4:1,lever:.05});
      return marks('Legitimate payments frozen',114,Array.from({length:a.fa},(_,j)=>j),a.fa+' of 114 frozen · '+a.hit+' of 6 frauds caught');
    }
    case 'advertising-goodwill':{
      const profit=v=>Math.round(sim.probe({x:v,lever:r?.05:.15}).profit);
      return graph('Weekly profit in dollars',[['$120 spend',profit(120)],['Your $'+x,profit(x)],['$280 spend',profit(280)]],1);
    }
    case 'availability':return graph('Expected prevention units',[['More on sharks',16],['More on currents',34]]);
    case 'beauty-contest':{
      const guesses=r?[12,16,8,24]:[25,32,15,48],target=2*(guesses.reduce((a,b)=>a+b)+x)/15;
      return graph('Distance from the winning target',[['You',Math.abs(x-target)],...guesses.map((v,k)=>['Player '+(k+1),Math.abs(v-target)])],0);
    }
    case 'winners-curse':return graph('Auction in dollars',[['Your bid',x],['Top rival',r?92:103],['In the jar',r?110:100]],0);
    case 'batna-and-zopa':return graph('Lamp cost in dollars',[['Your offer',x],['Seller needs',80],['Delivered',r?95:70]],0);
    case 'bayesian-updating':return graph('Estimated stars',[['Prior',3],['Your update',3+.02*x],['Model',r?4.6:3.4]],1);
    case 'expected-utility-and-risk-premiums':return graph('Full cover in dollars',[['Your ceiling',x],['Quote',380],['Model ceiling',300+sim.probe({x:r?0:1,lever:r?0:1}).premium]],0);
    case 'overfitting':return graph('Error before opening the holdout',[...new Set([x,1,3,9])].map(v=>['Degree '+v,sim.probe({x:v,lever:r?.75:.35}).test]),0);
    case 'mental-accounting':return graph('Bottle price in dollars',[['Your limit',x],['Bill',4]],0);
    case 'bet-hedging':return graph('Dollars left from $100',[['Stake 70%',r?289:51],['Stake 20%',r?144:96]]);
    case 'calibration':{
      const span=r?(i?14:12):(i?12:7),dist=[-12,-7,-5,-3,-1,1,3,5,7,12].map(v=>v*(r?2:1));
      return marks('Arrivals inside your promise',10,dist.flatMap((v,k)=>Math.abs(v)<=span?[k]:[]),'From earliest to latest · filled means inside ±'+span+' min');
    }
    case 'causal-inference':if(!r)return graph('Change in grade points',[['Promised',i?1:10],['Actual',1]],0);break;
    case 'centipede-game':return graph('Your share in dollars',[['Take tonight',r?2.2:3.2],['Wait',2.6]]);
    case 'comparative-advantage':return graph('Clean rooms given up',[['You cook',2],['Jo cooks',r?3:1]]);
    case 'contingency-learning':if(!r)return graph('Days thriving out of ten',[['Water',8],['Skip',8]]);break;
    case 'coordination':return marks('On the dance floor',4,r?(i?[0,1,2,3]:[0]):(i?[]:[0,1,2,3]),'You · Sam · Kim · Lee');
    case 'costly-signaling':{
      const years=(r?5:2)+(r?2:1)*i;
      return graph('Expected dollars for '+years+' years',[['Extra revenue',120],['Good shop cost',20*years],['Poor shop cost',50*years]],-1);
    }
    case 'defaults':return graph('Total effort and mismatch cost',r?[['Default 4%',2],['Active choice',6]]:[['Default 4%',2],['Default 10%',3]]);
    case 'el-farol':return marks('People inside',60,Array.from({length:i?59:60},(_,j)=>j),i?'59 · you stayed out':'60 · your entry filled the room');
    case 'error-management':if(r)return graph('Expected trust cost',[['Accuse',.8],['Hold back',.6]]);break;
    case 'fixed-pie-and-incompatibility-bias':if(r)return graph('Cost to you over a year in dollars',[['Paint',240],['Pay rent rise',480]]);break;
    case 'hamiltons-rule':return graph('Expected fitness effects',[['Weighted gain',r?2.5:.625],['Cost',1]],-1);
    case 'hotellings-law':return graph('Your share of the beach (%)',r?[['Stay',50],['Move left',37.5]]:[['Stay',50],['Move inward',60]]);
    case 'intertemporal-choice':return graph('Expected dollars before discounting',[['Now',20],['Wait',18]],r?-1:i);
    case 'law-of-small-numbers':return graph('Dinner equivalents spent',[['One visit',r?210:66],['Five visits',r?190:158]]);
    case 'logrolling':return graph('Effort points',r?[['You',i?8:4],['Jo',i?16:20]]:[['You',i?4:8],['Jo',i?4:8]],-1);
    case 'marginal-value-theorem':return graph('Berries in ten minutes',[['Stay',20],['Move',r?16:32]],i,32);
    case 'multiple-comparisons':return graph('Chance of any fluke (%)',r?[['5% each',99.41],['0.05% each',4.88]]:[['One test',5],['20 tests',64.15]],r?i:-1);
    case 'noise-and-bias':return graph('Absolute error in grams',[['Subtract 40',r?20:30],['Subtract 70',r?50:0]]);
    case 'probability-weighting':if(!r)return graph('Ticket in dollars',[['Your ceiling',x],['Price',20],['Average payout',10]],0);break;
    case 'public-goods':return graph('Your ending balance',[['Give one',r?10.6:13],['Hold back',r?10:13.6]]);
    case 'regression-to-the-mean':if(r)return graph('Improvement in points',[['Talk',16],['No talk',15]],-1);break;
    case 'screening':{
      const d=r?(i?4000:2000):(i?1000:500);
      return graph('Extra expected cost in dollars',[['Low risk',d*.1],['High risk',d*.4],['Discount',300]],-1);
    }
    case 'survivorship-bias':if(!r)return marks('Original houses',100,Array.from({length:20},(_,j)=>j),'20 still standing · 80 demolished');break;
    case 'trust-game':return graph('You finish with ($)',r?[['Send $10',7.5],['Send nothing',10]]:[['Send $10',12],['Send $4',10.8],['Send nothing',10]]);
    case 'ultimatum-game':return graph('Dollars received',[['You',r?[0,15,10][i]:i?0:1],['Other person',r?[0,5,10][i]:i?0:19]],-1);
    case 'value-of-information':return graph('Expected dollars',r?[['Inspect B',5],['Buy B unseen',10]]:[['Inspect A first',70],['Inspect B first',110]]);
    case 'volunteers-dilemma':if(r)return graph('One or more reports (%)',[['10 neighbours',65.13],['4 neighbours',75.99]]);break;
    case 'war-of-attrition':return graph('Mess and effort in dollars',r?[['Clean day 3',14],['Wait',8]]:[['Clean now',8],['Wait',4]]);
    case 'wisdom-of-crowds':if(!r)return graph('Absolute error in kg',[['Repeat group',10],['Ask outsider',4]]);break;
  }
  return null;
};
