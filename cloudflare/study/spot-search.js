import {events,searchText,seatOrder} from './notation.js';

// At publication, reconstruct the live opponent from the same seat history
// as the replay. A player yet to act, a folded caller or a second opponent
// must not turn an opening example into a heads-up defence.
export function searchNode(n){
  const {actor,board,depth,mode}=n;
  const action={actor};
  const others=new Set();
  let raises=0;
  for(const {street,seat,code} of events(n)){
    if(street)break;
    if(code==='F')others.delete(seat);
    else if(seat!==actor)others.add(seat);
    if(code.startsWith('R'))raises++;
  }
  if(others.size===1){
    [action.vs]=others;
    action.raises=raises;
    if(!board&&(raises===1||raises===2)&&n.actions?.some(a=>a.code.startsWith('R')&&a.freq>0)){
      action.canRaise=true;
    }
  }
  return {...action,board,depth,mode};
}

const seats=seatOrder.join('|').replaceAll('+','\\+');
const pair=new RegExp('(?<![\\w+])('+seats+')\\s*(?:vs|對|×)\\s*('+seats+')(?![\\w+])','i');
const names=new RegExp('\\b('+seats+')\\b(?!\\+)','gi');
const mentions={3:/\b3-?b(?:et)?\b/,4:/\b4-?b(?:et)?\b/};
const pots={SRP:2,'3bet':3,'4bet':4};

// Plain words stay free-form. In particular, 30bb has no BB seat and
// searching for UTG should not also match every occurrence of UTG+1.
export function containsWord(text,word){
  if(!seatOrder.includes(word.toUpperCase()))return text.includes(word);
  return text.match(names)?.includes(word)??false;
}

export function spotQuery({query='',depth,position,mode}){
  const found=query.match(pair);
  if(!found)return null;
  const a=found[1].toUpperCase(),b=found[2].toUpperCase();
  const spec={a,b,position,depth:depth?Number(depth):undefined,mode:mode?.toLowerCase(),words:[],invalid:a===b};
  function set(key,value){
    if(spec[key]&&spec[key]!==value)spec.invalid=true;
    spec[key]=value;
  }
  const rest=searchText(query.replace(found[0],' ')).replace(/(\d)\s+bb\b/g,'$1bb')
    .replace(/\beff\.?\s*(?=\d+(?:\.\d+)?bb\b)/g,'').replace(/\bchip\s+ev\b/g,'chipev');
  for(const word of rest.split(/\s+/).filter(Boolean)){
    if(/^\d+(?:\.\d+)?bb$/.test(word))set('depth',parseFloat(word));
    else if(['chipev','icm','pko'].includes(word))set('mode',word);
    else if(/^[34]b(?:et)?$/.test(word))set('bet',Number(word[0]));
    else if(word==='srp'){set('bet',2);spec.pot=true;}
    else if(word==='pot'||word==='底池')spec.pot=true;
    else if(word==='open'||word==='開池')spec.open=true;
    else if(word==='flop'||word==='turn')set('street',word==='flop'?3:4);
    else if(/^[akqjt2-9]{3}(r|tt|mono)$/.test(word)){
      set('board',word.slice(0,3));
      set('suits',{r:3,tt:2,mono:1}[word.slice(3)]);
    }
    else if(seatOrder.includes(word.toUpperCase())&&![a,b].includes(word.toUpperCase()))spec.invalid=true;
    else if(/^(?:[akqjt2-9][cdhs]){3,4}$|^[akqjt2-9]{3,4}$/.test(word))set('board',word);
    else spec.words.push(word);
  }
  return spec;
}

// The pot on a flop is already fixed. Preflop, a lesson may teach either
// making a raise or responding to one. Require a real raise option for the
// former and never project it onto a terminal call/fold decision.
export function spotPriority(example,q){
  const n=example.line&&example.actor?searchNode(example):example;
  const report=!!n.opener;
  const actor=report?n.opener:n.actor,other=report?n.defender:n.vs;
  if(!(actor===q.a&&other===q.b||actor===q.b&&other===q.a))return 0;
  if(q.position&&q.position!==actor&&(!report||q.position!==other))return 0;
  if(q.depth!==undefined&&q.depth!==n.depth)return 0;
  if(q.mode&&q.mode!==(report?'chipev':n.mode?.toLowerCase()))return 0;
  const post=report||!!n.board;
  if(q.pot&&!post)return 0;
  // The BB's first raise in a blind battle comes after a limp.
  if(q.open&&(post||n.raises!==1||other==='BB'))return 0;
  if(q.street&&n.board?.length!==q.street*2)return 0;
  if(q.board){
    const board=n.board?.toLowerCase();
    if(!board||!(board.startsWith(q.board)||board.replace(/[cdhs]/g,'').startsWith(q.board)))return 0;
    if(q.suits&&new Set([board[1],board[3],board[5]]).size!==q.suits)return 0;
  }
  const bet=report?pots[n.pot]:n.raises+1;
  if(!q.bet||q.bet===bet)return 2;
  return !post&&n.canRaise&&q.bet===bet+1?1:0;
}

export function spotMatch(lesson,examples,q,text){
  if(q.invalid)return false;
  if(mentions[q.bet]||q.words.length){
    if(mentions[q.bet]&&!mentions[q.bet].test(text))return false;
    if(!q.words.every(word=>containsWord(text,word)))return false;
  }
  if(examples.some(n=>spotPriority(n,q)))return true;
  if(lesson.matchup)return spotPriority(lesson.matchup,q)>0;
  // A family guide without a hand can carry an explicit "BTN vs BB" tag.
  // Never combine independent seat tags or infer an unlisted pot type.
  if(!examples.length&&lesson.family){
    const tag=lesson.tags.find(t=>pair.test(t))?.match(pair);
    const depth=parseFloat(lesson.tags.find(t=>/^\d+bb$/.test(t)));
    return !!tag&&spotPriority({opener:tag[1].toUpperCase(),defender:tag[2].toUpperCase(),depth},q)>0;
  }
  return false;
}
