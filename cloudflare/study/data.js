import turnFollowups from './turn-followups.json' with {type:'json'};
import prices from './priced-replies.json' with {type:'json'};
import fields from './field-tables.json' with {type:'json'};
import familyPoints from './family-points.json' with {type:'json'};
import branches from './branches.json' with {type:'json'};
import knockouts from './knockouts.json' with {type:'json'};
import foundations from "./foundations.json" with {type:"json"};
import benchmarks from './benchmarks.json' with {type:'json'};
import tournament from './tournament.json' with {type:'json'};
import continuations from './continuations.json' with {type:'json'};
import depths from './depths.json' with {type:'json'};
import base from './nodes.json' with {type:'json'};
import duels from './duels.json' with {type:'json'};
import fourbet from './fourbet.json' with {type:'json'};
import blinds from './blinds.json' with {type:'json'};
import squeeze from './squeeze.json' with {type:'json'};

export const studySources=[base,duels,fourbet,blinds,squeeze,depths,continuations,tournament,benchmarks,foundations,knockouts,branches,fields,familyPoints,prices,turnFollowups];
export default Object.assign({},...studySources);
