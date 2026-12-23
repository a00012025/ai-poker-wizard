export const solutionsStyle=`
.sol-browser{max-width:1010px;margin:18px auto;font-variant-numeric:tabular-nums}
.sol-browser button,.sol-browser select{min-height:44px}
.sol-browser button{font-weight:600}
.sol-browser select{width:100%;padding:6px 10px;text-overflow:ellipsis;font-size:16px;color:var(--fg)}
.sol-browser select:disabled,.sol-browser button:disabled{color:var(--dim);cursor:default;border-color:var(--line)}
.sol-browser :is(button:not(:disabled),select:not(:disabled)):hover{border-color:var(--mint)}
.sol-browser [aria-pressed=true]{color:var(--mint);border-color:var(--mint);background:var(--pale)}
.sol-heading,.sol-caption,.sol-line,.sol-path,.sol-pager{display:flex;align-items:center;justify-content:space-between;gap:12px}
.sol-heading p{margin-top:6px}
.sol-heading button{flex-shrink:0;padding:5px 12px;font-size:14px;color:var(--mint);border-color:var(--line)}
.sol-options{margin:24px 0 12px;padding:18px 20px 20px;background:var(--paper);border:1px solid var(--line);border-radius:14px}
.sol-mode,.sol-selects,.sol-facets{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}
.sol-mode{max-width:450px;gap:6px}
.sol-mode button{border-color:transparent;color:var(--dim)}
.sol-mode button[aria-pressed=true]{background:var(--mint);color:var(--on-accent)}
.sol-selects{margin-top:15px}
.sol-browser label{display:grid;gap:4px;font-weight:500;font-size:14px;color:var(--dim);min-width:0}
.sol-picker{display:flex;align-items:center;position:relative;line-height:1.5;background:var(--well);color:var(--fg);border:1px solid var(--stroke);border-radius:8px;padding:8px 30px 8px 10px;font-size:16px;min-height:44px}
.sol-picker:after{content:'';position:absolute;right:13px;top:calc(50% - 5px);width:6px;height:6px;transform:rotate(45deg);border:solid currentColor;border-width:0 2px 2px 0;pointer-events:none}
.sol-picker:focus-within{outline:3px solid var(--mint);outline-offset:3px}
.sol-picker:hover{border-color:var(--mint)}
.sol-picker:has(:disabled){color:var(--dim);border-color:var(--line)}
.sol-picker select{position:absolute;inset:0;opacity:0;height:100%}
.sol-facets button{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 16px;color:var(--copy);font-size:14px}
.sol-facets strong{font:700 20px/1.25 var(--code)}
.sol-facets button:disabled{background:transparent}
.sol-explain{margin:12px 0;color:var(--dim);font-size:14px}
.sol-explain summary{max-width:max-content;padding:4px 0}
.sol-explain p{margin:8px 0;max-width:50em}
.sol-results{margin-top:26px;scroll-margin-top:16px}
.sol-results:focus{outline:none}
.sol-line{margin-bottom:14px}
.sol-line span,.sol-caption span,.sol-detail p{color:var(--dim);font-size:14px}
.sol-entry{margin:8px 0;border-radius:12px;scroll-margin:12px}
.sol-summary{display:grid;align-items:center;grid-template-columns:66px minmax(0,1fr) 95px 165px 20px;gap:20px;width:100%;padding:16px 20px;background:var(--paper);border:1px solid var(--line);text-align:left;border-radius:12px}
.sol-summary svg{color:var(--dim)}
.sol-summary[aria-expanded=true]{background:var(--surface);border-color:var(--stroke);border-radius:12px 12px 0 0}
.sol-summary[aria-expanded=true] svg{transform:rotate(180deg);color:var(--mint)}
.sol-mode-tag{border-radius:6px;display:inline-grid;place-items:center;font:700 14px/2 var(--code)}
.sol-chipev{background:color-mix(in srgb,var(--call-light) 16%,var(--well));color:var(--call-light)}
.sol-icm{background:var(--pale);color:var(--mint)}
.sol-pko{background:color-mix(in srgb,var(--jam-light) 16%,var(--well));color:var(--jam-light)}
.sol-title{display:grid;gap:3px}
.sol-title strong{font-size:17px}
.sol-title small,.sol-status small{color:var(--dim);font-size:14px;font-weight:400;line-height:1.55}
.sol-mini{display:flex;gap:4px;align-items:end;height:28px}
.sol-mini i,.sol-seats i{min-height:2px;background:var(--stroke);border-radius:3px 3px 0 0;flex:1}
.sol-summary:hover i,.sol-summary[aria-expanded=true] i{background:var(--mint)}
.sol-status{display:flex;gap:12px;justify-content:flex-end}
.sol-status span{font-size:14px;font-weight:500;color:var(--copy)}
.sol-status span:before{content:'';display:inline-block;width:6px;height:6px;margin:0 6px 2px 0;background:var(--call-light);border-radius:50%}
.sol-detail{padding:20px;border:1px solid var(--stroke);border-top:none;border-radius:0 0 12px 12px;background:var(--paper)}
.sol-caption{flex-wrap:wrap;gap:4px 10px}
.sol-seats{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;margin:16px 0}
.sol-seats button{display:grid;gap:6px;justify-items:center;padding:10px 0;line-height:1.3}
.sol-seats button:disabled{background:var(--well)}
.sol-seats button:disabled b{color:var(--copy)}
.sol-seats span{display:flex;align-items:end;width:50%;max-width:34px;height:55px}
.sol-seats button:enabled i{background:color-mix(in srgb,var(--mint) 50%,var(--surface))}
.sol-seats [aria-pressed=true] i,.sol-seats button:enabled:hover i{background:var(--mint)}
.sol-seats small{font:700 14px/1.3 var(--code)}
.sol-path{align-items:end;margin-top:18px}
.sol-path label{flex:1}
.sol-jump,.sol-pressure{display:inline-flex;min-height:44px;align-items:center;justify-content:center;font-weight:650}
.sol-jump{background:var(--mint);color:var(--on-accent);border-radius:8px;padding:6px 16px}
.sol-jump:hover{background:var(--gold);color:var(--on-accent)}
.sol-pressure{color:var(--mint);margin-top:8px}
.sol-pressure:hover{text-decoration:underline;text-underline-offset:3px}
.sol-detail p{margin-top:10px}
.sol-pager{justify-content:center;margin-top:20px}
.sol-pager button{color:var(--copy);padding:4px 14px;font-size:14px}
.sol-pager select{width:auto}
@media(max-width:820px){
  .sol-summary{grid-template-columns:64px minmax(0,1fr) 68px 156px 20px;gap:12px;padding:14px}
  .sol-mini{gap:2px}
  .sol-facets button{padding:9px 10px}
  .sol-facets strong{font-size:18px}
  .sol-options{padding:14px}
  .sol-selects,.sol-facets{gap:8px}
}
@media(max-width:700px){
  .sol-browser{margin-top:10px}
  .sol-heading{display:grid;grid-template-columns:1fr auto;gap:8px}
  .sol-heading div{display:contents}
  .sol-heading button{grid-area:1/2}
  .sol-heading p{font-size:15px;grid-column:1/-1;margin:0}
  .sol-options{margin-top:16px;padding:12px}
  .sol-selects,.sol-facets{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sol-mode{max-width:none;gap:4px}
  .sol-mode button{font-size:14px}
  .sol-selects{margin-top:10px}
  .sol-summary{grid-template-columns:60px 1fr 20px;gap:6px 10px}
  .sol-title{grid-column:1/3;grid-row:2}
  .sol-title strong{font-size:16px}
  .sol-status{justify-content:flex-start}
  .sol-status span{font-size:13px}
  .sol-mini{grid-area:1/3;height:19px}
  .sol-summary{grid-template-columns:60px 1fr 58px 20px}
  .sol-title{grid-column:1/-1}
  .sol-status{grid-area:1/2}
  .sol-summary svg{grid-area:1/4}
  .sol-mode-tag{font-size:13px}
  .sol-detail{padding:14px}
  .sol-seats{gap:4px}
  .sol-seats small{font-size:12px}
  .sol-path{display:grid;grid-template-columns:minmax(0,1fr)}
  .sol-pager{gap:6px}
  .sol-pager button{padding:3px 8px;white-space:nowrap}
}
@media(max-width:460px){
  .sol-selects .sol-picker{padding-inline:7px 21px;font-size:15px}
  .sol-picker:after{right:9px}
  .sol-pager select{padding-inline:5px}
  .sol-seats{grid-template-columns:repeat(4,minmax(0,1fr))}
  .sol-summary:has(.sol-status span+span){grid-template-columns:60px 1fr 0 20px}
  .sol-summary:has(.sol-status span+span) .sol-mini{display:none}
  .sol-seats span{height:34px}
  .sol-seats button{padding:6px 0}
  .sol-seats small{font-size:13px}
  .sol-pressure{font-size:14px}
}
`;
