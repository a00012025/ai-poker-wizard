export const spreadCss=`
.atlas>details.rsp{
  --pad:clamp(13px,2.4vw,27px);container-type:inline-size;max-width:none;
  margin:20px 0 28px;border-radius:18px;background:var(--paper);
  border:1px solid var(--line);color:var(--fg);scroll-margin-top:16px
}
.rsp>summary{
  display:flex;align-items:center;justify-content:space-between;gap:6px;list-style:none;
  margin:0;padding:18px var(--pad);font-size:clamp(16px,3vw,20px);color:var(--fg)
}
.rsp>summary::-webkit-details-marker{display:none}
.rsp>summary:after{content:"＋";font:22px var(--code);color:var(--mint)}
.rsp[open]>summary:after{content:"−"}
.rsp-body{padding:0 var(--pad) 4px}
.rsp-header,.rsp-label,.rsp-axis,.rsp-size,.rsp-size>div>div:first-child,.rsp-key{display:flex;align-items:center;justify-content:space-between;gap:8px}
.rsp-header{justify-content:start;flex-wrap:wrap;color:var(--copy);font-size:15px;gap:10px 18px}
.rsp-header select{border-radius:9px;padding:7px 10px;font-size:16px;color:var(--mint);min-height:44px}
.rsp small{display:block;line-height:1.75;font-size:14px;color:var(--dim)}
.rsp-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:22px 36px;margin:22px 0 10px}
.rsp-result{display:contents}
.rsp-plot{display:grid;grid-template-rows:auto 1fr auto auto;gap:8px;min-width:0}
.rsp-label,.rsp-axis,.rsp-key{font-size:14px;color:var(--dim)}
.rsp-label b{color:var(--fg);font-weight:650}
.rsp-label span{display:flex;align-items:center;gap:6px;color:var(--coral)}
.rsp-label span:before{content:"";height:14px;border-left:2px dashed}
.rsp-bars{
  position:relative;display:grid;grid-template-columns:repeat(10,1fr);border-bottom:1px solid var(--stroke);
  background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/100% 25%;min-height:124px
}
.rsp-bars:before{content:"";pointer-events:none;position:absolute;inset:0 auto 0 calc(var(--mean) - 1px);border-left:2px dashed var(--coral)}
.rsp-bars button{border:0;display:flex;align-items:end;justify-content:center;background:none;border-radius:4px 4px 0 0}
.rsp-bars button:hover,.rsp-bars button[aria-pressed=true]{background:color-mix(in srgb,var(--mint) 10%,transparent)}
.rsp-bars i{background:color-mix(in srgb,var(--mint) 45%,var(--surface));border-radius:4px 4px 0 0;width:80%;min-height:3px}
.rsp-bars button[aria-pressed=true] i{background:var(--mint)}
.rsp-axis{font:13px/1.5 var(--code);display:grid;grid-template-columns:1fr auto 1fr}
.rsp-axis span:last-child{text-align:right}
.rsp-plot output{color:var(--copy);background:var(--well);padding:8px 12px;border-radius:9px;text-align:center;font-size:15px;text-wrap:balance}
.rsp-picks{display:flex;gap:4px;border:1px solid var(--line);padding:3px;border-radius:12px;background:var(--well)}
.rsp-picks button{border:1px solid transparent;background:none;color:var(--dim);flex:1 0 auto;font-size:14px;min-height:42px}
.rsp-picks button[aria-pressed=true],.rsp-picks button:hover{color:var(--mint);background:var(--pale);border-color:var(--mint)}
.rsp-size{gap:clamp(14px,3cqw,24px);margin:18px 0}
.rsp-size>div{flex:1}
.rsp-size>div b{font-size:14px;color:var(--copy)}
.rsp-size strong{font:650 19px/1.4 var(--code)}
.rsp-mix{display:flex;overflow:hidden;height:12px;border-radius:4px;margin-top:5px}
.rsp-key{justify-content:center;gap:14px}
.rsp-key span{display:flex;align-items:center;gap:6px}
.rsp-key span:before{content:"";display:block;width:11px;height:11px;border-radius:3px}
.rsp-key span:nth-child(1):before,.rsp-mix i:nth-child(1){background:var(--small)}
.rsp-key span:nth-child(2):before,.rsp-mix i:nth-child(2){background:var(--large)}
.rsp-key span:nth-child(3):before,.rsp-mix i:nth-child(3){background:var(--pass)}
.rsp .fx-cards>span{width:clamp(26px,4.5cqw,37px);height:clamp(43px,6.8cqw,53px)}
.rsp .fx-cards b{font-size:clamp(18px,2.6cqw,23px)}
.rsp-insight{grid-column:1/-1;border-top:1px solid var(--line);padding-top:16px;color:var(--copy)}
.rsp-insight strong{font-size:clamp(16px,2cqw,18px);color:var(--fg)}
.atlas .rsp-insight p{margin-top:8px;line-height:1.8}
.rsp .compare-note{margin-top:16px}
.rsp [data-spread-sizes]{margin-top:6px;border:none}
.rsp [data-spread-sizes] summary{margin:0;padding:6px 0}
.rsp [data-spread-sizes] div+div{margin-top:6px}
.rsp-flow{
  --oop:var(--mint);--ip:var(--coral);--xx:var(--call-light);
  grid-column:1/-1;display:grid;gap:14px 36px;border-top:1px solid var(--line);
  padding:16px 0;color:var(--copy)
}
.rsp-flow h3{margin:0 0 16px;font-size:17px;color:var(--fg)}
.rsp-segments{height:17px;display:flex;overflow:hidden;border-radius:5px}
.rsp-segments i:nth-child(1){background:var(--oop)}
.rsp-segments i:nth-child(2){background:var(--ip)}
.rsp-segments i:nth-child(3){background:var(--xx)}
.rsp-counts{display:flex;justify-content:space-between;gap:4px;font-size:13px;margin-top:8px;color:var(--dim)}
.rsp-counts div:nth-child(1){--seat:var(--oop)}
.rsp-counts div:nth-child(2){--seat:var(--ip)}
.rsp-counts div:nth-child(3){--seat:var(--xx)}
.rsp-counts span{display:block;color:var(--seat);font-size:14px;white-space:nowrap}
.rsp-counts b{font:650 clamp(18px,2cqw,22px) var(--code);color:var(--fg)}
.atlas .rsp-flow p{font-size:15px;margin:0;line-height:1.75}
.rsp-each{display:grid;gap:7px;font-size:14px;margin-top:12px}
.rsp-each>div{display:grid;grid-template-columns:5.8em minmax(0,1fr) 5.75em;gap:8px;align-items:center}
.rsp-each>div:first-child{display:flex;justify-content:space-between;color:var(--dim);font-size:13px}
.rsp-each>div:first-child span:last-child,.rsp-each b{color:var(--ip)}
.rsp-each b{text-align:right;white-space:nowrap;font:600 13px var(--code)}
.rsp-each .rsp-segments{height:10px}
.rsp .rsp-warning{border-left:2px solid var(--coral);color:var(--copy);padding-left:10px}
.rsp-flow .rsp-warning{margin-top:10px}
.rsp-insight .rsp-warning{margin-bottom:10px}
@container(min-width:730px){
  .rsp-grid,.rsp-flow{grid-template-columns:minmax(0,1fr) minmax(0,1.06fr)}
  .rsp-flow>div:first-child{padding-right:32px}
  .rsp-counts span{font-size:16px}
  .rsp-plot{border-right:1px solid var(--line);padding-right:32px}
}
@container(max-width:335px){
  .rsp-size{gap:12px}
  .rsp-counts span{font-size:13px}
  .rsp-size strong{font-size:17px}
  .rsp-key,.rsp-label,.rsp-picks button{font-size:13px}
  .rsp-plot output{font-size:14px}
}
`;
