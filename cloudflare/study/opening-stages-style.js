export const openingStagesStyle=`
.rfi-matrix,.lesson-comparison{
  container:stages / inline-size;margin:26px auto;font:500 16px/1.55 var(--text);
  font-variant-numeric:tabular-nums;break-inside:avoid;
}
.rfi-matrix{max-width:506px}
.rfi-matrix figcaption{
  display:flex;justify-content:space-between;gap:6px;align-items:baseline;margin-bottom:12px;
}
.rfi-matrix figcaption strong{font-size:clamp(15px,4.2cqi,18px)}
.rfi-matrix figcaption span{font-size:clamp(12px,3.5cqi,14px);color:var(--dim)}
.rfi-matrix .open-legend{margin:10px 0;gap:3px clamp(5px,3cqi,15px);font-size:clamp(12px,3.5cqi,14px)}
.reply-range .open-legend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;font-size:clamp(11px,3.6cqi,14px)}
.reply-range .open-legend span{
  text-align:center;padding:4px 0;border-radius:4px;border-top:3px solid var(--chip);
  background:color-mix(in srgb,var(--chip) 14%,var(--paper))
}
.reply-range .open-legend span::before{display:none}
.reply-range .open-legend b{display:block;font-size:clamp(14px,4cqi,17px);color:var(--fg)}
.reply-range output{margin-top:14px}
.reply-range .stage-picks button[aria-pressed=true]{color:var(--gold)}
.stage-seats,.stage-picks{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
.stage-picks button,.stage-seats button{
  min-height:40px;font-weight:600;color:var(--dim);background:var(--paper);border-color:var(--line)
}
.stage-seats{margin-bottom:8px}
.stage-seats button{font-size:15px}
.stage-picks button{
  display:grid;gap:1px;place-items:center;padding:7px 0;font:600 clamp(11px,3.55cqi,14px)/1.5 var(--text);
  white-space:nowrap;font-variant-numeric:tabular-nums;
}
.stage-picks b{font-size:clamp(13px,4cqi,18px);color:var(--fg)}
.stage-picks small{font-size:inherit}
.stage-seats button[aria-pressed=true],.stage-picks button[aria-pressed=true]{
  color:var(--mint);background:var(--pale);border-color:var(--mint)
}
.stage-picks [aria-pressed=true] b{color:var(--gold)}
.rfi-matrix [data-change]::before{
  content:"";position:absolute;right:5%;top:4%;height:clamp(4px,1.1cqi,6px);
  aspect-ratio:1.12;background:#ffdc87;clip-path:polygon(50% 0,100% 100%,0 100%)
}
.rfi-matrix [data-change=down]::before{background:#94ccff;rotate:180deg}
.stage-key{display:flex;gap:4px 12px;align-items:center;flex-wrap:wrap;margin:10px 0 14px}
.stage-key,.rfi-matrix>p{font-size:14px;color:var(--dim)}
.stage-key span{margin-right:auto}
.stage-key b{color:#ffdc87;white-space:nowrap}
.stage-key b:last-child{color:#94ccff}
.rfi-matrix output{display:block;border-block:1px solid var(--line);padding-block:6px}
.rfi-matrix table,.lesson-comparison table{
  width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;
  font:600 clamp(11px,3.45cqi,16px)/1.5 var(--text);font-variant-numeric:tabular-nums
}
.rfi-matrix th,.rfi-matrix td,.lesson-comparison :is(th,td){padding:6px 0;text-align:center}
.rfi-matrix th,.lesson-comparison thead th{color:var(--dim);font-weight:500}
.rfi-matrix th:first-child,.lesson-comparison th:first-child{text-align:left;width:18%}
.rfi-matrix thead th:first-child,.rfi-matrix .current{font-weight:700;color:var(--mint)}
.rfi-matrix thead th:first-child{font-size:clamp(14px,4.5cqi,19px)}
.rfi-matrix :is(td,th){white-space:nowrap}
.rfi-matrix>p{margin-top:10px}
.lesson-comparison caption{font-size:clamp(16px,4.2cqi,18px);font-weight:650;text-align:left;text-wrap:pretty;margin-bottom:8px}
.lesson-comparison th{color:var(--copy);text-wrap:balance}
.lesson-comparison td{
  position:relative;background:color-mix(in srgb,var(--tint) calc(var(--fraction)*.43),var(--paper));
  padding-block:9px 11px;border-radius:5px;white-space:nowrap
}
.lesson-comparison td::after{
  content:"";position:absolute;inset:auto auto 0 0;height:3px;width:var(--fraction);
  background:var(--tint);border-radius:3px
}
.lesson-comparison caption small{
  display:block;font-size:14px;font-weight:500;color:var(--dim);margin-top:3px
}
.lesson-comparison td[data-change]{
  --diff:var(--dim);background:color-mix(in srgb,var(--diff) 9%,var(--paper));padding-block:5px
}
.lesson-comparison td[data-change]::after{content:none}
.lesson-comparison td[data-change="up"]{--diff:#ffca78}
.lesson-comparison td[data-change="down"]{--diff:#91c0ff}
.lesson-comparison td[data-change="base"]{background:var(--paper)}
.lesson-comparison td small{
  display:block;margin-top:1px;font-size:max(11px,.83em);font-weight:500;color:var(--diff)
}
.lesson-comparison figcaption{font-size:15px;margin-top:10px;color:var(--dim);line-height:1.7}
@container stages (max-width:430px){
  .reply-range figcaption{flex-wrap:wrap}
  .lesson-comparison td{font-family:Arial,sans-serif;letter-spacing:-.035em}
  .rfi-matrix table,.lesson-comparison table{border-spacing:2px;letter-spacing:-.02em}
  .stage-picks{gap:2px}
  .stage-key span{flex-basis:100%}
  .stage-key,.rfi-matrix>p{font-size:13px}
}
`;
