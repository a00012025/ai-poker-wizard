import nodes from './data.js';
import {classes,ranks} from './hand-classes.js';
import {precisePct} from './notation.js';
import {openingHands,packOpening} from './opening-codec.js';
import {comparisonText} from './lesson-comparison.js';
import {parts} from './opening-strategy.js';

export function stageRangeData({stageRange,focus,nodeIds}){
  if(!stageRange)return;
  const {labels,lines}=stageRange;
  const seat=nodes[nodeIds[0]].actor;
  const index=lines[seat].indexOf(nodeIds[0]);
  const books=Object.fromEntries(Object.entries(lines).map(([position,ids])=>{
    const samples=ids.map(id=>{
      const n=nodes[id];
      return {actions:n.actions,...packOpening(n,classes)};
    });
    return [position,samples];
  }));
  return {seat,index,hand:focus,labels,books};
}

export function stageMatrixText({seat,index,labels,books}){
  const book=books[seat][index];
  const node={actions:book.actions,hands:openingHands(book,classes)};
  const blind=seat==='SB';
  const label=blind?'開池 / limp / open jam':'最小加注';
  const lines=['### '+seat+' · '+(index?'剩 ':'')+labels[index]+' · 13×13 開池範圍',
    '右上方是同花，左下方是不同花，對角線是口袋對。各格依序列出'+label+'的頻率。'];
  const rows=[['點數',...ranks],Array(ranks.length+1).fill('---')];
  for(const [i,rank] of [...ranks].entries()){
    rows.push([rank,...classes.slice(i*ranks.length,(i+1)*ranks.length).map(h=>{
      const {open,limp,jam}=parts(node,h);
      return (blind?[open,limp,jam]:[open]).map(precisePct).join(' / ');
    })]);
  }
  return [...lines,rows.map(row=>'| '+row.join(' | ')+' |').join('\n')].join('\n\n');
}

export function stageRangeText({stageRange,focus}){
  const {labels,lines}=stageRange;
  const rows=[];
  for(const [seat,ids] of Object.entries(lines)){
    for(const hand of [undefined,focus]){
      const name=seat+(hand?' '+hand:' 全範圍');
      const mixes=ids.map(id=>parts(nodes[id],hand));
      rows.push([name+' 開池',mixes.map(r=>r.open)]);
      if(seat==='SB')rows.push([name+' limp',mixes.map(r=>r.limp)],[name+' open jam',mixes.map(r=>r.jam)]);
    }
  }
  const sizes=lines.SB?.map(id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code.slice(1)+'bb');
  const note=sizes?'SB 開池尺寸依序為 '+sizes.join('、')+'，另外列出 open jam。':'開池指最小加注到 2bb。';
  return comparisonText({columns:['位置與手牌',...labels],rows,label:'30bb 對稱碼量 · 開池範圍',note});
}
