export const tableStyle=`
.replay{container:replay/inline-size;padding:clamp(12px,2vw,22px);background:var(--paper);border:1px solid var(--line);border-radius:16px;margin:22px auto;max-width:740px}
.replay-head,.replay-head label,.playback{display:flex;align-items:center;gap:10px;min-width:0}
.replay-head{justify-content:space-between;margin-bottom:16px}
.replay-head label{font-size:14px;white-space:nowrap;font-weight:600}
.replay-head select{display:block;width:100%;max-width:100%;padding:9px 10px;color:var(--fg);font-weight:500;font-size:15px;text-overflow:ellipsis}
.table-note{color:var(--dim);font-size:14px;white-space:nowrap}
.table-scene{width:100%;max-width:610px;margin:auto;position:relative;height:clamp(230px,49cqi,294px);isolation:isolate}
.cloth{position:absolute;inset:10% 8%;border-radius:125px;background:radial-gradient(ellipse at 55% 20%,#216876,#15455c 90%);box-shadow:0 0 0 5px #173451,0 0 0 7px #acc1d6,0 10px 13px #19366020;display:grid;justify-items:center;align-content:center;color:white}
.cloth:before{content:"";position:absolute;inset:10px;border-radius:inherit;border:1px solid #e4ffff55}
.pot-size{font-size:clamp(13px,3cqi,16px);font-weight:650;color:#fcfefe;font-variant-numeric:tabular-nums}
.community{display:flex;gap:4px}
.community:not(:empty){margin-bottom:9px}
.community b{background:white;border-radius:5px;padding:8px 5px;line-height:1.3;font-size:clamp(13px,3.2cqi,19px);box-shadow:0 2px 0 #b6c3d2}
.community b:nth-child(4){margin-left:5px}
.place{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;width:clamp(62px,16cqi,96px);background:#fff;line-height:1.5;padding:6px 2px;border:1px solid #bbcbe2;border-radius:11px;box-shadow:0 3px 6px #0d254218}
.place b{font:700 clamp(13px,3.4cqi,16px)/1.35 var(--text)}
.place span{font-size:clamp(12px,3.1cqi,14px);font-weight:600;color:var(--move);font-variant-numeric:tabular-nums}
.out{background:#e4eaf3;box-shadow:none;color:#546682;border-color:#ced9eb}
.out span{color:#53657f}
.acting{box-shadow:0 0 0 2px white,0 0 0 5px var(--mint);border-color:transparent}
.acting b{color:var(--mint)}
.place i{position:absolute;top:var(--cy,calc(100% + 6px));left:var(--cx,calc(50% - 8px));width:16px;height:16px;border-radius:50%;background:var(--move);border:2px dashed white;box-shadow:0 0 0 1px white,0 2px 4px #0d213e55}
.p0,.p1,.p2{top:13%}
.p4,.p5,.p6{top:87%;--cy:-23px}
.p0,.p6{left:21%}.p1,.p5{left:50%}.p2,.p4{left:79%}
.p3,.p7{top:50%;--cy:calc(50% - 8px)}
.p3{right:0;transform:translate(0,-50%);--cx:-23px}
.p7{left:0;transform:translate(0,-50%);--cx:calc(100% + 6px)}
.table-line{font-size:15px;color:var(--fg);margin:16px 0 0;line-height:1.8;text-wrap:pretty;font-weight:500}
.playback{margin-top:12px}
.playback[hidden]{display:none}
.playback input{flex:1;width:100%;margin:0;cursor:pointer;min-height:38px}
.playback button{display:grid;place-items:center;min-width:40px;min-height:40px;color:var(--mint);border-color:var(--line);font-weight:600}
.playback button:first-child{font-size:14px;padding:6px 12px}
.playback button[data-step="-1"] svg{transform:rotate(180deg)}
.playback button:hover:not(:disabled){border-color:var(--mint)}
.playback button:disabled{color:#8b99b1}
@container replay (max-width:480px){
  .replay-head:has(select){display:block}
  .replay-head label{display:block;white-space:normal}
  .replay-head select{margin-top:5px;font-size:16px}
  .replay-head:has(select) .table-note{display:none}
  .place{width:clamp(64px,22cqi,82px)}
  .place span{font-size:12px;letter-spacing:-.035em}
  .place i{height:12px;width:12px}
  .p3 i,.p7 i{--cy:calc(100% + 4px);left:calc(50% - 6px)}
  .playback{gap:6px}
  .community{gap:2px}
  .community b{padding:7px 3px}
  .community b:nth-child(4){margin-left:2px}
  .table-line{font-size:14px}
}
@container replay (max-width:300px){
  .community b{font-size:12px;padding-inline:2px}
  .place span{font-size:11px}
  .p0,.p6{left:17%}.p2,.p4{left:83%}
}
.place .seat{position:absolute;inset:0;background:none;border:0;border-radius:10px;touch-action:manipulation}
.place .seat:hover{outline:2px solid var(--mint);outline-offset:1px}
.place:has(.seat):not(.acting){border:1px solid #7092d1}
.pocket{display:flex;gap:4px;margin-bottom:10px}
.pocket b{background:white;width:clamp(30px,9cqi,48px);height:clamp(40px,12cqi,60px);display:grid;place-items:center;font:700 clamp(17px,4.5cqi,25px) Georgia,serif;border-radius:5px;box-shadow:0 3px 0 #cfd6e3}
.pocket b:first-child{transform:rotate(-6deg)}
.pocket b:last-child{transform:rotate(5deg)}
@media(prefers-reduced-motion:no-preference){
  .place i.moving{animation:pot-entry .32s ease-out}
  .dealt{animation:deal .3s ease-out}
}
@keyframes pot-entry{from{opacity:.3;transform:scale(.65) translateY(-8px)}}
@keyframes deal{from{opacity:.1;transform:translateY(-10px) rotate(-6deg)}}
`;
