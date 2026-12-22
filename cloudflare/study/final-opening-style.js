export const finalOpeningStyle=`
.opening-formats .fmt-wrap{
  padding:clamp(12px,2cqi,24px);
  border:1px solid var(--line);
  border-radius:16px;
  background:var(--paper);
  color:var(--fg);
  font-variant-numeric:tabular-nums
}
.fmt-wrap h3{font-size:19px}
.fmt-prompt{font-size:15px;color:var(--copy);line-height:1.75;margin:10px 0 0;text-wrap:pretty}
.fmt-hands{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0;color:var(--dim);font-size:14px}
.fmt-hands button{
  font:600 15px/1.4 var(--code);color:var(--fg);
  background:var(--well);border:1px solid var(--stroke);
  padding:7px 12px;min-height:40px;border-radius:9px
}
.fmt-hands button:hover,.fmt-hands [aria-pressed=true]{
  background:var(--pale);color:var(--mint);border-color:var(--mint)
}
.fmt-shifts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:15px 0}
.fmt-shifts p{margin:0;background:var(--well);border-radius:10px;font-size:15px;padding:14px;line-height:1.7}
.fmt-shifts strong{display:block;margin-bottom:5px;color:var(--fg)}
.fmt-field{display:grid;grid-template-columns:4.4em minmax(0,1fr);align-items:center;color:var(--dim);font-size:13px;gap:8px;line-height:1.8}
.fmt-field>span{display:flex;height:10px;border-radius:3px;overflow:hidden}
.fmt-field:last-of-type{margin-bottom:6px}
.fmt-wrap table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15px}
.fmt-wrap th,.fmt-wrap td{padding:10px 8px;border-bottom:1px solid var(--line);text-align:right}
.fmt-wrap th:first-child{width:28%;text-align:left}
.fmt-wrap th{font-weight:550;color:var(--copy);word-break:keep-all}
.fmt-wrap th a{display:block;color:var(--mint);text-decoration:underline;text-underline-offset:4px}
.fmt-wrap .chosen{background:var(--surface)}
.fmt-wrap .chosen th{color:var(--fg);font-weight:700}
.fmt-wrap td{white-space:nowrap}
.fmt-wrap td i{display:block;height:6px;margin-top:6px;border-radius:3px;background:var(--bg);overflow:hidden}
.fmt-wrap td i:before{display:block;content:'';width:var(--pct);height:100%;background:var(--suit)}
.fmt-wrap>small{margin-top:14px;max-width:54em}
@container(max-width:660px){
  .fmt-shifts{grid-template-columns:1fr;gap:8px}
  .fmt-wrap th,.fmt-wrap td{padding-inline:5px}
}
@container(max-width:430px){
  .fmt-wrap table{font-size:14px}
  .fmt-wrap th,.fmt-wrap td{padding-inline:2px}
  .fmt-hands{gap:6px}
  .fmt-hands button{padding-inline:10px}
  .fmt-hands button:first-of-type{margin-left:auto}
}
@container(max-width:345px){
  .fmt-wrap table{font-size:13px}
  .fmt-wrap th,.fmt-wrap td{padding-inline:1px}
  .fmt-wrap th:first-child{width:26%}
  .fmt-hands button{padding-inline:7px}
  .fmt-shifts p{padding:10px;font-size:14px}
}
`;
