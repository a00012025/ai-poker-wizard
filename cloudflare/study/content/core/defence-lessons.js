import {openDefence} from './defence-open.js';
import {smallBlindDefence} from './defence-blind-flat.js';
import {blindDefence} from './defence-bb.js';
import {threeBetDefence} from './defence-threebet.js';
import {bigBlindReturns} from './defence-bb-return.js';
import {squeezeDefence} from './defence-squeeze.js';

function chapters(topic,group){
  return group.map(({slug,tags,...lesson})=>({
    id:'core-defence-'+slug,topic,tags:['翻前','Chip EV',...tags],...lesson
  }));
}

export const defenceLessons=[
  ...chapters('open',openDefence),
  ...chapters('open',smallBlindDefence),
  ...chapters('bb',blindDefence),
  ...chapters('threebet',threeBetDefence),
  ...chapters('threebet',bigBlindReturns),
  ...chapters('squeeze',squeezeDefence)
];
