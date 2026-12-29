import test from 'node:test';
import assert from 'node:assert/strict';
import {quarterSqueeze} from './study/course/preflop/quarter-squeeze.js';
import {fieldSqueeze} from './study/course/preflop/field-squeeze.js';
import {rangeData} from './study/course/range-data.js';
import nodes from './study/data.js';
import {versus} from './study/content/core/defence-ranges.js';

const section=(id,key,hand)=>{
  const part=fieldSqueeze.find(l=>l.id===id).sections
    .find(s=>s.range?.ids.includes(key)&&s.range.hand===hand);
  assert.ok(part,id+' '+key+' '+hand);
  return part;
};

test('30bb 的 99 比較 BTN 擠到 7.4bb 或直接推，原平跟者只有在 LJ 棄牌後才使用第二張表',()=>{
  const part=section('squeeze-inside-nines','sq30-LJ-HJ-BTN-jam-F','AJs');
  const replies=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>[n.actor,n.line[0].split('-').slice(5).join('-'),n.hands.AJs.freq[0]]),[
    ['LJ','R7.4-F-F',0],['LJ','RAI-F-F',1],['HJ','R7.4-F-F-F',0],['HJ','RAI-F-F-F',1]
  ]);
  assert.equal(replies[1].hands.KQs.freq[1],0);
  assert.equal(replies[3].hands.KQs.freq[1],.5119);
  const rows=part.comparison.rows.map(([name,values])=>[name,...values.map(v=>+v.toFixed(4))]);
  assert.deepEqual(rows,[['88',.3627,.5827],['99',.3646,.5898],['TT',.3528,.5614]]);
});

test('35bb 改開池位置，TT 和 JTs 都要先扣除平跟 EV。兩組不能誤用相同的平跟者',()=>{
  const part=section('squeeze-middle-tens','br-d35-LJ-CO-2-C','KQs');
  assert.deepEqual(part.range.ids.map(id=>nodes[id].actor),['CO','CO','BTN','BTN']);
  assert.deepEqual(part.chart.rows.map(([,value])=>value),[.181,.763,-.526,-.119,-.352,-.001]);
});

test('40bb 固定 LJ 開、CO 跟，QJs 推贏過跟，JTs 仍然可以加到 8.1bb',()=>{
  const part=section('squeeze-thirty-five-queen','br-d40-LJ-CO-2-C','QJs');
  assert.deepEqual(part.chart.rows.map(([,value])=>value),[-.004,-.051,-.173,.079,-.222,0]);
});

test('同是 UTG 開、LJ 跟，40bb 到 50bb 的 KQs 在 HJ 和 BTN 都要重算放棄平跟的成本',()=>{
  const part=section('squeeze-thirty-five-queen','br-d40-UTG-LJ-2-C','KQs');
  assert.deepEqual(part.range.ids.map(id=>{
    const n=nodes[id];return [n.depth,n.actor,n.actions[2].code];
  }),[[40,'HJ','R8'],[40,'BTN','R8'],[50,'HJ','R9.2'],[50,'BTN','R8.1']]);
  assert.deepEqual(part.chart.rows.map(([,value])=>value),[-.003,.107,-.823,-.259]);
});

test('50bb 的兩種平跟位置，QQ 要比較擠壓尺寸，KQs 要比較平跟與全下',()=>{
  for(const [caller,key,hand,expect] of [
    ['HJ','br-d50-UTG-HJ-2-C-F-F','QQ',[0,-.242,-.335,-.264]],
    ['CO','br-d50-UTG-CO-2-C-F','KQs',[-.002,.037,.172,-.001]]
  ]){
    const part=section('squeeze-middle-tens',key,hand);
    const cases=part.range.ids.map(id=>nodes[id]);
    assert.deepEqual(cases.map(n=>n.actor),['BTN','BTN','SB','SB']);
    for(const n of cases){
      assert.equal(n.depth,50);
      assert.equal(n.line[0].split('-')[n.positions.indexOf(caller)],'C');
    }
    assert.deepEqual(part.chart.rows.map(([,value])=>value),expect);
  }
});

