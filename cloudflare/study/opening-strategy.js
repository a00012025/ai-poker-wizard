export const options = {fold:'棄牌',limp:'limp',open:'開池',jam:'直接推'};
export const strategy=a=>a.code==='F'?'fold':a.code==='C'?'limp':a.jam?'jam':'open';
export const openingLabel=a=>strategy(a)==='open'?'開到 '+Number(a.code.slice(1))+'bb':options[strategy(a)];

export function parts(n,hand){
  if(!n)return null;
  const frequencies=hand&&n.hands[hand]?.freq;
  if(hand&&!frequencies)return null;
  const out={fold:0,open:0,jam:0,limp:0};
  n.actions.forEach((a,i)=>{
    const k=strategy(a);
    out[k]+=hand?frequencies[i]:a.freq;
  });
  return out;
}

export const bookTitle=book=>book==='single'?'Single Size':'Multi Size';
export const ladderPath=(book,seat,depth,hand)=>['ladder',seat,depth,hand||'all'].join('/')+(book==='single'?'/single':'');

// Only Chip EV has separate opening books in the lesson directory. The
// complete catalogue is checked in tests and never imported by the replay.
export function chipBook({mode,gametype}){
  if(mode!=='ChipEV')return;
  if(gametype==='MTTGeneral_8m')return 'single';
  if(gametype==='MTTGeneral'||gametype==='MTTMRonlyGeneral')return 'multi';
}

// Distribute the last row as evenly as possible, including partial snapshots.
export function depthLayout(count){
  const columns=limit=>Math.ceil(count/Math.ceil(count/limit));
  return `style="--count:${count};--medium:${columns(11)};--narrow:${columns(8)}"`;
}

export const menus=n=>n.actions.filter(a=>a.code!=='F').map(openingLabel).join('、');

// Full research tools and the reader use the same lookup, on either the
// entire collection or the article's projection of the opening frequencies.
export function openingSource({stems,nodes}){
  const depths=Object.fromEntries(Object.entries(stems).map(([book,rows])=>[book,Object.keys(rows).map(Number)]));
  const bookDepths=book=>depths[book];
  const openingID=(book,d,seat)=>stems[book][d]+'-'+seat;

  function openingPoints(book,seat,hand){
    return bookDepths(book).map(depth=>{
      const n=nodes[openingID(book,depth,seat)];
      const offered=n.actions.map(strategy);
      const sizes=n.actions.filter(a=>strategy(a)==='open');
      const price=sizes.length===1?Number(sizes[0].code.slice(1)):null;
      return {depth,rates:parts(n,hand),menu:menus(n),tree:n.gametype,
        offered,price,pot:n.pot,posted:seat==='SB'?0.5:0};
    });
  }

  function bookSwitch(book){
    if(!bookDepths('single').length)return '';
    return `<div class="book-switch" role="group" aria-label="開池解庫">${['multi','single'].map(name=>
      `<button type="button" data-book="${name}" aria-pressed="${book===name}">${bookTitle(name)}</button>`).join('')}</div>`;
  }

  // Keep the last chosen stack in each book. On first use point to its closest stack.
  function switchBook(state,book){
    if(book===state.book||!bookDepths(book).length)return;
    state.last??={};
    state.last[state.book]=state.depth;
    state.depth=state.last[book]??bookDepths(book).reduce((a,b)=>
      Math.abs(b-state.depth)<Math.abs(a-state.depth)?b:a);
    state.book=book;
  }

  return {bookDepths,openingID,openingPoints,bookSwitch,switchBook};
}
