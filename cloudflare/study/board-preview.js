import {boardText} from './notation.js';

// A curve and a decision tree show the same card strip as the report.
// Keeping the labels here lets both start without the report controls.
export const families = {
  trips:"三條", pairHigh:"高疊牌面", pairLow:"低疊牌面", mono:"同花面",
  run:"三連", gap1:"單缺口", gap2:"雙缺口", broad:"多高張",
  aceDry:"單 A 彩虹", aceWet:"單 A 聽花面", king:"單 K / Q", jack:"單 J / T", small:"低張散面",
};

export function preview(board){
  return (board.match(/../g)||[]).map(([r,s],i)=>`<span class="ink-${s}" style="--tilt:${i-1}">${r}${boardText(s)}</span>`).join('');
}
