import test from 'node:test';
import assert from 'node:assert/strict';
import {buttonDepthLessons} from './study/content/flop/button-depth-lessons.js';
import {buttonDepthHigh} from './study/content/flop/button-depth-high.js';
import {buttonDepthPaired} from './study/content/flop/button-depth-paired.js';
import {buttonDepthShort} from './study/content/flop/button-depth-short.js';
import {buttonCallChance} from './study/content/flop/button-depth-arrivals.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor,reportPreset,reportHash} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

const lessons=[...buttonDepthLessons,...buttonDepthHigh,...buttonDepthPaired,...buttonDepthShort];
const bySlug=slug=>lessons.find(l=>l.id==='button-depth-'+slug);
const values=(slug,index)=>bySlug(slug).sections[index].chart.rows.map(([,x])=>x);

const cards=[
  ['sevens',14,'ip','small','7h5d2c','9h5d2c','J9o','BTN'],
  ['sixes',17,'oop','run','6h5d4c','5d4c3h','87o','BB'],
  ['broadway',12,'oop','broad','KhQh2d','QhTh2d','JTo','BB'],
  ['rare',10,'oop','aceDry','Ah8d4c','Ah9d4c','J9o','BTN'],
  ['nines',35,'ip','small','9d3h2h','9d6h3h','75o','BB'],
  ['fours',100,'oop','pairLow','6h4d4c','Ah4d4c','54o','BB'],
  ['queens',35,'ip','pairHigh','KhQhQd','QhQd2h','K9o','BB'],
  ['aces',100,'ip','aceDry','Ah7d5c','Ah9d5c','86o','BB'],
  ['kings',100,'ip','king','Kh8d2h','Kh8d6h','97o','BB'],
  ['hearts',100,'ip','mono','QhJhTh','QhJh6h','98s','BTN'],
  ['straights',100,'oop','run','5h4d3c','6c5h4d','87o','BB'],
  ['wheel',100,'oop','gap1','6h4d3c','Ah4d3c','75o','BB'],
  ['gaps',100,'oop','gap2','6h4d2c','8c6h4d','53o','BB'],
];

for(const [slug,depth,role,family,a,b,hand,seat,spread='matched'] of cards){
  test(slug+' opens the exact two boards and the intended seat in both article formats',()=>{
    const lesson=bySlug(slug);
    assert.ok(lesson,'Missing button-depth-'+slug);
    const opener='BTN',defender='BB',pot='SRP';
    const first=depth<=10?'d'+depth+'-BTN-BB-2':'c'+depth+'-BB-BTN',m=reportFor(first);
    assert.equal(lesson.nodeIds[0],first);
    assert.ok(lesson.nodeIds.includes(nodes[first].parent));
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.equal(nodes[nodeIds[0]].actor,seat);
    assert.equal(examples[0],hand);
    const action=seat==='BB'?'C':nodes[first].line[0].split('-').filter(c=>c!=='F').at(-1);
    const start=nodes[nodeIds[0]];
    assert.ok(start.hands[hand].freq[start.actions.findIndex(a=>a.code===action)]>0);
    const expected={depth,pot,opener,defender,role,family,spread};
    assert.deepEqual(lesson.matchup,expected);
    assert.deepEqual(reportPreset(reportHash(m,role,family,'bet',spread).slice(1)),{...expected,metric:'bet'});
    const d=distribution(m,role,family,spread);
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
    const chapter={name:'BTN 與 BB',list:lessons};
    const context={lesson,kind:'advanced',chapter,related:[],index:lessons.indexOf(lesson),back:'#advanced'};
    const html=readingPage(lesson,context).replace(/<[^>]+>/g,''),markdown=articleText(context);
    for(const board of [a,b])assert.ok(html.includes(boardText(board))&&markdown.includes(boardText(board)),board);
    assert.ok(markdown.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(markdown.includes('/report/'+depth+'/SRP/BTN/BB/'+role+'/'+family));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
    }
  });
}

test('BTN and BB can swap the nut straight advantage at the same opening price',()=>{
  assert.deepEqual(values('straights',1),[8.56,16,16,12]);
  assert.deepEqual(values('straights',2),[69.44,76.7,76.71,72.91]);
  assert.deepEqual(values('straights',3),[46.7,25.96,24.98,11.34]);
  assert.deepEqual(values('straights',4),[62.56,62.52,57.91,59.05]);
});

test('only the BB holds a straight on A43, despite almost never leading there',()=>{
  assert.deepEqual(values('wheel',1),[18,4,4,0]);
  assert.deepEqual(values('wheel',4),[52.06,.81,24.46,59.71]);
  assert.deepEqual(values('wheel',5),[11.42,21.47,46.76,43.82]);
});

test('moving from 40bb to 100bb changes which player can arrive with 53 on 642',()=>{
  assert.deepEqual(values('gaps',0),[15.4,0,15.6,4]);
  assert.deepEqual(values('gaps',3),[32.96,38.47,10.76,12.3]);
  assert.deepEqual(values('gaps',4),[10.13,57.1,5.48,35.83]);
});

