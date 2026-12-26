export const openingStyle=`
.depth-reading{margin:32px 0}
.depth-reading summary{font-size:16px;color:var(--mint);line-height:1.7;padding:10px 0;cursor:pointer}
.depth-reading p{font-size:16px;line-height:1.7;margin:12px 0 16px;color:var(--dim)}
.read-depth{display:flex;align-items:center;gap:12px;padding:13px 6px;border-top:1px solid var(--line);font-size:16px;line-height:1.65}
.read-depth b{font-weight:600;text-wrap:balance}
.read-depth span{flex:none;white-space:nowrap;color:var(--dim);font:600 14px var(--code)}
.read-depth svg{margin-left:auto;flex:none;color:var(--mint)}
.read-depth:hover{color:var(--mint);background:var(--paper)}
.rfi-action{display:inline-block;white-space:nowrap}
.preview-action{color:var(--mint);font-size:16px;font-weight:650;line-height:1.65;margin-top:4px;text-wrap:pretty}
.replay-head.first-in-head,.opening-tools,.opening-tools label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.first-in-head select{min-width:94px}
.first-in-head label{flex:0 1 auto}
.first-in-head [data-depth-select]{min-width:144px}
.book-switch{display:flex;gap:5px;border-radius:12px;padding:4px;background:var(--well);border:1px solid var(--line);width:fit-content;max-width:100%}
.depth-view>.book-switch{margin-top:18px}
.first-in-head .book-switch{order:-1;grid-column:1/-1}
.opening-track .book-switch{margin-bottom:14px}
.book-switch button[data-book]{min-height:38px;flex:1 0 auto;background:none;border:1px solid transparent;font-size:14px;font-weight:650;color:var(--dim);padding:4px 12px;white-space:nowrap}
.book-switch button[aria-pressed=true]{background:var(--pale);color:var(--mint);border-color:var(--stroke)}
.book-switch button[data-book]:hover{border-color:var(--mint)}
.depth-view aside h3>span{display:inline-block}
.depth-view .depth-row[aria-pressed=true]{outline:2px solid var(--mint);color:var(--mint)}
.depth-view .depth-row[aria-pressed=false]:hover:not(:focus-visible){outline:none;background:var(--surface)}
.depth-map .depth-columns{grid-template-columns:repeat(var(--medium),minmax(0,1fr));max-width:calc(46px * var(--count))}
@container(min-width:610px){.depth-map .depth-columns{grid-template-columns:repeat(var(--count),minmax(0,1fr))}}
@container(max-width:345px){.depth-map .depth-columns{grid-template-columns:repeat(var(--narrow),minmax(0,1fr))}}
@container replay (max-width:480px){
  .replay-head.first-in-head{display:grid;grid-template-columns:.82fr 1.18fr}
  .first-in-head .book-switch{width:100%}
  .first-in-head [data-depth-select]{min-width:0;padding-inline:6px}
  .first-in-head select{font-weight:650}
}
.opening-map{container:opening/inline-size;margin-block:26px 20px;font-size:16px;max-width:572px;margin-inline:auto}
.opening-tools{justify-content:space-between;margin-bottom:14px;font-size:15px;font-weight:600}
.opening-tools select{min-height:40px;color:var(--fg);padding:6px 36px 6px 12px;font-size:16px;font-weight:600;appearance:none;background:var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='none' stroke='%23efe5d8' stroke-width='1.5' d='M1 1l5 5 5-5'/%3E%3C/svg%3E") right 12px center no-repeat}
.opening-tools button,.ribbon-presets button{background:none;color:var(--mint);min-height:38px;font-weight:600;font-size:14px;padding:6px 10px}
.open-positions{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.open-positions button{min-height:42px;font-size:clamp(12px,3.45cqi,16px);font-weight:600;padding:0}
.open-positions [aria-pressed=true]{background:var(--mint);color:var(--on-accent);border-color:var(--mint)}
.depth-ribbon i{background:var(--tone)}
.open-legend,.ribbon-legend{display:flex;flex-wrap:wrap;gap:5px 16px;margin:13px 0;font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums}
.open-legend span,.ribbon-legend span{white-space:nowrap}
.open-legend span:before,.ribbon-legend span:before{content:'';display:inline-block;width:11px;height:11px;margin-right:5px;border-radius:3px;background:var(--chip)}
.opening-map output,.ribbon-body output{display:grid;font-size:16px;gap:6px;line-height:1.7;margin-top:13px}
.opening-map output{padding:14px 18px;background:var(--paper);border-radius:12px}
.opening-key,.ribbon-body output b{font-weight:700;color:var(--mint)}
.opening-map small{display:block;color:var(--dim);font-size:14px;margin-top:10px;line-height:1.6}
.open-cross{container:cross/inline-size;max-width:572px;margin:22px auto 26px}
.open-cross figcaption{font-size:18px;font-weight:700}
.open-cross small{display:block;color:var(--dim);font-size:14px;line-height:1.65;margin:6px 0 16px}
.cross-grid{display:grid;grid-template-columns:32px .98fr 1.23fr repeat(5,minmax(0,1fr));gap:5px;align-items:center;line-height:1.2}
.cross-grid>span{font-size:14px;text-align:center;white-space:nowrap;color:var(--dim);font-weight:600;font-variant-numeric:tabular-nums}
.cross-grid>span.lit{color:var(--mint)}
.cross-grid button{display:flex;min-width:0;height:28px;padding:0;border:none;border-radius:5px;overflow:hidden;background:transparent}
.cross-grid button i{background:var(--tone)}
.cross-grid button:hover,.cross-grid button[aria-pressed=true]{outline:2px solid var(--mint);outline-offset:1px}
.open-cross output{display:grid;gap:4px;line-height:1.6;font-size:16px;color:var(--dim);margin-top:14px}
.open-cross output b{color:var(--mint)}
.open-cross [data-more-depths]{display:inline-flex;align-items:center;min-height:40px;font-size:14px;color:var(--mint);background:var(--pale);border-color:var(--stroke);margin-top:14px;padding:7px 14px}
@container cross (max-width:440px){
  .cross-grid{gap:4px;grid-template-columns:24px 1fr 1.4fr .77fr .77fr .82fr 1fr .82fr}
  .cross-grid>span{font-size:clamp(10px,3.6cqi,13px);letter-spacing:-.03em}
  .cross-grid button{height:26px;border-radius:4px}
}
@container opening (max-width:420px){
  .open-positions{gap:2px;grid-template-columns:.95fr 1.32fr .76fr .76fr .84fr .99fr .78fr}
  .opening-tools{font-size:14px;gap:3px}
  .opening-tools button{padding-inline:7px;font-size:13px}
  .opening-tools .book-switch{width:100%;margin-bottom:8px}
}
.ribbon-presets{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin-bottom:16px;color:var(--dim);font-size:14px}
.ribbon-presets button{background:var(--surface)}
.ribbon-body figcaption{margin-bottom:8px}
.ribbon-body small{margin-top:0}
.depth-ribbon{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:1px;max-width:calc(46px * var(--count))}
.depth-ribbon button{display:grid;gap:5px;border-radius:5px;border:none;background:none;font-size:13px;color:var(--dim);font-weight:600;padding:4px 2px;line-height:1.5;white-space:nowrap;letter-spacing:-.025em;font-variant-numeric:tabular-nums;min-width:0}
.depth-ribbon button>span{display:flex;flex-direction:column-reverse;height:80px;border-radius:4px;overflow:hidden}
.depth-ribbon [aria-pressed=true]{background:var(--surface);outline:2px solid var(--mint);z-index:1;color:var(--mint)}
.depth-ribbon button:focus-visible,.depth-ribbon button:hover{background:var(--pale)}
.ribbon-body a{display:inline-block;font-size:15px;font-weight:600;margin-top:12px;color:var(--mint)}
@container (max-width:625px){
  .depth-ribbon{grid-template-columns:repeat(var(--medium),minmax(0,1fr));gap:7px 1px}
  .depth-ribbon button>span{height:48px}
}
@container (max-width:331px){
  .depth-ribbon{grid-template-columns:repeat(var(--narrow),minmax(0,1fr))}
  .ribbon-presets span{flex-basis:100%}
  .ribbon-presets button{flex:1;padding-inline:6px}
}
`;
