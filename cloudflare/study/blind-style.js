export const blindStyle=`
.blind-walk{container:walk/inline-size;max-width:580px;margin:28px auto;font-size:16px}
.blind-walk h3{font-size:21px}
.blind-walk p{margin:10px 0 18px;line-height:1.75;color:var(--dim)}
.blind-controls{display:grid;grid-template-columns:1.23fr .9fr 1fr;gap:10px}
.blind-controls label{display:grid;min-width:0;gap:4px;font-weight:600;color:var(--dim);font-size:14px}
.blind-controls select{width:100%;padding:8px 10px;min-width:0}
[data-blind-grid],.blind-blockers,.blind-status{font-size:15px;line-height:1.65;margin-top:14px}
.blind-status:empty{display:none}
[data-blind-grid] summary,.blind-blockers summary{padding:10px 0;color:var(--mint);font-weight:600;cursor:pointer}
.blind-legend{display:flex;flex-wrap:wrap;gap:4px 12px;margin-block:10px}
.blind-legend span{display:flex;align-items:center;gap:5px;font-size:14px}
.blind-legend span::before{content:"";width:10px;height:10px;border-radius:3px;background:var(--choice)}
.blind-walk .blind-blockers{border-top:1px solid var(--line)}
.blind-blockers table{width:100%;margin:12px 0;font-size:14px;font-variant-numeric:tabular-nums}
.blind-blockers th,.blind-blockers td{padding:6px 0;text-align:right}
.blind-blockers thead th{color:var(--dim)}
.blind-blockers th:first-child{text-align:left}
.blind-blockers td:last-child{color:var(--mint)}
.blind-blockers td{border:0}
.blind-walk .blind-unavailable,[data-blind-grid] small,.blind-blockers small{display:block;font-size:14px;margin-top:10px;color:var(--dim)}
.blind-step{margin-top:21px;position:relative;padding:16px;border:1px solid var(--line);background:var(--paper);border-radius:14px}
.blind-step+.blind-step::before{content:'';position:absolute;top:-23px;left:28px;height:22px;width:2px;background:var(--mint)}
.blind-step header,.blind-step footer{display:flex;gap:6px;align-items:center;justify-content:space-between}
.blind-step header span,.blind-step footer,.blind-step small{font-size:14px;font-weight:500;color:var(--dim)}
.blind-step footer{margin-top:6px}
.blind-step footer a{margin-left:auto;color:var(--mint);padding:4px 0;font-weight:600}
.blind-strip{display:flex;height:9px;border-radius:5px;overflow:hidden;margin:11px 0}
.blind-step .blind-option{display:grid;align-items:center;grid-template-columns:1fr 62px 94px 18px;width:100%;min-height:40px;padding:6px 10px;text-align:left;gap:6px;line-height:1.45;letter-spacing:normal;background:transparent;color:var(--copy);border:1px solid transparent;font-size:15px;font-weight:500;font-variant-numeric:tabular-nums}
.blind-option .blind-label{display:flex;align-items:center;gap:8px}
.blind-option .blind-label::before{content:"";width:9px;height:9px;background:var(--choice);border-radius:3px;flex-shrink:0}
.blind-option b,.blind-option small{text-align:right}
.blind-option span[aria-hidden]{grid-column:4;color:var(--mint);font-size:18px;text-align:right}
.blind-step button.blind-option:hover,.blind-step button.blind-option[aria-pressed=true]{background:var(--pale);border-color:var(--stroke)}
.blind-step button.blind-option[aria-pressed=true]{border-color:var(--mint)}
.blind-blockers td small{margin:0;font-size:13px}
@container walk (max-width:420px){
  .blind-controls{gap:6px}
  .blind-controls select{font-size:15px;padding-inline:6px}
  .blind-step{padding:12px 9px}
  .blind-step .blind-option{font-size:14px;padding-inline:4px;grid-template-columns:1fr 54px 72px 15px;gap:3px}
  .blind-option .blind-label{gap:5px}
  .blind-option small{font-size:13px}
  .blind-step header span{font-size:13px}
}
`;
