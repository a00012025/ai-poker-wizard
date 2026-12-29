import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {seriesByKey} from './study/catalog.js';
import {strategyTables,strategyLines,strategyPreset,baseline} from './study/strategy-panel.js';
import {seatRotations} from './study/seat-rotation.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';

const cases=[
  ['wheel',17658,'UTG','A2s','raise',6],
  ['nine',17468,'CO','A9s','jam',7],
  ['threes',17464,'UTG+1','33','jam',3,17465],
  ['ten',17467,'HJ','T9s','jam',7,17310],
  ['six',17530,'LJ','A6o','raise',7,17531],
  ['eights',17258,'UTG+1','88','raise',7,17259],
  ['leader',17532,'CO','96s','raise',5,17528],
  ['cover',17636,'CO','33','jam',7,17638],
  ['eight-seven',17636,'SB','87o','jam',7,17638],
  ['ace-queen',17636,'SB','AQs','raise',7,17638],
];
const track=seriesByKey.get('seat-wheel');
function article(name){
  const lesson=track?.list.find(l=>l.id==='seat-'+name);
  assert.ok(lesson,'missing seat-'+name);
  return lesson;
}
const table=v=>strategyTables().find(t=>t.id==='t'+v);
function charts(name,expected){
  const lesson=article(name);
  assert.deepEqual(lesson.sections.map(s=>s.chart.rows.map(([,value])=>value)),expected,name);
}

test('each comparison links to the same first-in seat, hand and tournament, with a matched Single Size control',()=>{
  assert.equal(track?.route,'final');
  assert.deepEqual(track.list.map(l=>l.id),cases.map(([name])=>'seat-'+name));
  for(const [name,id,actor,hand,metric,villain,peer] of cases){
    const l=article(name),p=strategyPreset(l.strategyStudy.split('/'));
    const h=nodes[l.nodeIds[0]].positions.indexOf(actor);
    assert.deepEqual([p.id,p.hero,p.villain,p.spot,p.hand,p.metric,l.focus],[table(id).id,h,villain,actor,hand,metric,hand],name);
    const openings=peer?[id,peer]:[id];
    for(const [i,v] of openings.entries()){
      const t=table(v),first=strategyLines(t)[actor],chip=baseline(t,actor);
      assert.deepEqual(l.nodeIds.slice(2*i,2*i+2),[first,chip],name);
      assert.deepEqual([nodes[first].gametype,nodes[chip].gametype],['MTTGeneral_ICM8m1000PTFT','MTTGeneral_8m']);
      for(const key of [first,chip]){
        const n=nodes[key];
        assert.deepEqual(n.stacks,t.stacks);
        assert.equal(n.line[0],Array(h).fill('F').join('-'));
        assert.equal(n.actor,actor);
        assert.ok(n.hands[hand].reach>0);
        assert.equal(n.actions.some(a=>a.code==='C'),actor==='SB');
      }
    }
    assert.equal(readerData(l).lesson.pressure?.link,l.strategyStudy,name);
    if(peer){
      const rot=seatRotations(strategyTables(),table(id),h,villain)[0];
      assert.equal(rot.position.t.id,table(peer).id,name);
      assert.equal(rot.position.t.stacks[h],rot.current.t.stacks[h]);
    }
  }
});

test('reader and Markdown preserve opponent examples and notes on all lazy charts',()=>{
  const notes=new Set();
  for(const [name] of cases){
    const l=article(name),html=readingPage(l),md=studyText('/study/lesson/'+exampleId(l.id));
    assert.equal((html.match(/<figure class="chart">/g)||[]).length,l.sections.length);
    assert.ok(html.includes('href="/study/'+l.strategyStudy+'"'));
    assert.ok(md.includes('/study/'+l.strategyStudy+'.md)'));
    assert.doesNotMatch(md.replace(/https?:\S+/g,''),/undefined|NaN|\bRAI\b|F-F-|\bR\d|\bt17\d{3}\b/);
    for(const [id,hand] of Object.entries(l.focusByNode||{})){
      assert.ok(md.includes('/spot/'+id+'/'+hand+'.md)'),id);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&!notes.has(chart.insight)&&md.includes(chart.insight),name);
      notes.add(chart.insight);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.rows.length,chart.colors.length);
    }
  }
});

