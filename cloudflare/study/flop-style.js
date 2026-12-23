import {actionColors,raiseShade} from './action-colors.js';

export const flopCss=`
.fr-lab{
  container-type:inline-size;max-width:1110px;margin:0 auto;color:var(--fg);
  line-height:1.65;font-variant-numeric:tabular-nums;--fr-rest:var(--coral);
}
.fr-lab :is(button,select){font:inherit;color:inherit;cursor:pointer}
.fr-lab :is(button,a,select,summary):focus-visible{outline:3px solid var(--mint);outline-offset:2px}
.fr-lab p{max-width:44em;line-height:1.9;margin:.65em 0}
.fr-lab :is(small,summary){color:var(--dim)}
.fr-lab small{display:block;font-size:14px}
.fr-lab h2{font-size:clamp(26px,4cqw,37px);line-height:1.45;margin:.2em 0 .55em}
.fr-lab h3{font-size:21px;line-height:1.5;margin:0 0 4px}
.fr-lab header>small:first-child{color:var(--mint);font-size:14px;font-weight:650}
.fr-lab header{padding-top:24px}
.reader .fr-lab header{padding-top:0}
.fr-lab .fr-grid{
  display:grid;align-items:start;gap:18px clamp(26px,4cqw,48px);
  grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"controls controls" "caption caption" "overview overview" "heat rank" "pattern pattern" "more more";
}
.fr-grid>*{min-width:0}
.fr-controls,.fr-tabs{display:flex;align-items:center}
.fr-controls{grid-area:controls;align-items:end;gap:8px 12px;font-size:15px;font-weight:550}
.fr-line{flex:1;display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:8px}
.fr-line label{min-width:0;color:var(--dim);font-size:14px}
.fr-line select{
  display:block;width:100%;font-size:16px;color:var(--fg);border-radius:10px;background:var(--well);
  border:1px solid var(--stroke);padding:0 8px;min-height:48px;margin-top:4px;
}
.fr-tabs{background:var(--paper);border-radius:11px;padding:2px;gap:1px}
.fr-tabs button{flex:auto;white-space:nowrap;background:none;border:0;border-radius:9px;padding:6px 11px;min-height:44px;color:var(--dim)}
.fr-tabs button:enabled:hover{color:var(--fg)}
.fr-tabs button:disabled{cursor:default;text-decoration:line-through}
.fr-tabs button[aria-pressed=true]{background:var(--pale);color:var(--mint);font-weight:bold}
.fr-lab .fr-caption{grid-area:caption;font-size:15px;color:var(--copy)}
.fr-lab .fr-warning{max-width:none;padding:12px 15px;border-radius:10px;background:#392919;color:#ffce9d;margin:10px 0 0}
.fr-overview{
  --fr-big:${actionColors.raise};--fr-small:${raiseShade(0,2)};--fr-check:${actionColors.call};
  grid-area:overview;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;
  background:var(--paper);border-radius:20px;padding:clamp(16px,2.6cqw,30px);scroll-margin:110px 0 25px;
}
.fr-focus{padding-right:clamp(26px,4cqw,48px)}
.fr-focus h3{font-size:24px}
.fr-overview[data-measure=eq]{--fr-small:var(--mint);--fr-big:var(--fr-rest)}
.fr-reading,.fr-axis,.fr-key{display:flex;align-items:center;justify-content:space-between;gap:8px}
.fr-reading{margin:16px 0 18px;align-items:flex-end;flex-wrap:wrap}
.fr-reading strong{display:block;margin-top:6px;font:700 clamp(36px,5cqw,54px)/1.12 system-ui,sans-serif;color:var(--mint);letter-spacing:-.045em}
.fr-reading>span{font-size:15px;color:var(--dim);padding-bottom:3px}
.fr-overview p{margin:.6em 0;line-height:1.75}
.fr-stack{display:flex;overflow:hidden;border-radius:6px;background:var(--fr-check);height:12px}
.fr-stack b:first-child,.fr-key span:first-child::before{background:var(--fr-small)}
.fr-stack b:nth-child(2),.fr-key span:nth-child(2)::before{background:var(--fr-big)}
.fr-key{margin:9px 0 5px;justify-content:flex-start;flex-wrap:wrap;gap:3px 14px;font-size:14px}
.fr-key span{display:flex;align-items:center;gap:5px}
.fr-key span::before{content:'';width:9px;height:9px;border-radius:3px;background:var(--fr-check)}
.fr-lab .fr-learn{display:block;font-weight:650;color:var(--mint);padding:12px 0 0}
.fr-examples{padding-left:clamp(26px,4cqw,48px);border-left:1px solid var(--line)}
.fr-examples h3{font-size:18px}
.fr-hand{display:inline-flex;gap:4px}
.fr-hand i{
  display:grid;place-items:center;align-content:center;min-width:31px;aspect-ratio:.74;
  font:700 17px/1.05 Arial,sans-serif;font-style:normal;background:var(--card);border:1px solid var(--line);
  letter-spacing:-1px;border-radius:6px;box-shadow:0 2px var(--muted);
}
.fr-examples a{
  display:grid;align-items:center;grid-template-columns:1fr auto 1fr;gap:5px 8px;
  padding:10px 0 8px;color:var(--mint);border-bottom:1px solid var(--line);
}
.fr-examples a:hover{background:var(--surface)}
.fr-examples a>span:first-child{font-size:15px;color:var(--copy)}
.fr-examples a>span:nth-child(3){text-align:right;font-weight:600;white-space:nowrap}
.fr-examples a small{grid-column:1/-1;text-align:center}
.fr-examples>small:last-child{margin-top:9px}
.fr-ranking{grid-area:rank}
.fr-ranking,.fr-comparison{padding-top:12px}
.fr-ranking table,.fr-heat{width:100%;table-layout:fixed}
.fr-ranking table{border-collapse:collapse}
.fr-lab :is(td,th){padding:0}
.fr-ranking th{font-weight:600;font-size:14px;text-align:left;padding:13px 8px 4px;color:var(--dim)}
.fr-axis{margin:14px 0 5px;padding:0 8px;color:var(--dim);font-size:13px}
.fr-axis span:nth-child(2)::before{content:'';display:inline-block;width:2px;height:12px;background:var(--fr-rest);margin-right:5px;vertical-align:-1px}
.fr-ranking button{
  display:grid;grid-template-columns:6.4em 1fr 4.5em;align-items:center;gap:10px;text-align:left;
  width:100%;background:none;border:none;padding:6px 8px;border-radius:9px;min-height:47px;
}
.fr-ranking button:hover{background:var(--paper);color:var(--mint)}
.fr-ranking button[aria-pressed=true]{background:var(--pale);font-weight:650;color:var(--mint)}
.fr-track{display:block;position:relative;height:9px;background:var(--line);border-radius:5px}
.fr-track b{display:block;background:color-mix(in srgb,var(--mint) 68%,var(--well));height:100%;border-radius:5px}
button[aria-pressed=true] .fr-track b{background:var(--mint)}
.fr-track i{background:var(--fr-rest);position:absolute;top:-3px;bottom:-3px;width:2px}
.fr-lab button>.fr-track+span{text-align:right;font-family:var(--code);font-size:.96em;white-space:nowrap}
.fr-comparison{grid-area:heat}
.fr-scale{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--dim);margin:14px 0 5px}
.fr-scale span:nth-child(2){flex:auto;display:flex;height:10px;border-radius:4px;overflow:hidden}
.fr-scale i{flex:auto}
.fr-scale span:last-child{margin-left:12px}
.fr-comparison [data-tone="0"]{background:#2a1e14}
.fr-comparison [data-tone="1"]{background:#47311b}
.fr-comparison [data-tone="2"]{background:#684722}
.fr-comparison [data-tone="3"]{background:#845924}
.fr-comparison [data-tone="4"]{background:#b5833c;color:var(--on-accent)}
.fr-comparison [data-tone="5"]{background:#d7a65c;color:var(--on-accent)}
.fr-comparison [data-tone="6"]{background:#f8d48e;color:var(--on-accent)}
.fr-heat{border-spacing:4px;font-size:14px;text-align:center}
.fr-heat th{font-weight:600;color:var(--dim);white-space:nowrap}
.fr-heat th[data-guide]{color:var(--coral)}
.fr-heat button{position:relative;display:block;border:0;width:100%;min-height:36px;border-radius:6px;font-weight:600}
.fr-heat button:disabled{background:var(--well);color:var(--dim);cursor:default}
.fr-heat button:is(:hover:not(:disabled),:focus-visible){outline:2px solid var(--fg);outline-offset:0}
.fr-heat button[aria-pressed=true]{outline:2px solid var(--coral);box-shadow:inset 0 0 0 2px var(--bg);outline-offset:0}
.fr-heat button:not([data-guide],:hover,:focus-visible) span{visibility:hidden}
.fr-heat button[data-rare]::before{content:'';position:absolute;top:2px;right:2px;border-top:8px solid var(--coral);border-left:8px solid transparent}
.fr-comparison output{display:block;margin:9px 0 5px;color:var(--mint);font-weight:650}
.fr-comparison small.fr-rare{color:var(--coral);margin-top:5px}
.fr-more{grid-area:more}
.fr-pattern{grid-area:pattern;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.fr-pattern section:only-child{grid-column:1/-1}
.fr-pattern section{padding:18px 22px;border-radius:14px;background:var(--paper)}
.fr-pattern h3{font-size:17px;color:var(--mint)}
.fr-pattern p{margin-bottom:0}
.fr-lab details{border-bottom:1px solid var(--line);padding-bottom:0}
.fr-lab details[open]{padding-bottom:18px}
.fr-lab summary{cursor:pointer;padding:14px 3px;font-size:16px;font-weight:600;color:var(--fg)}
.fr-lab summary:hover,.fr-lab details[open]>summary{color:var(--mint)}
.fr-lab details p{font-size:15px;color:var(--dim);margin-bottom:0}
.fr-lab details h3{font-size:18px;margin-top:18px}
.fr-lab dl{display:grid;grid-template-columns:1fr auto;gap:5px;margin:0 0 12px}
.fr-lab dd{margin:0;text-align:right;font-family:var(--code)}
@container (max-width:1060px){
  .fr-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .fr-line{grid-column:1/-1;grid-template-columns:inherit}
}
@container (max-width:810px){
  .fr-lab header{padding-top:14px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
  .fr-lab header h2{order:-1;margin:0 0 8px}
  .fr-lab .fr-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"controls" "caption" "overview" "heat" "pattern" "rank" "more";gap:17px}
  .fr-overview,.fr-pattern{grid-template-columns:minmax(0,1fr)}
  .fr-focus{padding-right:0}
  .fr-examples{padding:18px 0 0;margin-top:18px;border-left:0;border-top:1px solid var(--line)}
  .fr-controls{display:flex;flex-wrap:wrap;font-size:14px;gap:7px 9px}
  .fr-line{flex-basis:100%;grid-template-columns:1fr 1fr 1.35fr}
  .fr-controls>.fr-tabs{flex:1 1 auto}
  .fr-tabs button{padding:6px 8px}
  .fr-heat button{min-height:41px}
}
@container (max-width:560px){
  .fr-lab header small span{display:none}
  .fr-line{gap:5px}
  .fr-line select{padding-inline:4px;min-height:44px}
  .fr-controls{gap:6px}
  .fr-tabs button{padding-inline:6px}
  .fr-focus h3{font-size:21px}
  .fr-lab .fr-overview :is(small,.fr-key){font-size:13px}
  .fr-lab .fr-overview small{letter-spacing:0}
  .fr-key{gap:5px 9px}
  .fr-key span{gap:3px}
  .fr-hand i{min-width:28px;font-size:16px}
  .fr-reading{margin:14px 0 10px}
  .fr-reading>span{font-size:14px}
  .fr-lab .fr-caption,.fr-overview p,.fr-examples a,.fr-pattern p{font-size:15px}
  .fr-ranking button{grid-template-columns:5.7em 1fr 4.4em;gap:7px;font-size:15px;padding-inline:5px}
  .fr-pattern section{padding:15px 17px}
  .fr-heat{border-spacing:3px;font-size:clamp(11px,3.9cqw,14px)}
  .fr-heat button{font-size:clamp(11px,3.9cqw,14px);white-space:nowrap;letter-spacing:-.03em}
}
@container (max-width:270px){
  .fr-ranking button{font-size:14px;padding-inline:4px;gap:4px}
  .fr-hand i{min-width:24px;font-size:14px}
  .fr-lab .fr-examples a{font-size:14px;gap:4px}
  .fr-heat{border-spacing:2px}
}
`;
