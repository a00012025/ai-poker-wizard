import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,routeByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {lessons} from './study/course/icm/index.js';

const chapter=chapters.find(c=>c.key==='3');
const units=new Set(chapter.units.map(u=>u.list[0].id));
const sourceIds=[...chapter.list,...routeByKey.get('icm').topics.flatMap(t=>t.list)].map(l=>l.id);
const ranges=l=>l.sections?.flatMap(s=>s.range?[s.range]:[])??[];
const compares=(...ids)=>lessons.find(l=>ranges(l).some(r=>ids.every(id=>r.ids.includes(id))));

test('ICM preserves all source articles once and keeps the seven decision units',()=>{
  const ids=lessons.flatMap(l=>[...l.additional?[]:[l.id],...l.sources]);
  assert.deepEqual(ids.sort(),sourceIds.slice().sort());
  assert.deepEqual(new Set(lessons.filter(l=>l.id===l.unit).map(l=>l.id)),units);
  for(const lesson of lessons)assert.ok(units.has(lesson.unit),lesson.id);
});

test('ICM article figures identify available hands and comparable alternatives',()=>{
  for(const l of lessons.filter(l=>!l.pilot)){
    for(const id of l.nodeIds)assert.ok(nodes[id],l.id+" "+id);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus],l.id);
    for(const s of l.sections){
      const {chart,comparison,paragraphs,range}=s;
      for(const f of [range,chart,comparison].filter(Boolean))assert.ok(paragraphs[f.after??0],l.id+' '+s.title);
      if(range){
        assert.equal(range.ids.length,new Set(range.labels).size,l.id);
        assert.equal(range.ids.length,range.labels.length,l.id);
        for(const id of range.ids){
          const n=nodes[id];
          assert.equal(n.street,'preflop',id);
          assert.ok(n.hands[range.hand]||n.grid?.length===169,l.id+' '+id+' '+range.hand);
        }
      }
      for(const [,value] of chart?.rows??[])assert.ok(Number.isFinite(value),l.id);
      for(const [,cells] of comparison?.rows??[]){
        assert.equal(cells.length+1,comparison.columns.length,l.id);
        assert.ok(cells.every(Number.isFinite),l.id);
      }
    }
  }
});

test('same stage, two equal stack depths separate first-in jams and actual BB aggression after 2bb',()=>{
  const l=compares('t3316-BTN','t3295-BTN');
  assert.ok(l);
  assert.ok(ranges(l).some(r=>r.ids.includes('t3316-BB-BTN')&&r.ids.includes('t3295-BB-BTN')));
  const line=l.sections.flatMap(s=>s.comparison?.rows??[]).find(([_,v])=>v[0]===nodes['t3316-BTN'].actions[1].freq);
  assert.ok(line);
  assert.equal(line[1][1],nodes['t3295-BTN'].actions[1].freq);
});

test('P7 compares the same 4bb BB facing a 2bb BTN open instead of an open jam',()=>{
  const l=compares('as20-BB-open','ai20-BB-open');
  assert.ok(l);
  assert.equal(l.focus,'QJo');
  const table=l.sections.find(s=>s.comparison?.rows.some(([name])=>name==='QJo'))?.comparison;
  assert.ok(table);
  const jam=table.rows.find(([name])=>name==='QJo')[1];
  assert.deepEqual(jam,[1,0]);
});

test('the 15bb lesson compares the BB facing a covering raise and the separate 2bb response',()=>{
  const l=lessons.find(l=>l.id==='core-icm-short-rfi');
  const ids=new Set(ranges(l).flatMap(r=>r.ids));
  for(const stage of ['t11588','t11601']){
    assert.ok(ids.has(stage+'-BB-CO'));
    assert.ok(ids.has(stage+'-BB-CO-jam'));
  }
});

test('the covered blinds comparison separates a 2bb BTN open from the 14.9bb raise before 15bb',()=>{
  const l=lessons.find(l=>l.id==='approach-short-btn');
  const chart=l.sections.find(s=>s.range?.hand==='AKo').comparison;
  assert.ok(chart);
  const rate=hand=>chart.rows.find(([h])=>h===hand)[1];
  assert.deepEqual(rate('AKo'),[.0043,.2358,.7525,1,1]);
  assert.deepEqual(rate('A2s'),[0,0,0,0,0]);
});

test('ICM extension headings start each reading group at an existing article',async()=>{
  const {groups}=await import('./study/course/icm/groups.js');
  const ids=new Set(lessons.filter(l=>l.id!==l.unit).map(l=>l.id));
  for(const key of Object.keys(groups))assert.ok(ids.has(key),key);
  for(const unit of units){
    const advanced=lessons.filter(l=>l.unit===unit && l.id!==unit);
    if(advanced.some(l=>l.id in groups))assert.ok(groups[advanced[0].id],unit);
  }
});

