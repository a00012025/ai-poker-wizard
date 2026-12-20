import charts from './equity.json' with {type:'json'};
import nodes from './data.js';
import {thinRange} from './insights.js';

// Compact curves normally store whole percentages. A nonacting range that
// would disappear entirely keeps its small, positive weights in percent.
export function fractionalRange(rows){
  return !!rows?.length&&rows.every(([,,w])=>w>0&&w<.5);
}

export function weightPercent(w){
  if(!(w>0&&w<.5))return w+'%';
  const rounded=+w.toFixed(4);
  return !rounded?'＜0.0001%':rounded===.5?'＜0.5%':rounded+'%';
}

export function comboMass(n){
  return n>0&&n<.0001?'＜0.0001':n>0&&n<.005?String(+n.toFixed(4)):n.toFixed(2);
}

// The audit flag, not a sum of rounded labels, identifies a recalculation.
// The original action EVs and frequencies are never recomputed here.
export function equityNote(id,{inspectWeights=true}={}){
  const scene=charts[id],node=nodes[id];
  let replay='',thin='';
  if(scene?.reportedEquity){
    const sum=Object.values(scene.reportedEquity).reduce((a,b)=>a+b,0);
    const runouts=scene.board.length===6?'990 種轉河牌':'44 張河牌';
    replay='原解兩家的攤牌權益合計 '+(100*sum).toFixed(5)+'%，與 100% 不符。枚舉每組合法配牌的 '+runouts+' 後，按到達權重重算整體與各手牌的權益。策略與 EV 沿用原解。';
  }
  if(inspectWeights&&scene&&node){
    const seat=Object.keys(scene.players).find(pos=>pos!==node.actor);
    if(fractionalRange(scene.players[seat]?.rows)){
      const street=scene.board.length===6?1:2,parent=nodes[node.parent];
      const checked=scene.line[street]==='X'&&parent?.actor===seat;
      const rate=checked&&parent.actions.find(a=>a.code==='X')?.freq;
      const action=checked&&rate<.01?seat+' 極少過牌'+(rate?'（'+weightPercent(rate*100)+'）':''):seat+' 極少走到這裡';
      thin=action+'。'+seat+' 每組牌的到達權重都低於 0.5%，曲線和直方圖保留小數。'+node.actor+' 的曲線、直方圖和 EV 表仍只列到達權重至少 0.5% 的組合。實戰別把這條線當成常態。';
    }
  }
  return {replay,thin,text:replay+thin};
}

export function decisionNote(id){
  const {replay,thin}=equityNote(id);
  return replay+(thin||thinRange(nodes[id]));
}

export function curveMethod(id){
  const {replay,thin}=equityNote(id);
  const source=replay?'整體勝率含平分底池。':'這一步的整體勝率取自原解，含平分底池。';
  const cutoff=thin?'各組底牌的勝率取整至 1%。':
    '通常只保留到達權重至少 0.5% 的組合，將各組底牌的權重與勝率取整至 1%。';
  return source+cutoff+'曲線和直方圖按各家自己的到達權重計算占比。門檻只用於觀察分布。';
}
