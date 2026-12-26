import {initialClass} from './hand-classes.js';
import {modeLabel,searchText} from './notation.js';
import {containsWord,spotMatch,spotQuery} from './spot-search.js';

// The replay starts where the introduction deals the hand. A separate
// comparison panel may be focused on a later stage of the same tournament.
export function lessonSequence({nodeIds,replayFrom}){
  if(!replayFrom)return nodeIds;
  const start=nodeIds.indexOf(replayFrom);
  if(start===-1)throw new Error('Missing opening decision '+replayFrom);
  return [replayFrom,...nodeIds.slice(0,start),...nodeIds.slice(start+1)];
}

export function focusHand(lesson,hands){
  const text=[lesson.title,lesson.question,lesson.intro].join(' ');
  const candidates=text.match(/\b[AKQJT2-9]{2}[so]?\b/g)||[];
  return [lesson.focus,...candidates].find(k=>k&&Object.hasOwn(hands,k));
}

// Keep an explicit selection while browsing. For an untouched lesson prefer
// the author's example at each step, then a hand that reaches every sample.
export function lessonExample(lesson,group){
  const common=Object.keys(group[0].hands).find(h=>group.every(n=>n.hands[h]?.reach>=.1));
  const overrides=new Map();
  if(lesson.focusByNode){
    const ids=lessonSequence(lesson);
    for(const [id,hand] of Object.entries(lesson.focusByNode)){
      const node=group[ids.indexOf(id)];
      if(!(node?.hands[hand]?.reach>0))throw Error('Unavailable example '+id+' '+hand);
      overrides.set(node,hand);
    }
  }
  return node=>overrides.get(node)||focusHand(lesson,node.hands)||common||initialClass(node);
}

// BTN 66 faces an 8bb squeeze. Relative to folding, the BTN risks another 23bb.
export function jamEV(folds) {
  return (folds * 15.5 + 26 * (55.5 * 0.2955 - 23)) / (folds + 26);
}

export function matching(lesson, nodes, filters, spot=spotQuery(filters)) {
  const {query='',position,depth,mode}=filters;
  const examples = (lesson.nodeIds || []).map(id=>nodes[id]);
  const copy=[lesson.title,lesson.aim,lesson.intro,lesson.question,lesson.rule,...lesson.tags];
  if(spot)return spotMatch(lesson,examples,spot,copy);
  if (!examples.length && (lesson.matchup || lesson.source || lesson.pressurePreset || lesson.family)) {
    const tags = new Set([...lesson.tags.map(modeLabel),lesson.matchup?.opener,lesson.matchup?.defender]);
    if ((position && !tags.has(position)) || (depth && !tags.has(depth+'bb')) || (mode && !tags.has(modeLabel(mode)))) return false;
  } else if (position || depth || mode) {
    if (!examples.some(n=>(!position || n.actor===position) && (!depth || n.depth===Number(depth))
      && (!mode || n.mode===mode)) && (position || depth || !lesson.tags.map(modeLabel).includes(modeLabel(mode)))) return false;
  }
  if(!query.trim())return true;
  const text = searchText([...copy,lesson.matchup?.opener,lesson.matchup?.defender,
    ...examples.flatMap(n=>[n.actor,n.board,n.board?.replace(/[cdhs]/g,''),n.mode,n.depth+'bb'])].join(' '));
  return searchText(query.trim()).split(/\s+/).every(word=>containsWord(text,word));
}

export function steal(behind, defend){
  const folds=(1-defend)**behind;
  return {folds,ev:2.5*folds-2*(1-folds)};
}

export function price(pot,bet,fold,check){
  return {call:bet/(pot+2*bet), net:pot*fold-bet*(1-fold)-check, threshold:(check+bet)/(pot+bet)};
}
