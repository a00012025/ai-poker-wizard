import nodes from './data.js';
import {boardText,frequencyText,inlineCards} from './notation.js';
import {sameCheckedFlop} from './range-swap.js';
import {replyFlow,replyFork} from './reply-flow.js';
import {flopCaption,handChoices} from './hand-compare.js';

const cache=new WeakMap();
const note='扣掉公牌和手牌後，按 BB 剩餘組數算各行動占比，加注合計所有尺寸。權益假設雙方都不再下注，直接攤牌。BB 棄牌時，開池者直接拿走整池。遇到加注，還得算跟注的價格。';

function invalid(reason){
  throw Error('Invalid reply pair: '+reason);
}

function response(id,combo){
  // Use the exact response node as the selected price. A hand absent at
  // this size must never fall back to a different wager or another suit.
  const seat=nodes[nodes[id].parent].actor;
  const r=replyFlow(id,seat,combo);
  if(!r||r.id!==id||r.shove||r.actor!=='BB')invalid(id+' '+combo);
  const delta=r.call.mass&&r.raise.mass?100*(r.raise.equity-r.call.equity):null;
  return {hero:r.hero,combo:r.combo,rate:frequencyText(r.rate),mass:+r.total.mass.toFixed(2),
    delta,...replyFork(r)};
}

function change(seats,format=x=>x){
  if(seats.some(s=>s.delta==null))return '';
  const diffs=seats.map(({hero,delta})=>{
    if(Math.abs(delta)<.05)return hero+' 幾乎相同';
    return hero+(delta>0?' 多 ':' 少 ')+Math.abs(delta).toFixed(1)+' 個百分點';
  });
  return 'BB 加注時，'+boardText(seats[0].combo)+' 的攤牌權益跟 BB 跟注時相比，'+diffs.map(format).join('，')+'。';
}

function view(spec){
  if(cache.has(spec))return cache.get(spec);
  const {from,to,combos}=spec;
  const a=nodes[from],b=nodes[to],left=nodes[a?.parent],right=nodes[b?.parent];
  if(!left||!right||a.actor!=='BB'||b.actor!=='BB'||left.actor===right.actor||
    !sameCheckedFlop(left,right)||a.pot!==b.pot||a.line[1]!==b.line[1]||!(a.pot>left.pot))
    invalid('expected the same flop, pot, stacks and bet after BB checked');
  if(!Array.isArray(combos)||!combos.length)invalid('missing hands');
  const seen=new Set();
  const hands=combos.map(combo=>{
    const seats=[response(from,combo),response(to,combo)],key=seats[0].combo;
    if(key!==seats[1].combo||seen.has(key))invalid(combo);
    seen.add(key);
    return {name:boardText(key),seats};
  });
  const {board,depth,pot}=left;
  const data={board,depth,pot,bet:+(a.pot-pot).toFixed(3),hands};
  cache.set(spec,data);
  return data;
}

function seatPanel({hero,rate,mass,fan,split},bet){
  return `<span class="rp-seat">
    <span class="rp-rate"><b>${hero}</b><span>打 ${bet}bb 的頻率 ${rate}</span><span>BB ${mass} 組</span></span>
    ${fan}
    <span class="rp-grid">${split.map(({label,color,share,equity})=>`
      <span style="--reply:${color}">
        <b>BB ${label}</b><strong>${share}</strong>
        <span>${hero} 權益</span><b>${equity}</b>
      </span>`).join('')}
    </span>
  </span>`;
}

export function replyPairFigure(spec,index){
  const data=view(spec);
  const panels=data.hands.map(({name,seats})=>{
    const insight=change(seats,s=>`<b>${s}</b>`);
    return {
      label:inlineCards(name),description:name+' 面對 BB 的三種回應',
      panel:seats.map(s=>seatPanel(s,data.bet)).join('')+
        (insight?`<span class="rp-insight">${inlineCards(insight)}</span>`:'')
    };
  });
  return `<figure class="reply-pair hand-compare">
    ${flopCaption(data,'打 '+data.bet+'bb，BB 怎麼接？')}
    <div role="group" aria-label="兩個位置都拿同一手牌">${handChoices('rp-'+index,panels)}</div>
    <p>${note}</p>
  </figure>`;
}

export function replyPairText(spec){
  const {board,depth,pot,bet,hands}=view(spec);
  const lines=['### '+boardText(board)+' · '+depth+'bb · 底池 '+pot+'bb',
    'BB 過牌，開池者下注 '+bet+'bb。'+note];
  for(const {name,seats} of hands){
    const insight=change(seats);
    lines.push('**'+name+'** 下注 '+bet+'bb 的頻率是 '+seats.map(s=>s.hero+' '+s.rate).join('、')+'。');
    lines.push(['開池者 | BB 回應 | BB 組數 | BB 行動占比 | 開池者攤牌權益',
      '--- | --- | --- | --- | ---',
      ...seats.flatMap(s=>s.split.map(x=>[s.hero,x.label,x.mass,x.share,x.equity].join(' | ')))
    ].join('\n'));
    if(insight)lines.push(insight);
  }
  return lines.join('\n\n');
}
