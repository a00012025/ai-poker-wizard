import nodes from './data.js';
import {boardText,inlineCards,suits} from './notation.js';
import {suitDecisions} from './suit-decisions.js';
import {replyPercent} from './reply-equity.js';
import {sameCheckedFlop} from './range-swap.js';
import {flopCaption,handChoices} from './hand-compare.js';

const cache=new WeakMap();
const pct=n=>replyPercent(n).toFixed(2)+'%';
const note='各花色占比取自開池者下這個尺寸後剩下的組數。占比乘上跟注率，四項相加才是整格的跟注率。';
const width=n=>(100*n).toFixed(5)+'%';

function invalid(){
  throw Error('Incompatible suits or raise');
}

function seat(id,hand){
  const node=nodes[id],blind=nodes[node?.parent],flop=nodes[blind?.parent];
  if(!flop||!node.hands?.[hand]||blind.actor!=='BB'||node.actor!==flop.actor||
     node.board!==flop.board||blind.board!==flop.board||node.depth!==flop.depth)invalid();
  const bet=+(blind.pot-flop.pot).toFixed(3),raise=+(node.pot-blind.pot).toFixed(3);
  if(!(raise>bet&&bet>0)||blind.line[1]!=='X-R'+bet||node.line[1]!==blind.line[1]+'-R'+raise)invalid();
  const call=node.actions.findIndex(a=>a.code==='C');
  const all=suitDecisions(id,hand);
  const mass=all.reduce((x,r)=>x+r.reach,0);
  if(call<0||all.length!==4||!(mass>0))invalid();
  const rows=Object.keys(suits).map(suit=>{
    const r=all.find(r=>r.combo[1]===suit&&r.combo[3]===suit);
    if(!(r?.reach>0&&r.freq[call]>=0&&r.freq[call]<=1))invalid();
    return {name:boardText(r.combo),suit:suits[suit],share:r.reach/mass,rate:r.freq[call]};
  });
  const weighted=rows.reduce((x,r)=>x+r.share*r.rate,0);
  const mean=rows.reduce((x,r)=>x+r.rate/4,0);
  if(Math.abs(weighted-node.hands[hand].freq[call])>.00001)invalid();
  return {actor:node.actor,bet,raise,flop,rows,weighted,mean};
}

function view(spec){
  if(cache.has(spec))return cache.get(spec);
  const {from,to,hand}=spec;
  const a=seat(from,hand),b=seat(to,hand);
  if(a.actor===b.actor||!sameCheckedFlop(a.flop,b.flop)||a.bet!==b.bet||a.raise!==b.raise)invalid();
  const {depth,board,pot}=a.flop;
  const data={depth,board,pot,hand,title:'先打 '+a.bet+'bb，大盲加到 '+a.raise+'bb，'+hand+' 怎麼跟？',seats:[a,b]};
  cache.set(spec,data);
  return data;
}

function panel({rows,weighted,mean}){
  return `<span class="sm-totals">
    <span>四種平均<strong>${pct(mean)}</strong></span>
    <span>按組數加權<strong>${pct(weighted)}</strong></span>
  </span>
  <span class="sm-area" aria-hidden="true">${rows.map(({suit,share,rate})=>
    `<span style="width:${width(share)}">${inlineCards(suit)}<i><i style="height:${width(rate)}"></i></i></span>`).join('')}
  </span>
  <span class="sm-row"><span>底牌</span><span>占比</span><span>跟注率</span></span>
  ${rows.map(({name,share,rate})=>
    `<span class="sm-row"><b>${inlineCards(name)}</b><span>${pct(share)}</span><span>${pct(rate)}</span></span>`).join('')}`;
}

export function suitMixFigure(spec,index){
  const data=view(spec);
  const panels=data.seats.map(s=>({label:s.actor,description:s.actor+' 拿 '+data.hand+' 的跟注率',panel:panel(s)}));
  return `<figure class="hand-compare suit-mix">
    ${flopCaption(data,data.title)}
    <div role="group" aria-label="切換開池位置">${handChoices('suit-mix-'+index,panels)}</div>
    <p>每欄的寬度代表那個花色在 ${data.hand} 裡的占比。往上看，<b>綠色</b>越高，越常跟注。整張圖的綠色面積就是跟注率。</p>
    <p>${note}</p>
  </figure>`;
}

export function suitMixText(spec){
  const {depth,board,pot,title,seats}=view(spec);
  return ['### '+boardText(board)+' · '+depth+'bb · 底池 '+pot+'bb',
    'BB 過牌。'+title+note,...seats.flatMap(s=>[
      s.actor+' 四種平均 '+pct(s.mean)+'，按組數加權 '+pct(s.weighted)+'。',
      ['底牌 | 占比 | 跟注率','--- | --- | ---',...s.rows.map(r=>
        [r.name,pct(r.share),pct(r.rate)].join(' | '))].join('\n'),
    ])].join('\n\n');
}