test('30bb HJ 平跟後 CO 和 BTN 的圖要分開，不能用 CO 推 99 的頻率解讀 BTN',()=>{
  const part=section('squeeze-inside-nines','sq30-LJ-HJ-BTN','99');
  assert.deepEqual(part.range.ids.map(id=>{
    const n=nodes[id]; return [n.actor,n.hands['99'].freq.at(-1)];
  }),[['BTN',.235],['BTN',.42543],['BTN',.844]]);
});

test('40bb 和 50bb 的 KQs 舊牌例回到 UTG 開、LJ 跟的 BTN 決策',()=>{
  const part=section('squeeze-thirty-five-queen','br-d40-UTG-LJ-2-C-F-F','KQs');
  for(const id of ['squeeze-lojack-king','squeeze-lojack-fifty']){
    assert.ok(part.explains?.includes(id),id);
  }
  const btn=nodes[part.range.ids[1]].hands;
  assert.equal(btn.KQs.freq.at(-1),1);
  assert.equal(btn.AQs.freq[1],1);
  assert.deepEqual(btn.AQs.ev.slice(1),[1.321,1.248,1.107]);
});

test('小盲拿 99 的案例回到同為小盲的五種擠壓選擇，開池者固定 UTG',()=>{
  const part=section('squeeze-small-two-eights','sq30-UTG-BTN-SB','99');
  assert.ok(part.explains.includes('squeeze-thirty-nines'));
  assert.deepEqual(part.range.ids.map(id=>{
    const n=nodes[id];
    return [n.actor,n.line[0].split('-')[0],n.hands['99'].freq.at(-1)];
  }),[['SB','R2.1',0],['SB','R2.1',0],['SB','R2.1',.285],['SB','R2.1',.485],['SB','R2.1',.77]]);
  assert.deepEqual(part.chart.rows.map(([,value])=>value),[-.494,-.07,.006,.156,.635]);
});

test('50bb QJs 的兩個案例在比較開池者和 SB 的段落讀到 CO 平跟後的結果',()=>{
  const unit=fieldSqueeze.find(l=>l.id==='squeeze-thirty-five-queen');
  const part=unit.sections.find(s=>s.explains?.includes('squeeze-cutoff-blind'));
  assert.ok(part?.explains.includes('squeeze-cutoff-queen'));
  assert.deepEqual(part.range.ids,['c50-UTG','c50-UTG+1','c50-LJ']);
  const btn=nodes['br-d50-UTG+1-CO-2-C'].hands.QJs;
  const sb=nodes['x-MTTGeneral-50.0-F-R2.3-F-F-C-F'].hands.QJs;
  assert.deepEqual([btn.freq.at(-1),sb.freq.at(-1)],[0,.78]);
  assert.equal(+(sb.ev.at(-1)-sb.ev[1]).toFixed(3),.004);
});

test('99 換成 TT，兩家更少棄牌。先看 LJ 的 KTo、QTo，再核對 HJ 留下的 99 和 TT',()=>{
  const part=section('squeeze-inside-nines','sq30-LJ-HJ-BTN-jam','AJs');
  const [,opener,,flat]=part.range.ids.map(id=>nodes[id]);
  for(const h of ['KTo','QTo']){
    assert.equal(opener.hands[h].reach,12);assert.equal(opener.hands[h].freq[0],1);
    assert.ok(part.paragraphs.some(p=>p.includes(h)));
  }
  assert.deepEqual([flat.hands['99'].reach,flat.hands.TT.reach],[3.636,1.74]);
  assert.equal(flat.hands.TT.freq[1],1);assert.equal(flat.hands['99'].freq[1],1);
  assert.deepEqual([opener.hands.KQs.ev[1],flat.hands.KQs.ev[1],flat.hands['88'].ev[1]],[-.246,-.009,.014]);
});

