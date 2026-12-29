import {mentionedHands} from '../learning.js';
import {articleById as evidence,seriesByKey} from '../catalog.js';
import nodes from '../data.js';
import {handClass} from '../hand-classes.js';
import {hasSuitDecision} from '../suit-decisions.js';

function expand(key){
  if(!key.startsWith('@'))return [key];
  const series=seriesByKey.get(key.slice(1));
  if(!series)throw Error('Unknown group '+key);
  return series.list.map(a=>a.id);
}

// One editorial decision per original document. Overlap inside one article
// is normal when an old series lends its first URL to the combined guide.
export function assign(lessons){
  const drafts=new Map(),owners=new Map();
  for(const l of lessons){
    if(drafts.has(l.id))throw Error('Duplicate decision '+l.id);
    const group=new Set([...(l.additional?[]:[l.id]),...l.sources.flatMap(expand)]);
    for(const key of group){
      if(!evidence.has(key))throw Error('Unknown case '+key+' in '+l.id);
      if(owners.has(key))throw Error(key+' belongs to '+owners.get(key)+' and '+l.id);
      owners.set(key,l.id);
    }
    const linked=new Set();
    for(const id of (l.sections??[]).flatMap(s=>s.explains??[])){
      if(!group.has(id))throw Error('Unassigned case '+id+' in '+l.id);
      if(linked.has(id))throw Error('Duplicate passage for '+id+' in '+l.id);
      linked.add(id);
    }
    drafts.set(l.id,l);
  }
  return {drafts,owners};
}

export function compile(draft,unit){
  const {id,pilot,additional,sources,unit:owner,replayFrom,...article}=draft;
  const old=evidence.get(id)?.lesson;
  const aim=unit?.id===id?unit.aim:article.aim;
  if(pilot)return {...old,guide:true,topic:unit.topic};
  // A merged guide may start with a different hand while retaining the original decisions.
  const ids=[...new Set([...(replayFrom?[replayFrom]:[]),...(draft.nodeIds??old?.nodeIds??[]),
    ...draft.sections.flatMap(s=>s.range?.ids??[])])];
  for(const key of ids)if(!nodes[key])throw Error('Unknown decision '+id+' / '+key);
  const focus=draft.focus??old?.focus;
  const holding=draft.holding??(focus===old?.focus&&ids[0]===old?.nodeIds?.[0]?old?.holding:undefined);
  const tags=draft.tags??old?.tags??[];
  return {id,guide:true,topic:unit?.topic,aim,tags,focus,holding,
    ...article,nodeIds:ids.length?ids:undefined};
}

// A worked hand keeps its exact prices, calculations and source references.
// The article owns the learning path. Examples have no quiz or next lesson.
function caseGrid(l){
  if(l.stageRange||l.openingStudy||l.sections.some(s=>s.range||s.openingGrid))return;
  const id=l.replayFrom??l.nodeIds?.[0],node=nodes[id];
  if(!node||node.board&&!hasSuitDecision(id))return;
  const key=l.focusByNode?.[id]??l.focus??(l.holding&&handClass(l.holding));
  const hand=key?.length===4?handClass(key):key;
  if(!hand||!node.hands[hand]?.reach)return;
  return {label:node.actor+' 的行動範圍',ids:[id],labels:[node.actor],hand,after:0};
}

export function workedHand(l,id=l.id){
  const {question,feedback,transfer,resolution,furtherReading,aim,...proof}=l;
  const range=caseGrid(l);
  const sections=proof.sections.map((s,i)=>!i&&range&&s.paragraphs.length?{...s,range}:s);
  return {...proof,id,mentioned:mentionedHands(l),sourceId:id!==l.id?l.id:undefined,sections,example:true};
}

// A bluff and the response it provokes share a replay. Send the reader back
// to the player making the decision, even when the opponent's chart came first.
export function casePassage({sections},{nodeIds=[],replayFrom,focus,id,sourceId}){
  const direct=sections.findIndex(s=>s.explains?.includes(sourceId??id));
  if(direct>=0)return direct+1;
  const start=replayFrom??nodeIds[0];
  const candidates=[];
  for(const [i,s] of sections.entries()){
    if(!s.range)continue;
    const overlap=s.range.ids.filter(id=>nodeIds.includes(id));
    if(!overlap.length)continue;
    const featured=!!focus&&s.range.hand===focus;
    const named=!!focus&&[s.title,s.range.label,...s.paragraphs].some(t=>t?.includes(focus));
    candidates.push({part:i+1,primary:overlap.includes(start),featured,named,count:overlap.length});
  }
  candidates.sort((a,b)=>b.primary-a.primary||b.featured-a.featured||b.named-a.named||b.count-a.count);
  if(!candidates.length)throw Error('Missing passage for '+(sourceId??id));
  return candidates[0].part;
}
