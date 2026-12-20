import test from 'node:test';
import assert from 'node:assert/strict';
import {jamSpots,selectJam,jamScenario,jamPath,readJam,jamHands} from './study/jam-pressure.js';
import {studyText} from './study/documents.js';
import {classes} from './study/hand-classes.js';

const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b);
const sample=['jam','30','CO','BTN','AJo'];
const scene=(...x)=>readJam([...sample,...x]);
test('30bb, BTN pressure on AJo comes from two groups, with 88 and 99 near the price',()=>{
  const s=scene();
  assert.equal(s.path,sample.join('/'));
  close(s.call,27.9);close(s.price,.4464);close(s.pot,62.5);
  close(s.delta,-.005);close(s.hold,.2);close(s.jam,.029527);
  close(s.base.eq,.4471709743,1e-8);
  assert.equal(s.precise,true);
  const hand=name=>s.rows.find(r=>r.name===name);
  close(hand('AQo').w,7.56);close(hand('AKo').w,5.445);
  close(hand('QTs').w,3.08);close(hand('JTs').w,3);
  close(hand('KJs').w,1.65);assert.equal(hand('QJs'),undefined);
  assert.ok(hand('99').edge<0&&hand('88').edge>0);
  close(s.rows.reduce((t,r)=>t+r.impact,0),s.base.ev);
  const noTop=scene('omit','AKo+AQo'),noBottom=scene('omit','KJs+JTs');
  close(noTop.after.eq,.5673,.00006);close(noBottom.after.eq,.4088,.00006);
  assert.equal(noTop.delta,s.delta);assert.equal(noBottom.price,s.price);
  const split=scene('half','AKo+AQo');
  close(split.after.mass,(s.base.mass+noTop.after.mass)/2);
  assert.ok(split.after.eq>split.base.eq&&split.after.eq<noTop.after.eq);
  assert.equal(readJam(split.path.split('/')).after.eq,split.after.eq);
  assert.equal(scene().base.mass,s.base.mass,'a second visit starts with the original range');
});
test('moving to SB changes dead money, blockers and solver EV, not just the heading',()=>{
  const sb=readJam(['jam','30','CO','SB','AJo']);
  close(sb.price,.45);close(sb.delta,2.127);close(sb.hold,1);
  close(sb.base.eq,.4635061,1e-6);
  assert.ok(sb.base.ev<.9&&sb.base.ev>.8);
  assert.ok(sb.rows.some(r=>r.name==='QJs'));
  assert.ok(!sb.rows.some(r=>r.name==='KJs'));
  const thin=readJam(['jam','35','CO','BTN','AJo']);
  assert.ok(thin.rare);
  assert.ok(!sb.rare);
});
test('every legal pair uses its own initial price and only hands with positive opening reach',()=>{
  assert.equal(jamSpots.length,301);
  assert.equal(new Set(jamSpots.map(t=>t.reply)).size,jamSpots.length);
  for(const link of jamSpots){
    const hands=jamHands(link);
    assert.ok(hands.length);
    const s=jamScenario(link,hands[0]);
    const {depth,opener,seat}=link;
    const dead=2.5-(opener==='SB'?.5:0)-(seat==='BB'?1:seat==='SB'?.5:0);
    close(s.pot,2*depth+dead);
    assert.ok(s.base.mass>0&&s.base.eq>0&&s.base.eq<1);
    assert.equal(readJam(s.path.split('/')).link.reply,link.reply);
    assert.ok(s.rows.every(r=>r.w>0&&Number.isFinite(r.impact)));
    assert.equal(selectJam(depth,opener,seat),link);
    const unavailable=classes.find(h=>!hands.includes(h));
    if(unavailable)assert.equal(jamPath(link,unavailable),null);
  }
});
test('rejecting invalid or empty counterfactuals never silently swaps a seat or an action',()=>{
  for(const parts of [
    ['jam','030','CO','BTN','AJo'],['jam','30','CO','UTG','AJo'],
    ['jam','30','CO','SB','22x'],['jam','80','CO','BTN','AA'],
    [...sample,'omit','QJs'],[...sample,'omit','JTs+JTs'],[...sample,'omit','AJo/../QJs'],
    [...sample,'omit',scene().rows.map(r=>r.name).join('+')],
    [...sample,'third','AKo'],[...sample,'omit'],[...sample,'omit','JTs','extra'],
  ])assert.equal(readJam(parts),null,parts.join('/'));
});
test('the public text supplies both independent estimates, price and direct solver response',()=>{
  const md=studyText('/study/jam/30/CO/BTN/AJo/omit/KJs+JTs');
  for(const number of ['44.64%','44.72%','40.88%','-0.005','7.56','1.65','3.00'])assert.ok(md?.includes(number),number);
  assert.match(md,/KJs.*JTs|JTs.*KJs/s);
  assert.match(md,/25 萬|250,000/);assert.doesNotMatch(md,/F-F-F|RAI/);
  assert.match(studyText('/study/jam/35/CO/BTN/AJo'),/極少|極低|低頻/);
  assert.equal(studyText('/study/jam/30/CO/BTN/AJo/omit/QJs'),null);
});

test('a positive fraction of a combo is kept distinct from a removed hand in the lab and its text',async ()=>{
  const {combosText}=await import('./study/jam-text.js');
  assert.equal(combosText(.003),'不到 0.01');
  assert.equal(combosText(0),'0.00');
  assert.equal(combosText(.0451),'0.05');
});

test('the original all-in decision stays authoritative when the two-seat estimate crosses the price',()=>{
  for(const [line,solver,expected,trial] of [
    ['BTN/33','-0.630bb','43.63%','+0.794bb'],
    ['BTN/33/omit/AKo','-0.630bb','43.63%','+0.794bb'],
    ['SB/ATo','+0.357bb','45.58%','-0.660bb'],
  ]){
    const md=studyText('/study/jam/30/CO/'+line);
    const explanation=md.split('\n').find(p=>p.includes('方向相反'));
    assert.ok(explanation&&[solver,expected,trial].every(v=>explanation.includes(v)),line);
    assert.match(explanation,/以原解為準/);
  }
  assert.doesNotMatch(studyText('/study/jam/30/CO/BTN/AA/omit/AKo'),/方向相反/);
  assert.match(studyText('/study/jam/30/CO/BTN/AJo'),/44\.63%/);
});
