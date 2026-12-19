const threshold = 0.05;
const signed = x => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(3) + 'bb';
const label = ({code, jam}) => {
  if (code === 'C') return '跟注';
  if (code === 'F') return '蓋牌';
  if (code === 'X') return '過牌';
  return jam || code === 'RAI' ? '全下' : '加到 '+code.slice(1)+'bb';
};

export function residual(node, key) {
  if (node?.mode !== 'ChipEV' || node.unit !== 'bb' || node.street !== 'preflop' || node.board) return '';
  const hand = node.hands?.[key];
  if (!hand || !node.actions?.length) return '';
  const {ev, freq} = hand;
  if (![ev, freq].every(a => Array.isArray(a) && a.length === node.actions.length && a.every(Number.isFinite))) return '';

  const high = Math.max(...freq);
  const common = freq.indexOf(high);
  if (high <= 0 || common !== freq.lastIndexOf(high)) return '';
  const best = ev.indexOf(Math.max(...ev));
  // The published hand EVs are rounded to five decimals.
  const gap = +(ev[best] - ev[common]).toFixed(5);
  if (gap < threshold) return '';

  return `${key} 最常選${label(node.actions[common])}（${+(high*100).toFixed(1)}%），EV ${signed(ev[common])}。${label(node.actions[best])} EV ${signed(ev[best])}，高出 ${gap.toFixed(3)}bb。可能是 solver 收斂誤差（差距 ≥ ${threshold}bb 時標註）。`;
}
