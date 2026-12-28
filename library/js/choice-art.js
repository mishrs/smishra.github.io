// Local two-ink plates. Only the decision and its known conditions appear before a click.
'use strict';
(() => {
  const paper='#FAF9F6', c=LIB.COL;
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const path=(d,fill)=>`<path fill="${fill}" d="${d}"/>`;
  const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const group=(transform,shape)=>`<g transform="${transform}">${shape}</g>`;
  const number=(x,y,s,n,ink)=>`<text x="${x}" y="${y}" font-size="${s}" font-family="IBM Plex Sans, sans-serif" font-weight="600" text-anchor="middle" fill="${ink}">${n}</text>`;

  function fruit({a,b,dots,choice,round,reveal}){
    const state=round+choice; // hard, ripe, overripe
    const hull='M-46 15C-45-10-22-33-19-49C-13-72 10-73 19-52C26-33 45-11 46 16C48 71-48 76-46 15Z';
    const print=LIB.rng(21);
    const whole=path(hull,b)+path('M-7-63L-4-76 4-74 2-62 M0-69Q9-96 43-82Q29-60 0-69',b)+
      path('M-36 1Q-23-11-13-42Q-7-62 3-56Q-13-34-15-3Q-19 25-36 18Z',dots)+
      repeat(72,()=>oval(print()*52-26,print()*46-7,1.3,1,print()>.52?a:paper));
    const half=path(hull,b)+group('scale(.89 .9)',path(hull,a))+
      group('scale(.75 .78)',path(hull,state===0?paper:dots))+
      oval(2,15,24,26,b)+oval(-4,7,10,10,dots)+
      (state===2?repeat(28,()=>oval(print()*32-16,print()*37-41,print()*5,3,b))+oval(-29,12,5,12,b):'');
    return oval(199,150,163,15,dots)+
      group('translate(84 91) rotate(-7)',
        path('M-41-42H41V44H-41Z',b)+path('M-38-21H38V38H-38Z',paper)+
        path('M-24-49h6v17h-6zm42 0h6v17h-6z',a)+number(0,29,56,choice?4:2,b))+
      group('translate(203 97) rotate(16)',reveal?half:whole)+
      (reveal?group('translate(307 99) rotate(-13)',path(hull,b)+group('scale(.9)',path(hull,a))+oval(0,16,23,26,state===0?a:paper)+
        (state===2?oval(8,-22,10,14,b)+oval(-26,1,6,10,b):'')):
        group('translate(309 96) rotate(29)',path('M-11-82H10V-19H-11Z',b)+oval(0,-69,3,3,paper)+oval(0,-32,3,3,paper)+
          path('M-11-17H24V27Q24 59-11 78Z',a)+path('M-11-17H-5V72L-11 78Z',b)));
  }

  function orchard({a,b,dots,choice,round,reveal}){
    const walk=round?6:2;
    const basket=(x,y)=>group('translate('+x+' '+y+')',
      '<path fill="none" stroke="'+paper+'" stroke-width="13" d="M-23 0Q-20-63 4-53Q19-51 23 0"/>'+
      path('M-26 0Q-22-64 4-55Q22-52 26 0H21Q14-54 0-50Q-15-52-21 0Z',b)+
      path('M-41-5H41L29 35H-29Z',b)+path('M-44-9H44V-2H-44Z',a)+
      repeat(4,i=>path('M'+(-25+15*i)+' 3l3 26h5l-2-26Z',dots)));
    if(reveal){
      const count=choice?(10-walk)*4:20;
      return oval(84,146,65,11,dots)+basket(84,108)+
        repeat(count,i=>group('translate('+(166+29*(i%8))+' '+(43+32*Math.floor(i/8))+')',
          oval(0,0,12,12,a)+path('M-6-6l6 2 5-3-3 6 3 3-7-1-4 2 2-6Z',b)));
    }
    const bush=(x,y,size,n)=>group('translate('+x+' '+y+') scale('+size+')',
      path('M-62 4Q-106-39-65-57Q-71-97-28-90Q-1-129 26-91Q69-102 64-63Q102-61 67-16L75 3Z',b)+
      repeat(n,i=>{const x=(i%4)*30-44+(i%2)*3,y=-36-27*Math.floor(i/4);
        return oval(x,y,10,10,paper)+oval(x+2,y-1,9,9,a)+path('M'+x+' '+(y-8)+'q-20-12-21 0Z',dots)}));
    return path('M0 90Q92 26 234 72T400 42V184H0Z',dots)+
      path('M113 184C130 114 317 141 288 80L300 80C361 154 216 130 225 184Z',paper)+
      bush(330,86,.69,8)+bush(56,148,1.04,4)+
      group('translate(208 54) rotate(-4)',path('M-4 0H4V57H-4Z M-44-23H39L52 0 39 22H-44Z',b)+number(0,8,24,walk+' min',paper))+
      (choice?basket(249,143):basket(117,144));
  }

  function dance({a,b,dots,choice,round,reveal}){
    const pair=(x,y,angle,ink)=>group('translate('+x+' '+y+') rotate('+angle+')',
      repeat(2,i=>group('translate('+(i?13:-13)+' '+(i?8:0)+') scale('+(i?-1:1)+' 1)',
        path('M-9 20C-8 9-15 1-11-18C-6-33 13-31 9-10L5 19Z M-9 23H5V30H-9Z',ink)+
        path('M-7-10H6V-7H-7Z M-6-4H5V-1H-6Z',paper))));
    const floor=path('M0 0H400V184H0Z',dots)+path('M56 0H344V184H56Z',paper)+
      repeat(7,i=>path('M'+(56+48*i)+' 0v184h1V0Z',a))+
      repeat(4,i=>path('M56 '+(23+46*i)+'h288v1H56Z',a));
    const piano=group('translate(356 16)',path('M0 0H48V152H0Z',b)+
      repeat(15,i=>path('M4 '+(2+i*10)+'h37v9H4Z',paper))+
      repeat(14,i=>[2,6].includes(i%7)?'':path('M19 '+(9+i*10)+'h23v5H19Z',b)));
    const chair=piano+group('translate(23 91)',path('M-23-44H21Q45 0 21 44H-23Z',paper)+path('M-23-44H21V-39H-10V39H21V44H-23Z',a));
    if(reveal){
      const full=round?choice:!choice;
      return floor+chair+(full?pair(117,102,29,b)+pair(177,56,159,a)+pair(239,120,-25,b)+pair(290,65,204,a)+
        path('M178 113l14-16-5-3Z M190 122l18-10-3-6Z M267 134l14 4-1-6Z M275 124l18-4-3-5Z',a):
        round?pair(189,105,24,b):pair(36,94,90,b));
    }
    return floor+chair+(!round&&choice?pair(36,94,90,b):
      pair(157,100,66,b)+path('M118 85l-24-12 6-6Z M114 97l-29 3 3-8Z M113 106l-21 14 8 4Z',a)+
      (round&&choice?pair(225,72,112,a):''));
  }

  // Each entry stages the example twice, with the answer layer drawn only on commitment.
  // Local object coordinates are centred on the origin. One pair of inks per case.
  function workshop({a,b,dots,round:r,choice:k,reveal:done,value:v,label,sim}){
    const w=paper, P=path,O=oval,N=number,R=repeat;
    const at=(x,y,shape,s=1,angle=0)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',shape);
    const box=(x,y,width,height,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}"/>`;
    const line=(d,color=b,width=5)=>`<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const disk=(x,y,size,color)=>O(x,y,size,size,color);
    const type=(x,y,t,size=26,ink=b)=>N(x,y,Math.min(size,184/(.59*String(t).length)),t,ink);
    const slip=(text,color=b,width=126)=>box(-width/2,-26,width,52,color,5)+type(0,9,text,Math.min(31,width/(.64*String(text).length)),w);
    const cash=n=>'$'+n;
    const chip=(x,y,t,color=b,s=1)=>at(x,y,slip(t,color),s,-4);
    const coin=(x,y,s=1)=>at(x,y,disk(0,0,24,a)+disk(-2,-2,19,w)+disk(0,0,17,w)+type(0,8,'$',23,b),s);
    const shadow=(x,y,width)=>O(x,y,width,11,dots);
    const cross=(x,y,s=1)=>at(x,y,line('M-22-22L22 22M22-22L-22 22',a,11),s);
    const sheet=(t,ink=b)=>box(-48,-61,96,122,ink,4)+box(-43,-55,86,110,w)+
      R(3,j=>box(-31,-40+j*12,62-j*8,5,dots))+type(0,29,t,Math.min(29,126/String(t).length),ink);
    const ticket=t=>box(-77,-40,154,80,a,8)+disk(-78,0,11,w)+disk(78,0,11,w)+
      R(7,j=>box(41,-34+j*10,3,5,b))+box(-61,-25,97,50,w,4)+type(-12,9,t,25,b);
    const clock=(span=0)=>disk(0,0,59,b)+disk(0,0,52,w)+
      (span?P('M0 0L'+(-50*Math.sin(span*Math.PI/30))+' '+(-50*Math.cos(span*Math.PI/30))+'A50 50 0 0 1 '+50*Math.sin(span*Math.PI/30)+' '+(-50*Math.cos(span*Math.PI/30))+'Z',dots):'')+
      R(12,i=>at(0,0,box(-2,-49,4,8,b),1,30*i))+line(span?'M0-39V0':'M0-36V0L22 11',a,6)+disk(0,0,5,b);
    const house=(ink=b)=>box(-52,-9,104,66,ink)+P('M-70-6L-8-65 68-6Z',ink)+box(28,-48,14,32,ink)+
      box(8,11,24,46,w)+box(-37,9,29,26,w)+box(-25,9,4,26,ink)+box(-37,19,29,4,ink)+disk(0,-22,10,a);
    const shop=(t,ink=b)=>box(-65,-23,130,83,ink)+box(-54,3,62,40,w)+box(20,3,31,57,w)+
      box(-54,-66,108,35,ink)+type(0,-41,t,22,w)+P('M-55-31H55L75-2H-75Z',w)+
      R(7,i=>P('M'+(-55+16*i)+'-31h12L'+(-63+22*i)+'-3q-8 14-16 0Z',i%2?ink:a));
    const car=(ink=b)=>P('M-79 2L-52-6-30-39H30L53-7 79 3V25H-79Z',ink)+P('M-39-7L-24-31H-4V-7ZM4-31H24L40-7H4Z',w)+
      [-48,48].map(x=>disk(x,25,17,w)+disk(x,25,14,b)+disk(x,25,6,a)).join('');
    const bottle=(t,ink=b)=>P('M-11-68H11V-32Q26-24 26-9V61H-26V-9Q-26-24-11-32Z',ink)+
      box(-13,-70,26,9,a)+box(-26,0,52,37,w)+type(0,28,t,26,b)+box(-19,-12,4,11,w);
    const jar=t=>box(-52,-48,104,109,b,22)+box(-46,-42,92,97,w,16)+box(-45,-60,90,16,b,3)+
      R(12,i=>coin(-30+20*(i%4),3+19*Math.floor(i/4),.44))+slip(t,b,94);
    const mug=()=>line('M38-17Q85-25 46 15',b,9)+P('M-46-27H46Q45 36 12 36H-14Q-45 28-46-27Z',b)+
      O(0,-26,45,10,w)+O(0,-24,38,6,a)+O(0,40,64,6,a)+line('M-10-43Q-22-51-10-62M10-43Q-2-51 10-62',a,4);
    const plate=(n,dirty=false)=>R(n,i=>at(0,-i*13,P('M-61-2H61L44 12H-44Z',b)+O(0,-2,61,8,w)+O(0,-2,55,5,dirty?a:dots)));
    const lens=line('M22 22L56 56',b,14)+disk(0,0,38,b)+disk(0,0,31,w)+disk(0,0,29,dots)+line('M-20 0Q-16-19 1-20',w);
    const grid=(n,cols,x,y,dx,dy,fn)=>R(n,i=>at(x+(i%cols)*dx,y+Math.floor(i/cols)*dy,fn(i)));
    const arrow=(x,y,angle=0)=>at(x,y,P('M-30-5H8V-17L33 0 8 17V5H-30Z',a),1,angle);
    const star=(x,y,ink,s=1)=>at(x,y,P('M0-22L6-7 22-7 9 4 14 20 0 11-14 20-9 4-22-7-6-7Z',ink),s);
    const stars=(n,y)=>R(5,i=>star(111+i*44,y,i<n?b:dots,.93));
    const scale=t=>P('M-67 55L-51-21H51L67 55Z',b)+box(-76,-31,152,12,a)+box(-51,0,102,39,w,3)+type(0,28,t,24,b);
    const target=R(5,i=>disk(0,0,47-9*i,[b,w,a,w,b][i]));
    const poster=(x,y,t,s=1)=>at(x,y,sheet(t),s,-7);
    const seats=(n,cols,x,y,step,chosen)=>grid(n,cols,x,y,step,step,i=>disk(0,0,step*.37,chosen(i)?a:b));
    const keys=disk(-32,0,27,b)+disk(-32,0,13,w)+P('M-14-8H59V18H44V6H30V19H16V7H-14Z',b);
    const cue=(x,y)=>line('M'+x+' '+y+'l18-14m-7 24 22-3m-24 13 20 7',a);
    const panel={
      'error-management':()=>{
        const lunch=box(-75,-31,150,75,b,16)+box(-81,-44,162,20,a,7)+at(0,7,box(-38,-24,76,48,w,4)) +type(0,16,'Mine',24,b);
        return shadow(113,150,94)+at(113,97,lunch,1,-7)+(done?
          r?chip(292,93,k?'0.6':'0.8'):poster(281,92,'Paid',1.16):
          at(290,83,box(-56,-41,112,76,a,24)+P('M-48 14L-82 59-16 32Z',a)+type(0,11,k?'…':'!',46,b)));
      },
      reciprocity:()=>{
        const washed=done?!k&&!r:!k;
        return box(26,140,349,14,b)+line('M53 141V61Q53 21 93 21T132 62',b,14)+
          (washed?R(3,i=>line('M'+(120+i*13)+' 75v45',a,5)):'')+
          at(222,126,plate(washed?2:6,!washed),1.25)+(washed?cue(303,77):at(317,50,clock(),.52))+
          (done?type(143,169,r?'This week':'Tomorrow',18):'');
      },
      'change-detection':()=>shadow(185,141,145)+at(120,91,ticket(done&&r&&k?'$55':'$40'),1,-12)+
        (done?r?at(284,90,ticket('2'),.9,10):cross(122,91,1.8):k?at(287,86,clock()):grid(r?6:1,3,236,63,50,50,()=>star(0,0,b))),
      'value-of-information':()=>{
        const bike=R(2,i=>at(i?73:-73,25,disk(0,0,43,b)+disk(0,0,35,w)))+
          line('M-73 25L-26-34 0 25H-73M0 25L50-31H-26L-33-48M73 25L41-59H66M-53-50H-17',a,9)+disk(0,25,9,b);
        return at(146,95,bike,.97)+type(143,46,r||k?'B':'A',29)+
          (done?chip(313,90,r?(k?'$10':'$5'):k?'+$40':'$0'):r&&k?at(310,87,keys,.95,-27):at(303,75,lens,.97)+(r?type(302,156,'$45'):''));},
      'wisdom-of-crowds':()=>{
        const pumpkin=line('M-4-32Q-14-59 17-55',b,9)+O(0,0,64,43,a)+
          R(3,i=>O(0,0,51-i*17,44,b)+O(0,-1,47-i*17,43,a));
        return r?at(129,99,scale(done&&k?'0 kg':'+5 kg'))+at(282,80,k?P('M-40 39L-27-21H27L40 39Z',b)+disk(0,-29,19,b)+disk(0,-29,9,w):sheet('kg')):
          at(118,91,k?pumpkin:box(-81,-65,162,135,b)+box(-75,-59,150,110,w)+pumpkin,1,-6)+
          (done?chip(299,88,k?'98 kg':'110 kg'):k?at(288,86,at(0,0,pumpkin,.59)+line('M-56 10L-26 40H30L54 22M2 38V72',b,14)):at(298,88,sheet('110')));},
      calibration:()=>{
        const span=r?(k?14:12):(k?12:7);
        return at(106,91,clock(span),1.24)+ (done?seats(10,5,218,71,34,i=>[12,7,5,3,1,1,3,5,7,12][i]*(r?2:1)<=span):
          type(286,84,'±'+span,44)+type(286,117,'minutes',21));},
      'explore-and-exploit':()=>{
        const known=r?!k:k;
        return shadow(145,151,109)+at(148,93,shop('Kitchen'))+
          (done?chip(302,90,known?'7':'9'):R(r?1:3,i=>poster(271+22*i,80+16*i,known?'7':'?',.75)));},
      'risk-sensitive-choice':()=>{
        const rent=r?900:1040;
        return at(90,78,house(),.85)+type(90,159,cash(rent),23)+
          (done?chip(277,88,Math.round(100*sim.coverage(rent,400)[k])+' / 100'):
          at(284,83,sheet(k?'$950':'$1000'),1.05,-6)+type(284,168,k?'SD $400':'SD $80',21));},
      'intertemporal-choice':()=>at(93,88,clock(),.91)+at(257,93,ticket(done?(r||k?'$18':'$20'):r?(k?'&lt; $18':'$18'):k?'$30':'$20'),1.24,-9)+
        type(249,164,done&&(r||k)?'Expected':r?'1 year':k?'Tomorrow':'Now',20),
      'causal-inference':()=>box(36,18,165,14,b)+grid(12,4,57,56,41,40,i=>box(-15,-9,30,18,r&&k?([1,4,6,9].includes(i)?a:b):i<4?a:b,4)+O(0,15,10,5,dots))+
        (done?chip(299,88,r&&!k?'+10':'+1'):r?poster(304,86,k?'Draw':'Opt in'):arrow(234,90,-90)+type(309,98,k?'+1':'+10',36)),
      'public-goods':()=>{
        const n=done?(r?(k?0:4):k?9:10):r?0:9;
        return box(29,105,218,52,b)+type(138,141,'Team',28,w)+grid(n,5,57,89,40,-36,()=>at(0,0,clock(),.26))+
          (done?chip(319,92,r?(k?'10 h':'10.6 h'):k?'13.6 h':'13 h'):at(326,85,clock(),.84)+arrow(256,88,k?0:180));},

      bargaining:()=>{
        const ask=r?(k?175:155):(k?190:175);
        const couch=box(-103,-51,206,90,b,22)+box(-92,-39,88,48,dots,12)+box(4,-39,88,48,dots,12)+
          box(-121,-6,242,55,b,14)+box(-91,5,182,25,a,9)+box(-106,42,15,21,b)+box(91,42,15,21,b);
        return shadow(146,152,131)+at(144,83,couch,.98)+at(311,67,ticket(cash(ask)),.92,14)+
          (done?type(311,144,k?'No sale':'Sold',22):r?type(311,144,'Loaner',21):'');},
      signaling:()=>at(116,92,sheet(done?(r?3:4):r?3:10),1.04,-9)+at(277,92,sheet(done?(r||k?9:'?'):r?9:10),1.04,9)+
        (r&&k?cross(198,91):!r&&k?at(199,88,lens,.74):arrow(197,93,180)),
      'hawk-dove':()=>line('M140 146V18H260V146',b,4)+type(200,71,'P',46)+at(89,101,car(a),.71,-36)+
        at(k&&!r?344:305,117,car(),.71,k&&!r?18:37)+(r?chip(200,147,done?(k?'−0.8':'1.6'):k?'40%':'20%',b,.86):done?type(200,145,k?'0':'−3',33):''),
      'war-of-attrition':()=>box(22,142,216,9,b)+at(112,127,plate(done?2:6,!done),1.25)+
        (done?chip(303,90,r?(k?'$8':'$14'):k?'$4':'$8'):poster(305,94,(r?(k?5:3):k?3:0)+' d')),
      'ultimatum-game':()=>{
        const offer=r?[1,5,10][k]:1,amount=done&&(r?!k:k)?0:20;
        return grid(amount,10,39,82,36,40,i=>coin(0,0,.71)+(i<offer?disk(0,0,5,b):''))+
          type(87,44,cash(amount?offer:0),32)+type(312,44,cash(amount?20-offer:0),32)+
          box(20,147,amount?360*offer/20:0,12,b)+box(20+360*offer/20,147,amount?360*(20-offer)/20:0,12,a)+
          (!r&&k?cross(201,90,1.6):'');},
      'inspection-game':()=>poster(114,93,r?'$10':done?'$20':'$30',1.25)+
        (r?chip(282,89,done?(k?'−$2.50':'+$5'):k?'25%':'10%'):k?at(274,98,ticket('$30'),1,13):at(250,74,lens,1.36)),
      'el-farol':()=>{
        const n=done?(k?59:60):r?57:59;
        return box(19,18,242,148,b,5)+grid(n,10,40,37,22,22,()=>disk(0,0,8,w))+
          (done?chip(329,93,n,b,.85):k?at(331,95,house(),.78):arrow(305,94,180)+disk(362,94,12,b));},
      'beauty-contest':()=>{
        const bets=done?(r?[12,16,8,24]:[25,32,15,48]):['?','?','?','?'];
        return R(4,i=>at(55+96*i,51,sheet(bets[i]),.68,i*6-9))+
          at(204,137,slip(done?v:'0–100'),1,-3);},
      'winners-curse':()=>at(107,93,jar(done?(r?'$110':'$100'):'?'),1.28)+
        R(4,i=>at(225+i*32,74,sheet(done&&i===3?(r?92:103):'?'),.73,i*6-10))+
        type(276,159,done?'Bid '+cash(v):'$120',26),
      'hamiltons-rule':()=>{
        const family=line('M-64 28V-20H64V28M0-20V-49',b,6)+disk(0,-49,17,b)+
          (r?'':disk(-64,-20,14,b)+disk(64,-20,14,b))+disk(-64,28,17,a)+disk(64,28,17,a);
        return at(113,90,family)+type(116,165,r?'½':'⅛',33)+
          (done?chip(295,92,r?'2.5':'⅝'):r?(k?coin(295,91,2):at(298,103,family,.83)):
          at(283,95,line(k?'M-60-36L56 36':'M-60 36L56-36',b,7)+R(4,i=>disk(-60+i*38,(k?1:-1)*(24*i-36),10,a))));},
      'costly-signaling':()=>{
        const years=r?(k?7:5):k?3:2;
        return at(105,96,shop('Repair'),1.12)+ (done?
          type(292,75,cash(120-20*years))+type(292,126,cash(120-50*years)):poster(293,94,years+' yr',1.22));},
      'volunteers-dilemma':()=>{
        const lift=box(-55,-60,110,130,b)+box(-47,-42,45,109,w)+box(2,-42,45,109,w)+box(-15,-55,30,8,a)+cross(0,12);
        return at(102,89,lift)+ (r?done?chip(291,90,k?'76%':'65%'):seats(k?4:10,5,202,73,38,()=>false):
          done?chip(292,91,k?'Waiting':'Booked'):k?at(291,90,clock()):at(283,89,P('M-45-55H-14L-6-24-25-14Q-20 10 6 26L21 11 50 28 44 56Q-41 54-53-43Z',b)+cue(3,-34),1.03,-14));},
      'batna-and-zopa':()=>{
        const lamp=box(-5,-18,10,81,b)+O(0,62,52,9,b)+disk(0,0,17,a)+P('M-37-64H37L64-5H-64Z',b)+line('M30 1V30',a);
        return at(89,73,lamp,.88)+at(297,73,lamp,.88)+type(87,164,done?cash(v):'?',25)+
          type(296,164,r?'$95':'$70',25)+(done?arrow(195,68,v>=80?180:0):'');},
      logrolling:()=>{
        const split=r?k:!k;
        const vac=line('M-23 24L22-55H49',b,10)+box(-56,17,75,25,a,7)+disk(-39,46,10,b)+disk(4,46,10,b);
        return at(94,86,vac)+at(291,112,plate(5),1.21)+R(2,i=>R(4,j=>box(30+i*198+j*34,152,29,13,(split?j<2:i===0)?b:a)))+
          (done?chip(192,51,r?(k?'8 / 16':'4 / 20'):k?'4 / 4':'8 / 8',b,.78):'');},
      anchoring:()=>at(97,91,house(),1.09)+at(252,91,sheet('$500k'),.94,-10)+
        type(247,22,r?'Appraisal':'Listing',18)+chip(312,152,k?'$450k':'$400k',b,.88)+(done?type(91,175,'$400k',19):''),
      'adverse-selection':()=>at(109,92,box(-41,-73,82,146,b,13)+box(-34,-57,68,107,w)+disk(0,61,6,a)+
        type(0,4,r||!k?'$40':'$90',25),1,-13)+arrow(196,90,!done&&!r?180:r||!k?0:180)+
        at(299,94,ticket(done?(r?'$60':k?'Pass':'Sold'):r&&k?'$60':'$75'),.96,8),
      'base-rates':()=>{
        const score=r?Number(label).toFixed(2):k?'−0.4':'1';
        return at(137,91,box(-100,-61,200,122,b,12)+box(-100,-39,200,19,a)+box(-79,1,36,27,w,6)+type(31,28,score,28,w),1,-8)+
          (done?chip(311,91,r?(Number(score)<=-.4?'Pass':'Freeze'):k?78:18,b,.95):at(304,79,lens,.98));},
      'regression-to-the-mean':()=>O(109,133,92,31,dots)+O(113,132,26,9,b)+box(109,20,6,111,b)+
        P('M114 20L184 42 114 65Z',a)+disk(174,134,13,b)+
        (done?chip(292,93,r?'+1':'30 → 46'):r?chip(288,96,k?'+1':'+16'):k?at(278,77,lens):poster(286,91,'Buy')),
      'survivorship-bias':()=>(done&&!r?grid(100,10,25,21,19,16,i=>i>=20?cross(0,0,.22):at(0,0,house(),.11)):grid(20,5,39,39,44,36,i=>at(0,0,house(),.26)))+
        (done?chip(310,86,r?'20':'20 / 100'):r?poster(309,87,k?'20':'All'):k?at(295,76,lens):at(307,86,keys,.96,-19)),
      'optimal-stopping':()=>{
        const n=r?4:3;
        return R(10,i=>at(38+36*i,54,house(i+1<=n?b:dots),.24))+type(38+36*(n-1),94,n,25)+
          (done?at(204,132,slip('4'),.88):k?arrow(290,127):at(142,132,keys,.94,-10));},
      'reference-dependence-and-loss-aversion':()=>poster(100,85,'85',1.07)+type(101,174,r?'Ref. 80':'Ref. 90',20)+
        (done?chip(281,90,(r?'+':'−')+(k?'1.58':'2.24')):k?at(260,79,sheet('80'),.9,-12)+at(322,98,sheet('90'),.91,12):at(289,88,sheet(85),.92,-8)),
      'probability-weighting':()=>at(111,92,ticket('$1,000'),1,-14)+type(108,164,'1%',24)+
        (done?chip(296,93,r?(k?'$0':'$20'):v>=20?'$20':'$0'):r&&!k?P('M292 30L347 49Q351 114 292 151Q235 114 237 49Z',b)+type(292,97,'$20',26,w):
        r?coin(291,91,1.72):poster(291,90,'?')),

      'streaks-hot-hand-and-gamblers-fallacy':()=>darts(k?'MHMH':'HHHH')+
        (done?chip(201,148,r?(k?'1 : 1':'256 : 1'):'50%'):coin(201,143,1.14)),
      'ambiguity-aversion':()=>{
        const t=k?(done?(r?'0%':'50%'):'?'):'44%';
        return at(198,90,box(-64,-53,128,126,b,21)+box(-57,-47,114,113,w,14)+
          box(-60,-65,120,19,a)+ (k&&(!done||!r)?box(-57,-43,114,104,dots):grid(25,5,-43,-34,22,22,i=>disk(0,0,9,!k&&i<11?a:b))))+at(323,65,slip(t,b,98),.94)+type(66,107,k?'B':'A',48)+(r&&k?at(330,130,keys,.74,-23):'');},
      'advertising-goodwill':()=>at(110,94,shop('Café'),1.15)+at(286,84,box(-64,-64,128,125,b)+box(-57,-56,114,110,w)+
        at(0,0,mug(),.75),.99,8)+type(289,171,done?cash(Math.round(sim.probe({x:v,lever:r?.05:.15}).profit)):r?'−5%':'−15%',21),
      'lens-model':()=>at(114,93,shop('Café',k?dots:b),1.14)+box(222,132,151,9,b)+
        (done?chip(301,88,r?(k?'Failed':'Audited'):k?'A':'C'):k?at(288,118,plate(1))+cue(282,72):r?star(301,75,a,2):at(292,121,plate(6,true))),
      'hotellings-law':()=>{
        const own=r?(k?100:200):k?180:100,other=r?200:300;
        const cart=ink=>box(-33,-2,66,27,ink)+box(-3,-33,6,34,ink)+P('M-42-32Q0-80 42-32Z',ink)+disk(-18,29,10,ink)+disk(19,29,10,ink);
        return box(0,142,400,42,dots)+line('M0 142H400',b,3)+at(own,own===other?111:104,cart(b),own===other?.7:.85)+at(other,own===other?43:104,cart(a),own===other?.7:.85)+
          (done?R(40,i=>disk(5+i*10,161,4,own===other?(i%2?a:b):5+i*10<(own+other)/2?b:a)):'');},
      'multiple-comparisons':()=>grid(r?100:20,r?10:5,24,26,r?16:34,r?15:41,i=>star(0,0,!r&&i===6?a:b,r?.34:.76))+
        (done?chip(287,92,r?(k?'4.9%':'99.4%'):'Fluke'):r?chip(287,92,k?'0.05%':'5%'):k?at(268,75,lens,1.08):at(289,90,star(0,0,a,2.53))),
      'noise-and-bias':()=>at(127,124,scale((r?1020:1070)-(done?(k?70:40):0)+' g'))+at(130,55,P('M-45-39H45L37-21 56 36H-56L-38-21Z',a)+box(-31,-13,62,34,w)+type(0,12,'1 kg',22))+
        chip(294,98,k?'−70 g':'−40 g'),
      overfitting:()=>{
        const errors=[1,3,9].map(x=>sim.probe({x,lever:r?.75:.35}).test);
        return line('M24 18V153H252',b,3)+R(3,i=>box(49+i*69,153-76*errors[i],38,76*errors[i],a)+type(67+i*69,177,[1,3,9][i],19))+
          (done?poster(319,87,'d = '+v):poster(319,90,'120'));},
      'law-of-small-numbers':()=>at(83,95,shop('Guide'),.93)+
        (done?chip(276,89,r?(k?190:210):k?158:66):R(k?5:1,i=>at(246+i*12,118-i*14,plate(1),1.06))),
      'expected-utility-and-risk-premiums':()=>at(121,105,car(),1.17)+cue(176,43)+type(117,172,'30%',22)+
        (done?chip(303,90,v>=380?'$1,620':'No cover'):poster(297,93,'?')),
      'informational-cascades':()=>at(92,64,shop('A'),.76)+at(298,64,shop('B'),.76)+
        seats(r?9:2,9,24,128,18,()=>false)+star(k?299:r?193:60,128,a,.65)+
        (done&&r?type(k?300:92,169,k?'Better':'Worse',20):''),
      'bet-hedging':()=>{
        const n=k?2:7;
        return R(10,i=>coin(37+36*i,done?50:(i<n?52:130),.73))+
          (done?type(201,141,r?(k?'$144':'$289'):k?'$96':'$51',42):box(17,88,366,4,b)+type(315,44,k?'20%':'70%',23));},
      'indirect-reciprocity':()=>{
        const drill=P('M-72-41H27V5H-23L-32 53H-74L-57 5H-72Z',b)+box(26,-32,22,28,a)+box(48,-22,45,7,b)+box(-80,49,61,15,a);
        const ladder=box(-31,-67,9,134,b)+box(22,-67,9,134,b)+R(5,i=>box(-31,-52+24*i,57,6,a));
        return at(k?97:179,88,drill,.94,-7)+(r&&done?at(311,91,ladder,1,14)+(k?cross(312,93):''):k?at(305,91,house(),.85):arrow(317,85));},
      'equivalence-and-meaningful-effects':()=>{
        const bounds=r?(k?[-1,6]:[-2,2]):[-3,4],m=r?3:k?5:2;
        return at(77,82,box(-47,-56,94,108,b,12)+box(-39,-31,78,45,w)+box(-34,44,18,22,b)+box(16,44,18,22,b)+disk(-28,32,7,a)+disk(28,32,7,a)+type(0,0,r?(k?'B':'A'):'Bus',24))+
          box(257-18*m,40,36*m,94,dots)+line('M142 90H380M257 34V142',b,3)+type(259,165,'±'+m+' min',20)+
          (r||done?box(257+18*bounds[0],83,18*(bounds[1]-bounds[0]),14,b):'');},
      'rational-inattention':()=>R(6,i=>at(43+62*i,82,box(-26,-57,52,115,b)+disk(0,-17,19,a)+box(-21,13,42,30,w)+
        box(-16,20,31,4,r?dots:a)+box(-16,31,31,4,r?a:dots),1,i===0&&k?-12:0))+
        (done?type(192,170,k?'0':r?'≤ −2':'+2',23):k?arrow(51,156,-90):at(213,97,lens,.91)),
      'bayesian-updating':()=>stars(3,34)+stars(5,95)+type(203,160,done?(3+2*v/100).toFixed(2):r?'Critic · 0.3':'Visitor · 1.2',24),
      'trust-game':()=>{
        const send=r?(k?0:10):[10,4,0][k];
        return at(302,92,shop('×3'))+(send?arrow(181,94,done?180:0):'')+
          chip(87,92,cash(done?Number((10-send+send*(r?.75:1.2)).toFixed(2)):send));},
      'centipede-game':()=>at(114,87,jar(k?'$5.20':'$4'),1.2)+
        (done?chip(288,92,k?'$2.60':r?'$2.20':'$3.20'):at(294,88,clock(),.89)+type(290,164,k?'Tomorrow':'Tonight',19)),
      screening:()=>{
        const cost=r?(k?4000:2000):k?1000:500;
        return R(2,i=>at(100+i*194,61,car(i?a:b),.83)+type(101+194*i,124,done?cash(cost*(i?.4:.1)):i?'40%':'10%',25))+
          type(200,168,cash(cost),26);},
      'present-bias':()=>{
        const weight=box(-85,-6,170,12,b)+R(2,i=>box(i?45:-71,-43,26,86,b,6)+box(i?72:-87,-27,15,54,a));
        return at(108,88,weight,.92,-26)+(done&&(k||r)?cross(125,88,1.47):'')+
          (k?poster(303,90,'$0'):at(287,91,ticket(done&&r?'−$5':'$5'),1,11));},
      'mental-accounting':()=>{
        const hotel=box(-67,-67,134,128,b)+grid(12,4,-46,-47,30,29,()=>box(-8,-8,16,16,w))+box(-14,28,28,34,a);
        return box(0,140,400,44,dots)+at(105,82,r?shop('Store'):hotel)+
          at(290,95,bottle(done?'$4':'?'),1.13,-10)+(done?(v>=4?arrow(214,89):cross(214,95,.8)):'');},
      defaults:()=>{
        const rates=r?(k?[6,4]:[4,4]):[done&&k?6:k?10:4];
        return R(r?2:1,i=>at(r?(i?290:111):200,91,sheet(r&&k&&!done?'?':rates[i]+'%'),1.18,i?6:-6));},
      availability:()=>{
        const fin=P('M-53 20Q-9-2-16-52Q31-33 40 20Z',b)+line('M-70 18Q-53 4-35 18T0 18T35 18T70 18',a,5);
        const currents=R(3,i=>line('M'+(i*30-30)+' 32q-18-18 0-39t0-39',b,8));
        return at(98,68,fin)+at(295,70,currents)+
          (done?type(200,160,(k?34:16)+' units',28):type(96,156,k?'$2':'$8',33)+type(296,156,k?'$8':'$2',33));},
      'streak-selection-bias':()=>darts(r?'MHHH':'HHHM')+
        (done?chip(201,143,r?'No throw':'0%'):chip(202,144,r?(k?'—':'M'):k?'50%':'0%')),
      'fixed-pie-and-incompatibility-bias':()=>{
        const paint=box(-53,-52,106,36,a,6)+line('M52-34H67V-3H0V27',b,6)+box(-11,15,22,54,b,6);
        return at(96,92,house())+(r||done?at(275,84,(!r?k:!k)?paint:sheet('$40'),1,-10):at(278,90,sheet(k?'Why?':'$?'),1,9))+
          (done&&r?type(279,175,k?'$480':'$240',21):'');},
      'comparative-advantage':()=>{
        const pot=box(-61,-26,122,74,b,15)+box(-78,-26,156,13,a)+O(0,-32,63,9,b)+box(-12,-51,24,16,b);
        return at(115,93,pot)+type(109,173,k?'Jo':'You',24)+
          (done?R(k?(r?3:1):2,i=>at(244+45*i,91,house(),.31)):at(298,80,clock(),.9)+type(300,164,k?'60 min':'30 min',22));},
      'comparative-judgment':()=>at(107,92,bottle(done?(r?9:6):'A'),1.1,-8)+at(295,92,bottle(done?(r?9:7):'B',a),1.1,8)+
        (done?type(198,101,r?'=':'‹',45):k?(r?coin(196,98,1.35):at(189,77,lens,.8)):arrow(192,94,180)),
      'contingency-learning':()=>{
        const plant=line('M0 34V-25',b,7)+P('M0 13Q-55 14-56-31Q-5-31 0 13M0-6Q7-59 52-55Q48-10 0-6Z',b)+P('M-43 19H43L31 67H-31Z',a);
        return at(91,86,plant)+ (r?seats(100,10,195,20,16,i=>i>=80)+(done?'':type(266,179,k?'+20':'+50',18)):
          done?seats(10,5,197,66,38,i=>i<8):k?at(278,92,clock()):at(278,87,P('M0-60Q-76 41 0 52Q76 41 0-60Z',b)));},
      'multiattribute-utility':()=>{
        const [name,rent,time]=(r?[['Birch',1400,25],['Cedar',1350,20]]:[['Ash',1200,45],['Elm',1500,15],['Birch',1400,25]])[k];
        return at(90,85,house(),.95)+type(92,165,name,21)+at(308,75,clock(),.83)+type(306,165,time+' min',22)+
          chip(196,89,done?(rent-1400>0?'+':'')+(rent-1400):cash(rent),b,.86);}
    };
    function darts(record){
      return R(4,i=>at(52+98*i,54,target+(record[i]==='H'?disk(0,0,13,w)+disk(0,0,9,a):cross(40,-40,.52))+type(0,72,record[i],22),.84));
    }
    return panel;
  }


  let serial=0;
  const scenes={
    'learning-from-feedback':[fruit,c.APRICOT,c.CYAN],
    'marginal-value-theorem':[orchard,c.PINK,c.OLIVE],
    coordination:[dance,c.CORAL,c.BLUE]
  };
  const inks=[[c.APRICOT,c.CYAN],[c.PINK,c.OLIVE],[c.CORAL,c.BLUE],[c.PURPLE,c.CORAL]];
  // Assign by catalogue order, retaining the three original proofs.
  Object.keys(workshop({})).forEach(id=>{
    const i=LIB.principles.findIndex(p=>p.id===id);
    const draw=state=>workshop(state)[id]();
    scenes[id]=[draw,...inks[Math.floor(Math.max(i,0)/5)%4]];
  });
  LIB.choiceArt=(id,sim)=>{
    if(!scenes[id])return null;
    const [draw,a,b]=scenes[id];
    return (round,choice,reveal=false,value,label)=>{
      const key='plate'+(++serial),dots='url(#'+key+'d)';
      const svg=LIB.el('svg',{viewBox:'0 0 400 184',class:'choice-print','aria-hidden':'true',focusable:'false'});
      svg.innerHTML=`<defs>
        <pattern id="${key}d" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
          <circle r="1.6" cx="2.5" cy="2.5" fill="${a}"/>
        </pattern>
        <filter id="${key}e" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" seed="31" result="paper"/>
          <feDisplacementMap in="SourceGraphic" in2="paper" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="plate"/>
          <feColorMatrix in="paper" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.93 0 0 0 -.45" result="flecks"/>
          <feComposite in="flecks" in2="plate" operator="atop"/>
        </filter>
      </defs><rect width="400" height="184" fill="${paper}"/>
      <g filter="url(#${key}e)">${draw({a,b,dots,round,choice,reveal,value,label,sim})}</g>`;
      return svg;
    };
  };
})();
