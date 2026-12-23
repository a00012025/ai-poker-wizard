export const jamStyle=`
.jam-lab{container-type:inline-size;--moon:#e6caff;--wash:#201812;--fine:var(--muted);max-width:1100px;margin:0 auto;padding:18px 0 14px;line-height:1.6}
.jam-lab h1,.jam-lab h2{font-size:clamp(25px,3.1cqi,39px);margin:.1em 0 .64em;letter-spacing:-.018em;line-height:1.3;text-wrap:balance}
.jam-overline{color:var(--jam-light);font:650 13px/2 var(--code);letter-spacing:.04em}
.jam-controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;max-width:800px}
.jam-jump{margin-top:19px;max-width:335px}
.jam-controls label,.jam-jump{display:grid;gap:4px;color:var(--dim);font-size:13px;min-width:0}
.jam-controls select,.jam-jump select{width:100%;max-width:100%;min-width:0;font:600 15px/1.4 var(--text);padding:9px 10px;background:var(--paper);border:1px solid var(--stroke);border-radius:7px;color:var(--fg)}
.jam-setting,.jam-change{color:var(--copy);font-size:16px;margin:15px 0 19px;line-height:1.8;text-wrap:pretty}
.jam-change{padding:8px 12px;color:var(--coral);border-left:3px solid}
.jam-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(270px,1fr);gap:clamp(16px,3cqi,32px);align-items:start}
.jam-live,.jam-body aside{min-width:0}
.jam-body aside{padding:20px 22px;border-left:1px solid var(--line);background:linear-gradient(105deg,#281e1566,transparent)}
.jam-body aside h3,.jam-border h3{color:var(--fg);font-size:19px;line-height:1.5;margin:0 0 12px}
.jam-body button{cursor:pointer;font-family:inherit;transition:background-color .17s,border-color .17s;touch-action:manipulation}
.jam-body button:disabled{cursor:default}
.jam-instruction,.jam-caption,.jam-border p,.jam-method p{font-size:14px;line-height:1.8;color:var(--dim);margin:0 0 12px}
.jam-adjust,.jam-adjust>div{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.jam-adjust>div{gap:0}
.jam-adjust button{font-weight:580;font-size:14px;background:var(--paper);border-radius:8px;color:var(--copy);border:1px solid var(--stroke);padding:8px 11px;min-height:39px}
.jam-adjust>div button:first-child{border-radius:8px 0 0 8px}
.jam-adjust>div button+button{border-radius:0 8px 8px 0;margin-left:-1px}
.jam-adjust button[aria-pressed=true]{background:#d6c2f7;color:#221736;border-color:#d6c2f7;z-index:1}
.jam-adjust button:disabled{background:transparent;border-color:transparent;color:var(--dim)}
.jam-adjust [data-jam-clear]{margin-left:auto}
.jam-theater{border:1px solid var(--line);border-radius:15px;margin:14px 0;overflow:hidden;background:var(--well)}
.jam-band{position:relative;--tint:#dbb5ff;padding:14px 16px 16px;background:linear-gradient(90deg,#2a1e3690,transparent)}
.jb-1{--tint:#ffcf8a;background:#231b15}
.jb-2{--tint:#64e1c6;background:linear-gradient(90deg,#12332bbe,transparent)}
.jam-band>div:first-child{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin-bottom:10px;line-height:1.65}
.jam-band h3{display:inline-flex;align-items:center;gap:7px;font-size:15px;color:var(--tint);margin:0}
.jam-band h3 i{display:block;width:8px;height:8px;border-radius:50%;background:currentColor}
.jam-band>div>span{color:var(--copy);font-size:14px}
.jam-band>div>b{margin-left:auto;color:var(--tint);font:600 14px var(--code)}
.jam-band summary,.jam-method summary{color:var(--mint);cursor:pointer;padding:10px 0 0;font-size:14px}
.jam-band details[open] summary{padding-bottom:8px}
.jam-cards{display:flex;flex-wrap:wrap;justify-content:center;gap:7px}
.jam-cards button{flex:1 0 84px;max-width:128px}
.jb-0::after,.jb-2::before{content:"";position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);width:20px;height:10px;background:var(--tint);clip-path:polygon(0 0,100% 0,50% 100%);z-index:1}
.jb-2::before{bottom:auto;top:-9px;transform:translateX(-50%) rotate(180deg)}
.jb-1{border-top:1px solid var(--line)}
.jam-chip{display:grid;justify-items:start;text-align:left;gap:2px;color:var(--fg);background:#120e0aba;border:1px solid var(--fine);border-radius:8px;padding:9px 10px}
.jam-chip strong{font:720 18px/1.16 var(--code)}
.jam-chip small{font:500 12px/1.55 var(--code);color:var(--copy);white-space:nowrap}
.jam-chip i{width:100%;background:#45372b;height:4px;border-radius:6px;overflow:hidden;margin-top:3px}
.jam-chip i::before{content:"";display:block;width:var(--live);height:100%;background:var(--tint);border-radius:inherit}
.jam-chip[aria-pressed=true]{border-color:var(--tint);background:color-mix(in srgb,var(--tint) 13%,var(--well))}
.jam-chip[aria-pressed=true] strong{color:var(--tint)}
.jam-chip[aria-pressed=true] i{background:linear-gradient(90deg,#9c8974 var(--g),#45372b var(--g))}
.jam-focus{--impact:#72dfc8;background:radial-gradient(ellipse at 50% 0%,#3a281666,transparent),var(--bg);padding:18px 18px 12px;border-block:1px solid var(--fine)}
.jam-focus[data-positive=false]{--impact:#ffbc93}
.jam-center{display:grid;grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr);align-items:center;gap:16px}
.jam-center>strong{white-space:nowrap;word-break:normal;overflow-wrap:normal;font:800 26px/1.1 var(--code);border:1px solid var(--fg);background:var(--card);color:var(--card-ink);padding:13px 11px;border-radius:9px;box-shadow:0 0 22px #e8be7a26}
.jam-center>div{display:flex;flex-direction:column;text-align:right}
.jam-center>div:last-child{text-align:left}
.jam-center span,.jam-cut{font-size:13px;color:var(--copy)}
.jam-center b{font:700 clamp(20px,3.1cqi,29px)/1.25 var(--code);letter-spacing:-.035em}
.jam-center [data-jam-equity]{color:var(--impact)}
.jam-scale{height:6px;border-radius:8px;background:#48392c;position:relative;margin:21px 4px 12px}
.jam-scale>*{position:absolute;top:50%;transform:translate(-50%,-50%)}
.jam-scale i{width:2px;height:24px;background:var(--fg)}
.jam-scale span{width:13px;height:13px;border-radius:50%;border:1px solid var(--copy);background:var(--well)}
.jam-scale b{width:12px;height:12px;border:2px solid var(--bg);background:var(--impact);box-shadow:0 0 10px color-mix(in srgb,var(--impact) 40%,transparent);border-radius:50%}
.jam-cut{display:flex;gap:4px 9px;justify-content:space-between;flex-wrap:wrap;font-variant-numeric:tabular-nums}
.jam-cut span:last-child{color:var(--impact)}
.jam-result,.jam-note{font-size:16px;line-height:1.85;color:var(--copy);text-wrap:pretty;overflow-wrap:anywhere;margin:13px 0}
.jam-caption{margin:6px 0}
.jam-baseline{margin:12px 0 0;font-size:14px;line-height:1.8;color:var(--copy);font-variant-numeric:tabular-nums}
.jam-baseline[data-reversal=true]{border-left:3px solid #ffb874;background:#ffb8740c;color:#ffddba;padding:8px 13px}
.jam-mix>b{color:var(--fg);font-size:15px}
.jam-bar{height:12px;display:flex;overflow:hidden;border-radius:4px;margin:9px 0 10px}
.jam-keys{display:flex;gap:5px 16px;flex-wrap:wrap;font-size:13px;color:var(--copy)}
.jam-keys span{display:inline-flex;align-items:center;gap:6px}
.jam-keys i{display:block;width:10px;height:10px;border-radius:2px;background:var(--color)}
.jam-output{display:grid;gap:8px;margin-top:16px;border-top:1px solid var(--line);padding-top:14px}
.jam-output span{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;justify-content:space-between;font-size:14px;color:var(--copy)}
.jam-output b{font:700 17px/1.6 var(--code);color:var(--fg)}
.jam-rare{color:#ffcb9f}
.jam-border{margin:19px 0 0;padding-top:19px;border-top:1px solid var(--line)}
.jam-border>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(98px,100%),1fr));gap:7px}
.jam-edge{display:grid;text-align:left;gap:1px;padding:9px;border:1px solid var(--stroke);border-radius:8px;background:var(--well);color:var(--fg)}
.jam-edge b{font:700 16px var(--code)}
.jam-edge span{font:500 13px/1.6 var(--text);color:var(--copy)}
.jam-edge strong{font:600 13px/1.7 var(--code)}
.jam-edge[aria-pressed=true]{background:#3a2816;border-color:var(--mint)}
.jam-edge[aria-pressed=true] b{color:var(--mint)}
.jam-method{margin:22px 0;border-block:1px solid var(--line);font-variant-numeric:tabular-nums}
.jam-method summary{padding:14px 0;font-size:16px}
.jam-method table{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 22px;background:var(--well)}
.jam-method tr+tr{border-top:1px solid var(--line)}
.jam-method th,.jam-method td{text-align:right;padding:10px;color:var(--copy)}
.jam-method th:first-child{text-align:left;color:var(--fg)}
.jam-links{display:flex;flex-wrap:wrap;gap:12px 20px}
.jam-links a,.jam-detach{color:var(--mint);font-size:15px}
@media(hover:hover){.jam-body button:not(:disabled):hover{border-color:var(--tint,var(--mint))}}
@container (max-width:780px){
 .jam-body{grid-template-columns:minmax(0,1fr)}
 .jam-body aside{padding:16px 0 0;background:none;border-left:0;border-top:1px solid var(--line)}
 .jam-controls{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
 .jam-jump{grid-column:1/-1}
}
@container (max-width:470px){
 .jam-controls{gap:6px}
 .jam-controls label{font-size:12px}
 .jam-controls select{padding:9px 4px;font-size:14px}
 .jam-setting,.jam-result,.jam-note{font-size:15px}
 .jam-band{padding:13px 11px}
 .jam-band>div:first-child{gap:0 7px}
 .jam-band>div>span{font-size:12px}
 .jam-cards{gap:6px}
 .jam-cards button{flex:1 0 calc((100% - 12px)/3);max-width:calc((100% - 6px)/2)}
 .jam-chip{padding:8px 6px}
 .jam-chip small{font-size:11px}
 .jam-center{gap:10px}
 .jam-center span{font-size:12px}
 .jam-center b{font-size:18px}
 .jam-center>strong{font-size:19px;padding:11px 8px}
 .jam-focus{padding:12px 11px}
 .jam-cut{font-size:12px}
 .jam-adjust button{padding:8px 10px;font-size:13px}
 .jam-adjust>div button{padding-inline:8px}
 .jam-method th,.jam-method td{font-size:12px;padding:8px 4px}
}
@container (max-width:310px){
 .jam-controls{grid-template-columns:1fr 1fr}
 .jam-controls label{min-width:0}
 .jam-controls select{font-size:13px;padding-inline:1px}
 .jam-body aside,.jam-band{padding-inline:5px}
 .jam-chip small{font-size:11px}
 .jam-center{gap:4px}
 .jam-center>strong{font-size:17px;padding:10px 5px}
 .jam-center b{font-size:16px}
 .jam-adjust{gap:4px}
 .jam-adjust button{font-size:12px;padding:8px 6px}
}
`;