test('at equal stacks A2s removes blind raises while suited A9 gains equity without changing the BB call count',()=>{
  charts('wheel',[[18.6,16.37],[26.13,100,100,0],[52.9,65.17,48.08,59.14],[51.36,45.39,54.17,60.13],[.01232,-.01061,-.00003,.00002,.00156],[47.24,45.97,46.14]]);
  charts('nine',[[12.56,14.05,17,13.84],[0,100,100,0],[70.3,70.3],[31.03,27.06,57.92,55.46],[.0232,-.00987,.0286,-.01211,-.00008],[54.72,31.03,52.26,27.06]]);
  assert.equal(nodes['t17468-BB-CO-jam'].line[0],'F-F-F-F-R15-F-F');
  assert.equal(nodes['t17468-BB-CO'].line[0],'F-F-F-F-R2-F-F');
});

test('at 7bb the 33 boundary moves between 22 and 44, while at 14bb T9s and A2o change in opposite directions',()=>{
  charts('threes',[[9.11,14.43,10.26,4.27],[25.12,17.22,24.87,15.46],[5.9,1.81,11.99,6.11],[-.02664,.00033,.02527],[33.37,66.63,71.46,0],[83.46,99.28,100,73.4]]);
  charts('ten',[[5.47,18.87,18.87,19.29],[22.36,30.02,14.18,22.63],[100,0,53.21,99.28],[.0898,-.04022,.09057,.00499],[.00783,-.01509,.01478],[62.78,22.53,50.02,0]]);
  assert.deepEqual([table(17467),table(17310)].map(t=>t.stacks.slice(4).filter(x=>x>=14).length),[1,2]);
});

test('changing blind seats can thin out A6o and 88 without uniformly tightening the range',()=>{
  charts('six',[[16.57,18.95,2.01,9.81],[99.87,100,0,8.55],[11.99,1.03,3.9,12],[84.77,72.78,15.23,10.87],[.02461,-.00022,.00012,-.0017],[44.59,12.06,12.96,11.12],[0,56.93,100,0],[48.97,48.55,42.28,42.56]]);
  charts('eights',[[18.12,18.12,10.49,10.49],[13.13,15.04,1.88,.89],[6,.68,1.5,7.48],[48.22,43.66,0,0],[-.01029,-.00349,.02008,.14011],[67.72,4.5,34.94,72.32]]);
});

test('2bb and 2.1bb responses match the two ChipEV baselines before comparing payouts',()=>{
  for(const [name,price,depths] of [['six','R2',[4,16]],['leader','R2.1',[34,22]]]){
    const l=article(name);
    const replies=l.nodeIds.slice(4,6).map(id=>nodes[id]);
    assert.deepEqual(replies.map(n=>n.depth),depths);
    for(const [i,n] of replies.entries()){
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.actor,'BB');
      assert.equal(n.parent,l.nodeIds[2*i+1]);
      assert.deepEqual(n.line[0].split('-').filter(a=>a!=='F'),[price]);
    }
    assert.match(l.sections[3].chart.label,/Chip EV/);
  }
  charts('leader',[[11.32,13.53,13.53,11.32],[37.17,43.39,35.07,41.2],[99.83,0,100,31.23],[2.49,12.08,10.97,4.6],[.00129,-.00109,.00901,.00571],[52.41,56.17,3.33,16.18],[0,100,78.82,37.06],[41.11,41.49,42.64,43.23]]);
});

test('calling a small open leaves chips for the flop in the blind rotation examples',()=>{
  const six=article('six'),leader=article('leader'),ace=article('ace-queen');
  for(const [l,id,hand,text] of [
    [six,'br-as20-LJ-R2-F-F-F-F','77',six.sections[3].paragraphs.join('')],
    [six,'ft-7965-LJ-BB-R2','A2o',six.sections[3].paragraphs.join('')],
    [six,'ft-17530-LJ-BB-R2','A2o',six.sections[5].paragraphs.join('')],
    [leader,'ft-17532-CO-BB-R2p1','22',leader.feedback+leader.sections[5].paragraphs.join('')],
    [ace,'ft-17638-SB-BB-R2','K8o',ace.sections[5].paragraphs[0]],
  ]){
    const reply=nodes[id],open=nodes[reply.parent],size=reply.line[0].split('-').find(a=>a.startsWith('R'));
    assert.ok(l.nodeIds.includes(id));
    assert.equal(open.actions.find(a=>a.code===size).jam,false,id);
    assert.ok(reply.depth>Number(size.slice(1)));
    assert.equal(reply.hands[hand].freq[reply.actions.findIndex(a=>a.code==='C')],1,id);
    assert.doesNotMatch(text,/跟注全下/,id);
  }
});

