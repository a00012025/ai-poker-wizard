import projection from './content/icm/button-three-equity.json' with {type:'json'};
import {handChoices} from './hand-compare.js';

const title='沒分到主池，大盲還剩多少？';
const setup='BTN 推 12bb，你在大盲有 16bb。假設無論小盲跟注或全下，你都跟注。';
const pots='小盲跟到 12bb，假設兩盲都不再下注，輸了主池還有 4bb。小盲推 14bb，跟完你先剩 2bb，邊池有 4bb。沒分到主池時，平分邊池能回到 4bb，獨贏邊池就有 6bb。';
const method='小盲的兩種行動，每手牌各模擬 '+(projection.samples/10000)+' 萬次，計入前五家棄牌。主池權益按獨贏或平分時實際分到的比例計算。原解可能棄牌，這裡只估算跟注後的攤牌結果，沒有重算策略或獎金 EV。';
const hands=['AQs','AKo','JJ','TT'];
const pct=x=>(x*100).toFixed(2)+'%';

// All input events are unconditional. A flat call has no side pot, so
// the file's hypothetical heads-up comparison cannot affect the stacks.
function outcome(hand,jam){
  const line=projection.lines[jam?'R12-R14':'R12-C'];
  const sample=line?.hands[hand]?.folded;
  if(!sample||line.mainPot!==37||line.sidePot!==(jam?4:0))throw Error('Missing three-way line for '+hand);
  const {main,win,split,loss,zero,sideSplitOnly,sideOnly}=sample;
  const left=jam?[zero,sideSplitOnly,sideOnly]:[0,loss,0];
  const near=(a,b)=>Math.abs(a-b)<1e-7;
  if(!(loss>0)||![main,win,split,loss,...left].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||
    !near(win+split+loss,1)||!near(left[0]+left[1]+left[2],loss)){
    throw Error('Invalid three-way outcomes for '+hand);
  }
  return {action:jam?'推 14bb':'跟 12bb',main,win,split,loss,risk:left[0],conditional:left.map(x=>x/loss)};
}

function compare({hand}){
  if(!hands.includes(hand))throw Error('Invalid three-way hand '+hand);
  return [hand,...hands.filter(h=>h!==hand)].map(h=>({hand:h,flat:outcome(h,false),jam:outcome(h,true)}));
}

function bar({conditional}){
  return '<span aria-hidden="true" class="tw-bar">'+conditional.map(x=>'<i style="width:'+100*x+'%"></i>').join('')+'</span>';
}

const riskFactors=jam=>pct(jam.loss)+' × '+pct(jam.conditional[0])+' ≈ ';

function panel({flat,jam}){
  const row=(label,read,tone='')=>'<span class="tw-row '+tone+'"><span>'+label+'</span><b>'+read(flat)+'</b><b>'+read(jam)+'</b></span>';
  return row('主池 37bb',r=>'SB '+r.action,'tw-head')+
    row('主池權益',r=>pct(r.main),'tw-main')+
    row('獨贏',r=>pct(r.win))+row('平分',r=>pct(r.split))+row('沒分到',r=>pct(r.loss),'tw-loss')+
    '<strong class="tw-part">只看你沒分到主池的牌局</strong>'+
    '<span class="tw-row tw-bars"><span>剩餘籌碼</span>'+bar(flat)+bar(jam)+'</span>'+
    [2,4,6].map((bb,i)=>row('剩 '+bb+'bb',r=>pct(r.conditional[i]),'tw-stack tw-s'+i)).join('')+
    '<span class="tw-risk">跟到 14bb 後只剩 2bb 的機率<br>'+riskFactors(jam)+'<b>'+pct(jam.risk)+'</b></span>';
}

// The four comparisons work as native radio choices, including before
// hydration. No simulation data or controller enters the browser bundle.
export function threeWayFigure(spec,index){
  const options=compare(spec).map(r=>({label:r.hand,description:'大盲拿 '+r.hand+' 跟注',panel:panel(r)}));
  return '<figure class="hand-compare three-way"><figcaption><strong>'+title+'</strong></figcaption>'+
    '<p>'+setup+'</p><div role="group" aria-label="大盲的手牌">'+handChoices('three-way-'+index,options)+'</div>'+
    '<p>'+pots+'</p><p>'+method+'</p></figure>';
}

export function threeWayText(spec){
  const all=['大盲 | 小盲 | 主池權益 | 獨贏 | 平分 | 沒分到主池 | 全部跟注中剩 2bb','--- | --- | ---: | ---: | ---: | ---: | ---:'];
  const lost=['大盲 | 小盲 | 剩 2bb | 剩 4bb | 剩 6bb','--- | --- | ---: | ---: | ---:'];
  const cases=compare(spec);
  for(const {hand,flat,jam} of cases)for(const r of [flat,jam]){
    all.push([hand,r.action,...[r.main,r.win,r.split,r.loss,r.risk].map(pct)].join(' | '));
    lost.push([hand,r.action,...r.conditional.map(pct)].join(' | '));
  }
  return ['### '+title,setup,'主池 37bb，以下用大盲全部跟注的牌局計算。',all.join('\n'),
    '只看大盲沒分到主池的牌局，以下三種結果合計約 100%。',lost.join('\n'),
    '跟到 14bb 後只剩 2bb 的機率，等於沒分到主池的機率乘以此時連邊池也沒分到的機率。',
    cases.map(({hand,jam})=>'- '+hand+'　'+riskFactors(jam)+pct(jam.risk)).join('\n'),pots,method].join('\n\n');
}
