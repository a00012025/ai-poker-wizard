// The opener faces the SB only after a BB fold. Both HJ and CO reach 6.6bb
// at the same stack depth. Do not infer the BB reaction from that subtree.
function afterOpen(opener,line){
  const history='x-MTTMRonlyGeneral-25.0-'+line;
  const raise=history+'-R6.6-F';
  return {
    opener,sb:'d25-'+opener+'-SB-2',
    flatBB:history+'-C',jamBB:history+'-RAI',
    jam:history+'-RAI-F',raise,four:'br-'+raise+'-RAI',
  };
}

export const hijack=afterOpen('HJ','F-F-F-R2.1-F-F');
export const cutoff=afterOpen('CO','F-F-F-F-R2.1-F');
