export const journeyStyle=`
.tree-start .filters{display:grid;grid-template-columns:1fr 1.55fr 1fr 1.45fr;align-items:end}
.tree-start label select,.tree-heading select{
  width:100%;max-width:100%;display:block;border:1px solid var(--stroke);font-size:16px;
  padding:8px 12px;margin:5px 0 0;border-radius:8px;background:var(--well);color:var(--fg);height:46px
}
.tree-start select:disabled{color:var(--copy);opacity:1;cursor:default;border-color:var(--line)}
.tree-seat-head,.tree-seat-head label{display:flex;align-items:center;gap:10px}
.tree-seat-head{min-height:46px;justify-content:space-between;margin:14px 0 8px}
.tree-seat-head label{color:var(--dim);min-width:0;white-space:nowrap;font-size:14px}
.tree-seat-head label select{margin:0;width:12em;min-width:0}
.tree-seat-head button{min-height:44px;flex-shrink:0;color:var(--mint);font-weight:600;font-size:15px;background:none;border:0}
.tree-seats{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}
.tree-seats button{
  min-height:60px;display:grid;align-content:center;justify-items:center;font-size:16px;
  line-height:1.5;font-weight:650;background:var(--paper);border-color:var(--stroke)
}
.tree-seats span{font-size:15px;font-weight:500;color:var(--dim);font-variant-numeric:tabular-nums}
.tree-seats button:disabled{border-color:var(--line);border-style:dashed;background:none;color:var(--dim)}
.tree-seats button:not(:disabled):hover{border-color:var(--mint)}
.tree-seats button[aria-pressed=true]{background:var(--pale);border-color:var(--mint);color:var(--mint)}
.tree-seats button[aria-pressed=true] span{color:var(--fg)}
.tree-controls>small{display:block;color:var(--dim);font-size:14px;margin-top:9px}
#decision{padding-top:26px}
.tree-stage{display:flex;flex-wrap:wrap;gap:0 18px;color:var(--dim);font-size:15px;margin:0 0 14px;font-weight:550}
.tree-work{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4%;align-items:start}
.tree-work .replay{margin:0}
.tree-demo>summary{cursor:pointer;color:var(--mint);font-weight:600;font-size:15px}
.tree-demo>summary span{color:var(--fg);font-weight:500;margin-right:9px}
@media(min-width:951px){
  .tree-demo[open]>summary{display:none}
}
.tree-strategy{container:tree/inline-size}
.tree-heading,.tree-next-head,.tree-heading label{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.tree-heading label{font-size:15px;color:var(--dim)}
.tree-heading select{margin-top:0;width:auto;color:var(--mint);font-weight:600;min-width:90px}
.tree-actions{margin:14px 0 18px}
.tree-row{
  border:1px solid transparent;display:grid;width:100%;min-width:0;align-items:center;
  grid-template-columns:115px 1fr 1fr;gap:16px;min-height:32px;padding:4px 10px;
  font-size:14px;text-align:right;color:var(--dim)
}
.tree-row>span:first-child{text-align:left}
.tree-actions button{
  min-height:46px;margin-top:1px;font-size:15px;font-variant-numeric:tabular-nums;font-weight:600;
  background:var(--well);color:var(--fg);border-top-color:var(--line)
}
.tree-actions button>span:first-child::before,.tree-group strong::before{
  content:"";display:inline-block;vertical-align:1px;margin-right:7px;
  width:10px;height:10px;background:var(--move);border-radius:3px
}
.tree-actions button>span:nth-child(n+2){display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}
.tree-actions i{
  height:7px;width:max(0px,100% - 74px);border-radius:3px;
  background:linear-gradient(to right,var(--move) var(--amount),var(--bg) var(--amount))
}
.tree-actions button:hover,.tree-actions button[aria-pressed=true]{
  background:var(--pale);border-color:var(--mint);border-radius:8px
}
.tree-caution{margin:10px 0 18px;border-left:3px solid var(--coral);padding-left:14px;font-size:15px;line-height:1.7;color:var(--copy)}
.tree-takeaway{border-left:3px solid var(--mint);padding-left:15px}
.tree-takeaway p{line-height:1.8;margin:9px 0}
.tree-takeaway p:first-child{font-weight:600;color:var(--fg)}
.tree-takeaway button{font-weight:650;color:var(--mint);padding:5px 2px}
.tree-strategy>small{font-size:14px;color:var(--dim)}
.tree-next{margin:30px 0 24px;padding:22px 0 0;border-top:1px solid var(--line)}
.tree-next-head button,.tree-next>a,.tree-more>summary{color:var(--mint);font-weight:600;cursor:pointer}
.tree-next-head button{min-height:40px}
.tree-next p{font-size:15px;color:var(--dim);margin:8px 0 16px}
.tree-next>a{display:inline-block;margin:12px 0 0}
.tree-group{
  display:grid;grid-template-columns:165px 1fr;align-items:baseline;gap:8px;
  margin:8px 0;padding:10px 12px;border-radius:10px;background:var(--paper)
}
.tree-group[data-highlight]{background:var(--pale);outline:1px solid var(--mint)}
.tree-group>div{display:flex;flex-wrap:wrap;gap:8px}
.tree-group button{
  display:flex;align-items:center;gap:8px;max-width:100%;flex-wrap:wrap;
  color:var(--dim);font-size:14px;line-height:1.45;
  padding:8px 12px;background:var(--well);border:1px solid var(--stroke);border-radius:8px;min-height:42px
}
.tree-group button:hover{border-color:var(--mint)}
.tree-group button b{font-size:15px;color:var(--mint)}
.tree-group .mini{gap:4px}
.tree-group .mini span{width:29px;height:37px;font-size:15px}
.tree-more{border-block:1px solid var(--line)}
.tree-more>summary{padding:15px 0}
.tree-more .ev-lab{margin-top:0}
@container tree (max-width:405px){
  .tree-actions i{display:none}
  .tree-actions button>span:nth-child(n+2){justify-content:flex-end}
  .tree-row{grid-template-columns:109px 1fr 1fr;gap:5px;padding:5px 4px}
  .tree-actions button{font-size:14px}
  .tree-heading h2{font-size:20px}
  .tree-heading label{font-size:14px}
}
@media(max-width:950px){
  .tree-work{grid-template-columns:1fr;gap:22px}
  .tree-work .replay{margin:12px auto 0}
  .tree-demo>summary{padding:10px 12px;background:var(--paper);border-radius:8px}
}
@media(max-width:700px){
  .tree-start .filters{grid-template-columns:minmax(105px,2fr) minmax(0,3fr);gap:8px 12px}
  .tree-start label select{padding-inline:6px}
  .tree-seat-head,.tree-seat-head label{gap:6px}
  .tree-seats{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
  .tree-seats button{font-size:15px;min-height:54px}
  .tree-seats span{font-size:14px}
}
@media(max-width:650px){
  .tree-group{grid-template-columns:1fr}
  .tree-next-head h2{font-size:20px}
}
@media(max-width:470px){
  .tree-stage{flex-direction:column}
}
`;
