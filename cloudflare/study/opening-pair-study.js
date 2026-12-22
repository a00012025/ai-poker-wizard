import nodes from './data.js';
import {classes,classSize} from './hand-classes.js';
import {openingID,openingSeats,ladderPath,bookTitle} from './opening-book.js';
import {packOpening} from './opening-codec.js';
import {actionOverlap} from './action-overlap.js';
import {topMoves} from './range-moves.js';
import {gap} from './frequency.js';
import {openingLabel,parts,strategy} from './opening-strategy.js';
import {precisePct} from './notation.js';
import {pairSources,pairBooks,handLines} from './opening-pair-display.js';

const cache=new WeakMap();

// Put the evidence next to the setup, before the paragraphs that explain it.
export const openingPairAfter=paragraphs=>Math.min(1,paragraphs.length-1);

// Retain every action, including zero-frequency all-ins and their EVs.
// A fold is the reference for each hand on its own tree, so its edge is zero.
function pack(id){
  const node=nodes[id];
  const actions=node.actions.filter(a=>a.code!=='F');
  return {
    actions:node.actions.map(({code,jam})=>({code,jam})),...packOpening(node,classes),
    ev:classes.flatMap(h=>actions.map(a=>gap(id,h,a.code,'F'))),
    reach:Object.fromEntries(classes.filter(h=>node.hands[h].reach!==classSize(h)).map(h=>[h,node.hands[h].reach]))
  };
}

function movement(overlap){
  const largest=Math.max(...overlap.rows.map(r=>Math.abs(r.after-r.before)));
  const moves=[];
  for(const dir of [-1,1]){
    const count=dir<0?overlap.lost:overlap.added;
    if(count<.005)continue;
    const picks=topMoves(overlap.rows,dir,2).map(({hand,before,after})=>({
      hand,delta:(dir<0?'−':'+')+Math.abs(after-before).toFixed(2),
      width:(100*Math.abs(after-before)/largest).toFixed(1)
    }));
    moves.push({label:dir<0?'少開':'多開',count:count.toFixed(2),picks});
  }
  // Do the subtraction before rounding either side. At CO 20bb, the
  // displayed 10.70 - 10.16 would give 0.54 rather than the actual 0.5328.
  const diff=overlap.added-overlap.lost;
  const net=Math.abs(diff)<.005?'幾乎抵銷':(diff>0?'淨多':'淨少')+' '+Math.abs(diff).toFixed(2)+' 組';
  return {moves,common:overlap.common.toFixed(2),net};
}

export function openingPairData(spec){
  if(cache.has(spec))return cache.get(spec);
  const {multi,single,hand}=spec;
  const {actor:seat,depth}=nodes[multi]??{};
  // A suffix such as BTN does not distinguish an opening from a response.
  // Use the same complete, equal-stack ChipEV tables as the opening ladder.
  if(!classes.includes(hand)||!openingSeats.includes(seat)||
    !pairSources.every(book=>nodes[spec[book]]&&openingID(book,depth,seat)===spec[book])){
    throw Error('Invalid opening pair '+multi+' / '+single+' / '+hand);
  }
  const overlap=actionOverlap(nodes[multi],nodes[single],'raise');
  if(!overlap)throw Error('Incomplete opening pair '+multi+' / '+single);
  const rates=pairSources.map(book=>parts(nodes[spec[book]]));
  // Only promote other actions to the overall headline when either tree
  // uses them at least 0.01% of the time. Hand detail retains all actions.
  const extras=['jam','limp'].filter(kind=>rates.some(r=>r[kind]>=.0001));
  const totals=pairSources.map((book,i)=>{
    const raises=nodes[spec[book]].actions.filter(a=>strategy(a)==='open');
    if(raises.length!==1)throw Error('Missing or ambiguous opening pair price at '+spec[book]);
    return {
      book,price:Number(raises[0].code.slice(1)),label:openingLabel(raises[0]),rate:precisePct(rates[i].open),
      others:extras.map(k=>({kind:k==='jam'?'jam':'call',text:(k==='jam'?'全下 ':'補盲 ')+precisePct(rates[i][k])}))
    };
  });
  const delta=rates[1].open-rates[0].open;
  const model={
    totals,...movement(overlap),
    change:delta?(delta>0?'增加':'減少')+' '+precisePct(Math.abs(delta)).slice(0,-1)+' 個百分點':'不變',
    note:(totals[0].price===totals[1].price?
      '兩棵行動樹的開池價一樣，後續選項仍可能不同。':
      '兩棵行動樹的後續選項也可能不同，不能把差異全歸給開池價。')+'差距先計算再四捨五入。',
    reader:{seat,depth,hand,books:pairSources.map(book=>pack(spec[book]))}
  };
  cache.set(spec,model);
  return model;
}

export function openingPairText(spec,base){
  const {totals,moves,common,net,change,note,reader}=openingPairData(spec);
  const {seat,depth}=reader,books=pairBooks(reader);
  const hands=new Set([reader.hand,...moves.flatMap(m=>m.picks.map(p=>p.hand))]);
  const rows=[['手牌','解庫',...handLines(books[0],reader.hand).map(r=>r.kind==='open'?'非全下開池':r.label)]];
  rows.push(rows[0].map(()=>'---'));
  for(const hand of hands)for(const [i,b] of books.entries()){
    const line=handLines(b,hand).map(r=>(r.kind==='open'?r.label+' ':'')+r.rate+' / '+r.edge+
      (r.kind==='open'?'（'+r.count+' 組）':''));
    rows.push([hand,bookTitle(pairSources[i]),...line]);
  }
  const overall=totals.map(t=>[bookTitle(t.book)+' '+t.label+' 的總頻率 '+t.rate,...t.others.map(a=>a.text)].join('，'));
  return [
    '### '+seat+' 開池 · '+depth+'bb · 八人等碼 ChipEV',
    overall.join('。')+'。'+note,
    '從 Multi Size 換到 Single Size，非全下開池率'+change+'。逐格按組合數加權，重疊 '+common+' 組，'+net+'。'+
      moves.map(m=>m.label+' '+m.count+' 組'+(m.picks.length?'，變動較大的有 '+m.picks.map(p=>p.hand+' '+p.delta+' 組').join('、'):'')+'。').join(''),
    '每一欄列出該手牌的行動頻率 / 相對同一棵樹棄牌的 EV。極小差距可能來自取整或收斂誤差。',
    rows.map(r=>r.join(' | ')).join('\n'),
    pairSources.map(book=>'['+bookTitle(book)+' · '+seat+' '+reader.hand+' 各碼量]('+base+'/'+ladderPath(book,seat,depth,reader.hand)+'.md)').join(' ／ ')
  ].join('\n\n');
}
