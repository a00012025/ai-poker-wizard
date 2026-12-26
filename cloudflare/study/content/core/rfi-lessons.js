import {byPosition} from './rfi-positions.js';
import {byShortStack} from './rfi-short.js';

function series(topic,tag,lessons){
  return Object.entries(lessons).map(([slug,lesson])=>({
    ...lesson,
    id:'core-'+topic.replaceAll('_','-')+'-'+slug,
    topic,
    tags:['翻前','Chip EV',tag,...lesson.tags]
  }));
}

export const rfiLessons=[
  ...series('rfi','RFI',byPosition),
  ...series('short_rfi','短碼 RFI',byShortStack)
];
