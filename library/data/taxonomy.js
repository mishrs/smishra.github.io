// taxonomy: the three families (the only things with colours) and the chip rows.
// Families and tags come from the analysis of 130 principles (sheet: roadmap step 8 and key tab):
// two components carry 86% of the structure and give three families; components three and four are the tags.
'use strict';
(() => {
  const C = LIB.COL;
  LIB.families = [
    {id: 'believing', q: "what's true?", col: C.BLUE},
    {id: 'choosing', q: "what's it worth to me?", col: C.MINT},
    {id: 'interacting', q: 'what will others do?', col: C.CORAL}];
  LIB.family = id => LIB.families.find(f => f.id === id) || LIB.families[0];

  // chip rows read the sheet's disciplines, applications and courses columns (one level each: see the key tab)
  LIB.chipRows = [
    {id: 'discipline', values: ['biology', 'psychology', 'economics', 'sociology', 'statistics'], of: p => p.disciplines},
    {id: 'application', values: ['marketing', 'management', 'finance', 'public policy', 'medicine'], of: p => p.applications},
    {id: 'claim', values: ['normative', 'descriptive', 'formal result'], of: p => [p.claim]},
    {id: 'tags', values: ['over time', 'at scale'], of: p => [p.time === 'yes' && 'over time', p.scale === 'yes' && 'at scale'].filter(Boolean)},
    {id: 'course', values: ['negotiation', 'conflict management', 'research methods', 'artificial intelligence'], of: p => p.courses}];
  LIB.chipsOf = p => LIB.chipRows.map(r => ({row: r.id, vals: r.of(p)}));
})();
