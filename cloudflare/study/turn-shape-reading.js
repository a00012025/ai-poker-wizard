import nodes from './data.js';
import {boardText,frequencyText,inlineCards} from './notation.js';
import {turnCompare} from './turn-compare.js';
import {turnShapes} from './turn-shapes.js';
import {unpackTurnShape,bandLabels as bands} from './turn-shape-codec.js';

const made=['高牌','一對','兩對','三條','順子','同花','葫蘆以上'];
const tag=['A','B'];
const value=n=>n===-1?'＜0.1%':n===1001?'＞99.9%':(n/10).toFixed(1)+'%';
const part=n=>Math.min(1000,Math.max(0,n));
const show=pair=>pair.map(value).join(' → ');
const difference=([a,b])=>part(b)-part(a);
const across=rows=>rows[0].map((_,i)=>rows.map(r=>r[i]));
const paired=board=>new Set(board.match(/../g).map(c=>c[0])).size<4;

function sides(rows,data){
  const {spot,actor}=rows[0];
  return [spot.ip,spot.oop].map((name,i)=>({
    name,mean:rows.map(r=>frequencyText(nodes[r.id].equity[name])),
    bands:across(data.map(d=>d[i][0])),made:across(data.map(d=>d[i][1])),
  })).sort((a,b)=>Number(b.name===actor)-Number(a.name===actor));
}

// Four rounded contributions enter the change in the two outer bands,
// so leave 0.2 percentage points of slack before attributing a majority.
function explainShift([a,b],mean){
  const sign=Math.sign(mean);
  const low=(b[0]-a[0])*sign,top=(b[1]-a[1])*sign;
  const half=Math.abs(mean)*500;
  if(low+top<half-2.1)return '扣掉兩端的影響，這次平均勝率的'+
    (mean>0?'上升':'下降')+'有一半以上來自中間兩段。';
  if(low+top>half+2.1&&top< -1)return mean>0?
    '勝率最低這段拉低平均的幅度縮小了，足以抵銷最高那段減少的貢獻。':
    '勝率最高這段對平均的貢獻增加了，仍抵不過最低那段帶來的降幅。';
  return '';
}

function explainMean([first,next],actor){
  function phrase(i){
    const direction=i===0?'拉低':'拉高';
    const points=n=>(Math.abs(n)/10).toFixed(1);
    const label=i===0?'不到 25%':'至少 75%';
    return '勝率'+label+' 的牌在 A 把平均'+direction+' '+points(first[i])+' 個百分點，在 B '+direction+' '+points(next[i])+' 個百分點。';
  }
  return '把 '+actor+' 的每手牌跟平分底池相比。'+phrase(0)+phrase(1);
}

function observation(side,other,rows,data){
  const {name,bands:shares}=side,top=shares[3];
  const move=difference(top),mean=rows[1].equity-rows[0].equity;
  const reverse=Math.abs(mean)>=.01&&Math.abs(move)>=10&&mean*move<0;
  const title=reverse?name+(mean>0?' 平均勝率升高，勝率達 75% 的牌卻變少':' 平均勝率降低，勝率達 75% 的牌卻變多'):
    name+' 和 '+other.name+' 的轉牌勝率分布';
  const notes=[],extra=[];
  const bottom=shares[0];
  if(Math.abs(move)>=10||Math.abs(difference(bottom))>=10){
    notes.push('從 A 換到 B，'+name+' 勝率不到 25% 的牌占 '+show(bottom)+'，達 75% 的牌占 '+show(top)+'。');
  }
  const lead=top.map((p,i)=>part(p)-part(other.bands[3][i]));
  if(lead[0]*lead[1]<0&&lead.every(d=>Math.abs(d)>=10)){
    const [a,b]=lead[0]>0?[name,other.name]:[other.name,name];
    notes.push('只比勝率最高這段，A 裡 '+a+' 的占比高於 '+b+'，B 則是 '+b+' 的占比較高。');
  }
  if(reverse){
    const impact=data.map(d=>d[2]);
    const shift=explainShift(impact,mean);
    if(shift)notes.splice(1,0,shift);
    extra.push(explainMean(impact,name));
  }
  // A change in a marginal does not say which holdings crossed a boundary.
  const opposite=side.made.findLastIndex(m=>Math.abs(move)>=10&&
    Math.abs(difference(m))>=10&&move*difference(m)<0);
  if(opposite>=2){
    extra.push(name+' 的'+made[opposite]+'占比是 '+show(side.made[opposite])+
      '，和勝率達 75% 的牌往不同方向走。牌型只看眼前六張牌，勝率還要看 '+other.name+' 留下哪些牌。');
  }
  const bets=data.map(d=>d[3]);
  const covered=bets.every(n=>n!==null);
  if(covered&&Math.abs(difference(bets))>=50&&Math.min(...top)>=10){
    notes.push(name+' 拿到勝率至少 75% 的牌後，下注率從 '+value(bets[0])+' 變成 '+value(bets[1])+'。');
  }
  return {title,notes,extra,covered};
}

export function turnPair(a,b){
  if(typeof a!=='string'||typeof b!=='string'||a===b)return null;
  const view=turnCompare(a);
  if(!view||view.current.status!=='ready')return null;
  const route=view.byRoute.find(r=>r.id===b);
  const second=route||view.byTurn.find(r=>r.id===b);
  if(second?.status!=='ready')return null;
  return {rows:[view.current,second],axis:route?'line':'card'};
}

