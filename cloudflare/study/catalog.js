import {collections,routes} from './series.js';
import {archive} from './content/archive/index.js';
import {chapters,core} from './content/core/index.js';
import {followUps} from './content/core/follow-ups.js';
import {palettes} from './chart-color.js';
import {coreNotes} from './core-notes.js';
import {openNotes} from './open-notes.js';
import {responseNotes} from './response-notes.js';
import {flopNotes} from './flop-notes.js';
import {tournamentNotes} from './tournament-notes.js';

export {chapters,core,collections};
export const topicURL=series=>series.href??'#advanced/'+series.key;

// Routes and series share the #advanced/ namespace. A typo or duplicate
// must fail at publication instead of silently replacing another bookmark.
export const routeByKey=new Map();
export const seriesByKey=new Map();
for(const route of routes){
  if(routeByKey.has(route.key))throw Error('Duplicate route '+route.key);
  routeByKey.set(route.key,{...route,topics:[]});
}
for(const {topics} of collections){
  for(const series of topics){
    const {key,route,list}=series;
    const page=routeByKey.get(route);
    if(!page||!list.length)throw Error('Unknown route or empty series '+key);
    if(!key||routeByKey.has(key)||seriesByKey.has(key))throw Error('Invalid series key '+key);
    page.topics.push(series);
    seriesByKey.set(key,series);
  }
}

export const openingTrack=seriesByKey.get('open-micro');
export const familyTrack=seriesByKey.get('families');

// Families open in the board explorer. Their articles follow the historical
// reviews in the published text index, even though the flop menu starts there.
const series=[...seriesByKey.values()];
export const publicTracks=series.filter(t=>!t.href);
export const tracks=[...publicTracks,archive];
export const readingTracks=[...tracks,...series.filter(t=>t.href)];

export const articleById=new Map();
function register(chapter,kind,chapterNumber){
  const required=kind==='core';
  const sequence=required?core:chapter.list;
  const offset=required?articleById.size:0;
  const back=required?'#chapter/'+chapter.key+'/':kind==='history'?'#advanced':topicURL(chapter);
  for(const [index,lesson] of chapter.list.entries()){
    const {id}=lesson;
    if(!id||articleById.has(id))throw Error('Invalid or duplicate lesson '+id);
    const i=offset+index;
    const unit=chapter.units?.find(u=>u.list.includes(lesson));
    articleById.set(id,{
      lesson,kind,chapter,chapterNumber,unit,index,back:required?back+unit.key:back,number:i+1,
      previous:sequence[i-1],next:sequence[i+1],related:[],
    });
  }
}

for(const [i,chapter] of chapters.entries())register(chapter,'core',i+1);
for(const series of readingTracks)register(series,series===archive?'history':'advanced');
export const library=Array.from(articleById.values(),entry=>entry.lesson);
export const neighbors=lesson=>articleById.get(lesson.id);

export function unitPosition({lesson,unit}){
  const i=unit.list.indexOf(lesson);
  return '本單元 '+(i+1)+' / '+unit.list.length;
}

export function nextLabel({kind,next,chapter,unit}){
  if(kind!=='core')return '下一篇';
  const other=next&&neighbors(next);
  if(!other||other.unit===unit)return '下一課';
  return other.chapter===chapter?'下一單元 · '+other.unit.name:'下一章 · '+other.chapter.name;
}
for(const lesson of library){
  const entry=neighbors(lesson);
  if(entry.kind!=='core'&&!lesson.furtherReading)continue;
  const comparisons=entry.kind==='core'?followUps[lesson.id.slice(5)]:lesson.furtherReading;
  if(!comparisons)throw Error('Missing follow-ups for '+lesson.id);
  entry.related=comparisons.map(([id,via])=>{
    const target=articleById.get(id);
    if(target?.kind!=='advanced')throw Error('Invalid follow-up '+lesson.id+' → '+id);
    return {lesson:target.lesson,via};
  });
}

// Older articles supplied chart notes separately. Leave lazy row getters on
// new charts untouched while numbering only charts that use the old format.
const notes={...coreNotes,...openNotes,...responseNotes,...flopNotes,...tournamentNotes};
for(const lesson of library){
  let index=0;
  for(const section of lesson.sections){
    const {chart}=section;
    if(!chart||chart.insight)continue;
    const colors=lesson.family?'raise':palettes[lesson.id]?.[index];
    section.chart={...chart,colors,insight:notes[lesson.id][index++]};
  }
}
