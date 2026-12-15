// taxonomy: shelves (the only things with colours: one palette colour each), and the four chip rows with how each principle is sorted into them.
// The course and discipline rows are derived from the sheet's "domains" column until the cases tab is filled;
// once it is, course chips should come from the cases instead (change courseOf below).
'use strict';
(() => {
  const C = LIB.COL;
  LIB.shelves = [
    {id: 'state', q: 'what is true', col: C.BLUE},
    {id: 'evidence', q: 'what the information can tell you', col: C.CYAN},
    {id: 'judge', q: 'whose judgment, and how sure', col: C.APRICOT},
    {id: 'stakes', q: 'what you stand to gain or lose', col: C.MINT},
    {id: 'timing', q: 'when it pays off', col: C.YELLOW},
    {id: 'model', q: 'whether the pattern is real', col: C.PURPLE},
    {id: 'social', q: 'others respond to your rule', col: C.CORAL},
    {id: 'crowd', q: 'the crowd sets the line or selects your mistakes', col: C.PINK}];
  LIB.shelf = id => LIB.shelves.find(s => s.id === id) || LIB.shelves[0];

  const uniq = a => [...new Set(a.filter(Boolean))];
  const DISC = {evo: 'biology', JDM: 'psychology', IMC: 'psychology', games: 'economics', sales: 'economics',
    methods: 'statistics', conflict: 'sociology'};
  const COURSE = {JDM: 'MCS*4870', sales: 'MCS*4880', games: 'MGMT*3200DE', conflict: 'MGMT*3200DE', IMC: 'MCS*3620', methods: 'MCS*6050'};
  const SHELF_PROBLEM = {state: 'see better', evidence: 'get information', judge: 'get information', stakes: 'weigh costs',
    timing: 'weigh costs', model: 'see better', social: 'read the crowd', crowd: 'read the crowd'};
  const problemOf = p => { const l = p.lever.toLowerCase();
    if (l.startsWith('see better')) return 'see better'; if (l.startsWith('cost')) return 'weigh costs';
    if (l.startsWith('information')) return 'get information'; if (l.startsWith('crowd')) return 'read the crowd';
    return SHELF_PROBLEM[p.shelf]; };

  LIB.chipRows = [
    {id: 'discipline', values: ['biology', 'psychology', 'economics', 'statistics', 'sociology'],
      of: p => uniq(p.domains.map(d => DISC[d]))},
    {id: 'model type', values: ['normative', 'descriptive', 'formal result', 'strategic'],
      of: p => uniq([p.claim, p.strategic === 'yes' && 'strategic'])},
    {id: 'problem', values: ['see better', 'weigh costs', 'get information', 'read the crowd'],
      of: p => [problemOf(p)]},
    {id: 'course', values: ['MCS*4870', 'MCS*4880', 'MGMT*3200DE', 'MCS*3620', 'MCS*6050'],
      of: p => uniq(p.domains.map(d => COURSE[d]))}];
  LIB.chipsOf = p => LIB.chipRows.map(r => ({row: r.id, vals: r.of(p)}));
})();
