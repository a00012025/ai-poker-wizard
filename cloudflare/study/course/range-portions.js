import {precisePct} from '../notation.js';

// The percentages next to individual suits have a different denominator
// from both the whole-range strategy and the joint-deal equity chart.
export function rangeCoverage(s){
  if(!s.limited)return '';
  return '只列權重達 '+s.limited.min+' 組的底牌，涵蓋 '+s.actor+' 範圍的 '+precisePct(s.limited.shown)+'。';
}

export function handCoverage(s,hand){
  const share=s.limited?.hands[hand];
  if(!share)return '';
  if(share==='0%')return hand+' 的每種花色都低於 '+s.limited.min+' 組，沒有逐手行動明細。';
  return '這格只計入有明細的花色，合計占 '+hand+' 的 '+share+'。';
}
