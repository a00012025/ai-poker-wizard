export const portalStyles=`
.guide summary{display:flex;align-items:center;gap:14px;padding:19px 0;color:var(--gold);font-size:clamp(18px,1.8vw,25px);list-style:none}
.guide summary::-webkit-details-marker{display:none}
.guide summary::after{content:"+";margin-left:auto;color:var(--link);font:26px Georgia,serif}
.guide summary:hover,.guide details[open] summary{color:var(--link)}
.guide details[open] summary::after{transform:rotate(135deg)}
:is(#install,#mcp) details{counter-increment:step}
:is(#install,#mcp) summary::before{content:counter(step,decimal-leading-zero);font:700 .78em var(--display);color:var(--link)}
#start summary span{display:grid;place-items:center;flex:none;width:clamp(38px,4vw,56px);aspect-ratio:1;border:1px solid #94572b;color:var(--gold);background:radial-gradient(#693112,#180d07)}
#start summary svg{width:80%;stroke:currentColor;stroke-width:1.3;fill:none;stroke-linejoin:round;stroke-linecap:round}
#start [open] summary span{border-radius:50%;border-color:#ffcc8a;background:radial-gradient(#9d460d,#391804);box-shadow:inset 0 0 6px #ffecc344,0 0 21px #eb510338}
#start [open] summary svg{filter:drop-shadow(0 0 4px #ffa43f)}
#start details{border:1px solid var(--line);padding:0 5%;margin:0 0 10px;border-radius:3px}
#start details[open]{border-color:#bf7947;background:linear-gradient(110deg,#48240e,#170b06);border-radius:24px 3px;box-shadow:inset 3px 0 #ec9848}
#start details div{padding-bottom:22px}
#start details p{padding-bottom:10px}
#start details a{font-weight:700}
.assistant{display:grid;grid-template-columns:1fr 1fr;position:relative}
.assistant input{position:absolute;opacity:0;pointer-events:none}
.assistant label{cursor:pointer;text-align:center;z-index:1;font-weight:700;padding:8px;border:1px solid var(--line)}
.assistant input:focus-visible+label{outline:2px solid white;outline-offset:2px}
.assistant input:checked+label{color:var(--ink)}
.assistant::before{content:"";position:absolute;width:50%;height:calc(1.8em + 18px);background:linear-gradient(125deg,#ffac62,var(--gold))}
@supports not selector(:has(input)){.assistant::before{display:none}.assistant input:checked+label{background:var(--gold)}}
.assistant:has(#claude:checked)::before{transform:translateX(100%)}
.assistant p{grid-column:1/-1;padding-top:18px}
#gpt:checked~p:last-child,#claude:checked~p:first-of-type{display:none}
#mcp button{cursor:pointer;border:1px solid #96643c;color:var(--gold);background:#2b170b;padding:8px 12px;font:inherit;font-size:15px;font-weight:700;margin:4px 8px 4px 0;border-radius:3px}
#mcp button:hover{color:var(--ink);background:var(--gold)}
#mcp dd code{margin-right:10px}
#mcp [role=status]{color:var(--link);font-size:14px}
#mcp details:last-child a{display:block;margin:14px 0}
@media(prefers-reduced-motion:no-preference){
  #start [open] summary svg{animation:trace .75s ease-out}
  @keyframes trace{from{stroke-dasharray:0 140;transform:scale(.77)}to{stroke-dasharray:140 140}}
  .assistant::before,.guide summary::after{transition:transform .32s cubic-bezier(.2,.8,.2,1)}
  .guide details::details-content{overflow:clip;interpolate-size:allow-keywords;block-size:0;transition:block-size .36s ease,content-visibility .36s allow-discrete}
  .guide details[open]::details-content{block-size:auto}
  .assistant p,#mcp [role=status]:not(:empty){animation:unseal .3s ease-out}
  @keyframes unseal{from{opacity:0;transform:translateY(8px)}}
}
`;
