import nodes from "./data.js";

export function pct(id, include, hand) {
  const n = nodes[id];
  const total = n.actions.reduce((sum, a, i) =>
    include(a) ? sum + (hand ? n.hands[hand].freq[i] : a.freq) : sum, 0);
  return Number((100 * total).toFixed(1));
}
