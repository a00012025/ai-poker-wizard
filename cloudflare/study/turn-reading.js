import {boardText,frequencyText,pct} from './notation.js';
import {turnHand} from './turn-hands.js';
import {equityPath} from './equity-lines.js';

export const missingTurn={
  conditional:'這條翻牌路線尚未收錄這張轉牌',
  missing:'這個決策尚未收錄',
  'no-check':'前一家沒有過牌，輪不到這一步',
  blocked:'手牌與公共牌撞牌',
  absent:'這手牌沒有走到這裡',
  unavailable:'缺少手牌明細',
  thin:'有勝率，行動權重太低，未收錄明細',
};
export const massText=m=>m==null?'—':(m>0&&m<.001?'＜0.001':Number(m.toFixed(3)))+' 組';
export const rate=x=>x==null?'—':frequencyText(x);
export const money=x=>x==null?'—':x+'bb';
export const multiple=x=>x==null?'—':x.toFixed(2);
export const handName=v=>v.combo?boardText(v.combo):v.hand==='all'?'全範圍':v.hand;
export const rowLabel=(row,axis)=>axis==='line'?row.label:boardText(row.turn);
export const condition=(v,r)=>v.axis==='card'?r.history:boardText(r.flop)+' 轉 '+boardText(r.turn);
export const scene=v=>v.current.spot.label+' · '+v.current.actor+(v.current.role==='ip'?' 面對過牌':' 先行');
export const method='勝率包含平分底池，假設不再下注就攤牌。下注頻率包含全下，分母是這一家走到該決策的範圍。SPR 是雙方較少的剩餘籌碼除以底池。';
export const precision='組數按這家走到此處的權重相加。勝率再按對方能持有的組合加權。單一花色不足 0.005 組時，保留勝率，行動與 EV 只算有明細的組合。最常用的打法的 EV 若略低，可能來自收斂或取整誤差。';

function sample(r,hand,combo){
  if(!r.id||hand==='all')return {...r,detail:null};
  const detail=turnHand(r.id,hand,combo);
  const actions=detail.actions.map((a,i)=>({...r.actions[i],...a}));
  return {...r,detail,actions,bet:detail.bet,check:detail.check,equity:detail.equity,status:detail.status};
}

export function measureTurns(v){
  const rows=v.rows.map(r=>sample(r,v.hand,v.combo));
  const current=rows[v.rows.indexOf(v.current)];
  const combos=[...new Set(rows.flatMap(r=>r.detail?.combos||[]))];
  const reverse=v.combo.slice(2)+v.combo.slice(0,2);
  const combo=combos.includes(reverse)?reverse:v.combo;
  if(combo&&!combos.includes(combo))combos.push(combo);
  return {...v,rows,current,combos,combo};
}

const lastWager=row=>row.steps.filter(s=>s.code.startsWith('R')).at(-1);
function interpret(v,a,b){
  if(v.axis==='card'){
    if(v.current.role==='ip'){
      return '翻牌的下注和跟注金額固定了。換一張牌，先看 '+a.spot.oop+' 還剩多少牌願意過牌。輪到 '+a.actor+' 時，面對的是這段過牌範圍。';
    }
    return '兩邊在翻牌做了完全相同的選擇。先把和第四張公共牌撞到的組合拿掉，再看誰多了能把底池造大的牌，誰面對下注時只能拿一對跟注。';
  }
  const paid=a.kind==='xx'?b:b.kind==='xx'?a:null;
  if(paid){
    const {actor,freq}=lastWager(paid);
    const opener=paid.kind==='xr'?'過牌加注':'下注';
    return actor+' 在翻牌有 '+pct(freq)+' 的手牌會'+opener+'。對手也只用部分手牌跟注。即使轉牌相同，兩邊的範圍都變了。現在有哪些較弱的牌願意跟注？又能打掉哪些有機會反超的牌？';
  }
  if(a.kind===b.kind&&a.pot!==b.pot){
    return '翻牌下注越大，對手跟注要補的籌碼越多。跟得下來的牌可能改變，剩餘籌碼相對底池也變少。先把兩邊都會跟的牌找出來，再查只有小注才留得住哪些牌。';
  }
  return '回到翻牌，分別看誰先下注，誰決定繼續。即使最後投入一樣多，同一手牌主動下注和跟注的理由也可能不同。';
}

// Compare the selected row with one specific alternative, so changing the
// highlight also changes the lesson. Only compare like-for-like actions.
export function turnInsight(v){
  const a=v.current;
  const subject=a.actor+(v.hand==='all'?'':' 拿 '+handName(v));
  const scope=v.axis==='line'?'四張公共牌一樣':'翻牌行動和尺寸一樣';
  if(a.status!=='ready'){
    const why=missingTurn[a.status];
    const text=a.equity==null?'缺少可比較的行動，不能填成 0%。':
      '這手牌剩 '+massText(a.detail.mass)+'，攤牌勝率有 '+pct(a.equity)+'。這裡無法判讀它下注或過牌的比例。';
    return {title:why,body:[text]};
  }
  const others=v.rows.filter(r=>r!==a&&r.bet!=null);
  const b=v.against?v.rows.find(r=>r.rootId===v.against):
    others.sort((x,y)=>Math.abs(y.bet-a.bet)-Math.abs(x.bet-a.bet))[0];
  if(b&&b.status!=='ready'){
    return {title:subject+' 在另一列沒有可比的行動',
      body:[rowLabel(b,v.axis)+'，'+missingTurn[b.status]+'。保留這一列，再換一手牌或另一個花色來看。']};
  }
  if(!b){
    const canSwitch=(v.axis==='line'?v.byTurn:v.byRoute).some(r=>r.id&&r.id!==a.id);
    const note=canSwitch?(v.axis==='line'?'可以固定翻牌行動，換一張轉牌來看。':'可以固定這張轉牌，換一條翻牌路線來看。'):'可以換一個翻牌面，或沿著這一手看不同下注金額。';
    const message=v.rows.length===1?'目前只收錄這一列。':'其他列缺少可直接比較的策略。';
    return {title:subject+' 的下注頻率是 '+pct(a.bet),body:[message+note]};
  }
  const gap=Math.abs(a.bet-b.bet)*100;
  const [lo,hi]=a.equity<=b.equity?[a,b]:[b,a];
  const reverse=hi.equity-lo.equity>.01&&lo.bet-hi.bet>.05;
  const title=reverse?subject+' 的權益比較高，反而下注比較少':
    gap<.1?subject+' 的下注頻率幾乎相同':scope+'，'+subject+' 的下注頻率差了 '+gap.toFixed(1)+'%';
  const [first,next]=reverse?[lo,hi]:[a,b];
  const read=r=>'「'+rowLabel(r,v.axis)+'」時，勝率 '+rate(r.equity)+'，下注 '+rate(r.bet);
  const text=read(first)+'。換成'+read(next)+'。';
  // Use the same two decisions, including any order reversal, in the
  // visual and text distributions. They describe both complete ranges.
  const pair=v.hand==='all'?[first.id,next.id]:null;
  return {title,body:[text,interpret(v,first,next)],pair};
}

export function spectrumLink({current:r,hand,combo}){
  if(!r.id)return null;
  const chosen=hand==='all'?'QQ':hand;
  const suit=r.detail?.mass?combo:'';
  return equityPath(r.id,chosen,'80','joint',r.role==='ip'?'0':'1',suit);
}