test('CO can commit just 20bb when covering all remaining players and must risk 40bb after the rotation',()=>{
  charts('cover',[[4.63,17.77,10.85,15.12],[29.55,34.34,32.04,29.82],[100,1.91,.04,100],[100,0,100,100],[.00713,-.4335,-.00045,.00847],[23.81,65.77,16.25,2.34],[-.03935,-.01578,-.00035,.00026,.01557],[37.96,30.92,24.92],[-.18193,.05384,.07155,.08519]]);
  assert.deepEqual(article('cover').nodeIds.slice(0,4).filter((_,i)=>i%2===0).map(id=>nodes[id].actions.find(a=>a.jam).code),['R20','R40']);
});

test('a 10bb effective stack does not preserve 87o, and a large AQs frequency move conceals near-indifference',()=>{
  charts('eight-seven',[[6,8.24,4.89,2.74],[74.73,99.87,71.57,0],[33.67,33.34,33.18],[35.53,35.94,36.55],[-.01371,.02331,-.01459,.01918],[38.31,100,28.33,100],[35.94,36.12,39.31,39.48]]);
  charts('ace-queen',[[50.02,44.66,15.14,10.64],[0,88.16,5.35,84.26],[100,0,100,0],[68.25,63.16,67.19,58.2],[-.00774,.00001,.00007,-.22377,.01531],[99.98,0,.23,100],[29.9,38.77,9.13,22.21]]);
  for(const name of ['cover','eight-seven','ace-queen']){
    const l=article(name);
    const direct=l.nodeIds.slice(4).filter(id=>nodes[id].actor==='BB');
    for(const id of direct){
      const isDeep=nodes[id].depth===45;
      assert.equal(nodes[id].parent,l.nodeIds[isDeep?2:0]);
      assert.equal(nodes[id].mode,'ICM');
      assert.equal(nodes[id].depth,isDeep?45:15);
      assert.deepEqual(nodes[id].stacks,nodes[l.nodeIds[isDeep?2:0]].stacks);
      assert.equal(nodes[id].actor,'BB');
    }
    const text=l.sections.flatMap(s=>s.paragraphs).join(' ');
    assert.doesNotMatch(text,/45bb[^。]{0,28}(沒收錄|未收錄|查不到|沒有收錄)/);
    const paths=direct.map(id=>nodes[id]).filter(n=>n.depth===45);
    const expected={cover:['R2'],'eight-seven':['R10'],'ace-queen':['R2','R10','C']};
    assert.deepEqual(paths.map(n=>n.line[0].split('-').filter(a=>a!=='F').at(-1)),expected[name]);
    if(name!=='cover')assert.equal(direct.length,l.nodeIds.length-4);
  }
});

test('fixed-range blocker comparisons identify the hands that never take the hypothetical action',()=>{
  for(const [name,position,code,hand] of [
    ['wheel',2,'R2','98s'],['nine',2,'R15','A9o'],['nine',3,'R2','A9s'],
    ['eight-seven',2,'R10','76o'],['ace-queen',3,'R10','AQs'],
  ]){
    const l=article(name),n=nodes[l.nodeIds[0]];
    assert.equal(n.hands[hand].freq[n.actions.findIndex(a=>a.code===code)],0);
    const text=l.sections[position].paragraphs.join(' ');
    assert.ok(text.includes(hand)&&/假設|假如|試算/.test(text),name+' '+hand);
  }
});

