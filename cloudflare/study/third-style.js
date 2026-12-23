export const thirdStyle=`
.third{padding-top:10px;font-variant-numeric:tabular-nums}
.third-filters,.third-study,.third-bars{display:grid;gap:16px}
.third-filters{grid-template-columns:1.5fr 1fr 1fr;margin-top:18px}
.third-filters label,.third-side label{font-size:14px;color:var(--dim)}
.third :is(.third-filters,.third-bars) select{width:100%;font-size:16px;min-height:44px;display:block;padding:7px 10px;margin-top:5px;color:var(--fg)}
.third-flow{display:flex;margin:14px 0 22px;padding-bottom:14px;border-bottom:1px solid var(--line);gap:6px}
.third-flow button{flex:1;padding:7px 2px;background:transparent;border-color:transparent}
.third-flow i{align-self:center;font-style:normal;color:var(--dim)}
.third-flow span{display:block;font-size:17px;font-weight:700;color:var(--fg)}
.third :is(.third-flow,.third-axis,.third-hands) button:is(:hover,[aria-current],[aria-pressed=true]){background:var(--pale);border-color:var(--mint);color:var(--mint)}
.third-flow small,.third-summary small{font-size:14px;color:var(--dim)}
.third-study{grid-template-columns:1fr;align-items:start;gap:clamp(18px,2.5vw,40px)}
.third-study>*{min-width:0}
.third-table>button,.third-evidence>summary{color:var(--mint);padding:10px 0}
.third-table>button{border:0;background:transparent;font-weight:600}
.third-table>button::before{content:'▸　'}
.third-table>button[aria-expanded=true]::before{content:'▾　'}
.third-table .replay{margin:0;padding:14px}
.third-table{order:1}
.third-next{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;font-size:15px;align-items:center}
.third-next button{min-height:42px;padding:5px 10px;color:var(--mint)}
.third-caption,.third-axis,.third-hands,.third-links{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.third-caption{justify-content:space-between}
.third-caption h2{font-size:23px}
.third-axis{gap:2px;padding:3px;border-radius:10px;background:var(--paper)}
.third-axis button{border:1px solid transparent;background:transparent;font-size:14px;font-weight:600;padding:7px 11px;color:var(--dim)}
.third-history{margin:5px 0 12px;color:var(--copy);font-size:15px}
.third-replies{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;margin-bottom:12px}
.third-replies button,.third-links button{min-height:42px;padding:7px 10px;font-size:14px;color:var(--mint)}
.third-replies button:hover,.third-links button:hover{background:var(--pale);border-color:var(--mint)}
.third-bars{grid-template-columns:repeat(auto-fit,minmax(120px,1fr));align-items:end;gap:14px}
.third-side{min-width:0}
.third-side label,.third-side strong{display:flex;gap:6px;align-items:center;min-height:42px;font-size:15px;font-weight:600}
.third-side label{white-space:nowrap}
.third-side strong{color:var(--fg)}
.third-side strong b{font-size:16px}
.third .third-side select{display:inline;font-weight:550;font-size:15px;margin:0;min-height:39px;padding:3px 6px}
.third-side .ev-bar{display:flex;overflow:hidden;gap:0;border-radius:5px;height:18px;margin-top:7px}
.third-values{border-collapse:collapse;width:100%;margin:11px 0;font-size:15px;text-align:right}
.third-values :is(td,th){border-bottom:1px solid var(--line);padding:7px 3px}
.third-values th{font-weight:550}
.third-values thead th{font-weight:500;color:var(--dim);font-size:14px}
.third-values thead th span{font-size:.92em}
.third-values th:first-child{text-align:left}
.third-values th i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}
.third-values td{font:600 16px/1.6 var(--code);white-space:nowrap}
.third-take{margin:16px 0;padding-left:15px;border-left:3px solid var(--mint)}
.third-take strong{font-size:17px}
.third-take p{margin-top:5px;font-size:15px}
.third-hands{gap:8px;margin-top:6px}
.third-hands button{padding:7px 10px;font-size:14px;min-height:42px}
.third-hands b{color:var(--mint);font-size:16px;margin-right:8px}
.third-links{gap:14px;font-size:14px;margin-top:14px;color:var(--mint)}
.third-note{font-size:14px;color:var(--dim);margin-top:8px}
.third-note p{margin-top:6px}
.third-evidence{border-top:1px solid var(--line);margin-top:18px;padding-top:8px}
.range-moves{margin-top:24px;border-top:1px solid var(--line);padding-top:22px}
.mv-head,.mv-modes,.mv-picks button{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mv-head{justify-content:space-between;margin-bottom:15px}
.mv-head h2{font-size:21px;margin:0}
.mv-modes button{min-height:42px;padding:7px 13px;font-size:15px}
.mv-modes button[aria-pressed=true],.mv-picks button[aria-pressed=true]{border-color:var(--mint);background:var(--pale);color:var(--mint)}
.mv-body{display:grid;grid-template-columns:1fr;gap:22px clamp(24px,4vw,70px);align-items:start}
.mv-body>div{min-width:0}
.mv-body .mv-lead{margin:0;color:var(--fg);font-size:17px}
.mv-body small,.mv-picks p{display:block;font-size:14px;color:var(--dim);line-height:1.7}
.mv-key{display:flex;justify-content:space-between;gap:3px;margin:18px 0 14px;font-size:14px;color:var(--dim)}
.mv-key>div:nth-child(2){text-align:center}
.mv-key>div:last-child{text-align:right}
.mv-key b{display:block;color:var(--fg);font-size:clamp(14px,3.7vw,19px);letter-spacing:0}
.mv-plot{padding:10px 0 19px}
.mv-track{display:grid;grid-template-columns:2.5em auto;align-items:center;font-size:14px;color:var(--dim);gap:5px}
.mv-track+.mv-track{margin-top:5px}
.mv-track>div{display:flex}
.mv-track i{flex:0 0 0;height:22px}
.mv-lost{border-radius:5px 0 0 5px;background:repeating-linear-gradient(125deg,var(--move) 0 3px,transparent 3px 6px)}
.mv-shared{background:color-mix(in srgb,var(--move) 36%,var(--stroke))}
.mv-added{border-radius:0 5px 5px 0;background:var(--move)}
.mv-picks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.mv-picks button{justify-content:space-between;width:100%;font-size:15px;gap:4px;margin:8px 0 0;padding:8px 12px;min-height:44px}
.mv-picks b{color:var(--fg);font-weight:700}
.mv-body [data-move-locked]{font-size:15px;color:var(--dim);margin:12px 0 0}
@media(min-width:880px){.mv-body{grid-template-columns:1.12fr 1fr}}
@media(max-width:480px){
  .mv-key b{font-size:14px}
  .mv-picks{gap:8px}
  .mv-picks button{font-size:14px;padding:7px}
  .mv-modes{width:100%;gap:4px}
  .mv-modes button{padding:6px;flex:auto;font-size:14px}
}
@media(min-width:960px){
  .third-study{grid-template-columns:minmax(0,.93fr) minmax(0,1.07fr)}
  .third-table{order:0}
  .third-table>button{display:none}
}
@media(max-width:959px){.third-table>button[aria-expanded=false]+div{display:none}}
@media(max-width:680px){
  .third-filters{grid-template-columns:minmax(0,1fr) minmax(84px,.41fr);gap:8px;margin-top:12px}
  .third-filters label:first-child{grid-column:1/-1}
  .third-filters label{min-width:0}
  .third .third-filters select{padding:6px 4px;margin-top:1px}
  .third-flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:11px 0 15px;padding-bottom:10px}
  .third-flow:is([data-count="2"],[data-count="4"]){grid-template-columns:repeat(2,minmax(0,1fr))}
  .third-flow[data-count="7"]{grid-template-columns:repeat(4,minmax(0,1fr))}
  .third-flow button{min-height:44px;padding:5px 0}
  .third-flow i{display:none}
  .third-flow span{font-size:16px}
  .third-flow small{font-size:13px}
  .third-caption{gap:6px}
  .third-caption h2{font-size:21px}
  .third-axis{width:100%}
  .third-axis button{flex:1;padding:8px 4px}
  .third-side label,.third-side strong{display:block;white-space:normal}
  .third-side strong b{display:flex;align-items:center;font-size:15px;min-height:39px}
  .third .third-side select{display:block;padding:3px;font-size:14px}
  .third-values thead th{font-size:13px}
  .third-values td{font-size:14px}
  .third-values tbody th{font-size:14px}
  .third-values th i{width:8px;height:8px;margin-right:4px}
}
@media(max-width:430px){
  .third-values thead th span{display:block;line-height:1.1}
  .third-values td{font-size:clamp(13px,4vw,15px)}
  .third-values th:first-child{max-width:30vw;padding-left:0}
  .third-values :is(th,td):last-child{padding-right:0}
}
`;
