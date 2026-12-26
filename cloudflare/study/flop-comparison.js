import reports from './flops-data.json' with {type:'json'};
import {ranks} from './hand-classes.js';
import {boardText,seatOrder,suits} from './notation.js';
import {percent} from './comparison-insights.js';

// Keep the full study grid, including missing cells. The browser can import
// this module with the other flop tools before the reports have arrived.
export const depths=[10,12,14,17,20,25,30,35,40,50,60,80,100];
export const positions=seatOrder.slice(0,-2);
export const get=(depth,pos,role)=>reports[depth+'-'+pos+'-'+role];
export const captions={bet:'下注頻率',small:'小注率',eq:'範圍權益'};

function price(depth,size){
  // Two players each put in the open size, plus the folded SB and 1bb ante.
  const pot=+(2*size+1.5).toFixed(1),stack=+(depth-size).toFixed(1);
  return {size,pot,stack,spr:stack/pot};
}

export function studyCaption({depth,pos,role},{size,pot,stack,spr}){
  return `${depth}bb，${pos} 開到 ${size}bb，只有 BB 跟。`+
    `翻牌底池 ${pot}bb，兩家各剩 ${stack}bb，後手與底池比（SPR）是 ${spr.toFixed(2)}。`+
    (role==='ip'?'BB 過牌，輪到 '+pos+'。':'翻牌由 BB 先行。');
}

export function turnSizing({stack,pot}){
  const bet=(stack-pot)/3;
  const setup=`想讓轉牌剛好能推一個底池，翻牌該打多少？現在底池 ${pot}bb，兩家各剩 ${stack}bb。`+
    `假設對手跟注，翻牌每打 1bb，底池就多 2bb，後手則少 1bb。後手和底池的差距會縮小 3bb。`+
    `所以用（${stack} − ${pot}）÷ 3，算出來約 ${+bet.toFixed(2)}bb`;
  if(bet<1)return setup+`，比最低下注額 1bb 還小。就算只打 1bb 被跟，轉牌底池也會有 ${pot+2}bb，`+
    `剩下 ${stack-1}bb 全下只占底池的 ${percent(100*(stack-1)/(pot+2))}。`;
  return setup+`，等於底池的 ${percent(100*bet/pot)}。`+
    '這是規劃後續下注的試算，原解不一定提供這個尺寸。';
}

// Name a concrete holding to inspect, before either player's preflop
// weights. A designation such as 85 represents ranks, not all sixteen combos.
function clue(board){
  const cards=board.match(/../g),points=cards.map(c=>c[0]);
  const [a,b]=[...new Set(points)];
  if(!b){
    const remaining=Object.keys(suits).find(s=>!board.includes(a+s));
    return '剩 '+boardText(a+remaining)+' 能做四條';
  }
  const paired=points.some((r,i)=>points.indexOf(r)!==i);
  if(!paired){
    const runs=[];
    for(let i=0;i<10;i++){
      const draw=[...(ranks+'A').slice(i,i+5)].filter(r=>!points.includes(r));
      if(draw.length===2)runs.push(draw.at(-1)==='A'?draw.reverse().join(''):draw.join(''));
    }
    if(runs.length)return runs.join('、')+' 可成順';
  }
  const count=Object.keys(suits).filter(s=>!board.includes(a+s)&&!board.includes(b+s)).length;
  return a+b+'s 可成'+(paired?'葫蘆':'頂兩對')+'，剩 '+count+' 組';
}

const gapFromMean=g=>Math.abs(g.exampleBet-g.bet);
export function exampleNote(g){
  if(gapFromMean(g)<5)return '';
  return `整組平均打 ${g.bet.toFixed(2)}%，用來對照的 ${boardText(g.board)} 打 ${g.exampleBet.toFixed(2)}%，差 ${gapFromMean(g).toFixed(2)}%。`+
    '比較下注頻率最高和最低的兩面，哪些底牌能做成強牌？翻前哪一方會保留比較多這些牌？';
}

