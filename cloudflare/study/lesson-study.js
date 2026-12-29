import {rangeData} from './course/range-data.js';
import nodes from './data.js';
import {stageRangeData} from './opening-stages-study.js';
import {handClass} from './hand-classes.js';
import {lessonExample,lessonSequence} from './learning.js';
import {lessonEquity} from './equity-lines.js';
import {featuredStrategy} from './strategy-panel.js';
import {turnContext} from './turn-context.js';
import {compareLesson} from './families.js';
import {bountyPath} from './knockout-lab.js';
import {reportHash} from './links.js';

// The inline curve and the shared article must start on the same two cards.
export function dealLesson(id,combo,refs,{sections,...text}){
  const [start,...rest]=sections;
  return {...text,dealStudy:{id,combo},spectrum:id,focus:handClass(combo),
    nodeIds:[id,...refs],sections:[{...start,followCombo:combo},...rest]};
}

// Resolve the author's decisions once per publication. Keep the rendered
// links separate from the small set of controls the browser must restore.
export function lessonStudy(l){
  const {id,topic,focus,openingStudy,jamStudy,thirdStudy,approachStudy,rotation,matchup:m,family}=l;
  const nodeIds=lessonSequence(l);
  const group=nodeIds?.map(id=>nodes[id]);
  const examples=group?.length?group.map(lessonExample(l,group)):undefined;
  const spectrum=l.spectrum?lessonEquity(l):undefined;
  const pressure=rotation?featuredStrategy(l):l.pressurePreset;
  return {
    controls:{
      id,sourceId:l.sourceId,topic,focus,openingStudy,nodeIds,jamStudy,thirdStudy,approachStudy,examples,
      spectrum,pressure,final:!!rotation,matchup:m,family,holding:l.holding,
    },
    ranges:l.replayRange?[rangeData(l.replayRange)]:l.sections.filter(s=>s.range).map(s=>rangeData(s.range)),
    stageRange:stageRangeData(l),
    turn:turnContext(l),
    compare:family||l.flopStudy?compareLesson(l):undefined,
    bounty:l.bountyStudy?bountyPath(l.bountyStudy):undefined,
    report:m&&reportHash(m,m.role,m.family,m.metric,m.spread).replace('#matchups/','report/'),
  };
}
