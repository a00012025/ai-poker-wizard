import {rangeEVPath} from './range-links.js';
import nodes from '../data.js';
import {actionColor} from '../action-colors.js';
import {actionLabel,approximate} from '../evidence.js';
import {classes,handClass,handFrequency,ranks,weightNote} from '../hand-classes.js';
import {historyText,precisePct,stageText,boardText} from '../notation.js';
import {jointDeal,strategyCutoff} from '../deal-mass.js';
import {handCoverage,rangeCoverage} from './range-portions.js';
import {suitDecisions,weightedClasses} from '../suit-decisions.js';

// The compact preflop grid records some mixes in 5% increments. Never
// describe these approximations as exact frequencies, or a gap as a fold.
function preflop(n){
  const hands={},approx=[];
  for(const key of classes){
    const row=n.hands[key];
    if(row)hands[key]=handFrequency(key,row);
    else{
      const mix=approximate(n,key);
      if(mix){
        hands[key]=mix;
        approx.push(key);
      }
    }
  }
  return {hands,approx};
}

function distribution({pos,rows,equity}){
  const bands=Array(10).fill(0);
  for(const r of rows)bands[Math.max(0,Math.min(9,Math.floor(10*r.equity)))]+=r.p;
  return {pos,bands,equity};
}

// Class strategy conditions on card combinations reaching the decision.
// For the two equity histograms both players must also have legal cards.
// Those two denominators differ, especially on paired boards.
function byClass(id,rows,shares,actor){
  const totals=weightedClasses(rows),combos=[];
  for(const {combo,reach,freq} of rows){
    if(!(reach>0))continue;
    // The aggregate strategy file rounds equity to tenths of a point.
    // A 39.95% combo must be highlighted in the same band as its histogram mass.
    const eq=shares.get(combo)??shares.get(combo.slice(2)+combo.slice(0,2));
    if(!Number.isFinite(eq))throw Error('Combo missing from deal '+id+' '+combo);
    combos.push([combo,Math.min(1,Math.max(0,eq)),...freq.map(v=>Math.round(100000*v))]);
  }
  const hands={};
  for(const [h,row] of totals)hands[h]=row.mix;
  // Use each unrounded reach for the strategy above. Only the explanatory
  // labels travel as percentages, aligned with the displayed suit rows.
  const portions=rows.filter(r=>r.reach>0).map(r=>precisePct(r.reach/totals.get(handClass(r.combo)).mass));
  const result={hands,combos,portions};
  if(actor&&actor.rows.length!==combos.length){
    const unlisted=new Map();
    for(const {key,reach} of actor.rows)if(reach<strategyCutoff)
      unlisted.set(key,(unlisted.get(key)??0)+reach);
    const covered={};
    for(const [h,rest] of unlisted){
      const listed=totals.get(h)?.mass??0;
      covered[h]=precisePct(listed/(listed+rest));
    }
    result.limited={min:strategyCutoff,shown:actor.shownShare,hands:covered};
  }
  return result;
}

function postflop(id){
  const deals=jointDeal(id);
  const actor=deals.find(p=>p.pos===nodes[id].actor);
  const shares=new Map(actor.rows.map(r=>[r.combo,r.equity]));
  return {...byClass(id,suitDecisions(id),shares,actor),players:deals.map(distribution)};
}

// After a rare check the entire responding range can fall below the
// published strategy cutoff. The parent still has every unrounded reach.
// Its equities and joint-deal marginals, however, precede the all-in.
function checkedReply(id,{parent,actor,rows}){
  const prior=nodes[id],seat=jointDeal(id).find(p=>p.pos===actor);
  const street=prior.street==='flop'?1:2;
  if(parent!==id||actor===prior.actor||seat?.shownShare!==0||prior.line[street]!=='X'||
     !prior.actions.some(a=>a.code==='RAI'&&a.jam&&a.freq>0)||rows.length!==seat.rows.length)
    throw Error('Invalid all-in reply at '+id);
  const evidence=new Map(rows.map(row=>[row[0],row]));
  const shares=new Map();
  let calls=0;
  const strategy=seat.rows.map(({combo,reach,weight})=>{
    const [,eq,call]=evidence.get(combo)??[];
    if(![eq,call].every(x=>Number.isFinite(x)&&x>=0&&x<=1))
      throw Error('Invalid all-in reply for '+combo);
    shares.set(combo,eq);
    calls+=weight*call;
    return {combo,reach,freq:[1-call,call]};
  });
  const line=prior.line.slice();
  line[street]='X-RAI';
  const actions=[{code:'F',freq:1-calls},{code:'C',jam:true,freq:calls}];
  const sourceLabel=actor+' 過牌後，'+prior.actor+' 的下注範圍';
  return {node:{...prior,actor,line,actions},range:{...byClass(id,strategy,shares),sourceLabel}};
}

