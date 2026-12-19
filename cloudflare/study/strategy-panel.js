import {share} from './share.js';
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';
import {seats,selectControl} from './pair-grid.js';
import {renderEvidence,approximate,matrixCells} from './evidence.js';

const numeric=x=>(x*100).toFixed(1)+'%';
const colors={fold:'#65748d',call:'#64e1b4',raise:'#ffbd79',jam:'#f18cbe'};
const labels={fold:'蓋',call:'跟／補／過',raise:'非全下加注',jam:'推'};
const exact=new Map();
const index=new Map(tables.map(t=>['MTTGeneral_ICM8m'+t.field+'PT'+t.stage+'/'+t.stacks,t]));

export function lineKey(n){
  const actions=n.line[0].split('-');
  const live=actions.filter(x=>x&&x!=='F');
  if(!live.length)return n.actor;
  const first=seats[actions.indexOf(live[0])];
  if(live.length===1&&live[0]==='C'&&n.actor==='BB')return 'BB-limp';
  if(live.some(c=>!c.startsWith('R')))return;
  const parent=nodes[n.parent];
  const suffix=parent?.actions.find(a=>a.code===live.at(-1))?.jam?'-jam':'';
  if(live.length===1&&n.actor==='BB')return 'BB-'+first+suffix;
  if(first!=='BTN'||actions[6]!=='F')return;
  if(live.length===2&&n.actor==='BTN')return 'BTN-BB3'+suffix;
  if(live.length===3&&n.actor==='BB'&&!parent?.line[0].includes('RAI'))return 'BB-BTN4'+suffix;
}

for(const [id,n] of Object.entries(nodes)){
  if(n.board)continue;
  const key=lineKey(n);
  if(!key)continue;
  const table=index.get(n.gametype+'/'+n.stacks);
  if(table)table.lines[key]??=id;
  if(n.mode==='ChipEV'&&!id.startsWith('x-'))exact.set(n.stacks+'/'+key,id);
}

export function baseline(t,key){
  return exact.get(t.stacks+'/'+key);
}

export function actionShares(n,hand){
  const result={fold:0,call:0,raise:0,jam:0};
  const freq=hand&&(n.hands[hand]?.freq||approximate(n,hand));
  if(hand&&!freq)return null;
  n.actions.forEach((a,i)=>{
    const k=a.code==='F'?'fold':['C','X'].includes(a.code)?'call':a.jam?'jam':'raise';
    result[k]+=hand?freq[i]:a.freq;
  });
  return result;
}

function name(key){
  const [seat,other]=key.split('-');
  if(!other)return seat+' 未開池';
  if(other==='limp')return 'BB 對 SB 補盲';
  const line=other==='BB3'?'BB 3bet':other==='BTN4'?'BTN 4bet':other+' open';
  return seat+' 對 '+line+(key.endsWith('-jam')?' jam':'');
}

function variants(t,final,key){
  const ref=baseline(t,key);
  const result=ref?[{id:ref,title:'ChipEV',table:null}]:[];
  const others=tables.filter(x=>x.lines[key]&&x.field===t.field&&x.id!==t.id&&
    (final?x.stage==='FT'&&(x.track||x.stacks[5]===t.stacks[5]):x.track===t.track));
  if(!final)others.sort((a,b)=>b.remaining-a.remaining);
  for(const x of [t,...others]){
    const title=final?(x.stacks.every(s=>s===x.stacks[0])?'等碼 '+x.stacks[0]+'bb':x.stacks.join(' / ')):'剩 '+x.remaining+' 人';
    result.push({id:x.lines[key],title,table:x});
  }
  return result;
}

function row({id,title,table},t,hand,h,v,metric){
  const n=nodes[id],s=actionShares(n,hand);
  const mix=s?Object.entries(s).map(([k,x])=>`<i style="background:${colors[k]};width:${x*100}%"></i>`).join(''):'';
  const rp=table?.rp[h*8+v];
  return `<button data-review="${id}" aria-pressed="${table===t}" class="icm-row">
    <span>${table===t?'◆ ':''}${title}<small>${n.actor} ${n.depth}bb · ${n.line[0].split('-').filter(a=>a!=='F').join(' → ')||'未開池'}　${rp!=null?'RP '+(100*rp).toFixed(1)+' pp':''}</small></span>
    <span class="icm-bar">${mix}</span><b>${s?numeric(s[metric]):'—'}</b></button>`;
}