export function boardExamples(g){
  const rows=[];
  if(g.min.bet===g.max.bet)rows.push(['代表',g.board,g.exampleBet]);
  else{
    rows.push(['最低',g.min.board,g.min.bet]);
    if(g.min.board!==g.board&&g.max.board!==g.board)rows.push([gapFromMean(g)<5?'近平均':'對照',g.board,g.exampleBet]);
    rows.push(['最高',g.max.board,g.max.bet]);
  }
  return rows.map(([label,board,bet])=>({label,board,bet,clue:clue(board)}));
}

function positionPattern(s,rows,current){
  const others=rows.filter(x=>x!==current&&!x.thin&&x.size===current.size);
  if(!others.length)return '';
  if(s.role==='bb'&&s.metric==='bet'&&[current,...others].every(x=>x.value<.1)){
    return `開到 ${current.size}bb 的 ${others.length+1} 個位置，BB 在這組牌面都領打不到 0.1%。`+
      '實戰可以先過牌，把時間留給下一個決定。對手打小注時，哪些牌有能力加注，哪些牌只能跟？';
  }
  const other=others.sort((a,b)=>Math.abs(current.value-b.value)-Math.abs(current.value-a.value))[0];
  const [a,b]=[current,other].sort((x,y)=>positions.indexOf(x.pos)-positions.indexOf(y.pos));
  const line=s.role==='ip'?'大盲過牌後，開池方的':'大盲先行時的';
  const pair=(a,b)=>[a,b].map(v=>Math.abs(a-b)<.5?v.toFixed(2)+'%':percent(v)).join(' 和 ');
  const compare=`${a.pos} 和 ${b.pos} 都開到 ${a.size}bb。${line}${captions[s.metric]}分別是 ${pair(a.value,b.value)}。`;
  const bet=b.group.bet-a.group.bet,small=b.group.small-a.group.small,big=bet-small;
  if(s.metric==='eq'){
    const reverse=(b.value-a.value)*bet<0&&Math.min(Math.abs(b.value-a.value),Math.abs(bet))>=.5;
    return compare+'總下注頻率是 '+pair(a.group.bet,b.group.bet)+'。'+(reverse?'權益較低的那一邊反而更常下注。':'');
  }
  const move=x=>Math.abs(x)<.05?'幾乎不變':(x>0?'多了 ':'少了 ')+Math.abs(x).toFixed(1)+'%';
  if(small*big<0&&Math.min(Math.abs(small),Math.abs(big))>=.5){
    return compare+`小注${move(small)}，超過 40% 底池的下注卻${move(big)}。`;
  }
  if(s.metric==='small')return compare+'換成總下注頻率，兩桌分別打 '+percent(a.group.bet)+' 和 '+percent(b.group.bet)+'。';
  if(Math.abs(bet)<.1)return compare+'兩桌總下注頻率相差不到 0.1%，可以再對照兩邊的下注尺寸。';
  const main=Math.abs(small)>Math.abs(big)?'40% 底池以內的小注'+move(small):'超過 40% 底池的下注'+move(big);
  return compare+'其中，'+main+'。';
}

