import {groups as prize} from './icm/groups.js';
import {groups as knockout} from './pko/groups.js';
import {groups as final} from './final/groups.js';
import {groups as turn} from './turn/groups.js';

// One entry marks the first article in a comparison. All ordering and
// numbering come from the same list used for the reader's next link.
const headings={
  ...prize,...knockout,...final,...turn,
  'core-short-rfi-micro':'2 到 25bb，先從大盲的跟注看起',
  'tiny-price-six-jack':'不到 10bb，為什麼還要保留最小加注？',

  'core-defence-sb-kings':'小盲如何選擇平跟、3bet 和全下？',
  'tiny-call-sixes':'面對短碼全下，身後還有誰沒行動？',
  'short-price-sixes':'碼量加深，哪些跟注變得太勉強？',

  'short-price-nines':'最小加注後，平跟、3bet 和直接推各用哪些牌？',
  'hj-co-tens':'從 20bb 到 60bb，CO 怎麼回應 HJ 開池？',
  'defend-switch':'大盲有便宜的跟注，哪些牌還要加注？',
  'tiny-blinds-queen':'短碼全下，大盲跟注的門檻怎麼算？',

  'core-defence-opener-six':'對手從哪裡 3bet，開池者怎麼回應？',
  'core-field-four':'面對 4bet，哪些牌值得打光？',
  'third-conditions-eleven':'前面兩家入池，第三家能怎麼打？',
  'cold-call-ace-king':'有人 Cold 4b，開池和再加注的人怎麼回應？',
  'jam-early-two-pots':'開池面對全下，哪些牌要跟注？',
  'deep-return-ace-ten':'35 到 50bb，開池遇到 3bet 的取捨',
  'last-price-nine':'已經 3bet，跟注與 5bet 的界線',
  'three-button-price':'一次改一個條件，檢驗 4bet 的理由',

  'moved-small-suited-ten':'大小盲的碼量不同，先從小盲看起',
  'core-asym-isolate-eight':'短碼先推，身後還有誰能跟注？',
  'moved-field-trap':'平跟、隔離和少見的加注尺寸',

  'core-asym-big-blind-cap':'大盲面對開池，先看有效籌碼和位置',
  'moved-big-isolate-king':'短碼隔離全下與多人池的再加注',
  'core-short-rfi-ace-nine':'短碼開池，哪些牌還能棄？',

  'squeeze-quarter-price':'25bb，從一開一跟看完六個決策',
  'short-flat-fives':'不到 25bb，還要不要保留後手？',
  'squeeze-third-fives':'加注後輪到誰？看開池者和跟注者',
  'squeeze-inside-nines':'換位置，後面還有哪些人可能再加注？',
  'squeeze-thirty-ak':'大盲平跟能賺多少，何時要改擠壓？',
  'deep-squeeze-exceptions':'60 到 100bb，深碼的再加注怎麼選？',

  'core-bvb-tree':'小盲怎麼分配補盲、開池和全下？',
  'core-bvb-isolate':'小盲補盲後，大盲怎麼隔離？',
  'limp-single-fives':'打深以後，補盲再加注想留下誰？',
  'core-bvb-same-price':'小盲直接開池，怎麼回應 3bet？',

  'family-aceDry':'A 高牌面和高張組合',
  'family-jack':'中低張、疊牌和三條',
  'family-mono':'同花和連張牌面',
  'deal-total':'面對下注，哪些手牌值得防守？',
  'blind-check-seven':'過牌加注，接著怎麼打？',
  'priced-three-ahead':'3bet 以後，誰適合先下注？',
  'ring-three-small-wheel':'超對遇到連張，哪些補牌真的有用？',
  'sb25-sevens':'盲位做 3bet，短碼能打多大的注？',
  'fifty-low':'碼量加深，盲位的超對怎麼選尺寸？',
  'priced-three-ten-eight':'面對下注和過牌加注，跟注還是推？',
  'check-reach-aces':'4bet 後，哪一家能先打？',
  'deep-reply-kings':'從一成池到全下，防守範圍怎麼變？',
  'ring-four-rare-kings':'盲戰裡的短碼與過牌策略',
  'core-sb-flat-eights':'換成小盲平跟，防守有何不同？',
};

export function readingGroups(list){
  const groups=[];
  for(const {id} of list)if(headings[id])groups.push({first:id,title:headings[id]});
  return groups;
}

export function recommended(topic){
  const {list,groups,name}=topic;
  if(!groups.length)return list.slice(0,3).map(lesson=>({lesson,via:name}));
  return groups.slice(0,3).map(({first,title})=>({lesson:list.find(l=>l.id===first),via:title}));
}
