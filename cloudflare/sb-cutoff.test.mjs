import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {sample} from './study/content/flop/short-report-study.js';

function article(slug){
  const item=articleById.get('sb-cutoff-'+slug);
  assert.equal(item?.kind,'advanced');
  return item.lesson;
}
const charts=slug=>article(slug).sections.map(s=>s.chart.rows.map(row=>row[1]));

test('the cutoff opens about the same amount but keeps much more of the opening range than the blind keeps of the flat',()=>{
  const [open,flat,shared,tens,strong]=charts('aces');
  assert.deepEqual(open,[36.85,36.96,36.32]);
  assert.deepEqual(flat,[14.75,13.76,15.71]);
  assert.deepEqual(shared,[95.72,77.78,95.34,78.37]);
  assert.deepEqual(tens,[4,4.92,.38,10.62]);
  assert.deepEqual(strong,[0,2.6,0,0,46.5,9]);
});

test('Ah7d2c with AsTs only leaves two same-suit and six offsuit combos per higher kicker',()=>{
  const [strong,kickers,against,all,cbet,twopair]=charts('aces').slice(5);
  assert.deepEqual(strong,[2*.026,6*.30,6*(.465+.45+.075)+2*.09].map(x=>+x.toFixed(3)));
  assert.deepEqual(kickers,[.27,9.79,29.37]);
  assert.deepEqual(against,[72.04,67.3,55.73]);
  assert.deepEqual(all,[87.44,85.52,84.3,87.47,86.43,87.06]);
  assert.deepEqual(cbet,[82.14,70.64,43.96]);
  assert.deepEqual(twopair,[4.27,5.32,7.05,5.58]);
});

test('on monotone T98 the ace-jack removes QJ and releases worse kings. The ace-king can beat 76 only once in 990',()=>{
  const [bets,size,sets,above,small,pair,red,rest,all,depth]=charts('hearts');
  assert.deepEqual(bets,[0,4.2,85.89,40.55]);
  assert.deepEqual(size,[55.92,39.29,29.97,3.04]);
  assert.deepEqual(sets,[1.64,0,3,1.91]);
  assert.deepEqual(above,[0,.1,4.44]);
  assert.deepEqual(small,[2.015,.605,0,1.91]);
  assert.deepEqual(pair,[97.37,95.45,93.15,22.29]);
  assert.deepEqual(red,[.605,3.685,1.91,1]);
  assert.deepEqual(rest,[75.94,21.34]);
  assert.deepEqual(all,[22.29,78.99,95.45,96.94]);
  assert.deepEqual(depth,[48.07,22.29,85.19,78.99]);
});

test('QTo overtakes ATo on JTT only with the right opponent mix, and a queen lets it beat both gutshots',()=>{
  const [lead,boats,kickers,entire,vsT,turn,river,kept,matched,excluded,forty]=charts('trips');
  assert.deepEqual(lead,[44.09,6.83,41.87,4.17]);
  assert.deepEqual(boats,[.81,1.78,2.41,1.62]);
  assert.deepEqual(kickers,[68.2,60,41,58.5]);
  assert.deepEqual(entire,[91.44,85.35,90.78,86.64]);
  assert.deepEqual(vsT,[74.64,71.83,52.25,47.4]);
  const riverPct=w=>+(100*w/44).toFixed(2);
  assert.deepEqual(turn,[riverPct(13),100,riverPct(10.5),100]);
  assert.deepEqual(river,[100,riverPct(10.5)]);
  assert.deepEqual(kept,[357.506,369.58,334.506,334.506]);
  assert.deepEqual(matched,[85.37,85.92,85.62,85.11]);
  assert.deepEqual(excluded,[85.35,86.64,85.58,85.83]);
  assert.deepEqual(forty,[85.34,86.65,85.36,85.9,85.6,85.09]);
});