test('the 200-player depth comparison follows the boundary at LJ and CO and distinguishes a limp from an open jam',()=>{
  const l=lessons.find(l=>l.id==='opening-stage-bubble-jack');
  const ids=new Set(ranges(l).flatMap(r=>r.ids));
  for(const key of ['UTG','UTG+1','LJ','HJ','CO','SB']){
    assert.ok(ids.has('t3295-'+key),key);
  }
  for(const level of ['t3316','t3295'])assert.ok(ids.has(level+'-SB'));
  const back=lessons.find(l=>l.id==='opening-stage-bubble-twin');
  assert.ok(ranges(back).some(r=>['t3295-BB-BTN','t3295-BB-BTN-jam'].every(id=>r.ids.includes(id))));
  assert.equal(nodes['t3316-LJ'].hands['55'].freq[1],1);
  assert.equal(nodes['t3295-LJ'].hands['55'].freq[0],1);
  assert.equal(nodes['t3295-CO'].hands['55'].freq[2],.6319);
});

test('after BB pushes 15bb the reader can inspect the exact CO that chose 2bb at both stages',()=>{
  const l=lessons.find(l=>l.id==='core-icm-short-rfi');
  const ids=['fu-11588-CO-BB-R15','fu-11601-CO-BB-R15'];
  assert.ok(ranges(l).some(r=>ids.every(id=>r.ids.includes(id))));
  assert.deepEqual(ids.map(id=>nodes[id].hands.A8o.freq[1]),[.273,0]);
  assert.deepEqual(ids.map(id=>nodes[id].hands.A9o.freq[1]),[1,.9456]);
});

test('holding BTN at 12bb changes both opponents, including the chance to fold K5s after a 2bb open',()=>{
  const l=lessons.find(l=>l.id==='bubble-button-swap');
  const ids=new Set(ranges(l).flatMap(r=>r.ids));
  for(const name of ['ai20-SB-open','ai20-SB-jam','ai20-BB-open','ai20-BB-jam',
    'br-t11618-BTN-R2','br-t11618-BTN-R12','bub-11618-BTN-BB-R2','bub-11618-BTN-BB-R12']){
    assert.ok(ids.has(name),name);
  }
  const small='br-t11618-BTN-R2-F-R4p5',push='br-t11618-BTN-R2-F-R12';
  assert.ok(ids.has(small)&&ids.has(push));
  for(const id of [small,push]){
    assert.equal(nodes[id].parent,'bub-11618-BTN-BB-R2');
    assert.ok(nodes[id].hands.K5s.freq[0]>.998);
  }
});

test('BTN 20bb 拿 AKo，先分清 CO 直接推的 KQo 和開到 2bb 才可能再推的 KQo',()=>{
  const l=compares('cold-8026-CO-BTN','od-11588-CO-BTN','cold-11601-CO-BTN');
  const before=l.sections.find(s=>s.range?.ids.includes('s17636-CO'));
  assert.ok(before?.comparison);
  const ids=before.range.ids;
  assert.deepEqual(ids,['s17636-CO','t9572-CO','t9524-CO','t11588-CO','t11601-CO']);
  const row=h=>before.comparison.rows.find(([hand])=>hand===h)[1];
  for(const h of ['AJo','KQo','QJo']){
    const expected=ids.map(id=>{
      const n=nodes[id];
      assert.equal(n.actor,'CO');
      assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
      return n.hands[h].freq[n.actions.findIndex(a=>a.code==='R2')];
    });
    assert.deepEqual(row(h),expected);
  }
  assert.deepEqual(row('AJo'),[0,.9999,1,1,1]);
  assert.equal(row('KQo')[3],0);
  assert.ok(row('KQo')[4]>.91&&row('QJo')[4]<.004);
  const button=l.sections.find(s=>s.range?.ids.includes('od-11588-CO-BTN'));
  const rates=h=>button.comparison.rows.find(([hand])=>hand===h)[1];
  for(const h of ['QQ','AKo','88']){
    const expected=button.range.ids.map((id,i)=>{
      const n=nodes[id];
      assert.equal(n.parent,ids[i]);
      return n.hands[h].freq[n.actions.findIndex(a=>a.code==='R4.5')];
    });
    assert.deepEqual(rates(h),expected);
  }
  const {hands,actions}=nodes['cold-11601-CO-BTN'];
  const diff=h=>hands[h].ev[actions.findIndex(a=>a.code==='R4.5')]-hands[h].ev[actions.findIndex(a=>a.code==='R20')];
  assert.ok(Math.abs(diff('AKo'))<.002&&diff('88')<-.047);
});

