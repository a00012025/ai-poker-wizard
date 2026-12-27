import {opponentGroup} from '../core/bubble-charts.js';

export function comparison(key,focus,holding,nodeIds,metric,tags,copy){
  return {
    id:'prize-comparisons-'+key,focus,holding,nodeIds,
    bountyStudy:{id:nodeIds[0],hand:focus,metric},
    tags:[...new Set(['翻前','千人賽','PKO','ICM','賞金',focus,...tags])],...copy,
  };
}

// Only include a head-to-head example if that opponent hand takes the specified action.
export function matchups(id,code,hands,against){
  return ()=>against.flatMap(other=>hands.map(hero=>{
    const item=opponentGroup(id,hero,code).kept.find(r=>r.name===other);
    if(!item)throw Error('Missing matchup '+[id,code,hero,other]);
    return [hero+' 對 '+other,+(100*item.eq).toFixed(2)];
  }));
}
