import * as preflop from './content/preflop/index.js';
import * as flop from './content/flop/index.js';
import * as turn from './content/turn/index.js';
import * as icm from './content/icm/index.js';
import * as final from './content/final/index.js';
import * as pko from './content/pko/index.js';
import * as edges from './content/edges/index.js';

// The advanced menu follows this order. Each topic owns its lesson lists,
// headings and route metadata. A series key is a permanent bookmark.
export const routes=[preflop,flop,turn,icm,final,pko,edges].map(book=>book.route);

function section(book,name='topics'){
  return book[name].map(({key,...entry})=>({key,route:book.route.key,...entry}));
}

// The public reading index interleaves three tournament topics. Keep its
// established sequence without tying any series to a numeric position.
const tournaments=[
  ...section(icm,'approach'),...section(pko,'formats'),
  ...section(icm,'bubblePlay'),...section(pko,'multiway'),
  ...section(icm,'lateRounds'),...section(final,'firstTable'),
  ...section(pko,'responses'),...section(final,'seats'),
  ...section(pko,'shortStacks'),
];

export const collections=[
  {title:'翻前決策',topics:section(preflop)},
  {title:'翻牌與轉牌',topics:[...section(flop),...section(turn)]},
  {title:'ICM 與賞金',topics:tournaments},
  {title:'邊界與反例',topics:section(edges)},
];
