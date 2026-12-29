import nodes from './data.js';
import {focusHand} from './learning.js';
import {replyLine} from './reply-weights.js';
import {turnCompare} from './turn-compare.js';
import {turnHand} from './turn-hands.js';
import {handName} from './turn-reading.js';
import {turnPath} from './turn-study.js';

// These articles replay the flop first. Pin the turn example from the
// text rather than guessing which seat a title or the first chart means.
const laterExamples={
  'post-barrel':{id:'c30-BTN-7d6c5cKd-X'},
  'post-turn-blinds':{id:'c30-SB-7d6c5c9c-X'},
  'four-ace':{id:'f80-lj-sb-Ad6s2h-9c-B'},
  'four-wet':{id:'f80-co-btn-7d6c5c-9c',combo:'QdQc'},
};

function example(lesson){
  const {nodeIds=[],replyStudy}=lesson;
  const later=laterExamples[(lesson.sourceId??lesson.id)];
  const id=replyStudy?.id||later?.id||nodeIds[0];
  const n=nodes[id];
  if(n?.street!=='turn')return;
  if(!replyStudy){
    if(!nodeIds.includes(id))return;
    if(!n.line[2]||n.line[2]==='X')return {id,combo:later?.combo};
  }

  // A priced lesson tracks the bettor. An article starting at the reply
  // tracks the other player, who may have checked earlier on this street.
  const {from,last}=replyLine(id,nodes);
  if(replyStudy){
    if(lesson.spectrum!==from||!nodeIds.includes(from))return;
  }else if(nodes[from].line[2]==='X'){
    const before=nodes[from].parent;
    if(nodes[before]?.actor!==n.actor)return;
    return {id:before,prior:'過牌'};
  }
  return {id:from,prior:last.jam?'全下':'下注',opponent:!replyStudy};
}

function labelFor({current,axis,hand,combo},prior){
  const name=handName({hand,combo});
  if(prior){
    const context=axis==='card'?'不同轉牌上':'不同翻牌路線下';
    const subject=hand==='all'?name:' '+name+' ';
    return '回到 '+current.actor+' '+prior+'前，比較'+context+subject+'的下注頻率';
  }
  const seat=current.actor+(hand==='all'?'':' 拿 '+name);
  return axis==='card'?seat+'，換張轉牌怎麼打？':'換條翻牌路線，'+seat+' 怎麼打轉牌？';
}

// Only the server-rendered link is sent to the reader. Compare the same
// cards at two actual decisions, never a class in place of a missing suit.
export function turnContext(lesson){
  const source=example(lesson);
  if(!source)return;
  const view=turnCompare(source.id);
  if(!view)return;
  const {current,byRoute,byTurn}=view;
  const combo=source.opponent?'':
    lesson.replyStudy?.combo||source.combo||lesson.sections.find(s=>s.followCombo)?.followCombo||'';
  const hand=source.opponent?'all':lesson.focus||focusHand(lesson,nodes[current.id].hands)||'all';
  const ready=r=>r.status==='ready'&&(hand==='all'||turnHand(r.id,hand,combo)?.status==='ready');
  if(!ready(current))return;

  const peer=rows=>rows.some(r=>r!==current&&lesson.nodeIds.includes(r.id));
  const axes=[['line',byRoute],['card',byTurn]];
  if(peer(byTurn)&&!peer(byRoute))axes.reverse();
  const follow=(lesson.sourceId??lesson.id)?.startsWith('branch-turn-');
  const pinned=lesson.turnAgainst;
  if(pinned&&!lesson.nodeIds.includes(pinned))return;
  for(const [axis,rows] of axes){
    // A new runout can have a bigger frequency gap than the pair in
    // the article. Prefer its first comparable example in reading order.
    const candidates=pinned?[pinned]:follow?lesson.nodeIds:undefined;
    const other=candidates
      ? candidates.map(id=>rows.find(r=>r.id===id)).find(r=>r&&r!==current&&ready(r))
      : rows.find(r=>r!==current&&ready(r));
    if(!other)continue;
    const target={current,axis,hand,combo,against:candidates?other.rootId:undefined};
    const result={path:turnPath(target),label:labelFor(target,source.prior)};
    if(follow&&hand!=='all'){
      result.rangePath=turnPath({...target,hand:'all',combo:''});
      result.rangeLabel=axis==='card'?'換一張轉牌，看整個範圍的勝率怎麼變':'換一條翻牌路線，看整個範圍的勝率怎麼變';
    }
    return result;
  }
}
