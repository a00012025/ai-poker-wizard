// Eight-handed, 45/50/35/25/40/20/10/15bb. The 180-player 3bet
// costs half a blind less. Never substitute it into a matched 5bb series.
export const utgTables=[[250,9572,5],[180,9524,4.5],[160,11588,5],[152,11601,5]]
  .map(([remaining,id,price])=>({
    remaining,price,label:remaining+' 人',
    open:'t'+id+'-UTG',blind:'t'+id+'-BB-UTG',
    small:'fu-'+id+'-UTG-BB-R'+price,shove:'fu-'+id+'-UTG-BB-R15',
    back:'fu-'+id+'-UTG-BB-R'+price+'-R15',
  }));
