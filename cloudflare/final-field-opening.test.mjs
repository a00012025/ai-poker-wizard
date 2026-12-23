import assert from 'node:assert/strict';
import test from 'node:test';
import {strategyTables,finalCoverage,strategyText,comparison,matchedDecision,selection} from './study/strategy-panel.js';
import {finalTables} from './study/pressure.js';
import {finalIndex} from './study/final-match.js';
import {openingStudies,finalOpeningText} from './study/final-opening.js';
import nodes from './study/data.js';

const tables=strategyTables();
const table=id=>tables.find(t=>t.id==='t'+id);

test('a 10bb raise stays distinct when Q5s swaps a small raise for a 15bb shove',()=>{
  const md=strategyText('strategy/t18776/5/7/BTN/Q5s/jam'.split('/'));
  assert.match(md,/加到 10bb \| — \| — \| 0\.94%/);
  assert.match(md,/全下 15bb \| [^|]+ \| 0\.01% \| 93\.67%/);
  assert.match(md,/全範圍[^\n]*24\.27%[^\n]*25\.3%/);
  assert.match(md,/Q5s[^\n]*93\.66 個百分點/);
  assert.match(md,/Q5s[^\n]*2bb[^\n]*全下/);
  assert.match(md,/200 人賽，Q5s[^\n]*非全下加注 6\.33%[^\n]*全下 93\.67%/);
  assert.match(md,/千人賽，全範圍[^\n]*蓋牌 59\.85%[^\n]*全下 24\.27%/);
  const html=comparison(table(18776),5,7,true,{spot:'BTN',hand:'Q5s',metric:'jam'});
  assert.match(html,/class="risk-key"[^\n]*蓋牌[^\n]*非全下加注[^\n]*全下/);
  assert.match(html,/aria-label="200 人賽，Q5s[^"]*非全下加注 6\.33%[^"]*全下 93\.67%/);
  assert.doesNotMatch(strategyText('strategy/t17658/6/0/SB-UTG/A5s/call'.split('/')),/ft-19254/);
  assert.doesNotMatch(strategyText('strategy/t17658/6/7/SB/A5s/call/timeline'.split('/')),/ft-19254/);
});

test('all seven ICM opening seats are visible even without an identical ChipEV control',()=>{
  const t=table(1053);
  const counts=finalCoverage(t);
  assert.equal(counts.openings,7);
  assert.equal(counts.open,0);
  assert.equal(counts.fields,0);
  assert.ok(finalTables(tables,1000,'all','lines').includes(t));
  for(const filter of ['open','fields'])assert.ok(!finalTables(tables,1000,'all',filter).includes(t));
});

test('a saved BB response opens the matching price in the field panel and shared article',()=>{
  const t=table(18776);
  const state=selection(t,7,5);
  assert.equal(state.spot,'BB-BTN');
  const html=comparison(t,7,5,true,state);
  const md=strategyText('strategy/t18776/7/5/BB-BTN/all/raise'.split('/'));
  for(const text of [html,md]){
    assert.match(text,/ft-18776-BTN-BB-R2\b/);
    assert.doesNotMatch(text,/BB[^\n]*BTN[^\n]*尚未收錄/);
  }
});

test('where no BB reply is present, keep the selected opener and warn that only first-in is available',()=>{
  const t=table(17521);
  const state=selection(t,7,5);
  assert.equal(state.spot,'BTN');
  const html=comparison(t,7,5,true,state);
  const md=strategyText('strategy/t17521/7/5/BTN/all/raise'.split('/'));
  for(const text of [html,md])assert.match(text,/BB[^\n]*BTN[^\n]*尚未收錄/);
});

test('a full range and hand that never jam must not imply a rounding change or a legal UTG limp',()=>{
  const text=metric=>strategyText(('strategy/t17658/0/7/UTG/A4s/'+metric).split('/')).split('## 比較兩場')[1];
  assert.match(text('jam'),/A4s[^\n]*兩場都沒有全下/);
  assert.doesNotMatch(text('call'),/補盲|多 0 個|少 0 個/);
  assert.match(text('call'),/沒有跟注這個選項/);
});

test('the pressure pair for an opening follows the named actor when the matrix has an unavailable reply selected',()=>{
  const md=strategyText('strategy/t1053/7/5/CO/all/raise'.split('/'));
  assert.match(md,/壓力方向為 CO → BTN/);
  const opponent=table(1053).rp[4*8+5];
  const row=md.split('\n').find(s=>s.includes('/spot/t1053-CO.md'));
  assert.equal(+row.split('|')[6].trim(),+(100*opponent).toFixed(3));
});

test('matched fields select only common openings and never borrow a response, a different order or an illegal limp',()=>{
  for(const field of [200,1000]){
    const matched=finalTables(tables,field,'all','fields');
    assert.ok(matched.length>=2);
    for(const t of matched){
      const other=tables.find(p=>p.stage==='FT'&&p.remaining===8&&p.field!==t.field&&p.stacks.join()===t.stacks.join());
      assert.ok(other,t.id);
      assert.equal(finalCoverage(t).fields,7);
      assert.equal(matchedDecision(t,5,7,'fields','BB-BTN'),'BTN');
      assert.equal(matchedDecision(t,7,5,'fields','BB-BTN'),'BTN');
    }
  }
  const a=table(17468),b=table(18776);
  const hero=a.lines.BTN,peer=b.lines.BTN;
  const candidate=nodes[peer];
  const route=(table,entry)=>finalIndex([a,table],{[hero]:nodes[hero],[peer]:entry}).match(a,'BTN');
  assert.equal(route(b,candidate).peer.id,peer);
  const [study]=openingStudies(a,route(b,candidate),7,{spot:'BTN',hand:'',metric:'jam'});
  assert.deepEqual(study.ids,[hero,peer]);
  const fields=finalOpeningText(study.read());
  assert.doesNotMatch(fields,/ChipEV|PKO/);
  assert.match(fields,/全下 15bb \| 24\.27% \| 25\.3% \|/);
  for(const [t,n] of [
    [{...b,field:1000},candidate],
    [{...b,remaining:16},candidate],
    [{...b,stacks:b.stacks.with(6,14)},candidate],
    [b,{...candidate,positions:candidate.positions.toReversed()}],
    [b,{...candidate,actions:[...candidate.actions,{code:'C',freq:0}]}],
    [b,{...candidate,actor:'SB'}]
  ])assert.equal(route(t,n)?.peer,undefined);
});

test('15bb BTN and 30bb SB show the same field pair from either table, with real prices, exact seat RP and full-range reference',()=>{
  for(const [short,large,chip,actor,h] of [[18776,17468,'f8048','BTN',5],[19254,17658,'f7979','SB',6]]){
    const ids=[chip+'-'+actor,table(large).lines[actor],table(short).lines[actor]];
    for(const from of [short,large]){
      const state={spot:actor,hand:'A5s',metric:'jam'};
      const md=strategyText(['strategy','t'+from,String(h),'7',actor,'A5s','jam']);
      const html=comparison(table(from),h,7,true,state);
      assert.ok(html.includes('data-panel="opening-fields"'));
      for(const id of ids){
        assert.ok(html.includes('href="/study/spot/'+id+'/A5s"'));
        assert.ok(md.includes('/study/spot/'+id+'/A5s.md'));
      }
      const prices=ids.map(id=>{
        const n=nodes[id];
        return +(n.hands.A5s.freq[n.actions.findIndex(a=>a.jam)]*100).toFixed(2)+'%';
      });
      assert.ok(md.includes('全下 '+table(from).stacks[0]+'bb | '+prices.join(' | ')),prices.join());
      for(const text of [md,html.replace(/<[^>]+>/g,'')]){
        assert.match(text,/13\.13.*13\.74/);
        assert.doesNotMatch(text,/PKO|F-F-/);
      }
    }
  }
});
