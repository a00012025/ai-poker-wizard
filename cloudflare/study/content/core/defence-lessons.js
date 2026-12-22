import {openDefence} from './defence-open.js';
import {blindDefence} from './defence-bb.js';
import {threeBetDefence} from './defence-threebet.js';
import {squeezeDefence} from './defence-squeeze.js';

function chapters(topic,group){
  return group.map(({slug,tags,...lesson})=>({
    id:'core-defence-'+slug,topic,tags:['翻前','ChipEV',...tags],...lesson
  }));
}

export const defenceLessons=[
  ...chapters('open',openDefence),
  ...chapters('bb',blindDefence),
  ...chapters('threebet',threeBetDefence),
  ...chapters('squeeze',squeezeDefence)
];
