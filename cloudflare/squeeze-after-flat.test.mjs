import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {studyText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {boardText,replay} from './study/notation.js';

const after=(table,seats)=>'pair-od-'+table+'-'+seats+'-C';
const button='LJ-CO-BTN',lojack='UTG-UTG+1-LJ',hijack='UTG+1-LJ-HJ',cutoff='UTG+1-HJ-CO';
const lastTable='pair-ft-17528-UTG-CO-R2-BTN-C';

function lesson(slug,first,cards){
  const item=articleById.get('squeeze-flat-'+slug)?.lesson;
  assert.ok(item,slug);
  const {rows,lesson:controls}=readerData(item);
  assert.equal(controls.nodeIds[0],first);
  assert.equal(controls.holding,cards);
  assert.ok(item.intro.includes(boardText(cards)));
  for(const [i,key] of controls.nodeIds.entries()){
    assert.equal(replay(rows[i]).next,nodes[key].actor);
    assert.ok(nodes[key].hands[controls.examples[i]]?.reach>0,key);
  }
  const markdown=studyText('/study/lesson/'+exampleId(item.id));
  assert.ok(markdown.includes(item.rule));
  const html=readingPage(item).replace(/<[^>]+>/g,'');
  assert.doesNotMatch(html,/\b(?:NaN|undefined|Infinity)\b/);
  return item.sections.map(({chart})=>{
    assert.ok(markdown.includes(chart.label)&&html.includes(chart.label),chart.label);
    return chart.rows.map(([label,value])=>{
      const unit=chart.unit===' 個百分點'?'%':chart.unit;
      assert.ok(markdown.includes('- '+label+'　'+value+unit)&&Number.isFinite(value),label);
      return value;
    });
  });
}

test('the third seat replays after an opener and one actual flat on all nine published paths',()=>{
  const seen=new Set();
  for(const [id,{lesson:l}] of articleById){
    if(!id.startsWith('squeeze-flat-'))continue;
    for(const key of l.nodeIds.filter(k=>k.startsWith('pair-od-')||k===lastTable)){
      const action=nodes[key],parent=nodes[action.parent];
      if(action.pot!==6.5)continue;
      assert.equal(action.line[0],parent.line[0]+'-C',key);
      assert.equal(replay(action).next,action.actor);
      assert.ok(l.nodeIds.includes(action.parent)&&l.nodeIds.includes(parent.parent),key);
      assert.ok(parent.actions.some(a=>a.code==='C'&&a.freq>0),key);
      seen.add(key);
    }
  }
  const expected=[8026,11601].flatMap(t=>[button,lojack,hijack].map(seats=>after(t,seats)));
  assert.deepEqual(seen,new Set([...expected,after(8011,cutoff),after(11617,cutoff),lastTable]));
});

test('KQo sees more dominated offsuit kings and queens despite the vanishing BTN overcall',()=>{
  const rows=lesson('king-queen',after(8026,button),'KsQd');
  assert.deepEqual(rows[0],[96.92,3.08,.44,67.53]);
  assert.deepEqual(rows[1],[20.88,9.18,31.49,20.93]);
  assert.deepEqual(rows[2],[.859,8.334,21.056,9.158]);
  assert.deepEqual(rows[3],[13.38,16.13,17.45,9.53]);
  assert.deepEqual(rows[4],[47.44,46.77,49.48,52.64]);
  assert.deepEqual(rows[5],[76.41,18.49,2.35,67.53]);
  assert.deepEqual(rows[6],[-.00426,-.00663,.00541,.11408,.069,.16499]);
});

test('LJ has no flat option in the chip solution and can overcall KQs at the bubble',()=>{
  const rows=lesson('lojack',after(8026,lojack),'KsQs');
  assert.equal(nodes[after(8026,lojack)].actions.some(a=>a.code==='C'),false);
  assert.deepEqual(rows[0],[100,64.3,77.47,.36]);
  assert.deepEqual(rows[1],[47.56,47.21,55.57,51.52]);
  assert.deepEqual(rows[2],[4.412,4.471,5.215]);
  assert.deepEqual(rows[3],[18.96,19.96,21.43]);
  assert.deepEqual(rows[4],[25.15,24.33,25.78]);
  assert.deepEqual(rows[5],[.00159,-.84845,-.57558]);
  assert.deepEqual(rows[6],[77.47,22.17,.05,99.95]);
});

test('88 and 99 exclude their own rank when measuring the chance of a higher pair',()=>{
  const rows=lesson('eights',after(11601,hijack),'8s8d');
  assert.deepEqual(rows[0],[95.57,4.43,0,.76,0,.08]);
  assert.deepEqual(rows[1],[18.19,4.78,34.86,4.52]);
  assert.deepEqual(rows[2],[51.75,53.87,57.89,51.90]);
  assert.deepEqual(rows[3],[8.76,4.172,6.767,2.839]);
  assert.deepEqual(rows[4],[28.38,19.56,19.83,11.67]);
  assert.deepEqual(rows[5],[21.03,22.67,.76,0]);
  assert.deepEqual(rows[6],[-.00843,-.02523,-.06774,-.00056,.00338,-.0025]);
});

test('nearly equal 6bb squeeze frequencies overlap in just 25.39 weighted combinations',()=>{
  const rows=lesson('six',after(11601,hijack),'KsJs');
  assert.deepEqual(rows[0],[3.16,3.17]);
  assert.deepEqual(rows[1],[41.934,41.98,25.387,16.547,16.593]);
  assert.deepEqual(rows[2],[.02,61.02,34.65,0,2.42,60.86]);
  assert.deepEqual(rows[3],[34.86,4.52,12.85,4.74]);
  assert.deepEqual(rows[4],[11.61,21.04,24.51,43.91]);
  assert.deepEqual(rows[5],[.02938,-.09866,.08177,.0118]);
});

test('CO distinguishes original 24bb all-in EV from the action mix after HJ flats',()=>{
  const rows=lesson('queens',after(8011,cutoff),'QsQd');
  assert.deepEqual(rows[0],[0,91.22,0,98.33]);
  assert.deepEqual(rows[1],[.961,.756,.518,0,0,.001]);
  assert.deepEqual(rows[2],[6.49,8.23,3.2,3.89]);
  assert.deepEqual(rows[3],[70.32,73.19,66.52,74.53]);
  assert.deepEqual(rows[4],[50.5,52.5,74.5]);
  assert.deepEqual(rows[5],[-.34968,.00467,-.00579,-.00292]);
  assert.deepEqual(rows[6],[-.00142,.05877,-.01239]);
});

test('at the final table CO can still have KK, and the two bigger stacks can each eliminate BTN',()=>{
  const rows=lesson('leaders',lastTable,'JsJd');
  assert.deepEqual(rows[0],[51.13,48.86,84.18,15.82,0,100]);
  assert.deepEqual(rows[1],[0,2.562,5.711,4.17]);
  assert.deepEqual(rows[2],[8.273,2.562,0]);
  assert.deepEqual(rows[3],[13.14,6.77,2.49]);
  assert.deepEqual(rows[4],[17.22,17.55,13.83,5.27]);
  assert.deepEqual(rows[5],[64.32,67.17,68.89,73.09,74.89,76.91]);
  assert.deepEqual(rows[6],[-.00010,-.00033,.24655,.53267]);
});

test('a 5bb squeeze actually contains all six aces, while the 20bb shove contains none',()=>{
  const rows=lesson('ace-nine',after(11601,button),'As9s');
  // The published A9s row contains action mass (0.5287), not its
  // normalized 52.86% conditional frequency rounded to two decimals.
  assert.deepEqual(rows[0],[6,+(4*.5287).toFixed(3),.928,0,.143,0]);
  assert.deepEqual(rows[1],[41.48,27.93,38.21,0,0,0]);
  assert.deepEqual(rows[2],[47.28,48.12,29.67,58.74,50.61,40.45]);
  assert.deepEqual(rows[3],[0,0,99.9,77.49,72.85]);
  assert.deepEqual(rows[4],[.11411,-.46321]);
  assert.deepEqual(rows[5],[5.16,94.09,69.71,30.23]);
  assert.deepEqual(rows[6],[33.83,33.84,73.44,73.46]);
  assert.deepEqual(rows[7],[.00043,.00039,.00017,-.06137]);
});

test('the two missing cutoff replies are bounded, not treated as folded cards',()=>{
  const btn=after(11601,button);
  const first=nodes[nodes[btn].parent];
  const called=first.actions.findIndex(a=>a.code==='C');
  const ids=articleById.get('squeeze-flat-ace-nine')?.lesson.nodeIds;
  const replayed=readerData(articleById.get('squeeze-flat-ace-nine').lesson).lesson;
  for(const [size,pot] of [[5,11.5],[20,26.5]]){
    for(const actor of ['LJ','CO']){
      const line=nodes[btn].line[0]+'-R'+size+(actor==='LJ'?'-F-F':'-F-F-F');
      const key=ids?.find(id=>nodes[id].line[0]===line);
      assert.ok(key,line);
      assert.equal(nodes[key].actor,actor);
      assert.equal(nodes[key].pot,pot);
      assert.equal(replayed.examples[replayed.nodeIds.indexOf(key)],'A9s',line);
      if(actor==='LJ')continue;
      const missing=Object.keys(first.hands).filter(h=>first.hands[h].freq[called]&&!nodes[key].hands[h]);
      assert.deepEqual(missing.sort(),['A2s','A5o']);
      const mass=missing.reduce((s,h)=>s+first.hands[h].reach*first.hands[h].freq[called],0);
      assert.equal(+mass.toFixed(4),.0752);
    }
  }
});

test('KQo for the last 18bb depends on which dominated hands BTN includes',()=>{
  const key='squeeze-flat-last-call';
  const item=articleById.get(key)?.lesson;
  assert.ok(item,key);
  const first=item.nodeIds[0],decision=nodes[first];
  assert.equal(decision.line[0],nodes[after(11601,button)].line[0]+'-R20-F-F-F');
  assert.equal(decision.actor,'CO');
  assert.equal(decision.pot,26.5);
  const rows=lesson('last-call',first,'KsQd');
  assert.deepEqual(rows[0],[40.45,40.45,43.56,44.23]);
  assert.deepEqual(rows[1],[11.842,23.476,5.944,6.728]);
  assert.deepEqual(rows[2],[69.66,25.06,19.96,49.26]);
  assert.deepEqual(rows[3],[35.98,40.45,45.94,39.43,43.56,48.6]);
  assert.deepEqual(rows[4],[99.9,99.98,17.17,0]);
  assert.deepEqual(rows[5],[100,100,98.97,0,63.5,0]);
  assert.deepEqual(rows[6],[-.23242,.10236,-.07747,.09413,-.00339]);
});