function depthException(s,rows,current){
  if(s.metric!=='bet')return '';
  const [first,second]=rows;
  if(s.role==='bb'&&rows.length>=5&&first.value>=5&&first.size===second.size&&rows.slice(1).every(x=>x.value<.5)){
    return `${first.depth}bb 是例外，BB 領打 ${first.value.toFixed(2)}%。${second.depth}bb 同樣開到 ${first.size}bb，領打只剩 ${second.value.toFixed(2)}%。`+
      `兩桌的後手從 ${first.spr.toFixed(2)} 變成 ${second.spr.toFixed(2)} 個底池。再往深看，已收錄的 ${rows.length-2} 個碼量都領打不到 0.5%。`;
  }
  if(current.value<99)return '';
  const shift=x=>Math.abs(current.group.small-x.group.small);
  const other=rows.filter(x=>x.value>=99&&shift(x)>=20).sort((a,b)=>shift(b)-shift(a))[0];
  if(!other)return '';
  const [a,b]=[current,other].sort((x,y)=>x.depth-y.depth);
  return `${a.depth}bb 和 ${b.depth}bb 幾乎每手牌都打，下注頻率分別為 ${a.value.toFixed(2)}%、${b.value.toFixed(2)}%。`+
    `小注率卻從 ${a.group.small.toFixed(2)}% 變成 ${b.group.small.toFixed(2)}%。`+
    `兩桌各剩 ${a.spr.toFixed(2)} 和 ${b.spr.toFixed(2)} 個底池。拿到強牌想打光，試算看看翻牌打小被跟，後面兩條街各要打多大？`;
}

// When neither near-constant betting nor a lone short-stack lead stands out,
// look for a local change of sign relative to each table's own baseline.
function depthPattern(s,stack,current){
  const rows=stack.filter(x=>!x.thin),index=rows.indexOf(current);
  const exception=depthException(s,rows,current);
  if(exception)return exception;
  const crosses=x=>current.delta*x.delta<0&&Math.min(Math.abs(current.delta),Math.abs(x.delta))>=.5;
  const next=[rows[index-1],rows[index+1]].filter(Boolean).sort((a,b)=>
    crosses(b)-crosses(a)||(b.size===current.size)-(a.size===current.size)||
    Math.abs(current.value-b.value)-Math.abs(current.value-a.value))[0];
  if(!next)return '';
  const [a,b]=[current,next].sort((x,y)=>x.depth-y.depth);
  const diff=x=>(x.delta>0?'高 ':'低 ')+Math.abs(x.delta).toFixed(1)+'%';
  const change=crosses(next)?
    `${a.depth}bb 的${captions[s.metric]}比全牌面${diff(a)}，${b.depth}bb 反而${diff(b)}。`:
    `從 ${a.depth}bb 換到 ${b.depth}bb，${captions[s.metric]}從 ${percent(a.value)} 變成 ${percent(b.value)}。`;
  const open=a.size===b.size?`兩桌都開到 ${a.size}bb。`:`開池也從 ${a.size}bb 換成 ${b.size}bb。`;
  const after=x=>((x.spr-.5)/2).toFixed(2);
  return change+open+`假設翻牌打半池被跟，轉牌後手分別剩 ${after(a)} 和 ${after(b)} 個底池。`;
}

export function comparison(s){
  const rows=depths.map(depth=>positions.map(pos=>{
    const entry=get(depth,pos,s.role),group=entry?.groups[s.texture];
    if(!group)return {depth,pos,missing:depth===10&&pos==='CO'?'不開池':'未收錄'};
    const value=group[s.metric];
    return {depth,pos,group,value,delta:value-entry.groups.all[s.metric],thin:entry.$thinRaise,...price(depth,entry.size)};
  }));
  const cells=rows.flat().filter(x=>!x.missing);
  const stack=rows.map(row=>row[positions.indexOf(s.pos)]);
  const current=stack.find(x=>x.depth===s.depth);
  const seats=cells.filter(x=>x.depth===s.depth);
  const active=stack.filter(x=>!x.missing);
  const sameDepth=current.thin?'':positionPattern(s,seats,current);
  const sameSeat=current.thin?'':depthPattern(s,active,current);
  const values=cells.map(x=>x.value);
  // Keep at least five percentage points on the scale. Tiny differences
  // between nearly pure checks or bets should not span the whole palette.
  const hi=Math.max(5,Math.ceil(Math.max(...values)));
  const lo=Math.min(hi-5,Math.floor(Math.min(...values)));
  return {rows,stack,current,sameDepth,sameSeat,lo,hi,thin:cells.filter(x=>x.thin)};
}