test('87o against the 45bb call is a hypothetical jam and cannot be treated as a reached showdown',()=>{
  const bb=nodes['ft-17638-SB-BB-R10'],sb=nodes[bb.parent];
  assert.equal(sb.hands['87o'].freq[3],0);
  assert.equal(sb.hands['87s'].freq[3],1);
  assert.equal(bb.hands['22'].freq[1],1);
  assert.equal(bb.hands.K4s.freq[1],1);
  assert.deepEqual([sb.hands.AQs.freq[2],sb.hands.AQs.freq[3]],[.1184,.8816]);
  const small=nodes['ft-17638-SB-BB-R2'],complete=nodes['ft-17638-SB-BB-C'];
  assert.deepEqual(['K4o','K8o'].map(h=>small.hands[h].freq[1]),[0,1]);
  assert.deepEqual(['K4o','K8o'].map(h=>bb.hands[h].freq[1]),[0,1]);
  assert.ok(sb.actions[1].freq<.001);
  assert.deepEqual(['K4o','K8o'].map(h=>complete.hands[h].freq[2]),[.9825,.087]);
});

test('when CO has A9, BB has more than 54 residual weaker aces to reshove but none to call an open shove',()=>{
  const reaction=nodes['t17468-BB-CO'],direct=nodes['t17468-BB-CO-jam'];
  const blockA=n=>[...'2345678'].reduce((total,k)=>total+3*n.hands['A'+k+'s'].freq.at(-1)+9*n.hands['A'+k+'o'].freq.at(-1),0);
  assert.equal(+blockA(reaction).toFixed(2),54.19);
  assert.equal(blockA(direct),0);
  assert.deepEqual([reaction.hands.A2s.freq[3],direct.hands.A2s.freq[1]],[1,0]);
});

test('the two ICM big blinds face the original 2.1bb price, not a rounded 2bb price',()=>{
  const l=article('leader');
  for(const [i,id] of l.nodeIds.slice(6,8).entries()){
    const reply=nodes[id];
    assert.equal(reply.parent,l.nodeIds[2*i]);
    assert.equal(reply.line[0],'F-F-F-F-R2.1-F-F');
    assert.equal(reply.actor,'BB');
    assert.equal(reply.depth,[34,22][i]);
    assert.equal(reply.pot,4.6);
    assert.equal(reply.mode,'ICM');
  }
  const [before,after]=l.nodeIds.slice(6,8).map(id=>nodes[id]);
  assert.deepEqual([before.hands['22'].freq[1],after.hands['22'].freq[3]],[1,.9995]);
  assert.equal(nodes[l.nodeIds[2]].hands['96s'].freq[1],0);
});

test('A 4bb 3bet over LJ is all-in only for the shorter of the two ICM blinds',()=>{
  const l=article('six');
  const replies=l.nodeIds.slice(6).map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>n.parent),[l.nodeIds[0],l.nodeIds[2]]);
  assert.deepEqual(replies.map(n=>n.actions.find(a=>a.code==='R4').jam),[true,false]);
  for(const n of replies){
    assert.equal(n.mode,'ICM');
    assert.equal(n.actor,'BB');
    assert.equal(n.pot,4.5);
    assert.equal(n.line[0],'F-F-R2-F-F-F-F');
  }
});

test('The CO response separates 9bb from a covering 40bb effective all-in with 5bb left for BB',()=>{
  const [id,small,allIn]=article('cover').nodeIds.slice(6);
  assert.equal(id,'ft-17638-CO-BB-R2');
  assert.deepEqual(nodes[id].actions.filter(a=>a.code.startsWith('R')).map(a=>[a.code,a.jam]),[['R9',false],['R40',true]]);
  for(const [key,size] of [[small,9],[allIn,40]]){
    const n=nodes[key];
    assert.equal(n.actor,'CO');
    assert.equal(n.mode,'ICM');
    assert.equal(n.parent,id);
    assert.deepEqual(n.stacks,nodes[id].stacks);
    assert.equal(n.pot,3.5+size);
    assert.equal(n.line[0],'F-F-F-F-R2-F-F-R'+size);
    assert.equal(n.hands['33'].reach,.1146);
    assert.equal(n.hands['98s'].freq[0],1);
  }
  assert.deepEqual(['99','TT','QQ','KK','AKo'].map(h=>nodes[allIn].hands[h].freq[1]),[0,.4853,.5898,1,1]);
});
