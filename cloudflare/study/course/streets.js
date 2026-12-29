import nodes from '../data.js';
import {boardText} from '../notation.js';

// These articles share a decision, not just the ranks of three community
// cards. Follow the actual parents so that two pot types cannot be mixed.
const follow={
  'blind-flop-ace':['blind-turn-king-nine','limp-turn-gutter'],
  'blind-connected-king-seven':['blind-ten-check-raise','blind-jack-queen-ten','blind-ten-seven',
    'blind-nine-queen','blind-jack-straight','blind-deuce-queen-three'],
  'blind-check-seven':['core-turn-king-draw'],
  'family-aceDry':['branch-turn-wheel-lead','street-line-draw-removed'],
  'family-aceWet':['branch-turn-ace-lead'],
  'family-king':['king-turn-value','core-turn-raise-depth','core-turn-raise-card','core-turn-raise-seats'],
  'family-jack':['branch-turn-draws-jacks'],
  'family-broad':['branch-turn-suits-two'],
  'family-pairHigh':['branch-turn-paired-six'],
  'family-pairLow':['branch-turn-paired-jack'],
  'family-trips':['branch-turn-kings-nuts'],
  'family-run':['turn-depth-probe','turn-depth-lead','seven-path-depth-pair','branch-turn-seven-king',
    'branch-turn-seven-flush','turn-position-club','branch-turn-movement-raise'],
  'family-gap1':['branch-turn-links-draw'],
  'family-gap2':['branch-turn-links-ten'],
  'family-small':['branch-turn-draws-exchange'],
  'family-mono':['core-turn-check-spade','king-turn-eight','branch-turn-suits-queen',
    'street-line-spade-queen','street-line-spade-lead'],
  'middle-nines-block':['nines-diamond-six','nines-diamond-facing'],
  'reply-faces':['core-turn-barrel-depth','core-turn-barrel-nines'],
  'suitline-spade-ten':['turn-price-seats-diamond'],
  'priced-three-ten-eight':['core-turn-barrel-three','seven-path-tenth'],
  'deal-total':['turn-price-reraised-queens'],
  'core-board-diamond-jack':['hijack-turn-queen-high','turn-price-reraised-small-raise'],
  'core-board-price':['hijack-turn-jam'],
  'priced-three-ahead':['turn-price-reraised-club'],
  'deep-reply-kings':['turn-trap','core-mixed-ace-five'],
  'priced-four-queen-clubs':['core-mixed-club-ten','seated-turn-straight'],
};

// The same turn card can be reached through very different flop lines.
const decisions={
  'blind-turn-king-nine':'小盲開池後',
  'limp-turn-gutter':'小盲 limp 後',
  'king-turn-value':'第二槍',
  'core-turn-raise-depth':'過牌加注後',
  'turn-depth-probe':'翻牌都過牌',
  'turn-depth-lead':'大盲領打',
  'core-turn-check-spade':'手上有一張黑桃',
  'king-turn-eight':'雙頭順打超池',
  'core-turn-barrel-depth':'口袋對拿價值',
  'core-turn-barrel-nines':'面對過牌加注',
  'core-turn-barrel-three':'剩六成池',
  'seven-path-tenth':'打十分之一池',
  'hijack-turn-queen-high':'翻牌都過牌',
  'turn-price-reraised-small-raise':'轉牌加注',
  'turn-trap':'面對第二槍',
  'core-mixed-ace-five':'小盲跟 4bet',
  'core-mixed-club-ten':'CO 對 BTN',
  'seated-turn-straight':'SB 對 LJ',
};

function sharedBoard(flop,turn){
  const starts=new Set(flop.nodeIds);
  for(const key of turn.nodeIds){
    const {board,parent}=nodes[key];
    if(board.length!==8)continue;
    for(let id=parent;id&&nodes[id];id=nodes[id].parent){
      if(starts.has(id)&&nodes[id].board.length===6)return board;
    }
  }
  throw Error('No shared flop for '+flop.id+' and '+turn.id);
}

export function connectStreets(entries){
  for(const [id,targets] of Object.entries(follow)){
    const flop=entries.get(id);
    for(const target of targets){
      const turn=entries.get(target);
      const board=sharedBoard(flop.lesson,turn.lesson);
      turn.related.push({lesson:flop.lesson,via:'翻牌 '+boardText(board.slice(0,6))});
      // Show two distinct continuations at most, in editorial order.
      if(flop.related.length<2)flop.related.push({lesson:turn.lesson,via:decisions[target]??'轉牌 '+boardText(board.slice(6))});
    }
  }
}