function compare(a,b){
  const pair=turnPair(a,b);
  if(!pair)return null;
  const {rows,axis}=pair,shapes=turnShapes([a,b]);
  if(!shapes[a]||!shapes[b])return null;
  const data=[shapes[a],shapes[b]].map(unpackTurnShape);
  const columns=sides(rows,data);
  const labels=rows.map(r=>axis==='line'?r.label:'轉牌 '+boardText(r.turn));
  const {actor,role,spot}=rows[0];
  const step=role==='oop'?actor+' 轉牌先行':spot.oop+' 轉牌已過牌，輪到 '+actor;
  const {title,notes,extra,covered}=observation(...columns,rows,data);
  const guide=[
    ...extra,
    '每條路線都從當下兩家的完整範圍出發。兩手底牌的到達權重相乘，排除撞牌，再按合法配牌的總重換算。各自加總為 100%，占比減少不一定代表組數減少。',
    '按每手對上另一家範圍的攤牌勝率分組，平分底池各算一半。剛好 25%、50%、75% 歸到較高那段。各項分開取到小數一位，加總可能有尾差。',
    '某段對平均勝率的影響，等於該段占比乘上段內平均勝率和 50% 的差。例如勝率 10% 的牌占整體 5%，就把平均拉低 2 個百分點。',
    '成牌只算兩張底牌和四張公牌裡最好的五張，每手只算一次。葫蘆以上包含四條和同花順。'+
      (rows.some(r=>paired(r.board))?'公牌成對時，手裡沒配到也可能已經有一對。':''),
    covered?'分段下注率只看當下行動者，包含全下。按該段有行動明細的合法配牌權重估算，A 和 B 各涵蓋該段至少 99.5%。這和直接看整個範圍的下注率，分母不同。':
      '至少一邊沒有勝率達 75% 的牌，或該段行動明細的涵蓋率不到 99.5%，因此不比較這段的下注率。',
  ];
  return {columns,labels,step,title,notes,guide,axis,actor};
}

function matrix(seats,key,labels){
  return labels.flatMap((name,i)=>{
    const cells=seats.flatMap(s=>s[key][i]);
    if(key==='made'&&!cells.some(Boolean))return [];
    return [[name,...cells.map(value)]];
  });
}

function stripe(side){
  return `<div class="ts-side"><div><strong>${side.name}</strong><span>平均勝率</span></div>
    ${tag.map((label,j)=>{
      const widths=side.bands.map(b=>part(b[j]));
      const brief=bands.map((label,i)=>label+' 占 '+value(side.bands[i][j])).join('，');
      const bandsHTML=widths.map(w=>`<i style="flex:${w}"></i>`).join('');
      return `<div><b>${label}</b><span class="ts-band" role="img" aria-label="${brief}">${bandsHTML}</span><strong>${side.mean[j]}</strong></div>`;
    }).join('')}</div>`;
}

function detail(columns,key,labels){
  const rows=matrix(columns,key,labels);
  const heading=columns.flatMap(s=>tag.map(mark=>`<th scope="col">${s.name} ${mark}</th>`));
  return `<table><thead><tr><th scope="col">${key==='bands'?'勝率':'成牌'}</th>${heading.join('')}</tr></thead>
    <tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export function turnShapeHTML(a,b){
  const model=compare(a,b);
  if(!model)return '';
  const {columns,labels,title,notes,guide,step}=model;
  return `<section class="turn-shapes">
    <h3>${title}</h3><small>兩家全範圍 · ${step}</small>
    <div class="ts-routes">${labels.map((l,i)=>`<span><b>${tag[i]}</b>${inlineCards(l)}</span>`).join('')}</div>
    <div class="ts-legend">${bands.map(l=>`<span>${l}</span>`).join('')}</div>
    <div class="ts-seats">${columns.map(stripe).join('')}</div>
    ${notes.map(n=>`<p>${n}</p>`).join('')}
    <details class="turn-flow" data-flow-a="${a}" data-flow-b="${b}">
      <summary>追蹤 ${model.actor} 的兩張底牌，${model.axis==='card'?'換張轉牌':'換條路線'}後勝率落在哪一段？</summary>
      <div></div>
    </details>
    <details><summary>分段占比、成牌和算法</summary>
      ${detail(columns,'bands',bands)}${detail(columns,'made',made)}
      ${guide.map(text=>`<p>${text}</p>`).join('')}
    </details>
  </section>`;
}

export function turnShapeText(a,b){
  const model=compare(a,b);
  if(!model)return '';
  const {columns,labels,title,notes,guide,step}=model;
  const table=(label,rows)=>[
    [label,...columns.flatMap(s=>tag.map(mark=>s.name+' '+mark))],
    ['---',...Array(4).fill('---:')],...rows
  ].map(row=>'| '+row.join(' | ')+' |').join('\n');
  const average=['平均勝率',...columns.flatMap(s=>s.mean)];
  return ['## '+title,'兩家全範圍 · '+step,labels.map((l,i)=>'- '+tag[i]+'　'+l).join('\n'),
    table('勝率',[average,...matrix(columns,'bands',bands)]),...notes,
    table('成牌',matrix(columns,'made',made)),...guide].join('\n\n');
}
