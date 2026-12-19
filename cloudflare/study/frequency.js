import nodes from "./data.js";

export function pct(id, include, hand) {
  const n = nodes[id];
  const total = n.actions.reduce((sum, a, i) =>
    include(a) ? sum + (hand ? n.hands[hand].freq[i] : a.freq) : sum, 0);
  return Number((100 * total).toFixed(1));
}

function handValue(id,hand,code,key) {
  const n=nodes[id];
  const value=n?.hands[hand]?.[key]?.[n.actions.findIndex(a=>a.code===code)];
  if(!Number.isFinite(value))throw new Error('Missing '+key+' for '+[id,hand,code].join(' '));
  return value;
}

export const handEV=(id,hand,code)=>handValue(id,hand,code,'ev');

export function handCombos(id,hand,code) {
  const weight=handValue(id,hand,code,'freq')*nodes[id].hands[hand].reach;
  return +weight.toFixed(2);
}

export function gap(id,hand,action,alternative) {
  return +(handEV(id,hand,action)-handEV(id,hand,alternative)).toFixed(5);
}
