import {actionColors} from './action-colors.js';

export const flopCss=`
.fr-lab{
  container-type:inline-size;max-width:1110px;margin:0 auto;color:var(--fg);
  line-height:1.65;font-variant-numeric:tabular-nums;--fr-accent:#e9efff;--fr-quiet:#e0e7f2;
  --fr-rest:#ad4b1d;--fr-red:#bd293f;--fr-green:#117050;
}
.fr-lab :is(button,select){font:inherit;color:inherit;cursor:pointer}
.fr-lab :is(button,a,select,summary):focus-visible{outline:3px solid var(--mint);outline-offset:2px}
.fr-lab p{max-width:44em;line-height:1.9;margin:.65em 0}
.fr-lab :is(small,summary){color:var(--dim)}
.fr-lab small{display:block;font-size:14px}
.fr-lab h2{font-size:clamp(26px,4cqw,37px);line-height:1.45;margin:.2em 0 .55em}
.fr-lab h3{font-size:21px;line-height:1.5;margin:0 0 4px}
.fr-lab h4{margin:16px 0 5px}
.fr-lab header>small:first-child{color:var(--mint);font-size:14px;font-weight:650}
.fr-lab header{padding-top:32px}
.reader .fr-lab header{padding-top:0}
.fr-controls,.fr-line,.fr-line label,.fr-tabs{display:flex;align-items:center}
.fr-controls{grid-area:controls;flex-wrap:wrap;gap:9px 16px;font-size:15px;font-weight:550}
.fr-line{gap:16px}
.fr-line label{gap:6px;color:var(--dim)}
.fr-line select{font-size:16px;color:var(--fg);border-radius:9px;background:var(--bg);border:1px solid var(--line);padding:0 9px;min-height:44px}
.fr-tabs{background:var(--paper);border-radius:11px;padding:3px;gap:1px}
.fr-tabs button{background:none;border:0;border-radius:9px;padding:6px 10px;min-height:44px;color:var(--dim)}
.fr-tabs button[aria-pressed=true]{background:var(--bg);color:var(--mint);box-shadow:0 1px 5px #14254421;font-weight:bold}
.fr-lab .fr-caption{grid-area:caption;font-size:15px;color:var(--dim);margin:0}
.fr-lab .fr-grid{
  display:grid;align-items:start;gap:15px clamp(24px,4.8cqw,64px);
  grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);
  grid-template-areas:"controls controls" "caption caption" "rank overview" "rank more" "rank .";
}
.fr-grid>*{min-width:0}
.fr-overview{--fr-big:${actionColors.raise};--fr-small:color-mix(in srgb,var(--fr-big) 65%,white);--fr-check:${actionColors.call};grid-area:overview;background:var(--paper);border-radius:20px;padding:clamp(16px,2.8cqw,30px);scroll-margin:110px 0 25px}
.fr-overview[data-measure=eq]{--fr-small:var(--mint);--fr-big:var(--fr-rest)}
.fr-heading,.fr-reading,.fr-axis,.fr-key{display:flex;align-items:center;justify-content:space-between;gap:8px}
.fr-heading h3{font-size:24px}
.fr-hand{display:inline-flex;gap:4px;flex-shrink:0}
.fr-hand i{
  display:grid;place-items:center;align-content:center;min-width:34px;aspect-ratio:.74;
  font:700 20px/1.05 Arial,sans-serif;font-style:normal;background:var(--bg);border:1px solid var(--line);
  letter-spacing:-1px;border-radius:6px;color:var(--fg);box-shadow:0 2px 2px #1425440a;
}
.fr-hand .fr-h{color:var(--fr-red)}
.fr-hand .fr-c{color:var(--fr-green)}
.fr-hand .fr-d{color:#1b50bd}
.fr-reading{margin:20px 0 8px;align-items:flex-end;flex-wrap:wrap}
.fr-reading strong{display:block;font:700 clamp(36px,5cqw,54px)/1.12 system-ui,sans-serif;color:var(--mint);letter-spacing:-.045em}
.fr-reading>span{font-size:15px;color:var(--dim);padding-bottom:3px}
.fr-overview p{margin:.6em 0 1em;line-height:1.75}
.fr-stack{display:flex;overflow:hidden;border-radius:6px;background:var(--fr-check);height:12px}
.fr-stack b:first-child,.fr-key span:first-child::before{background:var(--fr-small)}
.fr-stack b:nth-child(2),.fr-key span:nth-child(2)::before{background:var(--fr-big)}
.fr-key{margin:9px 0 5px;justify-content:flex-start;flex-wrap:wrap;gap:3px 14px;font-size:14px}
.fr-key span{display:flex;align-items:center;gap:5px}
.fr-key span::before{content:'';width:9px;height:9px;border-radius:3px;background:var(--fr-check)}
.fr-lab .ai-share :is(a,button){min-height:44px;display:inline-flex;align-items:center}
.fr-lab .fr-learn{display:block;font-weight:650;color:var(--mint);padding:12px 0 0}
.fr-ranking{grid-area:rank}
.fr-ranking table{width:100%;border-collapse:collapse;table-layout:fixed}
.fr-ranking :is(td,th){padding:0}
.fr-ranking th{font-weight:600;font-size:14px;text-align:left;padding:13px 8px 4px;color:var(--dim)}
.fr-axis{margin:14px 0 5px;padding:0 8px;color:var(--dim);font-size:13px}
.fr-axis span:nth-child(2)::before{content:'';display:inline-block;width:2px;height:12px;background:var(--fr-rest);margin-right:5px;vertical-align:-1px}
.fr-ranking button,.fr-comparison button{
  display:grid;grid-template-columns:6.4em 1fr 4.5em;align-items:center;gap:10px;text-align:left;
  width:100%;background:none;border:none;padding:6px 8px;border-radius:9px;min-height:45px;
}
.fr-ranking button:hover,.fr-comparison button:hover,.fr-tabs button:hover{background:var(--paper);color:var(--mint)}
.fr-ranking button[aria-pressed=true],.fr-comparison button[aria-pressed=true]{background:var(--fr-accent);font-weight:650;color:var(--mint)}
.fr-track{display:block;position:relative;height:9px;background:var(--fr-quiet);border-radius:5px}
.fr-track b{display:block;background:#7d9ad9;height:100%;border-radius:5px}
button[aria-pressed=true] .fr-track b{background:var(--mint)}
.fr-track i{background:var(--fr-rest);position:absolute;top:-3px;bottom:-3px;width:2px}
.fr-lab button>.fr-track+span{text-align:right;font-family:var(--code);font-size:.96em;white-space:nowrap}
.fr-more{grid-area:more}
.fr-lab details{border-bottom:1px solid var(--line);padding-bottom:0}
.fr-lab details[open]{padding-bottom:18px}
.fr-lab summary{cursor:pointer;padding:14px 3px;font-size:16px;font-weight:600;color:var(--fg)}
.fr-lab summary:hover{color:var(--mint)}
.fr-lab details[open]>summary{color:var(--mint)}
.fr-lab details p{font-size:15px;color:var(--dim);margin-bottom:0}
.fr-lab details h3{font-size:18px;margin-top:18px}
.fr-lab dl{display:grid;grid-template-columns:1fr auto;gap:5px;margin:0 0 12px}
.fr-lab dd{margin:0;text-align:right;font-family:var(--code)}
.fr-lab .fr-examples a{display:grid;align-items:center;grid-template-columns:1fr auto 1.1fr;gap:8px;min-height:56px;font-size:15px;color:var(--mint)}
.fr-examples .fr-hand i{min-width:30px;font-size:16px}
.fr-examples a>span:last-child{text-align:right}
.fr-examples a>span:first-child{color:var(--dim)}
.fr-comparison button{grid-template-columns:4.5em 1fr 4.5em}
@container (max-width:800px){
  .fr-lab header{padding-top:14px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
  .fr-lab header h2{order:-1;margin:0 0 8px}
  .fr-lab .fr-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"caption" "overview" "controls" "rank" "more";gap:17px}
  .fr-controls{font-size:14px;gap:8px 12px}
  .fr-line{gap:12px}
  .fr-tabs button{padding:6px 8px}
}
@container (max-width:560px){
  .fr-lab header small span{display:none}
  .fr-line{width:100%;justify-content:space-between;gap:6px;flex-wrap:wrap}
  .fr-line label{gap:4px}
  .fr-line select{padding-inline:4px}
  .fr-controls{gap:6px}
  .fr-controls>.fr-tabs{flex:1 1 auto}
  .fr-controls>.fr-tabs button{flex:1 0 auto}
  .fr-tabs button{padding-inline:6px}
  .fr-heading{flex-wrap:wrap}
  .fr-heading h3{font-size:21px}
  .fr-lab .fr-overview :is(small,.fr-key){font-size:13px}
  .fr-lab .fr-overview small{letter-spacing:0}
  .fr-key{gap:5px 9px}
  .fr-key span{gap:3px}
  .fr-heading .fr-hand i{min-width:28px;font-size:16px}
  .fr-reading{margin:14px 0 8px}
  .fr-reading>span{font-size:14px}
  .fr-overview p{font-size:15px}
  .fr-ranking button{grid-template-columns:5.7em 1fr 4.4em;gap:7px;font-size:15px;padding-inline:5px}
}
@container (max-width:270px){
  .fr-ranking button,.fr-comparison button{font-size:14px;padding-inline:4px;gap:4px}
  .fr-examples .fr-hand i{min-width:24px;font-size:14px}
  .fr-lab .fr-examples a{font-size:14px;gap:4px}
}
`;