test('25bb HJ 平跟再推，區分 BB 的 99 與 UTG 的 77，後者兩次跟注成本相同但攤牌人數不同',()=>{
  const parts=quarterSqueeze.find(l=>l.id==='squeeze-quarter-open-stays').sections;
  const atBig=parts.find(s=>s.range?.hand==='99');
  const atOpen=parts.find(s=>s.range?.hand==='77');
  assert.ok(atOpen);
  const [bb,hj]=rangeData(atBig.range).spots;
  assert.deepEqual([bb.actor,hj.actor],['BB','HJ']);
  assert.deepEqual([bb.hands['99'][1],hj.hands['99'][2]],[.0622,0]);
  const key=bb.id;
  assert.deepEqual(atOpen.range.ids,[key+'-F',key+'-C']);
  assert.deepEqual(rangeData(atOpen.range).spots.map(s=>[s.actor,...s.hands['77']]),[
    ['UTG',0,1],['UTG',1,0]
  ]);
  const [,single,,three]=atOpen.chart.rows;
  assert.deepEqual([single[1],three[1]],[29.95,20.25]);
});

test('25bb，UTG 棄掉同點數的口袋對、棄其他牌或拿 AA 跟注時，大盲的損益要依機率加權',()=>{
  const lesson=quarterSqueeze.find(l=>l.id==='squeeze-quarter-open-stays');
  const part=lesson.sections.find(s=>s.chart?.rows.some(([name])=>name.includes('棄 99')));
  assert.ok(part,'大盲 99 應區分 UTG 棄掉 99 和棄其他牌的損益');
  const id='sq25-BB-R8.1-UTG-C-RAI',reply=nodes[id+'-C'];
  assert.deepEqual(Object.keys(reply.hands).filter(h=>reply.hands[h].freq[1]>0),['AA']);
  const {rows,unit}=part.chart;
  assert.equal(unit,'bb');
  // Independent 512M deal check. Order by UTG's action, then BB's pair.
  assert.deepEqual(rows.map(([,v])=>v),[.766,.762,-.021,-.136,-.529,-.61]);
  const net=['88','99'].map(h=>rows.filter(([label])=>label.startsWith(h))
    .reduce((sum,[,value])=>sum+value,0));
  assert.deepEqual(net.map(v=>+v.toFixed(3)),[.216,.016]);
  const [fold,call]=nodes[id].hands['99'].ev;
  assert.equal(+(call-fold).toFixed(3),-.077);
  assert.ok(net[1]>0&&call<fold);
});

test('LJ 與 HJ 的 KQs、88 面對 BTN squeeze 全下，兩家的棄牌 EV 都要先扣除',()=>{
  const part=section('squeeze-inside-nines','sq30-LJ-HJ-BTN-jam-F','AJs');
  const pairs=['sq30-LJ-HJ-BTN-jam','sq30-LJ-HJ-BTN-jam-F'].map(id=>nodes[id]);
  const values=['KQs','88'].flatMap(h=>pairs.map(n=>{
    const value=code=>n.hands[h].ev[n.actions.findIndex(a=>a.code===code)];
    assert.equal(value('F'),.015);
    return +(value('C')-value('F')).toFixed(3);
  }));
  assert.deepEqual(values,[-.261,-.024,-.738,-.001]);
  assert.deepEqual(part.chart?.rows.map(([,v])=>v),values);
});