test('a nine releases four new overpair classes but pocket eights gain equity without ever outranking the single high card',()=>{
  const [size,sets,texture,suits,pockets,near,headToHead,share,hits,misses,exposure,same,byDepth]=charts('twos');
  assert.deepEqual(size,[16.08,44.29,22.39,42.13]);
  assert.deepEqual(sets,[1.8,1.65,1.78,2.23]);
  assert.deepEqual(texture,[17.58,18.84,13.76,8.85]);
  assert.deepEqual(suits,[16.86,18.81,11.295,5.895]);
  assert.deepEqual(pockets,[1.35,0,6.68,1.33]);
  assert.deepEqual(near,[18.94,18.84,20.44,10.18]);
  assert.deepEqual(headToHead,[8.38,79.7,8.38,8.38]);
  assert.deepEqual(share,[90.51,90.17,70.21,83.87,61,68.93]);
  assert.deepEqual(hits,[90.09,89.69,8.17,83.53,8.34,8.26]);
  assert.deepEqual(misses,[90.63,90.21,85.73,83.9,73.59,74.83]);
  assert.deepEqual(exposure,[20.01,9.17,19.3,8.86]);
  assert.deepEqual(same,[18.78,18.92,21.24,11.64]);
  assert.deepEqual(byDepth,[49.13,86.08,38.47,86.42]);
});

test('a cutoff wheel from A5o increases both straight equities conditionally, but neither beats the whole range by another point',()=>{
  const [lead,open,counts,portions,blocked,large,low,vs,removed,howOften,full,sets]=charts('wheel');
  assert.deepEqual(lead,[48.41,32.94,43.32,17.53]);
  const caption=article('wheel').sections[0].chart.insight;
  assert.match(caption,/(?:百|100)次/);
  assert.deepEqual([...caption.matchAll(/(\d+)\s*次/g)].map(m=>+m[1]),[0,2].map(i=>Math.round(lead[i]-lead[i+1])));
  assert.deepEqual(open,[0,0,0,59.5]);
  assert.deepEqual(counts,[8,8,8,15.14]);
  assert.deepEqual(portions,[2.26,3.4,2.25,2.09,1.75,3.05,3.26,1.71]);
  assert.deepEqual(blocked,[7.14,5.355,3.57]);
  const potPct=w=>+(w*100/990).toFixed(2);
  const tie=990-42*41/2;
  assert.deepEqual(large,[potPct(990-tie/2),potPct(990-tie/2-36-9/2),potPct((990-45)/2)]);
  assert.deepEqual(low,[50,potPct((990-45)/2),potPct(tie/2)]);
  assert.deepEqual(vs,[68.56,80.31,27.12,35.66]);
  assert.deepEqual(removed,[68.56,68.56,27.12,27.12]);
  assert.deepEqual(howOften,[1.76,2.58,1.88,2.3]);
  assert.deepEqual(full,[95.65,95.76,92.15,91.92]);
  assert.deepEqual(sets,[89.87,89.17,89.87,90.03]);
});

for(const [slug,seat,hand,peer,item] of [
  ['aces','CO','ATs','Ah7d2c','Ah9c7d'],
  ['hearts','CO','AKs','9h8h6h','Th9h8h'],
  ['trips','SB','QTo','ThTd2h','JhThTd'],
  ['twos','CO','QQ','Kh2h2d','9h2h2d'],
  ['wheel','SB','65s','5h4d3c','4d3c2h'],
]){
  test(slug+' preserves both cards and the acting seat in the cutoff report',()=>{
    const lesson=article(slug);
    const pair=sample(lesson.matchup);
    assert.deepEqual([pair.peer.board,pair.item.board],[peer,item]);
    assert.deepEqual([lesson.matchup.opener,lesson.matchup.defender],['CO','SB']);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    assert.deepEqual([nodes[nodeIds[0]].actor,examples[0]],[seat,hand]);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
    assert.ok(lesson.nodeIds.every(id=>nodes[id].depth!==35||!id.includes('HJ')));
  });
}