const samples=Object.fromEntries(matrixCells(nodes['c30-UTG']).map(({name})=>[name,name]));
const base='https://ai-poker-wizard.app/study/';

export function selection(t,h,v,preferred={}){
  const lines=Object.keys(t.lines);
  const opener=seats[h===7?v:h];
  const defaults=h===7?'BB-'+opener:opener;
  return {
    spot:[preferred.spot,defaults].find(k=>lines.includes(k))||lines[0],
    hand:Object.hasOwn(samples,preferred.hand)?preferred.hand:'',
    metric:Object.hasOwn(labels,preferred.metric)?preferred.metric:'raise'
  };
}

export function strategyPreset(parts){
  if(!Array.isArray(parts)||![7,8].includes(parts.length)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,id,h,v,spot,hand,metric,view]=parts;
  if(kind!=='strategy'||h===v||![h,v].every(x=>/^[0-7]$/.test(x)))return null;
  const t=tables.find(x=>x.id===id);
  if(!t||!Object.hasOwn(t.lines,spot)||!Object.hasOwn(labels,metric))return null;
  if(hand!=='all'&&!Object.hasOwn(samples,hand))return null;
  if(parts.length===8&&(view!=='timeline'||t.stage!=='FT'||!t.track))return null;
  return {id,hero:+h,villain:+v,spot,hand:hand==='all'?'':hand,metric,final:t.stage==='FT'&&!view};
}

function path(t,h,v,final,{spot,hand,metric}){
  const suffix=t.stage==='FT'&&!final?'/timeline':'';
  return ['strategy',t.id,h,v,spot,hand||'all',metric].join('/')+suffix;
}