test('HJ 平跟後，30bb 的 99 跟注表依序排除先前各家的跟注，棄牌頻率不得當開池率',()=>{
  const co=section('squeeze-inside-nines','sq30-LJ-HJ-CO-push-BTN','99');
  const btn=section('squeeze-inside-nines','sq30-LJ-HJ-BTN','99');
  const seats=co.range.ids.map(id=>nodes[id]);
  assert.deepEqual(seats.map(n=>[n.actor,n.pot,n.hands['99'].freq[1]]),[
    ['BTN',36.7,0],['SB',36.7,.398],['BB',36.7,1],['LJ',36.7,1],['HJ',36.7,1]
  ]);
  for(const [i,n] of seats.entries()){
    assert.equal(n.line[0],'F-F-R2.1-C-RAI'+'-F'.repeat(i));
    assert.equal(n.hands.TT.freq[1],1);
  }
  const percentages=part=>part.comparison.rows.map(([,values])=>values.map(n=>+(n*100).toFixed(1)));
  assert.deepEqual(percentages(co),[[0,0,0,0,98.9],[0,0,0,71,100],[0,39.8,100,100,100]]);
  assert.deepEqual(percentages(btn),[[0,0,33,100],[0,0,100,100],[0,43.4,100,100]]);
});

test('CO 推 35bb 能向 LJ 的 99 拿價值，原兩家都棄牌的估計卻比 UTG 開池時低',()=>{
  const part=section('squeeze-middle-tens','mid-35-LJ-HJ-CO-jam','99');
  const opp=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(opp.map(n=>[n.actor,n.hands['99'].reach,n.hands['99'].freq[1]]),[
    ['UTG',6,0],['HJ',4.56,1],['LJ',6,1],['HJ',4.26,1]
  ]);
  assert.ok(opp.every(n=>n.hands.KJs.freq[0]===1&&n.hands.AJs.freq[0]===1));
  const vals=part.comparison.rows.map(([,v])=>v.map(p=>+(p*100).toFixed(2)));
  assert.deepEqual(vals,[[63.38,62.59],[64.59,65.14]]);
});

test('BTN 推 35bb，CO 最後拿 KQs 跟全下的例外只在 LJ 開池那桌出現',()=>{
  const part=section('squeeze-thirty-five-queen','mid-35-LJ-CO-BTN-jam-F','KQs');
  const values=part.range.ids.map(id=>{
    const n=nodes[id],h=n.hands.KQs;
    return [n.actor,h.freq[1],+(h.ev[1]-h.ev[0]).toFixed(3)];
  });
  assert.deepEqual(values,[['UTG',0,-1.767],['CO',0,-1.685],['LJ',0,-.017],['CO',.97,.065]]);
});

test('40bb 一開一跟，QJs 推和加到 8.1bb 真正改變的是優勢踢腳願不願意繼續',()=>{
  const part=section('squeeze-thirty-five-queen','mid-40-LJ-CO-BTN-raise','KQs');
  const opp=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(opp.map(n=>[n.actor,n.hands.KQs.freq[0],n.hands.AJs.freq[0],n.hands['88'].freq[1]]),[
    ['LJ',0,0,.35],['LJ',1,1,0],['CO',0,0,1],['CO',1,1,1]
  ]);
  assert.deepEqual(part.comparison.rows.map(([,v])=>v.map(p=>+(p*100).toFixed(2))),
    [[22.65,63.68],[23.55,65.13],[23.9,66.23]]);
});

test('50bb UTG 開池，BTN 推 QQ 可以向 HJ 拿到 TT 的跟注，不能用 UTG 的回應代替',()=>{
  const part=section('squeeze-middle-tens','mid-50-UTG-HJ-BTN-jam','TT');
  const opp=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(opp.map(n=>[n.actor,n.hands.TT.reach,n.hands.TT.freq[1]]),[
    ['UTG',6,0],['HJ',3.912,1],['UTG+1',6,0],['HJ',4.38,1]
  ]);
  const middle=opp[1];
  assert.deepEqual(['66','77','88','99'].map(h=>middle.hands[h].freq[1]),[.97267,0,.301,.08777]);
  const pushes=nodes['br-d50-UTG-HJ-2-C-F'];
  assert.deepEqual(Object.keys(pushes.hands).filter(h=>pushes.hands[h].freq.at(-1)>0).sort(),['AKo','JJ','KQs','QQ']);
});

