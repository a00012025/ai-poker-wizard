import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass,classes,available,classSize,handFrequency} from './study/hand-classes.js';
import {articleText} from './study/documents.js';
import equity from './study/showdown.json' with {type:'json'};

const sb=['UTG','LJ','HJ','CO','BTN'].map((seat,i)=>
  'br-d100-'+seat+'-SB-2-'+(i<3?'R11-F-R23':'R10.5-F-R23.1'));
const ip=[60,100].flatMap(d=>['CO','BTN'].map(seat=>'br-d'+d+'-UTG+1-'+seat+'-2-'+
  (d===60?'R7.5':'R8')+(seat==='CO'?'-F':'')+'-F-F-'+(d===60?'R16.9':'R21')));
const firsts=[
  ['aces',sb[2],'AsAd'],['king-queen',sb[0],'KsQs'],['ace-queen',sb[4],'AhQd'],
  ['jacks',ip[0],'JsJd'],['ace-king',ip[2],'AsKd'],['suited',ip[0],'AsQs'],
  ['tens',nodes[sb[4]].parent,'KsTd'],['seven-five',nodes[sb[4]].parent,'7s5s'],
  ['king-nine',nodes[ip[1]].parent,'Ks9s']
];
function entry(key){
  const e=articleById.get('deep-five-'+key);
  assert.ok(e,key);
  return e;
}
const chart=(key,i)=>entry(key).lesson.sections[i].chart;
const rows=(key,i)=>chart(key,i).rows.map(([,v])=>v);

test('every replay starts with the opener or the 3bettor holding the stated cards in a heads-up decision',()=>{
  const used=new Set();
  for(const [key,first,holding] of firsts){
    const e=entry(key),l=e.lesson,c=lessonStudy(l).controls;
    assert.equal(e.chapter.route,'preflop');
    assert.equal(c.holding,holding);
    assert.equal(c.nodeIds[0],first);
    assert.equal(c.examples[0],handClass(holding));
    assert.equal(new Set(c.nodeIds).size,c.nodeIds.length);
    const md=articleText(e);
    for(const {chart:g} of l.sections){
      assert.ok(md.includes(g.label)&&md.includes(g.insight),key);
      if(Array.isArray(g.colors))assert.equal(g.rows.length,g.colors.length);
    }
    for(const [i,id] of c.nodeIds.entries()){
      const n=nodes[id];used.add(id);
      assert.ok(n.hands[c.examples[i]]?.reach>0,id+' '+c.examples[i]);
    }
  }
  for(const [i,id] of [...sb,...ip].entries()){
    const n=nodes[id],p=nodes[n.parent];
    assert.ok(used.has(id)&&used.has(n.parent),id);
    assert.equal(n.actor,i<5?'SB':i%2?'CO':'BTN');
    assert.equal(p.actor,i<5?['UTG','LJ','HJ','CO','BTN'][i]:'UTG+1');
    assert.equal(n.pot,[36,36,36,35.6,35.6,26.9,26.9,31.5,31.5][i]);
    assert.ok(n.line[0].endsWith(i<3?'R11-F-R23':i<5?'R10.5-F-R23.1':i<7?'R16.9':'R21'));
  }
});

test('a 40bb 5bet remains separate from a jam, especially when HJ opened',()=>{
  assert.deepEqual(rows('aces',0),[55.521,55.524,54.708,18.487,18.794,18.802]);
  assert.deepEqual(rows('aces',1),[61,81.59,65.5,64.5,30.5,42.5,69.5,94,94.5,100]);
  assert.deepEqual(chart('aces',1).colors,[...Array(5).fill('raise'),...Array(5).fill('jam')]);
  assert.deepEqual(rows('aces',2),[.86,3.06,1.11,5.16,.51,1.11]);
  assert.deepEqual(rows('aces',3),[20.73,38.12,20.61,38.07]);
  assert.deepEqual(rows('aces',4),[-.007,-.01,-.816,-.894,-.494]);
});

test('KQs and AQo compare postflop EV to a counterfactual free showdown, not an all-in call',()=>{
  assert.deepEqual(rows('king-queen',0),[-.011,-.007,.389]);
  assert.deepEqual(rows('king-queen',1),[38.53,32.6,31.61]);
  assert.deepEqual(rows('king-queen',2),[-.74,-.011,.037]);
  assert.deepEqual(rows('king-queen',4),[.389,-2.496,-.264,.225]);
  assert.deepEqual(rows('ace-queen',0),[.115,.112,-2.238,1.823,1.481,.634]);
  assert.deepEqual(rows('ace-queen',1),[6.42,5.04]);
  assert.deepEqual(rows('ace-queen',2),[2.25,1.935,.225,.45,1.98,2.295]);
  assert.deepEqual(rows('ace-queen',3),[.36,1.56,2.475,4.68]);
});