test('a double gutshot counts once, but A95 with a single gutshot never enters this bucket',()=>{
  assert.deepEqual(values('aces',2),[12,41.82,0,0]);
  assert.deepEqual(values('aces',3),[34.24,18.69,34.24,6.36]);
});

test('K86 adds BTN two pair but moves frequency out of small bets and into bigger sizes',()=>{
  assert.deepEqual(values('kings',0),[3.19,3.11,4.48,3.53]);
  assert.deepEqual(values('kings',1),[0,0,18.26,27.1]);
  assert.deepEqual(values('kings',3),[90.42,35.49,2.57,28.64]);
  assert.deepEqual(values('kings',4),[4,40.4,34.8,44.44]);
});

test('the same heart can complete or break a straight flush against the BB’s suited ace',()=>{
  assert.deepEqual(values('hearts',1),[45,25.26,3,1]);
  assert.deepEqual(values('hearts',3),[99.55,93.49,71.17,30.67]);
  assert.deepEqual(values('hearts',4),[95.56,4.34,99.95,82.93]);
  assert.deepEqual(values('hearts',5),[86.83,23.61,6.25,27.73]);
});

test('963 adds both an open-ender and a double gutshot that miss 932',()=>{
  assert.deepEqual(values('nines',1),[4,16,12,48]);
  assert.deepEqual(values('nines',2),[19.04,40.45,40.59,39.56]);
  assert.deepEqual(values('nines',4),[71.11,15.17,15.36,37.71]);
});

test('the lower kicker can beat the stronger trips in equity against the entire range but not against trips',()=>{
  assert.deepEqual(values('fours',0),[9.71,5,5.405,10]);
  assert.deepEqual(values('fours',1),[94.87,93.79,97.63,83.89]);
  assert.deepEqual(values('fours',2),[96.5,94.76,30.01,70.13]);
  assert.deepEqual(values('fours',3),[53.58,40.06,29.92,34.92]);
});

test('the paired queens remove different combinations of suited and offsuit KQ',()=>{
  assert.deepEqual(values('queens',0),[2.36,2.4,2.75]);
  assert.deepEqual(values('queens',1),[10,2.4,6,6]);
  assert.deepEqual(values('queens',2),[69.81,39.25,41.89,52.15]);
  assert.deepEqual(values('queens',4),[72,40.92,72,35.25]);
});

test('the 14bb deal separates a button min-open from an open jam and counts legal hole cards in both blinds',()=>{
  const l=bySlug('sevens');
  assert.ok(l?.nodeIds.includes('d14-BTN-SB-2'));
  assert.deepEqual(values('sevens',0),[36.63,25.2,14.18,10.4]);
  assert.deepEqual(values('sevens',1),[1693.8,1145.68,571.3,295.99]);
  assert.deepEqual(values('sevens',2),[8.42,14.36,18.69,12.66]);
  assert.deepEqual(values('sevens',3),[48.13,80.24,32.58,77.73]);
  assert.deepEqual(values('sevens',4),[66.04,63.6]);
});

test('the 17bb wheel adds twelve A2o even though the suited ace is jammed',()=>{
  assert.deepEqual(values('sixes',1),[24,4,30.48,16]);
  assert.deepEqual(values('sixes',2),[95.87,30.71,71.33,96.49]);
  assert.deepEqual(values('sixes',3),[67.37,20.45,14.05,36.27]);
});

test('after 12bb min-open, only the caller brings JT to KQ2 and retains nearly sixteen open-enders',()=>{
  assert.deepEqual(values('broadway',1),[0,15.78,10.06,20.36]);
  assert.deepEqual(values('broadway',3),[13.54,.44,39.05,59.8]);
});

test('10bb uses the call against a min-open and never the nearby call facing a jam',()=>{
  const l=bySlug('rare');
  assert.ok(l?.nodeIds.includes('d10-BTN-SB-2'));
  assert.ok(l.nodeIds.includes('d10-BTN-BB-2')&&!l.nodeIds.includes('c10-BB-BTN'));
  assert.deepEqual(values('rare',1),[4.26,11.4,23.6,14.68]);
  assert.deepEqual(values('rare',2),[35.53,77.37,88.3,88.55]);
  assert.deepEqual(values('rare',3),[32.79,0,41.3,99.93]);
  assert.deepEqual(values('rare',4),[4.56,4.22]);
});

test('the three-seat model rejects a flop with a duplicate and a different BTN opening size',()=>{
  assert.throws(()=>buttonCallChance(bySlug('sevens').matchup,'7h7h2c'),/flop/);
  assert.throws(()=>buttonCallChance(bySlug('nines').matchup),/min-open/);
});

test('the sub-10bb comparison uses only real opening hands and retains the smallest fractional combination',()=>{
  const {lesson:{nodeIds,examples}}=readerData(bySlug('rare'));
  assert.deepEqual(values('rare',6),[.02,.16,.66,.45]);
  for(const d of [6,7,8,9]){
    const id='c'+d+'-BTN',n=nodes[id],i=nodeIds.indexOf(id);
    assert.ok(i>=0);
    assert.ok(n.hands[examples[i]].freq[n.actions.findIndex(a=>a.code==='R2')]>0);
    assert.ok(!nodeIds.some(k=>nodes[k].depth===d&&nodes[k].actor!=='BTN'));
  }
});
