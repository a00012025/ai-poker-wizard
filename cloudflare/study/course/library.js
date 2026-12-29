import {articleById as evidence,seriesByKey as sources,routeByKey as routes,topicURL} from '../catalog.js';
import {connectStreets} from './streets.js';
import {readingPath,topicHeadings} from './path.js';
import {readingGroups,recommended} from './groups.js';
import {assign,casePassage,compile,workedHand} from './compile.js';
import {lessons as preflop} from './preflop/index.js';
import {lessons as icm} from './icm/index.js';
import {lessons as final} from './final/index.js';
import {lessons as pko} from './pko/index.js';
import {lessons as flop} from './flop/index.js';
import {lessons as turn} from './turn/index.js';
import {reviews} from './reviews.js';
import {supplement} from './supplement.js';

export {topicURL};
export const chapters=readingPath();
export const articleById=new Map();
export const routeByKey=new Map(Array.from(routes,([key,route])=>[key,{...route,topics:[]}]));
export const seriesByKey=new Map();
export const neighbors=l=>articleById.get(l.id);
const groups=new Map(chapters.flatMap(c=>c.units.map(u=>[u.id,u])));
const {drafts,owners}=assign([...preflop,...icm,...final,...pko,...flop,...turn,...reviews,...supplement]);
export const sourceOwners=owners;

function register(lesson,context){
  if(articleById.has(lesson.id))throw Error('Duplicate course entry '+lesson.id);
  articleById.set(lesson.id,{lesson,related:[],cases:[],...context});
}

export const core=[];
for(const [i,chapter] of chapters.entries()){
  for(const unit of chapter.units){
    const draft=drafts.get(unit.id);
    const lesson=compile(draft,unit);
    unit.list.push(lesson);
    chapter.list.push(lesson);
    core.push(lesson);
    register(lesson,{kind:'core',chapter,unit,chapterNumber:i+1,index:chapter.list.length-1,
      number:core.length,back:'#chapter/'+chapter.key+'/'+unit.key});
  }
}
function connect(list){
  list.forEach((l,i)=>{
    const entry=neighbors(l);
    entry.previous=list[i-1];
    entry.next=list[i+1];
  });
}
connect(core);

const extra={edges:[],history:[],families:[]};
const families=new Set(sources.get('families').list.map(l=>l.id));
for(const [id,draft] of drafts){
  if(groups.has(id))continue;
  const unit=groups.get(draft.unit);
  const list=extra[draft.unit]??(families.has(id)?extra.families:unit?.extensions);
  if(!list)throw Error('Unknown unit '+draft.unit+' in '+id);
  list.push(compile(draft,unit));
}

function series({key,name,summary,list,route,heading,primer,history=false}){
  if(!list.length)return;
  const chapter={key,name,summary,list,route,heading,primer,groups:readingGroups(list)};
  seriesByKey.set(key,chapter);
  if(route)routeByKey.get(route).topics.push(chapter);
  const back=topicURL(chapter);
  list.forEach((lesson,index)=>register(lesson,{kind:history?'history':'advanced',chapter,
    index,number:index+1,back,primer}));
  connect(list);
}

for(const chapter of chapters){
  const {route}=chapter;
  for(const u of chapter.units){
    const primer=u.list[0];
    if(u.id==='core-ip-blinds'){
      series({key:'boards',name:'依牌面結構讀翻牌',summary:'從 A high、低連張到三張同花，逐組看哪些牌最能改變雙方的策略。',
        list:extra.families,route,heading:'十三種翻牌',primer});
    }
    const group='decisions-'+u.key;
    if(u.id==='core-ip-blinds'){
      const spot=u.extensions.findIndex(l=>l.id==='co-bb-a74-rainbow');
      if(spot>0)u.extensions.splice(1,0,...u.extensions.splice(spot,1));
    }
    u.track=group;
    series({key:group,name:(route==='preflop'?chapter.name+' · ':'')+u.name,
      summary:u.aim,list:u.extensions,route,heading:topicHeadings[u.key],primer});
    if(u.extensions.length)neighbors(primer).related=recommended(seriesByKey.get(group));
  }
}

connectStreets(articleById);

if(owners.size!==evidence.size){
  const missing=[...evidence.keys()].filter(k=>!owners.has(k));
  throw Error('Study cases without a guide: '+missing.join(', '));
}
series({key:'exceptions',name:'邊界與反例',summary:'有些數字看似矛盾。回到決策當下，分清楚哪一種差異值得記住。',
  list:extra.edges,route:'edges'});
series({key:'reviews',name:'歷史牌局復盤',summary:'保留當時的手牌紀錄和分析假設。',list:extra.history,history:true});

// A guide that inherits a URL still offers the exact original replay and
// calculations. The four stage studies and the reviewed hands already
// contain their original exhibits in full.
export function exampleId(id){
  const e=evidence.get(id);
  return owners.get(id)===id&&e.kind!=='history'&&e.chapter.route!=='edges'&&!e.lesson.stageRange?'case-'+id:id;
}

for(const [id,entry] of evidence){
  const key=exampleId(id);
  if(articleById.has(key))continue;
  const parent=articleById.get(owners.get(id));
  if(!parent)throw Error('Missing guide '+owners.get(id)+' for '+id);
  const lesson=workedHand(entry.lesson,key);
  parent.cases.push(lesson);
  const passage=casePassage(parent.lesson,lesson);
  register(lesson,{kind:'case',passage,chapter:parent.chapter,parent:parent.lesson,
    number:parent.cases.length,back:parent.back});
}

// An original case can retain a hand-specific comparison. In the reviewed
// opening sequence the same links should lead to the new explanations.
for(const [id,entry] of evidence){
  if(!entry.related.length)continue;
  const item=articleById.get(exampleId(id));
  if(!item?.parent&&!item?.lesson.stageRange)continue;
  item.related=entry.related.map(({lesson,via})=>{
    const key=item.parent?exampleId(lesson.id):owners.get(lesson.id);
    return {lesson:articleById.get(key).lesson,via};
  });
}

export const readingTracks=[...seriesByKey.values()];
export const publicTracks=readingTracks.filter(t=>t.route);
export const aliases={};
for(const [key,s] of sources){
  const hits=s.list.map(l=>articleById.get(owners.get(l.id)));
  const target=hits.find(e=>e.kind==='advanced')?.chapter.key;
  aliases[key]=target??(hits[0]?.unit?.track&&seriesByKey.has(hits[0].unit.track)?hits[0].unit.track:s.route);
}
export function unitPosition({kind,chapter,index}){
  if(kind==='core')return chapter.name+' · '+(index+1)+' / '+chapter.list.length;
  const {groups=[]}=chapter;
  const starts=groups.map(g=>chapter.list.findIndex(l=>l.id===g.first));
  const group=starts.findLastIndex(start=>start<=index);
  const start=starts[group]??0,end=starts[group+1]??chapter.list.length;
  const title=groups[group]?.title??'進階專題';
  return title+' · '+(index-start+1)+' / '+(end-start);
}
export function nextLabel({kind,next,chapter}){
  if(kind!=='core')return '下一篇';
  if(!next)return '下一課';
  const other=neighbors(next);
  return other.chapter===chapter?'下一課 · '+other.unit.name:'下一章 · '+other.chapter.name;
}
