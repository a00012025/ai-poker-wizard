import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {equityPath} from './study/equity-lines.js';
import {studyText} from './study/documents.js';
import {jointDeal} from './study/deal-mass.js';
import {pairedView,handEffect,gridSlot} from './study/deal-projection.js';

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
const id='f80-lj-sb-Ad6s2h-9c-X';
const sparse='c30-SB-Ad6s2h9c-X';

test('the same two physical aces keep their equity while their width changes after both ranges meet',()=>{
  const before=pairedView(id,'solo');
  const after=pairedView(id,'joint');
  assert.deepEqual(after.map(r=>r.pos),['LJ','SB']);
  close(before[0].equity+before[1].equity,108.37059,.0001);
  close(after[0].equity+after[1].equity,100,.0001);
  for(const [mode,players] of [['solo',before],['joint',after]]){
    for(const {list,equity} of players){
      let x=0,min=0,eq=0;
      for(const v of list){
        assert.ok(v.eq>=min&&v.eq<=100);
        min=v.eq;
        close(v.x,x+v.p/2);
        x+=v.p;
        eq+=v.eq*v.p;
      }
      close(x,1);
      close(eq,equity,.00002);
    }
    const a=players[0].list.find(v=>v.combo==='AsAc');
    close(a.p,mode==='solo'?.02684249:.0175578);
    close(a.eq,99.9209702);
  }
});

test('block both cards only once and compare their frequency with a different hand in this range',()=>{
  const cards=jointDeal(id);
  const aces=handEffect(cards,0,'AA','AsAc');
  close(aces.other,4.279147,.000001);
  close(aces.remaining,2.277814,.000001);
  close(aces.weight,.02684249);
  close(aces.p,.0175578);
  close(handEffect(cards,0,'AA').p,.052703,.000001);
  const kings=handEffect(cards,0,'KK','KsKc');
  close(kings.remaining,4.277104,.000001);
  assert.ok(kings.p>kings.weight);
  assert.equal(handEffect(cards,0,'AA','KsKc'),null);
  assert.equal(handEffect(cards,0,'72o'),null);
});

test('draw every card in its hand class without stacking identical dots or just retaining the displayed five-thousandths',()=>{
  const [,sb]=pairedView(sparse,'deal');
  assert.equal(sb.list.length,558);
  const marks=new Set();
  for(const {key,combo} of sb.list){
    const {row,column,x,y}=gridSlot(key,combo);
    assert.ok(row>=0&&row<13&&column>=0&&column<13);
    assert.ok(x>column&&x<column+1&&y>row&&y<row+1);
    assert.equal(Math.sign(column-row),key.endsWith('s')?1:key.endsWith('o')?-1:0);
    marks.add(x+'/'+y);
  }
  assert.equal(marks.size,sb.list.length);
  close(sb.list.find(p=>p.combo==='4c3c').w,.03569760258);
});

test('only a physically legal holding can be linked and read with its matching equity model',()=>{
  for(const mode of ['deal','solo','joint']){
    const path='equity/'+id+'/AA/80/'+mode+'/0/AsAc';
    assert.equal(equityPath(id,'AA',80,mode,0,'AsAc'),path);
    const text=studyText('/study/'+path);
    for(const v of ['108.37%','50.42%','49.58%','2.684%','1.756%','A♠️A☘️'])assert.ok(text.includes(v),v);
    assert.doesNotMatch(text,/undefined|NaN|Infinity|9c-X[^\s]* ·/);
    assert.equal(equityPath(id,'KK',80,mode,0,'AsAc'),null);
    assert.equal(equityPath(id,'AA',80,mode,0,'AdAc'),null);
  }
  assert.equal(equityPath(id,'AA',80,'unavailable',0,'AsAc'),null);
  const thin='c30-BB3-Ad6s2h-XB';
  assert.ok(equityPath(thin,'ATs',80,'joint',1,'AcTc'));
  const doc=studyText('/study/equity/'+sparse+'/43s/80/joint/1/4c3c');
  assert.match(doc,/21\.82%/);
  assert.match(doc,/0\.0357%/);
});

test('the pairing chapter opens on the hand the author explains and links out to that same seat',async()=>{
  const {library,tracks}=await import('./study/catalog.js');
  const {lessonEquity}=await import('./study/equity-lines.js');
  const cards=library.filter(l=>l.dealStudy);
  const c=tracks.find(t=>t.list[0]?.id==='deal-total');
  assert.equal(c?.list.length,6);
  assert.ok(c.list.every(lesson=>cards.includes(lesson)));
  for(const l of cards){
    const [id,key,cut,mode,side,combo,price]=lessonEquity(l);
    assert.equal(mode,'deal');
    assert.equal(id,l.dealStudy.id);
    assert.equal(combo,l.dealStudy.combo);
    assert.equal(price,l.replyStudy?.id,l.id);
    const link=equityPath(id,key,cut,mode,side,combo,price);
    assert.ok(link&&studyText('/study/lesson/'+exampleId(l.id)).includes('/'+link+')'),l.id);
  }
});