test('50bb 一開一跟，UTG 的 TT 面對小盲推雖然少了死錢，跟注 EV 卻更高',()=>{
  const part=section('squeeze-middle-tens','sq50-UTG-CO-SB-push-UTG','TT');
  const values=part.range.ids.map(id=>{
    const n=nodes[id],h=n.hands.TT;
    return [n.actor,n.pot,h.freq[1],+(h.ev[1]-h.ev[0]).toFixed(3),n.hands['99'].freq[1]];
  });
  assert.deepEqual(values,[
    ['UTG',57.1,0,-.298,0],['UTG',56.6,.838,.021,0],['LJ',57.1,1,3.765,0],['LJ',56.6,1,5.674,.796]
  ]);
  assert.deepEqual(part.comparison.rows.map(([,v])=>v),[[0,1],[0,1],[0,1],[0,1],[.838,1]]);
});

test('40bb LJ 平跟後，UTG 和 UTG+1 跟注率都約 16%，TT 卻只有後者願意跟全下',()=>{
  const part=section('squeeze-thirty-five-queen','sq-middle-40-UTG-BTN-UTG','TT');
  const [utg,next]=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual([utg.actions[1].freq,next.actions[1].freq],[.158213,.160243]);
  assert.deepEqual([utg.hands.TT.freq[1],next.hands.TT.freq[1],next.hands.AQs.freq[1]],[0,1,.096]);
  assert.deepEqual([utg,next].map(n=>Math.round(Object.values(n.hands).reduce((s,h)=>s+h.reach,0))),[253,289]);
});

test('UTG 開、LJ 跟，50bb 面對 BTN 推，兩盲會棄 AKo，不能據此推論開池者也會棄',()=>{
  const part=section('squeeze-thirty-five-queen','sq-middle-50-UTG-BTN-UTG','TT');
  const values=part.comparison.rows.map(([,v])=>v);
  assert.deepEqual(values,[[.68,1,1],[1,1,1],[1,1,1],[0,0,1],[1,1,1]]);
  for(const id of ['sq-middle-40-UTG-BTN-UTG','sq-middle-50-UTG-BTN-UTG']){
    const h=nodes[id].hands;
    assert.deepEqual([h['99'].freq[1],h.AKo.freq[1]],[0,1]);
  }
  assert.equal(nodes['br-d50-UTG-LJ-2-C-F-F'].hands.KQs.freq.at(-1),0);
});

test('拿 99 從 CO 移到 BTN，前兩家都棄牌的機率沒有提高。LJ 願跟更多 AQo',()=>{
  const part=section('squeeze-inside-nines','sq30-LJ-HJ-CO-push-LJ','AQo');
  const first=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(first.map(n=>[n.actor,n.hands.AQo.freq[1]]),[
    ['UTG',0],['UTG+1',0],['LJ',.78],['LJ',1]
  ]);
  const rows=part.comparison.rows.map(([,v])=>v.map(p=>+(100*p).toFixed(2)));
  assert.deepEqual(rows,[[59.68,58.65],[60.89,59.7],[60.27,58.98]]);
});

test('UTG 開、HJ 平跟，面對 BTN 全下少掉的是 66 的跟注，88 換 99 被跟後的勝率差很多',()=>{
  const part=section('squeeze-inside-nines','sq30-UTG-HJ-CO-push-HJ','66');
  const [co,btn]=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual([co,btn].map(n=>[n.actor,n.hands['66'].freq[1],n.hands['88'].freq[1]]),[
    ['HJ',.59,.26098],['HJ',.01,.82927]
  ]);
  const rows=part.comparison.rows.map(([,v])=>v.map(p=>+(100*p).toFixed(1)));
  assert.deepEqual(rows,[[41,37.2],[46.9,46.8]]);
});

function lastCaller(){
  const i=fieldSqueeze.findIndex(l=>l.id==='squeeze-thirty-five-queen');
  const guide=fieldSqueeze[i+1];
  assert.equal(guide?.id,'core-squeeze-last-call');
  assert.equal(guide.additional,true);
  return guide;
}

