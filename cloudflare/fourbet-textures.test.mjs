import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fourbetTextures} from './study/content/flop/fourbet-textures.js';
import {reportHash,reportPreset} from './study/links.js';
import {visualText} from './study/visual-text.js';
import {lessonEquity} from './study/equity-lines.js';
import nodes from './study/data.js';

const rows=(slug,n)=>fourbetTextures.find(l=>l.id==='fourbet-texture-'+slug).sections[n].chart.rows.map(r=>r[1]);

test('Q87 to K87 changes top pair ownership even with the same back cards and the same 21.8bb price',()=>{
  // First adjust the deals for the board and the opponent, then condition on AK.
  assert.deepEqual(rows('queen',0),[14.51,1.27,10.88,.95]);
  assert.deepEqual(rows('queen',1),[36.94,73,68.67,29.64]);
  assert.deepEqual(rows('queen',2),[38.99,99.99,33.8,79.24]);
  assert.deepEqual(rows('queen',3),[72.5,0,0.8,54.2]);
});

test('IP opportunities use the previous check on the same flop before averaging across the family',()=>{
  assert.deepEqual(rows('checked',0),[1560,120,0,24,1440]);
  assert.deepEqual(rows('checked',1),[83.24,11.34,5.42]);
  assert.deepEqual(rows('checked',2),[45.94,67.64,68.86]);
  assert.deepEqual(rows('checked',3),[26.7,6,5.3]);
});

test('LJ and BTN can both flop the nuts, but the runout changes how many made hands accompany them',()=>{
  // 987: count JT, T6 and 65. AKQ: JT only. A made hand excludes draws.
  assert.deepEqual(rows('run',0),[.08,2.2,.08,1.35]);
  assert.deepEqual(rows('run',1),[.2,5.6,22.6,10.7]);
  assert.deepEqual(rows('run',2),[44.27,64.25,12.62,100]);
  assert.deepEqual(rows('run',3),[67.8,8.4,44.8,12]);
});

test('article anchors reopen the original checked player, range and family even when both reports use the same flop',()=>{
  for(const l of fourbetTextures){
    const m=l.matchup;
    assert.equal(m.spread,'matched');
    const hash=reportHash(m,m.role,m.family,m.metric,m.spread);
    assert.deepEqual(reportPreset(hash.slice(1)),{...m,metric:'bet'});
    const doc=visualText(hash.replace('#matchups/','report/').split('/'));
    assert.ok(doc.includes(hash.replace('#matchups/','/study/report/')));
    const lead=nodes[l.nodeIds[0]];
    if(l.id==='fourbet-texture-nine'){
      assert.equal(lead.actor,m.defender);
      assert.equal(nodes[lead.parent].actor,m.opener);
      assert.ok(lead.line[1].endsWith('R11.5'));
    }else assert.equal(lead.actor,m[m.role==='ip'?'defender':'opener']);
    assert.equal(nodes[l.nodeIds[0]].depth,m.depth);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]?.reach>0);
    const eq=lessonEquity(l);
    assert.equal(eq[0],l.spectrum);
    assert.equal(eq[1],l.focus);
    const suits={'fourbet-texture-queen':'KsQc','fourbet-texture-checked':'AcQd',
      'fourbet-texture-nine':'Kh9h','fourbet-texture-run':'TsTd'};
    assert.equal(eq[5],suits[l.id]);
    assert.equal(eq[3],'deal');
    assert.ok(visualText(['equity',...eq])?.includes(l.focus));
    for(const section of l.sections){
      assert.ok(section.chart.rows.length<=5);
      assert.ok(section.paragraphs.length>section.chart.after);
    }
  }
});

test('the published report keeps the exact comparison when a reader copies the article',async()=>{
  const {studyText}=await import('./study/documents.js');
  const doc=studyText('/study/lesson/'+exampleId('fourbet-texture-checked'));
  assert.ok(doc?.includes('/study/report/80/4bet/HJ/CO/ip/king/spread/matched)'));
  assert.ok(doc.includes('K❤️9🔷3☘️')&&doc.includes('Q❤️9🔷3☘️'));
  assert.ok(doc.includes('11.34')&&doc.includes('67.64'));
});

test('a blocked king removes the high frequency heart shove, while the three remaining suits become top pair',()=>{
  assert.deepEqual(rows('nine',0),[1.744,1.308,.369,.429]);
  assert.deepEqual(rows('nine',1),[84.7,0,0,0]);
  assert.deepEqual(rows('nine',2),[11.4,43.5,43.5]);
  assert.deepEqual(rows('nine',3),[.534,.364,.429]);
});

test('K9s compares the folds it actually sees with equity only against the hands calling each shove',()=>{
  const lesson=fourbetTextures.find(l=>l.id==='fourbet-texture-nine');
  assert.deepEqual(rows('nine',4),[30.65,34.35,40.58,48.46]);
  assert.equal(lessonEquity(lesson)[6],'f80-hj-co-Qh8d7h-vs-R11p5-vs-RAI');
});

test('the straight and combo draw face the same 11.1bb bet on 987 before the BTN chooses call or shove',()=>{
  assert.deepEqual(rows('run',4),[35.28,36.08,83.8,81.62]);
});

test('Q87 vs K87 compares CO responses at the observed quarter-pot bet, not at the opening hand’s half pot',()=>{
  const lesson=fourbetTextures.find(l=>l.id==='fourbet-texture-queen');
  const text=lesson.sections[2].paragraphs.join(' ');
  for(const board of ['Qh8d7h','Kh8d7h']){
    const id='f80-hj-co-'+board+'-vs-R11p5',n=nodes[id];
    assert.ok(lesson.nodeIds.includes(id),id);
    const c=n.actions.findIndex(a=>a.code==='C');
    for(const hand of ['TT','99']){
      const {freq,ev}=n.hands[hand];
      assert.ok(text.includes(+(100*freq[c]).toFixed(1)+'%'),board+' '+hand+' call');
      if(hand==='TT')assert.ok(text.includes(+ev[c].toFixed(2)+'bb'),board+' '+hand+' EV');
    }
  }
});
test('when CO shoves K9s only the HJ fold rates use action colors, never the two conditional equities',()=>{
  const {chart}=fourbetTextures.find(l=>l.id==='fourbet-texture-nine').sections[4];
  assert.deepEqual(chart.colors,['fold','fold',null,null]);
});
