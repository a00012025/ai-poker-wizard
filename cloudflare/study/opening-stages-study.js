import nodes from './data.js';
import {classes,ranks,handFrequency} from './hand-classes.js';
import {precisePct} from './notation.js';
import {openingHands,packOpening} from './opening-codec.js';
import {comparisonText} from './lesson-comparison.js';
import {parts} from './opening-strategy.js';

function responseData({ids,index,hand},{lines,labels}){
  const n=nodes[ids[index]],line=n.line[0].split('-');
  const first=line.findIndex(c=>c.startsWith('R')),opener=n.positions[first];
  const price=Number(line[first].slice(1));
  const phases=ids.map(id=>{
    const point=nodes[id];
    const at=lines[opener].findIndex(key=>nodes[key].gametype===point.gametype);
    if(at<0||point.actor!==n.actor||point.line[0]!==n.line[0])
      throw Error('Inconsistent opening response '+id);
    return labels[at];
  });
  const books=ids.map(id=>{
    const n=nodes[id];
    const hands=Object.fromEntries(classes.map(h=>[h,{freq:handFrequency(h,n.hands[h])}]));
    return {actions:n.actions,...packOpening({hands,actions:n.actions},classes)};
  });
  return {opener,price,seat:n.actor,index,hand,labels:phases,books};
}

export function stageRangeData({stageRange,focus,nodeIds,sections}){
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
  const reply=sections.find(s=>s.replyRange)?.replyRange;
  return {seat,index,hand:focus,labels,books,reply:reply&&responseData(reply,stageRange)};
}

export function stageMatrixText({seat,index,labels,books,opener,price}){
  const book=opener?books[index]:books[seat][index];
  const node={actions:book.actions,hands:openingHands(book,classes)};
  const blind=seat==='SB';
  const label=opener?'棄牌 / 平跟 / 加到 '+book.actions[2].code.slice(1)+'bb / 全下':blind?'開池 / limp / open jam':'最小加注';
  const title=opener?seat+' 面對 '+opener+' 開到 '+price+'bb':seat;
  const lines=['### '+title+' · '+(labels[index]==='Chip EV'?'':'剩 ')+labels[index]+' · 13×13 '+(opener?'回應範圍':'開池範圍'),
    '右上方是同花，左下方是不同花，對角線是口袋對。各格依序列出'+label+'的頻率。'];
  const rows=[['點數',...ranks],Array(ranks.length+1).fill('---')];
  for(const [i,rank] of [...ranks].entries()){
    rows.push([rank,...classes.slice(i*ranks.length,(i+1)*ranks.length).map(h=>{
      if(opener)return node.hands[h].freq.map(precisePct).join(' / ');
      const {open,limp,jam}=parts(node,h);
      return (blind?[open,limp,jam]:[open]).map(precisePct).join(' / ');
    })]);
  }
  return [...lines,rows.map(row=>'| '+row.join(' | ')+' |').join('\n')].join('\n\n');
}

export function responseText({opener,seat,price,books,hand,labels}){
  const columns=books.map(book=>openingHands(book,classes)[hand].freq);
  const rows=['棄牌','平跟','3bet','全下'].map((name,i)=>[name,columns.map(c=>c[i])]);
  const sizes=books.map(b=>b.actions[2].code.slice(1)+'bb');
  return comparisonText({label:opener+' 開到 '+price+'bb，'+seat+' 拿 '+hand+' 的回應',
    columns:['行動',...labels],rows,note:'各階段 3bet 尺寸依序是 '+sizes.join('、')+'，全下另列。'});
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
