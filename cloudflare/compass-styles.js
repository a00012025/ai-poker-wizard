export const compassStyles=`
.compass[hidden]{display:none}
.compass:not([hidden]){
  position:fixed;z-index:20;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);
  display:grid;grid-template-columns:repeat(6,1fr);gap:0;width:min(92vw,480px);padding:6px;
  border:1px solid #a17542;border-radius:40px;color:#ffebce;background:linear-gradient(#341e12eb,#0c0705fa);
  backdrop-filter:blur(16px);box-shadow:0 10px 38px #000b,inset 0 1px #f4ba6922;
}
.compass a{position:relative;text-align:center;font:700 clamp(13px,3.6vw,15px)/42px var(--display);border-radius:40px;white-space:nowrap}
.compass a:hover{color:#ffc271;text-decoration:none}
.compass a[aria-current]{text-decoration:none;color:#200e02}
.compass::before,.compass::after{content:"";position:absolute}
.compass::before{
  border-radius:40px;inset:6px auto 6px 6px;width:calc((100% - 12px) / 6);
  background:linear-gradient(120deg,#ff9837,#ffe6a5,#f29b41);transform:translateX(calc(100% * var(--index)));box-shadow:0 0 17px #ff810850;
}
.compass::after{left:7%;width:86%;bottom:0;height:2px;transform-origin:left;transform:scaleX(var(--read));background:linear-gradient(90deg,#de4d05,#ffdb8e);box-shadow:0 0 7px #ff982d}
.compass.compact:not(:hover,:focus-within){width:min(89vw,390px);padding-block:3px}
.home footer{padding-bottom:100px}
.home :focus-visible{scroll-margin-block:85px}
.story img[role=button],#install img[role=button]{cursor:zoom-in}
#install img[src="/pairing.webp"]{width:min(100%,260px);height:auto;border:1px solid var(--line);border-radius:14px;display:block;margin:18px auto}
.preview{padding:0;border:1px solid #d29e61;border-radius:16px;background:#110b08;overflow:visible}
.preview::backdrop{background:#070402e8;backdrop-filter:blur(10px)}
.preview img{display:block;max-width:92vw;max-height:82dvh;border-radius:16px;cursor:zoom-out}
.preview button{position:absolute;right:0;bottom:calc(100% + 6px);border-radius:50%;border:1px solid var(--line);color:var(--gold);font:26px/1 Arial;background:#251507;cursor:pointer;width:40px;height:40px}
body:has(.preview[open]){overflow:hidden}
@media(prefers-reduced-motion:no-preference){
  html.sail{scroll-behavior:smooth}
  .compass{transition:width .36s,padding .36s}
  .compass::before{transition:transform .38s cubic-bezier(.2,.8,.25,1)}
  .compass a{transition:color .25s}
  .preview[open]{animation:inspect-photo .25s ease-out}
  @keyframes inspect-photo{from{opacity:0;transform:scale(.88)}}
}
`;
