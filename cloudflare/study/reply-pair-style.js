export const replyPairStyle=`
.reply-pair .hand-choices label{flex-basis:78px;min-height:46px;font-weight:700;font-size:18px}
.reply-pair .hand-choices output{display:grid;gap:16px;padding:0;background:none}
.rp-seat{display:block;border-radius:12px;overflow:hidden;background:var(--surface)}
.rp-rate{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:10px 16px;font-size:15px;color:var(--copy)}
.rp-rate b{font:700 18px/1.4 var(--code);color:var(--fg)}
.rp-rate span:last-child{margin-left:auto;color:var(--dim)}
.reply-pair .reply-fan{display:block;width:100%;height:clamp(38px,12cqi,66px)}
.rp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center}
.rp-grid>span{display:grid;justify-items:center;background:color-mix(in srgb,var(--reply) 22%,var(--surface));padding:8px 0 10px}
.rp-grid>span+span{border-left:2px solid var(--surface)}
.rp-grid b{font-size:16px;line-height:1.5}
.rp-grid strong{font-size:21px}
.rp-grid span span{margin:6px 0 0;font-size:14px;color:var(--copy);border-top:1px solid #ffffff30;padding-top:6px;width:75%}
.rp-insight{color:var(--mint);font-size:16px;line-height:1.75;text-wrap:pretty}
.rp-insight b{white-space:nowrap;font-weight:650}
@container compare (width<500px){
  .reply-pair .hand-choices output{gap:12px}
  .rp-rate{padding:8px 10px;gap:6px;font-size:14px}
  .rp-rate b{font-size:16px}
  .rp-grid>span{padding:6px 0}
  .rp-grid b{font-size:15px}
  .rp-grid strong{font-size:17px}
  .rp-grid span span{font-size:13px;margin:4px 0 0;padding-top:4px}
  .rp-insight{font-size:15px}
}
@container compare (width<330px){
  .reply-pair .hand-choices label{font-size:17px}
  .rp-rate{padding-inline:7px;font-size:12px}
  .rp-rate b{font-size:15px}
  .rp-grid b{font-size:14px}
  .rp-grid span span{font-size:12px}
}
`;