test('UTG 開、LJ 跟，將 40bb 和 50bb 的跟注者放回兩種尺寸，不混用 HJ 和 BTN 的回應',()=>{
  const guide=lastCaller();
  const answers=guide.sections.find(s=>s.range?.ids.includes('course-sq40-UTG-LJ-BTN-jam-flat'));
  assert.ok(answers?.comparison,'比較 UTG 跟注率與 UTG 棄牌後 LJ 的跟注率');
  const rows=answers.comparison.rows.map(([h,v])=>[h,...v.map(p=>+(100*p).toFixed(1))]);
  assert.deepEqual(rows,[['99',0,91],['TT',0,100],['AQs',0,52.5]]);
  const mapped=new Set(guide.sections.flatMap(s=>s.range?.ids??[]));
  for(const depth of [40,50])for(const pos of ['HJ','BTN']){
    const ref='course-sq'+depth+'-UTG-LJ-'+pos;
    const before='R2.3-F-C'+(pos==='BTN'?'-F-F':'')+'-';
    const folds='-F'.repeat(pos==='BTN'?2:4);
    const size=depth===40?'R8':pos==='HJ'?'R9.2':'R8.1';
    for(const action of ['raise','jam']){
      const open=(depth===50&&pos==='HJ')||action==='raise'?ref+'-'+action+'-open':'sq-middle-'+depth+'-UTG-'+pos+'-UTG';
      const line=before+(action==='jam'?'RAI':size)+folds;
      const flat=ref+'-'+action+'-flat';
      assert.ok(mapped.has(open)&&mapped.has(flat),line);
      const first=nodes[open],last=nodes[flat];
      assert.deepEqual([first.actor,first.depth,first.line[0]],['UTG',depth,line]);
      assert.deepEqual([last.actor,last.depth,last.line[0]],['LJ',depth,line+'-F']);
    }
  }
});

test('用 LJ 的 AQs 看全下範圍，40bb 推的 KQs 多寡與 50bb 的反例都要扣掉 Q',()=>{
  const guide=lastCaller();
  const part=guide.sections.find(s=>s.range?.ids.includes('br-d40-UTG-LJ-2-C-F-F'));
  assert.deepEqual(part.range.ids.map(id=>{
    const n=nodes[id];return [n.depth,n.actor,n.hands.KQs.freq.at(-1)];
  }),[[40,'HJ',.33],[40,'BTN',1],[50,'HJ',0],[50,'BTN',0]]);
  const rows=part.comparison.rows.map(([h,v])=>[h,...v.map(w=>+w.toFixed(3))]);
  assert.deepEqual(rows,[['AKo',6.165,6.48],['KQs',.99,3]]);
  const deep=guide.sections.find(s=>s.range?.ids.includes('course-sq50-UTG-LJ-HJ-jam-flat'));
  assert.deepEqual(deep.chart.rows.map(([,v])=>v),[-5.217,.028,-14.541,-14.082]);
});

test('小盲推 50bb，大盲棄牌才輪到開池者，跟注方的 HJ 要分開看',()=>{
  const guide=lastCaller();
  const part=guide.sections.find(s=>s.range?.ids.includes('course-sq50-UTG-HJ-SB-jam-flat'));
  assert.ok(part,'小盲全下的回應圖不能沿用 BTN 全下的解');
  const replies=part.range.ids.map(id=>nodes[id]);
  assert.deepEqual(replies.map(n=>[n.actor,n.line[0]]),[
    ['UTG','R2.3-F-F-C-F-F-RAI-F'],['HJ','R2.3-F-F-C-F-F-RAI-F-F'],
    ['UTG+1','F-R2.3-F-C-F-F-RAI-F'],['HJ','F-R2.3-F-C-F-F-RAI-F-F']
  ]);
  assert.deepEqual(replies.map(n=>n.hands.AQs.freq[1]),[0,.03,.01,1]);
  const rows=part.comparison.rows.map(([h,v])=>[h,...v.map(p=>+(100*p).toFixed(1))]);
  assert.deepEqual(rows,[['66',97.3,15.9],['88',30.1,10],['99',8.8,100],['TT',100,100]]);
});

