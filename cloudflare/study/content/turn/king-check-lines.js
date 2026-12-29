import nodes from '../../data.js';
import {mass,range} from './seated-evidence.js';
import {fixedReply} from './turn-responses.js';
import {comparison} from '../../lesson-comparison.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';

export const cutoff='srp50-co-bb-Ks7d2h-X';
export const early='srp80-utg-bb-Ks7d2h-X';
export const blindNine=cutoff+'-X-9c',blindAce=cutoff+'-X-Ac';
export const cutoffNine=blindNine+'-X',cutoffAce=blindAce+'-X';
export const cutoffPrice=cutoffNine+'-vs-R7p6';
export const deepNine=early+'-X-9c',deepAce=early+'-X-Ac';
export const earlyNine=deepNine+'-X',earlyAce=deepAce+'-X';
export const buttonNine=[20,30,50].map(depth=>'c'+depth+'-BTN-Ks7d2h-X-X-9c-X');
export const buttonPrices=buttonNine.map((id,i)=>id+'-vs-'+['R4p55','R1p15','R7p6'][i]);

export const seat=(id,pos)=>jointDeal(id).find(p=>p.pos===pos);
export const runouts=(ids,read,name='轉')=>ids.map((id,i)=>[name+(i?' A☘️':' 9☘️'),read(id)]);
export function sameCards(ids,cards,read){
  return cards.flatMap(c=>runouts(ids,id=>read(id,c),boardText(c)+' ·'));
}

// Both pocket pairs reach this bet, but neither survives the individual
// bettor display cutoff. Recompute their equity against every BB response.
export function cutoffEquity(after){
  return comparison('CO 打 7.6bb，對上大盲各段手牌的 equity',['CO','BB 棄牌','BB 跟注','BB 加注'],()=>
    ['TdTc','QsQh'].map(combo=>{
      const replies=fixedReply(cutoffPrice,combo);
      return [boardText(combo),['fold','call','raise'].map(k=>replies[k].equity)];
    }),'每列先扣掉 CO 的兩張牌。第一欄看 BB 棄掉的牌若能看到河牌，CO 原本有多少 equity。三欄分開算，不相加。',{after,columnColors:['fold','call','raise']});
}

// QJ is the highest unpaired non-ace holding on K729 rainbow.
export function queenJackBets(after){
  return comparison('BB 拿 Q🔷J❤️，對手的 7.6bb 裡有哪些牌？',['開池者','帶 K','A high','比 QJ 弱'],()=>
    [cutoffPrice,buttonPrices[2]].map((id,i)=>{
      const hands=range(id,'QdJh'),total=mass(hands);
      const unpaired=hands.filter(r=>r.key.length===3&&!/[K972]/.test(r.key));
      return [i?'BTN':'CO',[
        mass(hands.filter(r=>r.key.includes('K')))/total,
        mass(unpaired.filter(r=>r.key.startsWith('A')))/total,
        mass(unpaired.filter(r=>!r.key.startsWith('A')&&!r.key.startsWith('QJ')))/total,
      ]];
    }),'固定大盲手上的兩張牌。每欄都除以對手會這樣下注的全部組合，省略 QJ 本身，以及手上沒有 K 的一對和更強的牌。',{after});
}

// The equity distribution contains every reachable combination, including
// those below the display cutoff. r.p accounts for the BB's card removal.
export function earlyTails(after){
  return comparison('80bb，BB 再過牌，UTG 哪些牌變強了？',['UTG','9☘️','A☘️'],()=>{
    const both=[earlyNine,earlyAce].map(id=>{
      const {rows}=seat(id,'UTG');
      const share=group=>group.reduce((s,r)=>s+r.p,0);
      const aces=rows.filter(r=>/^A[QJ]/.test(r.key));
      return [
        share(aces),aces.reduce((s,r)=>s+r.equity*r.p,0)/share(aces),
        share(rows.filter(r=>r.equity>=.9)),share(rows.filter(r=>r.equity<.25)),
      ];
    });
    return ['AQ、AJ 占比','AQ、AJ 平均 equity','equity ≥ 90%','equity 低於 25%']
      .map((label,i)=>[label,both.map(values=>values[i]),i<2?'call':'raise']);
  },'兩家手牌不能重複，每組都按走到這裡的頻率加權。前兩列只看 AQ、AJ，後兩列看 UTG 整個範圍裡有多少牌落在兩端。',{after});
}

// GTO Wizard reports action frequencies against the actor's own reach.
// Within a row, both the bet and the larger size use the same denominator.
export function earlyBets(after){
  return comparison('80bb，UTG 哪些牌更常下注？哪些改打至少兩倍池？',['UTG','9☘️ 下注','A☘️ 下注','9☘️ 大注','A☘️ 大注'],()=>{
    const total=[earlyNine,earlyAce].map(id=>{
      const {actions,pot}=nodes[id];
      const bet=1-actions.find(a=>a.code==='X').freq;
      const big=actions.filter(a=>a.jam||Number(a.code.slice(1))>=2*pot).reduce((s,a)=>s+a.freq,0);
      return {bet,big};
    });
    // For earlyNine and earlyAce, replay every action_solutions[].strategy
    // against the 193 and 182 positive legal UTG reaches, respectively. Keep
    // these grouped means only. The one visible QsQh is insufficient here.
    return [
      ['全範圍',[...total.map(r=>r.bet),...total.map(r=>r.big)]],
      ['AK',[0.81015384,0.9998,0.02061539,0.58018284]],
      ['AQ',[0.24046151,0.76549999,0.00219231,0.16961112]],
      ['AJ',[0.72099999,0.50074997,0.00605,0.07383334]],
      ['QQ',[0.34990906,0.11222723,0,0]],
      ['JJ、TT',[0.61974998,0.04631245,0,0]],
      ['66、55',[0.04541374,0.62617239,0,0.16534484]],
      ['QJ、QT、JT',[0.6410058,0.63586175,0.0064827,0.25220286]],
      ['其他',[0.69969454,0.35362944,0.01684007,0.04554504]],
    ];
  },'每列都按這類牌走到轉牌的頻率加權。例如 QQ 包含六種花色。底池 6.1bb，右側的大注合計 12.2bb、18.3bb 和全下，已包含在左側的總下注率裡。',{after});
}
