// Compact curves normally store whole percentages. A nonacting range that
// would disappear entirely keeps its small, positive weights in percent.
export function fractionalRange(rows){
  return !!rows?.length&&rows.every(([,,w])=>w>0&&w<.5);
}
