import nodes from './data.js';
import {boardText,inlineCards} from './notation.js';
import {replyFlow} from './reply-flow.js';
import {replyPercent} from './reply-equity.js';
import {flopCaption,handChoices} from './hand-compare.js';

const cache=new WeakMap();
const note='假設大盲原本會棄的牌可以免費看到河牌。把他能分到的底池乘上棄牌率，就是讓這批牌放棄的權益。只算原來的底池，還沒算跟注、加注和後續行動。';
const pct=n=>replyPercent(n).toFixed(2)+'%';
const bb=n=>n.toFixed(3)+'bb';

function invalid(){
  throw Error('Invalid fold comparison');
}

function view(spec){
  if(cache.has(spec))return cache.get(spec);
  const {prices,combos}=spec;
  if(!Array.isArray(prices)||prices.length<2||prices.length>3||!Array.isArray(combos)||combos.length!==2)invalid();
  const parent=nodes[prices[0]]?.parent,flop=nodes[parent];
  if(flop?.line[1]!=='X'||flop.board.length!==6)invalid();
  const {actor,board,depth,pot}=flop;
  const offers=prices.map(id=>{
    const node=nodes[id];
    if(node?.parent!==parent||node.actor!=='BB'||!(node.pot>pot))invalid();
    const hands=combos.map(combo=>{
      const r=replyFlow(id,actor,combo);
      if(!r||r.id!==id||r.shove||!r.fold.mass)invalid();
      return {name:boardText(r.combo),fold:r.fold.share,equity:1-r.fold.equity,gain:pot*r.denied};
    });
    if(hands[0].name===hands[1].name)invalid();
    return {hands,price:+(node.pot-pot).toFixed(3)};
  });
  if(new Set(offers.map(o=>o.price)).size!==offers.length)invalid();
  const detail={board,depth,pot,actor,offers};
  cache.set(spec,detail);
  return detail;
}

function block({name,fold,equity,gain}){
  return `<span class="denial-hand">
    <span><strong>${inlineCards(name)}</strong><b>多拿 ${bb(gain)}</b></span>
    <span class="denial-stake" aria-hidden="true">
      <i style="width:${100*fold}%"><i style="width:${100*equity}%"></i></i>
    </span>
    <span>大盲棄牌 ${pct(fold)}<span>這批牌有 ${pct(equity)} 權益</span></span>
  </span>`;
}

export function denialFigure(spec,index){
  const data=view(spec);
  const panels=data.offers.map(({price,hands})=>({
    label:price+'bb',description:data.actor+' 下注 '+price+'bb',
    panel:hands.map(block).join(''),
  }));
  return `<figure class="hand-compare denial">
    ${flopCaption(data,data.actor+' 打多少，能讓大盲放棄多少權益？')}
    <div role="group" aria-label="切換下注大小">${handChoices('denial-'+index,panels)}</div>
    <p>整條是原有底池。淺色框的寬度代表大盲棄牌率，<b>亮色</b>是這批牌原本能分走的部分。</p>
    <p>${note}</p>
  </figure>`;
}

export function denialText(spec){
  const {board,depth,pot,actor,offers}=view(spec);
  const rows=offers.flatMap(({price,hands})=>hands.map(h=>
    [price+'bb',h.name,pct(h.fold),pct(h.equity),bb(h.gain)].join(' | ')));
  return ['### '+boardText(board)+' · '+depth+'bb · 底池 '+pot+'bb',
    '大盲過牌，'+actor+' 下注。'+note,
    ['下注額 | '+actor+' 底牌 | 大盲棄牌率 | 棄牌群的攤牌權益 | '+actor+' 從這批棄牌多拿的底池',
      '--- | --- | --- | --- | ---',...rows].join('\n')].join('\n\n');
}
