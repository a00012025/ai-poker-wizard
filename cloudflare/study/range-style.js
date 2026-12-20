// Shared by the opening lesson, decision panels and equity explorer. Keep
// all 169 coordinates, including hands with no reach. Width follows the panel.
export const rangeStyle=`
.hand-matrix[role=group]{
  display:grid;grid-template-columns:repeat(13,minmax(0,1fr));
  grid-auto-rows:1fr;container:range / inline-size;
  gap:1px;isolation:isolate;
}
.hand-matrix[role=group]>:is(button,[data-absent]){
  min-width:0;min-height:max(24px,calc((100cqi - 12px)/13));align-self:stretch;justify-self:stretch;
  margin:0;padding:0;border:0;border-radius:clamp(2px,.75cqi,4px);
  display:grid;place-items:center;position:relative;white-space:nowrap;
  font:650 clamp(10px,3.55cqi,15px)/1 Arial,sans-serif;
  letter-spacing:-.025em;font-variant-numeric:tabular-nums;
  touch-action:manipulation;
}
.hand-matrix [data-absent]{background:repeating-linear-gradient(135deg,var(--bg) 0 5px,var(--paper) 5px 7px)}
.hand-matrix[role=group]>button:is([aria-pressed=true],:focus-visible){
  z-index:2;outline:2px solid var(--fg);outline-offset:-2px;
  box-shadow:0 0 0 1px var(--bg);
}
.hand-matrix.range-actions>button[data-hand],.hand-matrix.range-actions>button[data-slot]{
  color:var(--fg);
  background:color-mix(in srgb,var(--ink) 57%,var(--well));
}
.hand-matrix.range-actions>button[data-fold]:enabled{background:#203147;color:#c6d3e6}
.hand-matrix.range-actions>button.ev-missing[data-hand]{
  color:var(--dim);
  background:repeating-linear-gradient(135deg,var(--paper) 0 6px,var(--line) 6px 8px);
  font-weight:400;
}
.hand-matrix.range-actions>button[data-exact]::before{
  content:"";height:clamp(2px,.75cqi,4px);aspect-ratio:1;background:currentColor;
  position:absolute;top:5%;right:5%;border-radius:50%;opacity:.86;
}
.hand-matrix.range-actions>button:has(.range-mix){padding-bottom:clamp(2px,.95cqi,4px)}
.range-mix{display:flex;position:absolute;inset:auto 0 0;height:clamp(3px,1.1cqi,6px);overflow:hidden;border-radius:0 0 2px 2px}
.hand-matrix.range-actions button[aria-pressed=true]:enabled{color:var(--on-accent);background:var(--mint)}
@media(hover:hover){.hand-matrix.range-actions>button:enabled:hover{color:var(--on-accent);background:var(--mint);z-index:1}}
@container range (max-width:335px){
  .hand-matrix[role=group]>button{letter-spacing:-.045em}
  .hand-matrix[role=group]>button:is([aria-pressed=true],:focus-visible){outline-width:1px;outline-offset:-1px}
}
`;
