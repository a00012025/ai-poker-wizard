import nodes from './data.js';
import {available,classes,classSize,handFrequency} from './hand-classes.js';
import {actionLabel} from './evidence.js';
import {opposition} from './opposition.js';
import {precisePct} from './notation.js';
import {initialRate,shiftRows,shiftLabels} from './jam-shift-display.js';

const cache=new WeakMap();
const method='增減先算勝率差再四捨五入。+1% 表示多 1 個百分點。扣掉和你底牌衝突的組合，按到達權重和全下頻率估算單挑攤牌勝率，平手各算一半。忽略前面棄掉的牌，不重算策略或 EV。';
const valid=keys=>Array.isArray(keys)&&keys.length&&keys.every(h=>classes.includes(h))&&new Set(keys).size===keys.length;

// The server keeps all 169 hands. The browser needs only two totals per hero
// and the selectable hands' legal weights and heads-up equities.
export function jamShiftData(spec){
  if(cache.has(spec))return cache.get(spec);
  const {id,code,hero,hands}=spec;
  const n=nodes[id];
  const fail=info=>{throw Error('Invalid jam shift '+id+' / '+code+' / '+info)};
  const index=n?.actions.findIndex(a=>a.code===code&&a.jam&&a.code.startsWith('R'));
  if(n?.street!=='preflop'||n.board||!(index>=0)||!valid(hero)||!valid(hands))fail('input');
  const details=n.hands,mass=n.mass;
  // opposition also serves older, approximate grids. Here a missing hand
  // must not be silently replaced by one of those rounded cells.
  if(mass?.length!==classes.length||classes.some((h,i)=>mass[i]&&!details?.[h]))fail('coverage');
  const ranges=hero.map(hand=>{
    const groups=opposition(n,hand),jam=groups.find(g=>g.code===code);
    if(!(jam?.weight>0)||!Number.isFinite(jam.won))fail(hand);
    return {hand,jam,groups};
  });
  const reader={
    hero:ranges.map(({hand,jam:{weight,won}})=>({hand,weight,won})),
    hands:hands.map(hand=>{
      const d=details[hand],rate=handFrequency(hand,d)?.[index];
      if(!(d?.reach>0)||!(rate>=0&&rate<=1))fail(hand);
      const rows=ranges.map(({hand:our,jam,groups})=>{
        // A zero-frequency jam can still be explored using the same
        // showdown matchup from another action at this decision.
        const match=(rate?[jam]:groups).flatMap(g=>g.kept).find(row=>row.name===hand);
        const weight=d.reach*available(our,hand)/classSize(hand);
        if(!Number.isFinite(match?.eq)||!(weight>0&&jam.weight>weight*rate))fail(our+' / '+hand);
        return {available:weight,eq:match.eq};
      });
      return {hand,rate,rows};
    })
  };
  const size=Number(code.slice(1));
  const action=size<n.depth?'全下有效籌碼 '+size+'bb':actionLabel(n.actions[index],n);
  const title=n.actor+' '+action+'，勝率怎麼變？';
  const model={reader,title,method};
  cache.set(spec,model);
  return model;
}

export function jamShiftText(spec){
  const {reader,title,method}=jamShiftData(spec);
  const rows=['對手 | 全下頻率 | 你拿 | 對這手的勝率 | 這手全下組數 | 全部全下組數 | 你的勝率 | 增減',
    '--- | --- | --- | ---: | ---: | ---: | ---: | ---:'];
  for(const choice of reader.hands)for(const rate of [initialRate(choice),1-initialRate(choice)]){
    for(const row of shiftRows(reader,choice,rate)){
      const r=shiftLabels(row);
      rows.push([choice.hand,precisePct(choice.rate)+' → '+precisePct(rate),row.hand,precisePct(row.against),
        r.contribution,r.total,r.equity,r.delta].join(' | '));
    }
  }
  return ['### '+title,'每列只改對手的一手牌。箭頭左邊是原解，右邊是這次的假設，其餘手牌維持原樣。',
    rows.join('\n'),method].join('\n\n');
}
