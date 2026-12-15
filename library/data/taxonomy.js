// taxonomy: the three families (the only things with colours) and the chip rows.
// Families and tags come from the analysis of 130 principles (sheet: roadmap step 8 and key tab):
// two components carry 86% of the structure and give three families; components three and four are the tags.
// Field and course chips are derived from the sheet's "domains" column until the cases tab is filled.
'use strict';
(() => {
  const C = LIB.COL;
  LIB.families = [
    {id: 'believing', q: "what's true?", col: C.BLUE},
    {id: 'choosing', q: "what's it worth to me?", col: C.MINT},
    {id: 'interacting', q: 'what will others do?', col: C.CORAL}];
  LIB.family = id => LIB.families.find(f => f.id === id) || LIB.families[0];

  const uniq = a => [...new Set(a.filter(Boolean))];
  const FIELD = {evo: 'evolutionary biology', JDM: 'psychology', games: 'economics', sales: 'marketing', IMC: 'marketing',
    methods: 'statistics', conflict: 'management'};
  const COURSE = {JDM: 'MCS*4870', sales: 'MCS*4880', games: 'MGMT*3200DE', conflict: 'MGMT*3200DE', IMC: 'MCS*3620', methods: 'MCS*6050'};

  LIB.chipRows = [
    {id: 'field', values: ['evolutionary biology', 'psychology', 'economics', 'marketing', 'statistics', 'sociology', 'management'],
      of: p => uniq(p.domains.map(d => FIELD[d]))},
    {id: 'claim', values: ['normative', 'descriptive', 'formal result'], of: p => [p.claim]},
    {id: 'tags', values: ['over time', 'at scale'], of: p => uniq([p.time === 'yes' && 'over time', p.scale === 'yes' && 'at scale'])},
    {id: 'course', values: ['MCS*4870', 'MCS*4880', 'MGMT*3200DE', 'MCS*3620', 'MCS*6050'],
      of: p => uniq(p.domains.map(d => COURSE[d]))}];
  LIB.chipsOf = p => LIB.chipRows.map(r => ({row: r.id, vals: r.of(p)}));
})();
