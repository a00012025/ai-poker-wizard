// Replay canonical histories in seat order. A hand that folded is never asked again.
export const seatOrder=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
export const postedBlind=seat=>seat==='BB'?1:seat==='SB'?.5:0;
export const suits={s:'♠️',d:'🔷',h:'❤️',c:'☘️'};
export const boardText=(cards='')=>cards.replace(/[shdc]/g,s=>suits[s]);

export function faceCards(board){
  return `<span class="fx-cards" aria-label="${boardText(board)}">${board.match(/../g).map(c=>
    `<span class="ink-${c[1]}" aria-hidden="true"><b>${c[0]}</b><i>${boardText(c[1])}</i></span>`).join('')}</span>`;
}

// Preserve the actual suit characters for selection and the text document.
const cardRun=new RegExp('(?:[2-9TJQKA]?(?:'+Object.values(suits).join('|')+')){1,5}','gu');
export function inlineCards(text){
  return String(text).replace(cardRun,run=>'<bdi class="inline-cards">'+run.replaceAll(suits.s,'<bdi class="spade">'+suits.s+'</bdi>')+'</bdi>');
}
// Native options cannot style individual glyphs. A text spade inherits the menu color.
export const optionCards=text=>text.replaceAll(suits.s,'♠\uFE0E');

const symbols=Object.fromEntries(Object.entries(suits).map(([id,s])=>[s.replace(/\uFE0F/g,''),id]));
const inputSuits={...symbols,'\u2666':'d','\u2665':'h','\u2663':'c'};
export const searchText=text=>text.toLowerCase().replace(/\uFE0F/g,'')
  .replace(/\bc[ -]?bet\b/g,'c-bet')
  .replace(/[♠🔷❤☘\u2666\u2665\u2663]/gu,s=>inputSuits[s]);
export const modeLabel=mode=>mode==='ChipEV'?'Chip EV':mode;
export function stageText(n){
  const stage=n.stage||'';
  const labels={START:'開賽',BUBBLEMID:'泡沫期',T2:'最後兩桌',T3:'剩三桌',FT:'決賽桌',BUBBLE152PT:'泡沫期 15.2%',BUBBLE160PT:'剩 16%',BUBBLE180PT:'剩 18%'};
  const phase=labels[stage]||(/^PCT\d+$/.test(stage)?'剩 '+stage.slice(3)+'%':'');
  const group=n.gametype?.includes('8m200PT')?'200 人賽':'';
  return [modeLabel(n.mode),group,group&&stage==='BUBBLEMID'?'剩 33 人':phase].filter(Boolean).join(' · ');
}
const parts=line=>Array.isArray(line)?line:[line||''];
const cardsOn=(n,street)=>street? (n.board||'').slice(0,street===1?6:8):'';
// The last raise may cover all other live players while leaving the
// bettor chips. Street-local bet sizes cannot be compared to starting stacks.
export function jamTo(size,stack,full='全下到 '){
  return (+size<stack?'全下有效籌碼 ':full)+size+'bb';
}

function history(n){
  const seats=n.positions||seatOrder;
  const line=parts(n.line);
  const active=new Set(seats);
  const actionable=new Set(seats);
  const events=[];
  let i=0,street=0;
  const last=n.board?.length===8?2:n.board?1:0;
  function skip(){
    for(let j=0;j<seats.length&&!actionable.has(seats[i]);j++)i=(i+1)%seats.length;
  }
  for(street=0;street<=last;street++){
    let raised=false;
    let facing=1;
    i=street?seats.indexOf('SB'):0;
    skip();
    for(const code of line[street]?.split('-').filter(Boolean)||[]){
      const seat=seats[i],stack=n.stacks?.[i]??n.depth;
      const size=Number(code.slice(1));
      const aggressive=code.startsWith('R');
      const jam=code==='RAI'||(aggressive&&!street&&(
        size>=stack||seats.every((s,j)=>s===seat||!active.has(s)||size>=(n.stacks?.[j]??Infinity))
      ));
      let verb;
      if(code==='F'){
        verb='棄牌';
        active.delete(seat);
        actionable.delete(seat);
      }else if(code==='X')verb='過牌';
      else if(code==='C'){
        verb=!raised&&street===0?'limp':'跟注';
        if(street===0&&facing>=stack)actionable.delete(seat);
      }
      else{
        if(street===0)facing=code==='RAI'?stack:size;
        if(jam){
          verb=code==='RAI'?'全下':jamTo(size,stack);
          actionable.delete(seat);
        }else verb=(raised?'加到 ':street?'下注 ':seat==='BB'?'加到 ':'開到 ')+size+'bb';
        raised=true;
      }
      events.push({seat,code,verb,jam,street});
      i=(i+1)%seats.length;
      skip();
    }
  }
  return {events,next:seats[i],board:n.board||'',street:last};
}
export const events=n=>history(n).events;
export function replay(n){
  const state=history(n);
  const frames=[];
  for(let s=0;s<=state.street;s++){
    const actions=state.events.filter(a=>a.street===s);
    if(s)frames.push({street:s,deal:cardsOn(n,s)});
    for(let i=0;i<actions.length;){
      const event=actions[i];
      if(event.code==='F'){
        const folds=[];
        while(actions[i]?.code==='F')folds.push(actions[i++]);
        frames.push({street:s,folds});
      }else{
        frames.push(event);
        i++;
      }
    }
  }
  return {...state,frames};
}
// The first postflop actor is out of position. Keep that ordering across checks.
export function headsUpSeats(n){
  const first=replay({...n,board:n.board.slice(0,6),line:[n.line[0]]}).next;
  return [Object.keys(n.players).find(pos=>pos!==first),first];
}

export function describe(frame){
  if(frame.deal)return (frame.street===1?'翻牌 ':'轉牌 ')+boardText(frame.street===1?frame.deal:frame.deal.slice(6));
  if(frame.folds){
    const seats=frame.folds.map(a=>a.seat);
    return (seats.length>2?seats[0]+' 到 '+seats.at(-1):seats.join('、'))+' 棄牌';
  }
  return frame.seat+' '+frame.verb;
}
export function historyText(n){
  const {frames}=replay(n);
  const text=frames.map((frame,i)=>i===0&&frame.folds?'前面都棄牌':describe(frame));
  if(n.actor)text.push('輪到 '+n.actor);
  return text.join('，')||'尚未開池';
}

function formatFrequency(x,digits,trim){
  const rounded=(x*100).toFixed(digits);
  const unit=10**-digits;
  if(x>0&&+rounded===0)return '＜'+unit+'%';
  if(x<1&&+rounded===100)return '＞'+(100-unit)+'%';
  return (trim?+rounded:rounded)+'%';
}

export const frequencyText=x=>formatFrequency(x,1,false);
export const precisePct=x=>formatFrequency(x,2,true);

export const pct=x=>frequencyText(x).replace('.0%','%');