export function strategyText(parts){
  const s=strategyPreset(parts);
  if(!s)return null;
  const {id,spot,hand,metric,hero:h,villain:v,final}=s;
  const t=tables.find(x=>x.id===id);
  const frequencies=x=>(100*x).toFixed(2)+'%';
  const header=['情境','UTG 到 BB 籌碼','行動線','行動者','BF','RP 百分點',...Object.values(labels),'資料'];
  const rows=variants(t,final,spot).map(({id:key,table})=>{
    const n=nodes[key],mix=actionShares(n,hand);
    const bf=table?.bf[h*8+v],rp=table?.rp[h*8+v];
    const approx=hand&&!n.hands[hand]?'約 ':'';
    const source=base+'spot/'+key+(hand?'/'+hand:'')+'.md';
    return [table?(table===t?'◆ ':'')+table.stage+' · 剩 '+table.remaining+' 人':'ChipEV',
      n.stacks.join(' / '),n.line[0]||'未開池',n.actor,bf??'—',rp==null?'—':(100*rp).toFixed(3),
      ...Object.keys(labels).map(k=>mix?approx+frequencies(mix[k]):'—'),'[節點]('+source+')'];
  });
  return [
    `# ICM 翻前比較 · ${name(spot)} · ${hand||'全範圍'} · ${labels[metric]}`,
    `GTO Wizard 八人桌，${t.field} 人賽，${t.stage}，剩 ${t.remaining} 人。◆ 選定桌，碼量以 bb 計，座位順序為 ${seats.join(' → ')}。`,
    `選定的壓力方向為 ${seats[h]} → ${seats[v]}。BF 是打光時損失與收益的獎金期望比值。RP 是相對 ChipEV 額外需要的勝率，單位百分點。策略欄是輪到行動者時的分配，會受其餘玩家影響，不能單靠這一對的 RP 推論。`,
    '## '+(final?'決賽桌籌碼分布':'固定八家籌碼看不同賽程'),
    [header,header.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'),
    'F 棄牌，C 跟注或補盲，R 加到指定 bb，RAI 全下。推包含有效全下。跟到全下仍計入跟注。約值取 5 個百分點一格，— 表示缺資料或無足夠樣本。',
    (final?'比較有節點的基準桌和 BTN 同碼量的例子。':'保留相同的八個位置籌碼，只列有對應節點的階段。')+
      'ChipEV 只採用八家碼量相同且行動類型一致的解。可選尺寸與到達範圍可能不同。',
    '[同桌壓力矩陣]('+base+'pressure/'+id+'/'+h+'/'+v+'.md) · [互動策略比較]('+base+path(t,h,v,final,s)+')'
  ].join('\n\n');
}

export function strategyPanel(el,t,h,v,final,preferred={}){
  const lines=Object.keys(t.lines);
  if(!lines.length){
    el.innerHTML='<p>這桌收錄了對位壓力。要比開池與 3bet，選千人賽中標 ◆ 的配置。</p>';return;
  }
  const state=selection(t,h,v,preferred);
  function draw(){
    const {spot,metric}=state;
    const data=variants(t,final,spot);
    const id=t.lines[spot];
    const n=nodes[id];
    const ref=baseline(t,spot);
    const desc=ref?'ChipEV 對照保持八個位置的籌碼完全相同。'+(nodes[ref].gametype==='MTTGeneral_8m'?'非等碼使用 Single Size 解。':'')+
      '可用尺寸、對手進入這條線的範圍也會變，不能把全部差距歸因於風險溢價。':'沒有同樣八家碼量和行動類型的 ChipEV 節點，這裡不拿平均碼量替代。';
    el.innerHTML=`<section class="atlas"><h2>先看誰願意入池，接著看誰敢再加</h2>
      <p>只挑 ${seats[h]} 對 ${seats[v]} 的風險來看，容易漏掉後面其他人。下表 RP 都是這一對的百分點（pp），策略則是輪到 ${n.actor} 時，面對所有還在池裡的人的決定。</p>
      <div class="filters controls">${selectControl(state,'spot','行動線',Object.fromEntries(lines.map(k=>[k,name(k)])))}
      ${selectControl(state,'hand','範圍',{'':'全範圍',...samples})}
      ${selectControl(state,'metric','右欄頻率',labels)}</div>
      <div class="strategy-share"></div>
      <div class="ladder-key">${Object.entries(labels).map(([k,l])=>`<span style="color:${colors[k]}">■ <b>${l}</b></span>`).join('')}</div>
      <p>${desc}</p>
      <small>◆ 目前牌桌。${final?'非等碼依 UTG 到 BB 排列，另列有資料的三組基準桌與 BTN 同碼量的例子。':'保留八席，另列這條線有收錄的階段。'}點任一列切換下方範圍。推含有效全下，例如 BTN 有 20bb 而兩盲最多剩 15bb，推到 15bb 已夠。— 表示沒有可用樣本。</small>
      <div class="icm-rows"></div>
      <small>白線代表牌有個別頻率與 EV，其餘採 5 個百分點一格的近似比例。點下方牌格即可同步比較這一手。</small>
      <div class="node-data"></div></section>`;
    function refreshComparison(){
      el.querySelector('.strategy-share').innerHTML=share(path(t,h,v,final,state));
      el.querySelector('.icm-rows').innerHTML=data.map(d=>row(d,t,state.hand,h,v,metric)).join('');
    }
    function changeHand(hand){
      preferred.hand=state.hand=hand;
      el.querySelector('[data-filter=hand]').value=hand;
      refreshComparison();
    }
    const review=start=>renderEvidence(el.querySelector('.node-data'),[start,...data.map(d=>d.id).filter(k=>k!==start)],state.hand,false,changeHand);
    refreshComparison();
    review(id);
    el.querySelectorAll('[data-filter]').forEach(s=>s.onchange=()=>{
      const key=s.dataset.filter;
      preferred[key]=state[key]=s.value;
      draw();
    });
    el.querySelector('.icm-rows').onclick=e=>{
      const b=e.target.closest('[data-review]');
      if(!b)return;
      review(b.dataset.review);
      el.querySelector('.node-data').scrollIntoView({block:'start'});
    };
  }
  draw();
}
