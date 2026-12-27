import charts from './equity.json' with {type:'json'};
import nodes from './data.js';
import {thinRange} from './insights.js';
import {fraction} from './deal-story.js';
import {jointDeal} from './deal-mass.js';
import {fractionalRange} from './equity-weight.js';
import {weightNote} from './hand-classes.js';

export {fractionalRange};

export function weightPercent(w){
  if(!(w>0&&w<.5))return fraction(w/100,3).replace(/\.?0+%$/,'%');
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
    const shown=(100*sum).toFixed(5);
    const reason=shown==='100.00000'?
      '兩家的攤牌權益合計顯示為 100%。個別玩家的總權益與逐手加權結果若落在四捨五入分界的兩側，末位就會不同。':
      '原解兩家的攤牌權益合計 '+shown+'%，與 100% 不符。';
    replay=reason+'枚舉每組合法配牌的 '+runouts+' 後，按到達權重重算整體與各手牌的權益。策略與 EV 沿用原解。';
  }
  if(inspectWeights&&scene&&node){
    const seat=Object.keys(scene.players).find(pos=>pos!==node.actor);
    const other=scene.players[seat];
    if(other?.thin??fractionalRange(other?.rows)){
      const street=scene.board.length===6?1:2,parent=nodes[node.parent];
      const checked=scene.line[street]==='X'&&parent?.actor===seat;
      const rate=checked&&parent.actions.find(a=>a.code==='X')?.freq;
      const action=checked&&rate<.01?seat+' 極少過牌'+(rate?'（'+weightPercent(rate*100)+'）':''):seat+' 極少走到這裡';
      thin=action+'。'+seat+' 每組牌的到達權重都低於 0.5%，圖上保留小數。'+node.actor+' 的行動頻率和 EV 表只列到達權重至少 0.5% 的組合。實戰別把這條線當成常態。';
    }
  }
  return {replay,thin,text:replay+thin};
}

export function decisionNote(id){
  const {replay,thin}=equityNote(id);
  return replay+(thin||thinRange(nodes[id]))+weightNote(nodes[id]);
}

export function curveCaution(id){
  return jointDeal(id).filter(s=>s.shownShare>0&&s.shownShare<.5).map(s=>{
    const count=s.rows.filter(r=>r.reach>=.005).length;
    return s.pos+' 有 '+s.rows.length+' 種組合，加權後合計 '+comboMass(s.mass)+' 組。若只看達到行動表門檻的 '+count+' 種，會漏掉 '+fraction(1-s.shownShare,1)+' 的範圍權重。';
  }).join('');
}

export function curveMethod(id){
  const {replay}=equityNote(id);
  const source=replay?'平均勝率':'原解的平均勝率';
  return '曲線、直方圖和手牌格都保留兩家所有到達權重大於零的花色。各家按自己的到達權重計算占比，先分組再四捨五入。'+
    source+'還要考慮每手牌能配到多少對手組合，按兩家合法配牌的機率計算，平手各分一半。所以它可能和曲線的平均值不同。'+
    '個別花色的行動頻率與 EV 只列到達權重至少 0.5% 的組合。沒列出來，不能當作頻率或 EV 為零。';
}
