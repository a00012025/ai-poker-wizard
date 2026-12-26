export const payoutModels={
  c30:'Chip EV',i25:'ICM 剩 25%',i15:'ICM 泡沫',ift:'ICM 決賽桌',
  i25a:'ICM 剩 25% · 非對稱碼量',p25:'PKO 剩 25% · 非對稱碼量'
};

export const payoutStart={spot:'first',seat:'SB',hand:'A5s',metric:'raise',model:'p25'};

export function payoutDecision(spot,seat,model){
  return model+'-'+(spot==='first'?seat:spot==='limp'?'BB-limp':'BB-'+seat);
}

// A whole-range comparison uses public action totals. Only the selected
// evidence panel needs the hands until the reader locks a particular hand.
export function payoutDecisionIds({spot,seat,hand,model}=payoutStart){
  const models=hand?Object.keys(payoutModels):[model];
  return models.map(m=>payoutDecision(spot,seat,m));
}

// A model prefix also covers 3bet/4bet replies. Match only the rows the
// comparison actually visits, regardless of which snapshot supplied them.
export function isPayoutDecision(id,{actor,positions}){
  const [model]=id.split('-');
  if(!Object.hasOwn(payoutModels,model))return false;
  if(actor!=='BB')return id===payoutDecision('first',actor,model);
  return id===payoutDecision('limp','SB',model)||
    positions.slice(0,-1).some(seat=>id===payoutDecision('defend',seat,model));
}