test('only jacks that previously 3bet can make the second raise, preserving the reversed 60bb CO margin',()=>{
  assert.deepEqual(rows('jacks',0),[1.74,2.04,2.85,2.55]);
  assert.deepEqual(rows('jacks',1),[53.79,64.12,0,0]);
  assert.deepEqual(rows('jacks',2),[-.003,.009,-2.448,-2.358]);
  assert.deepEqual(rows('jacks',3),[6,6,5.16,2.88,5.97,4.11,2.88,1.26]);
  assert.deepEqual(rows('jacks',4),[-1.208,-.003,-.004,-6.053,-2.448,-2.831]);
});

test('the suited kicker leaves a third suited AK, the offsuit one only two, after removing hero cards',()=>{
  assert.deepEqual(rows('ace-king',0),[69.17,63.1,4.42,2.59,83.5,95.5,99.5,99.5]);
  assert.deepEqual(rows('ace-king',1),[.001,0,-.002,-.013,.004,.002,.111,.133]);
  assert.deepEqual(rows('ace-king',2),[2.985,2.055,2,2.985,2.055,3]);
  assert.deepEqual(rows('ace-king',3),[5.97,4.11,4,2.985,2.055,2]);
});

test('the illustrative QQ+ and AKs call range only uses the part that did 4bet and splits ties',()=>{
  const n=nodes[nodes[ip[2]].parent];
  const i=n.actions.findIndex(a=>a.code==='R21');
  const expected=['JJ','AKo','AKs'].map(hero=>{
    let weight=0,won=0;
    for(const h of ['AA','KK','QQ','AKs']){
      const r=n.hands[h];
      const w=r.reach*r.freq[i]*available(hero,h)/classSize(h);
      weight+=w;
      won+=w*equity.matrix[classes.indexOf(hero)][classes.indexOf(h)]/10000;
    }
    return +(100*won/weight).toFixed(2);
  });
  assert.deepEqual(rows('ace-king',4),expected);
  assert.deepEqual(expected,[27.57,28.89,34.53]);
  assert.deepEqual(rows('ace-king',5),[58.44,59.88,56.97]);
});

test('AQs reach reflects the later decision rather than four times a rounded first frequency',()=>{
  assert.deepEqual(rows('suited',0),[10.5,23,76,67]);
  assert.deepEqual(rows('suited',1),[.424,.92,3.04,2.68]);
  assert.deepEqual(rows('suited',2),[3.016,3.204,2.923,3.218,.647,.912,.002,.406]);
  assert.deepEqual(rows('suited',3),[-1.515,-1.842,-3.701,-4.477]);
  assert.deepEqual(rows('suited',4),[1.817,1.4,.345]);
});

test('a 5bet has to outperform a profitable call and counts the previous 3bet only once',()=>{
  const folds=rows('jacks',5);
  assert.deepEqual(folds,[40.23,46.56,28.19,33.83]);
  for(const [i,f] of folds.entries()){
    const deep=i%2===1,called=(i<2?.35:.40)*(deep?202.5:122.5)-(deep?92:52.5);
    const jam=f/100*(deep?31.5:26.9)+(1-f/100)*called;
    assert.ok(Math.abs(jam-(deep?3.379:5.07))<.003);
  }
});

test('all 4bets enter the sample QQ+ AKs calling exercise, including small suited bluffs',()=>{
  const n=nodes[nodes[ip[2]].parent],i=n.actions.findIndex(a=>a.code==='R21');
  const limits=rows('ace-king',6);
  assert.deepEqual(limits,[51.8,64.49,61.81]);
  const hands=n.hands,raises=classes.filter(h=>hands[h]?.freq[i]>0);
  assert.equal(raises.length,27);
  for(const h of ['A7s','A8s','QTs','87s','77'])assert.ok(raises.includes(h));
  for(const [index,hero] of ['JJ','AKo','AKs'].entries()){
    let called=0,total=0;
    for(const h of raises){
      const x=hands[h],w=x.reach*handFrequency(h,x)[i]*available(hero,h)/classSize(h);
      if(['QQ','KK','AA','AKs'].includes(h))called+=w;
      total+=w;
    }
    assert.equal(limits[index],+(100*(1-called/total)).toFixed(2));
    assert.equal(limits[index]>rows('ace-king',5)[index],hero!=='JJ');
  }
});

test('count all weaker kickers and compare their shares after removal, before the flop',()=>{
  const compares=[
    ['king-queen',sb.slice(1,3),'KQs',/^K[J2-9T][so]$/,[1.011,1.365],[5.85,5.67]],
    ['ace-queen',sb.slice(3),'AQo',/^(KQ|Q[J2-9T])[so]$/,[2.235,5.07],[8.27,11.83]]
  ];
  for(const [key,ids,hero,pattern,weights,shares] of compares){
    assert.deepEqual(rows(key,5),shares);
    for(const [index,id] of ids.entries()){
      const p=nodes[nodes[id].parent],hands=p.hands;
      const i=p.actions.findIndex(a=>a.code===nodes[id].line[0].split('-').at(-1));
      let total=0,lower=0;
      for(const [h,x] of Object.entries(hands)){
        const w=x.reach*handFrequency(h,x)[i]*available(hero,h)/classSize(h);
        total+=w;
        if(pattern.test(h))lower+=w;
      }
      assert.equal(+lower.toFixed(3),weights[index]);
      assert.equal(+(100*lower/total).toFixed(2),shares[index]);
    }
  }
});

