const pct=v=>+(100*v).toFixed(2);

// Keep the original action as the denominator for a share. For equity,
// normalize again within the selected hands after card removal.
export function subset(range,hands){
  const rows=range.kept.filter(r=>hands.includes(r.name));
  const weight=rows.reduce((w,r)=>w+r.w,0);
  return {
    share:pct(weight/range.weight),
    equity:weight?pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/weight):null,
  };
}
