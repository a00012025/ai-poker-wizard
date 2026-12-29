import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,exampleId} from './study/course/library.js';
import {studyText} from './study/documents.js';
import {readerData} from './study/reader.js';
import {topics} from './study/content/preflop/index.js';

test('editorial fold wording does not replace the last character of unrelated verbs',()=>{
  for(const {summary,list} of topics){
    for(const text of [summary,...list.map(l=>l.intro)])if(text)assert.doesNotMatch(text,/掩棄牌|涵棄牌|覆棄牌/);
  }
});

test('an embedded matchup and the report copied from the lesson show the same non-default metric',t=>{
  const l=articleById.get(exampleId('bvb-trips')).lesson,initial=l.matchup;
  t.after(()=>{l.matchup=initial});
  l.matchup={...initial,metric:'eq'};
  const {matchup}=readerData(l).lesson;
  assert.equal(matchup.metric,'eq');
  const path='/study/report/30/SRP/SB/BB/oop/trips/eq';
  const report=studyText(path);
  assert.ok(report.includes(path+')'));
  assert.ok(studyText('/study/lesson/'+l.id).includes(report));
});

test('all public lessons keep their unique URLs, charts and original evidence links in the reading version',()=>{
  const index=studyText('/study');
  const guides=new Map();
  for(const [id,{lesson,parent}] of articleById){
    assert.equal(lesson.id,id);
    const path='/study/lesson/'+id;
    if(parent){
      assert.ok(guides.get(parent.id)?.includes(path+'.md)'),path);
      assert.ok(!index.includes(path+'.md)'),path);
    }else assert.ok(index.includes(path+'.md)'),path);
    const doc=studyText(path);
    if(!parent)guides.set(id,doc);
    assert.doesNotMatch(doc,/第一個說話|BvB BvB|EV EV|BTN BTN|CO CO|接不跟注|都每次都跟注|小開|開小注|等碼|(?<!直)接推|直跟注全下|卡順順|開池池|開池範圍範圍|泡沫係數|泡沫因子|哪[個種]錯誤比較貴|打蓋|收價值|平跟注|高賺|跟注給|跟注全下下|跟注全下不起|全下全下|全全下|全下時時|只只占|還還有|平跟跟|跟跟棄|全下注全下|另外另外|兩個兩個盲位|每次每次|的牌的牌|跟注全下不跟注|下注下注|拿來拿價值|點數數|聽牌牌|棄牌牌|跟注注|跟注跟注|跟注著過|被跟注全下|願意願意|想願意跟注|可以願意跟注|付錢|收錢|取價|全接|全蓋|接幾成|多付一兩條街|多付你一兩注|收幾注/,path);
    if(lesson.id==='core-rfi')assert.match(doc,/反向隱含賠率/);
    if(lesson.question)assert.ok(doc.includes(lesson.question),path);
    assert.ok(doc.includes(lesson.rule),path);
    assert.doesNotMatch(doc,/\b(?:NaN|undefined|Infinity|null)\b/,path);
    if(lesson.source)assert.ok(doc.includes(lesson.source),path);
    for(const {chart} of lesson.sections){
      if(!chart)continue;
      assert.ok(doc.includes(chart.label),path);
      for(const [label,x] of chart.rows){
        assert.ok(doc.includes(label)&&doc.includes(Number(x.toFixed(5))+(chart.unit===' 個百分點'?'%':chart.unit)),path);
      }
    }
    for(const id of lesson.nodeIds||[])assert.ok(doc.includes('/spot/'+id),path);
  }
});

test('shared views include a link back to the same hand, orientation, filters or chosen action',()=>{
  for(const query of [
    'pair/30/CO/SB/2/opener/shove/66','extra/b/bc30-C-R3.5/A5s',
    'tree/c30-BTN/A5s/0','flop/30/BTN/ip/families/mono/small',
    'board/7d6c5c','report/30/SRP/UTG+1/BB/ip/aceDry',
    'equity/c30-BTN-Ks7s2s/QQ/80/bins/1/QsQc','strategy/t17636/5/7/BTN/AJs/jam',
    'pressure/t17636/5/7/bf/timeline','ladder/UTG+1/10/A5s','payout/first/SB/A5s/raise/p25',
  ]){
    const path='/study/'+query;
    assert.ok(studyText(path)?.includes('https://ai-poker-wizard.app'+path+')'),path);
    assert.equal(studyText(path+'/extra'),null,path);
  }
});

test('the FT AKo convergence note uses the LJ shove frequency, not the most frequent action',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const n=nodes['ift-BB-LJ'];
  const {ev,freq}=n.hands.AKo;
  const shove=n.actions.findIndex(a=>a.jam);
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.ok(freq[call]>freq[shove]&&ev[call]<ev[shove]);
  const note=studyText('/study/lesson/edge-ace-king').split('\n').find(p=>p.includes('收斂誤差'));
  assert.ok(note.includes('LJ')&&note.includes((ev[shove]-ev[call]).toFixed(5)));
  assert.ok(note.includes('不需要硬背 '+(freq[shove]*100).toFixed(2)+'%'));
});

test('shared postflop spots separate both range equities from the selected hand',()=>{
  const spot=studyText('/study/spot/c30-BTN-Ad6s2h/A2o');
  assert.match(spot,/範圍權益.*BTN 62\.1%.*BB 37\.9%/);
  assert.doesNotMatch(studyText('/study/spot/c30-SB/22'),/範圍權益/);
});

test('spot frequencies preserve rare actions alongside exact zero and pure strategies',()=>{
  const spot=studyText('/study/spot/i25-BB-BTN/22');
  assert.match(spot,/全範圍 55\.0%.*22 ＜0\.1%/);
  assert.match(spot,/全範圍 6\.1%.*22 ＞99\.9%/);
  const boundary=studyText('/study/spot/i25-UTG/77');
  assert.match(boundary,/加到 2bb.*77 ＞99\.9%/);
  const flop=studyText('/study/spot/c30-BTN-Ks7s2s/A2o');
  assert.match(flop,/全範圍 ＞99\.9%.*A2o 100\.0%/);
  assert.match(flop,/全範圍 ＜0\.1%.*A2o 0\.0%/);
  assert.match(flop,/全範圍 0\.0%.*A2o 0\.0%/);
});

test('a shared SB decision distinguishes completing the blind from calling a raise',()=>{
  const blind=studyText('/study/spot/c30-SB/22');
  assert.match(blind,/limp.*全範圍 52\.8%/);
  assert.match(blind,/跟注.*移除底牌前 53\.1%/);
  assert.doesNotMatch(blind,/\b(?:Fold|Call|Check|All in)\b/);
});
