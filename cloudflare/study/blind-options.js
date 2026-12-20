// A missing option describes the solved betting tree, never a 0% action.
export function blindOptions(n,active){
  if(n.board||!['SB','BB'].includes(n.actor)||active.filter(m=>m.code.startsWith('R')).length<2||
    n.actions.some(a=>a.code==='C'))return '';
  const waiting=active.filter(m=>!m.jam).map(m=>m.seat);
  if(n.actor==='SB')waiting.unshift('BB');
  const seats=waiting.length>1?waiting.slice(0,-1).join('、')+' 和 '+waiting.at(-1):waiting[0];
  const moves=n.actions.filter(a=>a.code.startsWith('R')).map(a=>{
    const size=a.code==='RAI'?n.depth:Number(a.code.slice(1));
    return (a.jam?'全下到 ':'加到 ')+size+'bb';
  });
  if(!seats||!moves.length)return '';
  const menu=moves.length===1?'要繼續就只能'+moves[0]:'能選的加注是'+moves.join('、');
  return '這組解裡，'+n.actor+' 沒有平跟選項。'+menu+'。'+seats+' 還能回應，所以要把他們願意繼續的牌一起算進來。';
}
