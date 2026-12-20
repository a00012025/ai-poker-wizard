export const dealStyle=`
.spectrum .deal-steps[hidden],.deal-readout[hidden],.deal-steps .deal-stop,.deal-steps [aria-pressed=true] .deal-go{display:none}
.deal-steps [aria-pressed=true] .deal-stop{display:block}
.spectrum .deal-steps{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 44px;
  gap:6px;margin:18px 0 12px;
}
.spectrum .deal-steps button{
  min-width:0;padding:8px 3px;font-size:15px;line-height:1.4;
  font-weight:600;display:flex;align-items:center;justify-content:center;gap:7px;
}
.spectrum .deal-steps small{font:600 12px var(--code);color:var(--dim)}
.spectrum .deal-steps [aria-pressed=true]{
  color:var(--mint);
  border-color:var(--mint);
  background:color-mix(in srgb,var(--mint) 14%,var(--bg));
}
.spectrum .deal-steps [aria-pressed=true] small{color:inherit}
.deal-readout{
  border-left:2px solid var(--mint);padding:0 0 0 16px;
  margin:20px 0 24px;font-size:16px;line-height:1.7;
}
.deal-readout>b{font-size:17px;line-height:1.6;text-wrap:balance}
.spectrum .deal-readout p{margin:6px 0 10px;line-height:1.7}
.spectrum .deal-readout small{display:block;font-size:14px;line-height:1.7}
.deal-move{
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;
  color:var(--dim);margin:12px 0;font-size:14px;
  padding:12px 8px;text-align:center;
  border-top:1px solid var(--line);border-bottom:1px solid var(--line);
}
.deal-move b{display:block;font:600 clamp(17px,4cqi,21px)/1.6 var(--code);color:var(--fg)}
.deal-move span:last-child b{color:var(--mint)}
.deal-move span:nth-child(2){font-size:22px}
.spectrum .eq-insight:empty{display:none}
@container equity (max-width:850px){
  .spectrum .deal-steps button{gap:1px;flex-direction:column;min-height:46px}
}
@container equity (max-width:390px){
  .spectrum .deal-steps{gap:4px;grid-template-columns:repeat(3,minmax(0,1fr)) 38px}
  .spectrum .deal-steps button{font-size:14px;padding:6px 1px}
  .spectrum .eq-toggle button{font-size:14px;min-width:0;padding:9px 2px;white-space:nowrap}
  .spectrum .eq-toggle{gap:1px}
  .deal-readout{padding-left:12px}
  .deal-steps:not([hidden])+.eq-legend{gap:4px 12px}
}
`;