test('50bb 平跟者換成 CO，要等 UTG 或 LJ 棄牌後再比較 BTN 或小盲推的兩個價格',()=>{
  const guide=lastCaller();
  const part=guide.sections.find(s=>s.range?.ids.includes('course-sq50-UTG-CO-SB-jam-flat'));
  assert.ok(part,'開池者願不願意跟注不能代替 CO 的決定');
  const after=part.range.ids.map(id=>nodes[id]);
  const first=section('squeeze-middle-tens','sq50-UTG-CO-SB-push-UTG','TT');
  const before=first.range.ids.map(id=>nodes[id]);
  assert.deepEqual(after.map(n=>[n.actor,n.line[0],n.pot]),before.map(n=>['CO',n.line[0]+'-F',n.pot]));
  assert.deepEqual(after.map(n=>[n.hands.AQo.freq[1],n.hands.AQs.freq[1]]),[
    [0,0],[0,.82517],[.29348,1],[1,1]
  ]);
  assert.deepEqual(part.chart.rows.map(([,v])=>v),[-7.213,.042,2.947,2.959]);
});

test('50bb 小盲兩次都推 KQs，HJ 拿 AQs 的單挑勝率估計和跟注 EV 往相反方向變化',()=>{
  const {range,comparison,chart}=section('core-squeeze-last-call','br-d50-UTG-HJ-2-C-F-F','KQs');
  const blinds=range.ids.map(id=>nodes[id]);
  assert.deepEqual(blinds.map(n=>[n.actor,n.hands.KQs.freq.at(-1)]),[['SB',1],['SB',1]]);
  const responses=section('core-squeeze-last-call','course-sq50-UTG-HJ-SB-jam-flat','99').range.ids;
  const hj=responses.map(k=>nodes[k]).filter(n=>n.actor==='HJ');
  for(const [i,sb] of blinds.entries()){
    const bb=lastCaller().nodeIds.map(k=>nodes[k]).find(n=>n.line[0]===sb.line[0]+'-RAI');
    assert.equal(bb?.actor,'BB','單挑試算要能查到大盲面對小盲全下的棄牌範圍');
    assert.equal(hj[i].line[0],bb.line[0]+'-F-F');
    assert.deepEqual(Object.keys(bb.hands).filter(h=>bb.hands[h].freq[0]!==1).sort(),
      ['AA','AKo','AKs','JJ','KK','QQ']);
  }
  assert.deepEqual(comparison.rows.map(([,v])=>v.map(x=>+(100*x).toFixed(1))),[[46,44.9],[3,100]]);
  assert.deepEqual(hj.map(n=>Object.keys(n.hands).length),[39,38]);
  const disagreements=hj.map((n,i)=>{
    const call=n.depth-2.3;
    const reversals={};
    for(const [key,hand] of Object.entries(n.hands)){
      const estimate=versus(range.ids[i],key,'RAI').eq*(n.pot+call)-call;
      const gain=hand.ev[1]-hand.ev[0];
      if(estimate*gain<0)reversals[key]=+gain.toFixed(3);
    }
    return reversals;
  });
  assert.deepEqual(disagreements,[{77:.031,99:.305,AQs:-.092},{88:.009,99:.246,AQs:.253}]);
  assert.deepEqual(chart.rows.map(([,v])=>v),[8.122,9.494,-.092,.253,-3.281,-3.04]);
  for(const [i,n] of hj.entries()){
    assert.equal(n.pot,56.6);
    for(const [j,key] of ['AKo','AQs','AQo'].entries()){
      const hand=n.hands[key];
      const [label,delta]=chart.rows[2*j+i];
      assert.ok(label.includes(key)&&hand.reach>0);
      assert.equal(delta,+(hand.ev[1]-hand.ev[0]).toFixed(3));
    }
  }
});
