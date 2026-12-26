import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {openingID} from './study/opening-book.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';
import {singleOpenings} from './study/content/core/single-openings.js';

const lesson=slug=>singleOpenings.find(l=>l.id==='core-single-'+slug);
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

test('Single Size lessons use the same deal for the replay, stack selector and Markdown',()=>{
  const chapter={name:'對稱碼量翻前',list:singleOpenings};
  const depths=new Set();
  for(const l of singleOpenings){
    const {book,seat,depth,hand}=l.openingStudy;
    assert.equal(book,'single');
    assert.equal(l.topic,seat==='SB'?'bvb_preflop':depth<=25?'short_rfi':'rfi');
    assert.equal(l.nodeIds[0],openingID(book,depth,seat));
    const {lesson:{examples},opening}=readerData(l);
    assert.equal(examples[0],hand);
    assert.deepEqual(opening.keys,[hand]);
    const entry={lesson:l,chapter,related:[]};
    const html=readingPage(l,entry);
    const md=articleText(entry);
    assert.ok(html.includes('aria-pressed="true" data-bb="'+depth+'"'));
    assert.ok(md.includes('/ladder/'+seat+'/'+depth+'/'+hand+'/single.md)'));
    for(const [i,id] of l.nodeIds.entries()){
      const n=nodes[id];
      assert.equal(n.gametype,'MTTGeneral_8m');
      assert.ok(n.stacks.every(v=>v===n.depth));
      assert.ok(n.hands[examples[i]]?.reach>0,id+' '+examples[i]);
      assert.ok(md.includes('/spot/'+id+'/'+examples[i]+'.md)'));
      if(!n.line[0].includes('R')&&!n.line[0].includes('C')&&n.actor!=='SB'){
        depths.add(n.depth);
        assert.ok(!n.actions.some(a=>a.code==='C'));
      }
    }
    for(const {chart} of l.sections){
      if(!chart)continue;
      assert.ok(html.includes(chart.label)&&md.includes('### '+chart.label),l.id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [key,value] of chart.rows){
        assert.ok(Number.isFinite(value),key);
        assert.ok(html.includes('title="'+value+chart.unit+'"'),key);
        assert.ok(md.includes(key+'　'+value+chart.unit),key);
      }
    }
  }
  for(const depth of [11,13,15,16,19,22,45,55,70,130,160,200]){
    assert.ok(depths.has(depth),'missing Single Size '+depth+'bb opening');
  }
});

test('JJ changes size again on the button and premium pairs are concentrated in small opens',()=>{
  assert.deepEqual(values('jacks',0),[0,41.77,50.46,68.19,0]);
  assert.deepEqual(values('jacks',2),[28.64,1.44,20.04,0]);
  assert.deepEqual(values('jacks',3),[37.48,41.15,44.1]);
  assert.deepEqual(values('jacks',4),[-.00043,.17128,.55059]);
});

test('16bb HJ loses by shoving A8o while CO mixes and BTN gains over raising to 2bb',()=>{
  assert.deepEqual(values('kicker',2),[-.16709,-.02922,-.00024,-.00153]);
  assert.deepEqual(values('kicker',3),[-.38807,-.16709,.00215,.09382]);
  assert.deepEqual(values('kicker',4),[-.80474,-.6089,.10135,.29391]);
  assert.equal(nodes['fu-7979-HJ-back'].parent,'fu-7979-HJ-BB');
  assert.ok(lesson('kicker').nodeIds.includes('fu-7979-HJ-back'));
});

test('19bb CO can play fours both ways, but moving one seat or changing a pip breaks the tie',()=>{
  assert.deepEqual(values('fours',0),[.4963,.16852,-.06064]);
  assert.deepEqual(values('fours',1),[-.0526,.16852,.55026]);
  assert.deepEqual(values('fours',2),[-.16153,.16852,.71024]);
  assert.deepEqual(values('fours',3),[.52216,.52087,-.00091,.00496]);
  assert.deepEqual(values('fours',4),[-3.70813,-1.25683,-.00263,1.34612]);
});

test('55bb suited connectors have a boundary and a 30bb BB call cannot be replayed as a BTN call',()=>{
  assert.deepEqual(values('low-connectors',1),[-.15653,.04023,.31106,.36129]);
  assert.deepEqual(values('low-connectors',2),[-.0821,.04023,.13851,.31106]);
  assert.deepEqual(values('low-connectors',4),[.62543,.81033,.30918,.39653]);
  assert.equal(nodes['ap-7979-BTN-BB-R2-R7.5'].hands['43s'],undefined);
  assert.ok(lesson('low-connectors').nodeIds.includes('ap-7979-BTN-BB-R2'));
});

test('75s does not bring 74s or 75o along, even 200bb deep',()=>{
  assert.deepEqual(values('gapper',1),[-.00071,-.02768,-.01479,.0019]);
  assert.deepEqual(values('gapper',2),[-.13573,.0019,.05084,-.24477]);
  assert.deepEqual(values('gapper',4),[-.02507,.0019,.10208,.3103]);
});

test('A2s overtakes AJo at UTG between two solutions with the same opening size',()=>{
  assert.deepEqual(values('wheel',0),[-.07744,-.04151,-.01,.01586,.03608]);
  assert.deepEqual(values('wheel',1),[-.463,.05523,.01915,.76811]);
  assert.deepEqual(values('wheel',2),[.05523,.12168,.2128,.31057,.15134]);
  assert.deepEqual(values('wheel',3),[.22092,.2298,1.24228]);
});

test('the deep SB compares raising against completing and the 30bb example follows each real BB reply',()=>{
  assert.deepEqual(values('blind-king',2),[-.00767,.00343,-.00203,-.02448,-.09883]);
  assert.deepEqual(values('blind-king',3),[56.05,42.24,62.54,8.3]);
  assert.deepEqual(values('blind-king',4),[1.38821,1.38716,1.29332,1.29253]);
  assert.equal(nodes['fu-7979-SB-C-R3'].hands.AKs,undefined);
  const l=lesson('blind-king');
  for(const [first,reply] of [['C','R3'],['R3','R7.5']]){
    const id='fu-7979-SB-'+first+'-'+reply;
    assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(nodes[id].parent));
    assert.equal(nodes[id].parent,'ap-7979-SB-BB-'+first);
    assert.equal(readerData(l).lesson.examples[l.nodeIds.indexOf(id)],'AKo');
  }
});
