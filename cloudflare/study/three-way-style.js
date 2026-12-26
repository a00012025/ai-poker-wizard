export const threeWayStyle=`
.three-way{
  --tw-risk:var(--raise-light);--tw-middle:var(--dim);--tw-best:var(--call-light);
  --tw-jam:var(--jam-light);
}
@supports(color:light-dark(black,white)){
  .three-way{
    --tw-risk:light-dark(#af203c,var(--raise-light));--tw-best:light-dark(#006253,var(--call-light));
    --tw-jam:light-dark(#7135a9,var(--jam-light));
  }
}
.three-way figcaption{margin:0}
.three-way p{color:var(--copy)}
.three-way p:first-of-type{margin:5px 0 14px}
.three-way p:last-child{font-size:13px;color:var(--dim)}
.three-way .hand-choices label{min-height:42px;font:650 16px var(--code)}
.three-way .hand-choices output{display:grid;gap:6px;padding:18px;animation:none}
.tw-row{display:grid;grid-template-columns:1fr repeat(2,1fr);gap:8px;align-items:center;font-size:15px}
.tw-row>span:first-child{color:var(--dim)}
.tw-row b{font-weight:540;text-align:right}
.tw-head{font-size:14px;white-space:nowrap}
.tw-head b{font-weight:680;color:var(--tw-best)}
.tw-head b+b{color:var(--tw-jam)}
.tw-main{padding-bottom:4px}
.tw-main b{font-weight:720;font-size:clamp(17px,5cqi,23px);line-height:1.35}
.tw-loss{padding:0 0 12px;border-bottom:1px solid var(--stroke)}
.tw-part{margin:8px 0 2px;font-size:16px}
.tw-bars{font-size:14px;margin-bottom:3px}
.tw-bar{display:flex;height:14px;border-radius:4px;overflow:hidden}
.tw-stack span{display:flex;align-items:center;gap:7px}
.tw-stack span:before{content:"";width:9px;height:9px;border-radius:2px;background:currentColor}
.tw-bar i:first-child{background:var(--tw-risk)}
.tw-bar i:nth-child(2){background:var(--tw-middle)}
.tw-bar i:last-child{background:var(--tw-best)}
.tw-s0>span:first-child,.tw-s0 b:last-child{font-weight:700;color:var(--tw-risk)}
.tw-s2 span:before{background:var(--tw-best)}
.tw-risk{margin-top:6px;padding-top:12px;border-top:1px solid var(--stroke);color:var(--copy);font-size:15px;line-height:1.55}
.tw-risk b{font-weight:720;color:var(--tw-risk)}
@container compare (width<460px){
  .three-way .hand-choices output{padding:14px 10px}
  .tw-row,.tw-risk{font-size:14px}
  .tw-row{gap:5px}
  .tw-head,.tw-bars{font-size:13px}
}
@container compare (width<315px){
  .three-way .hand-choices output{padding:12px 6px}
  .tw-row{font-size:13px;gap:3px}
  .tw-head,.tw-bars{font-size:12px}
  .tw-part{font-size:15px}
  .tw-stack span{gap:4px}
  .tw-main b{font-size:16px}
}
`;