test('CO 推回 20bb 的組數先扣除 BTN 的 AKo，也要扣除直接 open jam 的那部分',async()=>{
  const {versus}=await import('./study/content/core/defence-ranges.js');
  const ids=['cold-8026-cold-CO','fu-9572-cold-CO','fu-9524-cold-CO','fu-11588-cold-CO','cold-11601-cold-CO'];
  const s=compares(...ids)?.sections.find(s=>s.range?.ids.includes(ids[0])&&s.range?.ids.includes(ids[4]));
  assert.ok(s?.comparison);
  assert.equal(s.comparison.unit,'組');
  assert.deepEqual(s.range.ids,ids);
  const replies=ids.map(id=>versus(id,'AKo','R20'));
  const counts=h=>s.comparison.rows.find(([hand])=>hand===h)[1];
  for(const h of ['QQ','AKo','AJo','KQo']){
    const expected=replies.map(r=>r.kept.filter(x=>x.name===h).reduce((sum,x)=>sum+x.w,0));
    counts(h).forEach((x,i)=>assert.ok(Math.abs(x-expected[i])<1e-6,h+' '+ids[i]));
  }
  assert.equal(counts('KQo')[3],0);
  assert.equal(+counts('KQo')[4].toFixed(2),4.98);
  assert.ok(counts('QQ')[4]>0&&counts('QQ')[4]<.03);
  const {comparisonFigure,comparisonText}=await import('./study/lesson-comparison.js');
  const html=comparisonFigure(s.comparison),md=comparisonText(s.comparison);
  assert.match(html,/QQ<\/th>.*&lt;0\.1 組<\/td><\/tr>/);
  assert.match(md,/\| QQ .*\| ＜0\.1 組 \|/);
  assert.match(md,/\| KQo \| 0\.0 組 \|/);
  assert.deepEqual(replies.map(r=>+(100*r.eq).toFixed(1)),[52.8,57.6,59.1,62.5,63.6]);
});

test('BTN 直接推 20bb 之後核對 CO 實際的跟注，不沿用面對 4.5bb 的反推範圍',async()=>{
  const {versus}=await import('./study/content/core/defence-ranges.js');
  const ids=['8026','9572','9524','11588','11601'].map(key=>'course-invite-'+key+'-CO');
  const l=compares('cold-8026-CO-BTN','cold-11601-CO-BTN');
  const s=l.sections.find(part=>part.range?.ids.includes(ids[4]));
  assert.deepEqual(s?.range?.ids,ids);
  assert.equal(s.comparison.unit,'組');
  const small=l.sections.find(part=>part.range?.ids.includes('fu-9524-cold-CO'));
  const buttons=l.sections.find(part=>part.range?.ids.includes('od-9524-CO-BTN'));
  ids.forEach((id,i)=>{
    const n=nodes[id],btn=nodes[buttons.range.ids[i]],other=nodes[small.range.ids[i]];
    assert.equal(n.actor,'CO');
    assert.equal(n.parent,buttons.range.ids[i]);
    assert.deepEqual(n.stacks,other.stacks);
    assert.equal(n.gametype,other.gametype);
    assert.equal(n.line[0],btn.line[0]+'-'+btn.actions.find(a=>a.jam).code+'-F-F');
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    const branch=versus(id,'88','C');
    if(i===4){
      const folded=versus(id,'88','F');
      const mass=(group,h)=>group.kept.find(row=>row.name===h)?.w??0;
      const counter=versus(small.range.ids[i],'88','R20');
      assert.equal(+mass(folded,'KQo').toFixed(2),10.93);
      assert.equal(mass(branch,'KQo'),0);
      assert.equal(+mass(branch,'AJo').toFixed(2),12);
      assert.equal(+mass(branch,'77').toFixed(2),5.57);
      assert.equal(+mass(branch,'66').toFixed(2),.01);
      assert.equal(+mass(counter,'66').toFixed(2),5.93);
      assert.equal(+(branch.eq*100).toFixed(1),43.3);
      assert.equal(+(counter.eq*100).toFixed(1),57.4);
      const [,,smallEV,jamEV]=btn.hands['88'].ev;
      assert.equal(+(jamEV-smallEV).toFixed(4),.0476);
    }
    for(const hand of ['AQo','AJo','ATo','KQo','KJs','77','66']){
      const expected=branch.kept.filter(x=>x.name===hand).reduce((total,x)=>total+x.w,0);
      const values=s.comparison.rows.find(([h])=>h===hand)[1];
      assert.ok(Math.abs(values[i]-expected)<1e-6,id+' '+hand);
    }
  });
});