function spotData(id,label,allInReply){
  if(!nodes[id])throw Error('Unknown course decision '+id);
  const reply=allInReply&&checkedReply(id,allInReply);
  const n=reply?.node??nodes[id];
  const actions=n.actions.map(a=>({label:actionLabel(a,n),freq:a.freq,ink:actionColor(a,n),fold:a.code==='F'}));
  const warning=weightNote(n);
  const summary=[stageText(n),n.actor+' '+n.depth+'bb',historyText(n)].join(' · ')+(warning?'。'+warning:'');
  return {id,label,summary,actions,actor:n.actor,...(reply?.range??(n.board?postflop(id):preflop(n)))};
}

export function rangeData({label,ids,labels,hand,index=0,mark,allInReply,handsBySpot}){
  if(!ids.length||labels.length!==ids.length||!ids[index]||!classes.includes(hand))
    throw Error('Incomplete comparison '+label+' / '+hand);
  if(allInReply&&(ids.length!==1||mark))throw Error('Expected one all-in reply');
  const spots=ids.map((id,i)=>spotData(id,labels[i],allInReply));
  if(!spots.some(s=>s.hands[hand]))throw Error('No hand '+hand+' in '+label+' '+ids.join(', '));
  if(handsBySpot){
    if(handsBySpot.length!==spots.length)throw Error('Missing example for '+label);
    for(const [i,s] of spots.entries()){
      const alternative=handsBySpot[i];
      if(!alternative)continue;
      if(!s.hands[alternative])throw Error('No hand '+alternative+' at '+s.id);
      if(!s.hands[hand])s.example=alternative;
    }
  }
  const selected=mark?{label:mark.label,keys:classes.filter(mark.choose)}:undefined;
  if(mark&&(!selected.keys.length||spots.some(s=>s.players)))
    throw Error('Need a nonempty preflop group at '+label);
  return {label,spots,hand,index,mark:selected};
}

const mixText=(s,f)=>f.map((v,i)=>s.actions[i].label+' '+precisePct(v)).join('、');
const link=id=>'https://ai-poker-wizard.app/study/spot/'+id+'.md';
const row=cells=>'| '+cells.join(' | ')+' |';

function matrixText(s){
  const cell=h=>{
    const freq=s.hands[h];
    if(!freq)return '—';
    return (s.approx?.includes(h)?'≈':'')+freq.map(v=>v?precisePct(v):'0').join('/');
  };
  const lines=[row(['點數',...ranks]),row(Array(14).fill('---'))];
  for(const [i,rank] of [...ranks].entries())lines.push(row([rank,...classes.slice(i*13,i*13+13).map(cell)]));
  return lines.join('\n');
}

// Include the displayed grid and the same highlighted hand in each comparison.
// For a supplemental response, point explicitly to the preceding published bet.
export function rangeText({label,hand,spots,index,mark},heading='###'){
  const parts=[heading+' '+label+' · 13×13'];
  if(mark)parts.push(mark.label+'（'+mark.keys.length+' 種）　'+mark.keys.join('、'));
  for(const s of spots){
    const f=s.hands[hand];
    const lines=['['+(s.sourceLabel??s.label)+']('+link(s.id)+')　'+s.summary,
      '全範圍　'+mixText(s,s.actions.map(a=>a.freq)),
      hand+'　'+(f?(s.approx?.includes(hand)?'約 ':'')+mixText(s,f):'未收錄或未到達')];
    if(s.example)lines.push('本圖範例　'+s.example+'　'+mixText(s,s.hands[s.example],precisePct));
    const selection=s.example??hand;
    const path=rangeEVPath(s,selection);
    if(path)lines.push('['+s.actor+' 拿 '+selection+' 的行動 EV](https://ai-poker-wizard.app'+path+'.md)');
    if(s.players){
      lines.push('兩家依能同時拿到的組合加權。由 0% 至 100% 每 10% 一組，列出各區間的權重。');
      for(const p of s.players)lines.push(p.pos+' 平均 equity '+precisePct(p.equity)+'　'+p.bands.map(precisePct).join(' / '));
    }
    if(s.combos){
      for(const note of [rangeCoverage(s),handCoverage(s,selection)])if(note)lines.push(note);
      if(s.hands[selection]){
        lines.push('各花色的占比依走到這裡的權重計算。把各組的行動頻率乘上占比再相加，就是這格的頻率。');
        for(const [i,[combo,eq,...mix]] of s.combos.entries()){
          if(handClass(combo)===selection)lines.push(boardText(combo)+'　equity '+precisePct(eq)+'　占比 '+s.portions[i]+'　'+mixText(s,mix.map(v=>v/100000)));
        }
      }
    }
    parts.push(lines.join('\n\n'));
  }
  const s=spots[index];
  parts.push(s.label+' · 各格由左至右為'+s.actions.map(a=>a.label).join(' / ')+
    '。— 表示未收錄或未到達。'+(s.approx?.length?'≈ 為每 5% 一格的近似值。':''),matrixText(s));
  return parts.join('\n\n');
}
