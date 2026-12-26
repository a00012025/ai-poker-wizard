import equity from './equity.json' with {type:'json'};
import {distribution,points} from './spectrum.js';
import {boardText} from './notation.js';
import {jointDeal} from './deal-mass.js';
import {boardLens,activeBin,boards as codes,labels,interval,pct} from './board-lens.js';

// Both snapshots precede any action on the flop. The two c-bet charts in
// core-flop.js use a later node, after the BB's leading hands have left.
const boards=codes.map(code=>equity['c30-BTN-'+code]);
const seats={BTN:'BTN 開池',BB:'BB 平跟'};
const hands={
  BTN:{
    AhKd:`頂對變成兩張高牌。BB 拿 87 時，轉牌來 ${boardText('Kh')} 還能反超。換成 98，轉牌補到 A 或 K 都不夠。`,
    '9h8s':'原本連一對都沒有，換個翻牌就成了最大順。對手還能補成同花，或拿另一組 98 平分底池。',
    '8h8d':'兩邊的權益只差一點。在 A high 牌面，88 已經輸給 Ax。到了三連面，88 雖然是超對，還得面對兩對和順子，好在自己也能聽順。',
    AsAh:'最大的暗三條換成超對，權益竟然比 88 低。AA 沒擋住 98，也沒有 88 那樣的雙頭順聽牌。'
  },
  BB:{
    '9h8s':'在 A high 牌面換成 BB 拿 98，對面多了 BTN 會開的 AK 和 AA。換到三連面，兩個位置都能拿到這手最大順。',
    KhQd:`兩個牌面都沒中對。三連面碰上 87，轉牌補到 ${boardText('Ks')} 暫時反超，對方河牌還能靠 4 或 9 成順。`,
    '8h7h':'原本沒中對，換成三連面就有頂對加雙頭順聽牌。對手拿超對時，轉牌來 4 或 9 都可能讓這手牌反超。',
    '4c3c':'在 A high 牌面，還得等一張 5 成順。到了三連面，已經有順子，還能補同花。BTN 翻前沒開 43s，大盲卻有。'
  }
};
const title='追蹤同一手牌的權益';
const stage='翻牌剛發出，BB 還沒行動。';
const method='先扣掉與公共牌衝突的組合，再按每組牌走到翻牌的頻率加權。單手權益與權重取整數百分比，頻率低於 0.5% 的組合未列入。範圍平均取自原解。';

function view(seat){
  const players=boards.map(b=>b.players[seat]);
  const bins=players.map(p=>distribution(points(p.rows)));
  const examples=Object.entries(hands[seat]).map(([key,note])=>({
    key,note,values:players.map(p=>p.rows.find(([h])=>h===key)[1]),
  }));
  const strong=seat==='BTN';
  const [a,b]=bins.map(row=>pct((strong?row.slice(8):row.slice(0,3)).reduce((t,x)=>t+x,0)));
  const pattern=strong?`BTN 權益至少八成的牌，從 ${a} 減到 ${b}。在 A high 牌面，AK 就能進這一段。換成三連面，連 AA 都進不去。`:
    `BB 權益不到三成的牌，從 ${a} 減到 ${b}。不少原本沒中對的低張，現在有一對或聽牌。`;
  return {seat,bins,examples,pattern,averages:players.map(p=>p.equity+'%')};
}

// A paired view follows the same holding through two known public decisions.
// r.p is conditioned on both hands fitting in one deck, unlike an actor's reach.
function pairedView(spec,seat){
  const players=spec.frames.map(({id})=>jointDeal(id).find(row=>row.pos===seat));
  const bins=players.map(({rows})=>distribution(rows.map(({p,equity})=>({p,eq:100*Math.min(1,Math.max(0,equity))}))));
  const {hands,pattern}=spec.players[seat];
  const examples=Object.entries(hands).map(([key,note])=>{
    const raw=players.map(({rows},i)=>{
      const combo=rows.find(r=>r.combo===key&&r.p>0);
      if(!combo)throw Error('Unreachable hand '+spec.frames[i].id+' '+seat+' '+key);
      return combo.equity*100;
    });
    return {key,note,values:raw.map(n=>+n.toFixed(1)),bins:raw.map(activeBin)};
  });
  return {
    seat,labels:spec.frames.map(f=>f.label),bins,examples,pattern,
    averages:players.map(p=>pct(p.equity)),
  };
}

const pairMethod='逐一排除和公共牌或對手底牌重疊的組合，按雙方能同時拿到的機率加權。每一列左端算在這一格，右端算進下一格，最後一格包含 100%。';
const settings=spec=>spec===true?{title,stage,seats,method}:{
  title:spec.title,stage:spec.stage,method:pairMethod,
  seats:Object.fromEntries(Object.entries(spec.players).map(([seat,{label}])=>[seat,label]))
};

export function boardViews(spec=true){
  const views=Object.keys(settings(spec).seats).map(seat=>spec===true?view(seat):pairedView(spec,seat));
  const ceiling=Math.max(.35,...views.flatMap(v=>v.bins.flat()));
  return Object.fromEntries(views.map(v=>[v.seat,{...v,ceiling}]));
}

export function boardLesson(spec=true){
  return boardLens(Object.values(boardViews(spec))[0],settings(spec));
}

export function boardLessonText(spec=true){
  const {title,stage,method}=settings(spec);
  const all=Object.values(boardViews(spec));
  const header=all[0].labels??labels;
  const line=row=>'| '+row.join(' | ')+' |';
  const ranges=all.flatMap(v=>header.map((l,i)=>v.seat+' 的權益（'+l+'）平均 '+v.averages[i]));
  return [
    '### '+title,stage+method,
    [line(['手牌權益',...ranges]),line(Array(ranges.length+1).fill('---')),
      ...all[0].bins[0].map((_,i)=>line([interval(i,spec!==true),...all.flatMap(v=>v.bins.map(row=>pct(row[i])))]))].join('\n'),
    ...all.map(v=>v.pattern),
    [line(['位置','手牌',...header,'解讀']),line(Array(5).fill('---')),
      ...all.flatMap(v=>v.examples.map(e=>line([v.seat,boardText(e.key),...e.values.map(x=>x+'%'),e.note])))].join('\n'),
  ].join('\n\n');
}