test('KTo and QTo have the same BTN 4bet weight but remove different folds and shoves',()=>{
  const n=nodes[nodes[sb[4]].parent],i=n.actions.findIndex(a=>a.code==='R23.1');
  for(const h of ['KTo','QTo']){
    const x=n.hands[h];
    assert.equal(+(x.reach*handFrequency(h,x)[i]).toFixed(3),1.68);
  }
  assert.deepEqual(rows('tens',0),[48.74,37.19,14.07,62.81,23.12,14.07]);
  assert.deepEqual(chart('tens',0).colors,['fold','call','raise','fold','call','raise']);
  assert.deepEqual(rows('tens',1),[7.611,2.676,10.15,9.943]);
  assert.deepEqual(rows('tens',2),[25.03,56.1,2.57,16.3,24.7,54.14,2.55,18.62]);
  assert.deepEqual(chart('tens',2).colors,['fold','call','raise','jam','fold','call','raise','jam']);
  assert.deepEqual(rows('tens',3),[44.63,41.86]);
  assert.deepEqual(rows('tens',4),[-.007,-.001,-.001,-.001]);
});

test('the BTN free-showdown counterexample prices both the 40bb raise and jam as folds by BTN',()=>{
  const n=nodes[sb[4]],p=nodes[n.parent];
  assert.equal(p.pot,14.8);
  assert.equal(n.pot-p.pot,20.8);
  assert.deepEqual(rows('seven-five',0),[22.41,0,0,0]);
  assert.deepEqual(rows('seven-five',1),[26.74,27.9]);
  assert.deepEqual(rows('seven-five',2),[35.43,43.41]);
  assert.deepEqual(rows('seven-five',3),[-2.209,.342]);
  assert.deepEqual(rows('seven-five',4),[.006,.003,-.792,-.179]);
  const hands=n.hands;
  assert.deepEqual(classes.filter((h,i)=>n.mass[i]&&!hands[h]),[]);
  for(const [j,hero] of ['75s','A5o'].entries()){
    let total=0,won=0;
    for(const [h,x] of Object.entries(hands)){
      const weight=x.reach*available(hero,h)/classSize(h);
      const eq=equity.matrix[classes.indexOf(hero)][classes.indexOf(h)]/10000;
      for(const [i,f] of handFrequency(h,x).entries()){
        const code=n.actions[i].code;
        total+=weight*f;
        won+=weight*f*(code==='F'?14.8:code==='C'?48.2*eq-20.8:-20.8);
      }
    }
    assert.equal(+(won/total).toFixed(3),rows('seven-five',3)[j]);
  }
});

test('UTG+1 K9s loses its small 4bet at 100bb even as AKo shifts from jam to calling',()=>{
  for(const id of [...sb.slice(1),...ip]){
    const n=nodes[nodes[id].parent],hands=n.hands;
    assert.deepEqual(classes.filter((h,i)=>n.mass[i]&&!hands[h]),[],id);
  }
  assert.deepEqual(rows('king-nine',0),[24,33.5,0,0]);
  assert.deepEqual(rows('king-nine',1),[0,-.002,-.095,-.03]);
  assert.deepEqual(rows('king-nine',2),[1.332,1.926,3.699,3.726,2.988,3.294,.171,.099]);
  assert.deepEqual(rows('king-nine',3),[0,0,1.743,1.905]);
  assert.deepEqual(rows('king-nine',4),[29.5,18,17.5,15.5,9,14.5,4.48,11.94]);
});


test('the 4bet questions finish on observed response hands, distinct from the stipulated QQ+ exercise',()=>{
  for(const [slug,id,h,mix,ev] of [
    ['aces','deep5-d100-HJ-SB-R40','J9s',[0,1,0],.302],
    ['aces','deep5-d100-HJ-SB-RAI','J9s',[1,0],-14.855],
    ['ace-queen','deep5-d100-BTN-SB-RAI','A9o',[1,0],-9.364],
    ['jacks','deep5-d60-UTG+1-CO-RAI','AQo',[1,0],-7.032],
    ['jacks','deep5-d100-UTG+1-CO-RAI','AQo',[1,0],-27.27],
  ]){
    const {lesson}=entry(slug);
    const {nodeIds,examples}=lessonStudy(lesson).controls;
    assert.equal(examples[nodeIds.indexOf(id)],h,id);
    const row=nodes[id].hands[h];
    assert.deepEqual(row.freq,mix);
    assert.equal(+(row.ev[1]-row.ev[0]).toFixed(3),ev);
    assert.ok(articleText(entry(slug)).includes(Math.abs(ev)+'bb'));
  }
});
