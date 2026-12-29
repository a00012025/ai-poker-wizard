export const openingStagesStyle=`
.stage-range,.lesson-comparison{
  container:stages / inline-size;margin:26px auto;font:500 16px/1.55 var(--text);
  font-variant-numeric:tabular-nums;break-inside:avoid;
}
.stage-range{max-width:506px}
.stage-range figcaption{
  display:flex;justify-content:space-between;gap:6px;align-items:baseline;margin-bottom:12px;
}
.stage-range figcaption strong{font-size:clamp(15px,4.2cqi,18px)}
.stage-range figcaption span{font-size:clamp(12px,3.5cqi,14px);color:var(--dim)}
.stage-range .open-legend{margin:10px 0;gap:3px clamp(5px,3cqi,15px);font-size:clamp(12px,3.5cqi,14px)}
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
.stage-range [data-change]::before{
  content:"";position:absolute;right:5%;top:4%;height:clamp(4px,1.1cqi,6px);
  aspect-ratio:1.12;background:#ffdc87;clip-path:polygon(50% 0,100% 100%,0 100%)
}
.stage-range [data-change=down]::before{background:#94ccff;rotate:180deg}
.stage-key{display:flex;gap:4px 12px;align-items:center;flex-wrap:wrap;margin:10px 0 14px}
.stage-key,.stage-range>p{font-size:14px;color:var(--dim)}
.stage-key span{margin-right:auto}
.stage-key b{color:#ffdc87;white-space:nowrap}
.stage-key b:last-child{color:#94ccff}
.stage-range output{display:block;border-block:1px solid var(--line);padding-block:6px}
.stage-range table,.lesson-comparison table{
  width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;
  font:600 clamp(11px,3.45cqi,16px)/1.5 var(--text);font-variant-numeric:tabular-nums
}
.stage-range th,.stage-range td,.lesson-comparison :is(th,td){padding:6px 0;text-align:center}
.stage-range th,.lesson-comparison thead th{color:var(--dim);font-weight:500}
.stage-range th:first-child,.lesson-comparison th:first-child{text-align:left;width:18%}
.stage-range thead th:first-child,.stage-range .current{font-weight:700;color:var(--mint)}
.stage-range thead th:first-child{font-size:clamp(14px,4.5cqi,19px)}
.stage-range :is(td,th){white-space:nowrap}
.stage-range>p{margin-top:10px}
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
.lesson-comparison figcaption{font-size:15px;margin-top:10px;color:var(--dim);line-height:1.7}
@container stages (max-width:430px){
  .stage-range table,.lesson-comparison table{border-spacing:2px;letter-spacing:-.02em}
  .stage-picks{gap:2px}
  .stage-key span{flex-basis:100%}
  .stage-key,.stage-range>p{font-size:13px}
}
`;
