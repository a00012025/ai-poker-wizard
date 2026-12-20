import {edges} from './edges.js';

export const route={key:'edges',label:'反例',hint:'混合策略的邊界',art:'wave',
  title:'看似矛盾的數字，怎麼讀？',intro:'挑一手反直覺的牌，分開看行動頻率、到達的組合數和 EV 差距。'};

export const topics=[
  {key:'edge-connectors',list:edges,
    name:'邊界與反例',summary:'偏離直覺的數字，哪些真的會改變決策？'},
];
