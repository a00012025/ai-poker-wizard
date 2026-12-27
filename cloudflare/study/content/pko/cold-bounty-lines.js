// Fixed seat order and action history. Each pair is [ICM, PKO].
export const opening=['t11617-CO','k11943-CO'];
export const button=['ai30-BTN','cold-11943-CO-BTN'];
const seats=seat=>['cold-11617-cold-'+seat,'cold-11943-cold-'+seat];
export const sb=seats('SB'),bb=seats('BB'),co=seats('CO');
export const facingCO=['fu-11617-cold-BTN-R24','pair-'+co[1]+'-BTN-R24'];
export const facingSB=sb.map(id=>'pair-'+id+'-BTN-R34-F-F');
export const facingBB=bb.map(id=>'pair-'+id+'-BTN-R32-F');
export const tags=['翻前','千人賽','泡沫期','PKO','ICM','賞金','CO','BTN','SB','BB','3bet','4bet'];
export const middle=['77','88','99','TT'];
export const suitedWheel=['A2s','A3s','A4s','A5s'];
export const labels={F:'棄牌',C:'跟注'};
export const weight=(range,hands)=>+range.kept.reduce((n,h)=>hands.includes(h.name)?n+h.w:n,0).toFixed(2);
