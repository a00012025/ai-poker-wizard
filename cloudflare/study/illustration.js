// The opening example is A♠️9🔷. Draw the cards and chip edges as warm black-gold print artwork.
const spade='M0 -44C-8 -31 -40 -14 -40 6C-40 27 -16 35 -4 17Q-5 33 -17 40H17Q5 33 4 17C16 35 40 27 40 6C40 -14 8 -31 0 -44Z';
const diamond='M0 -13L9 0L0 13L-9 0Z';
const pip=(x,y)=>`<path d="${diamond}" transform="translate(${x} ${y})" fill="#9a6427"/>`;
function face(rank){
  const ace=rank==='A',color=ace?'#1d1510':'#9a6427';
  const index=`<text x="17" y="30" fill="${color}" text-anchor="middle" font-family="Georgia,serif" font-size="29" font-weight="bold">${rank}</text>
    <path fill="${color}" d="${ace?spade:diamond}" transform="translate(17 43) scale(${ace?.205:.78})"/>`;
  return `<rect width="151" height="212" y="4" rx="11" fill="#7c5c39" stroke="#b98f54"/>
    <rect width="151" height="212" rx="11" fill="url(#porcelain)" stroke="#d9ae6e" stroke-width="1.5"/>
    ${index}<g transform="translate(151 212) rotate(180)">${index}</g>
    ${ace?`<g transform="translate(75 106)">
      <path d="${spade}" fill="#1d1510"/>
      <path d="${spade}" fill="url(#engrave)" stroke="#f6e7cb" stroke-width="1" transform="scale(.83)"/>
      <path d="${diamond}" fill="#f6e7cb" transform="scale(.68)"/>
    </g>`:[43,108].map(x=>[38,83,128,173].map(y=>pip(x,y)).join('')).join('')+pip(75.5,106)}`;
}
function chips(x,y,count,red=false){
  const [face,edge,rim,ink]=red?['#a6383a','#5a191b','#e59882','#521417']:['#3a2c20','#1b130d','#e8be7a','#221810'];
  const stripes=Array.from({length:8},(_,i)=>`<path d="M-7 -44H7L6 -30H-6Z" transform="rotate(${45*i})" fill="#f5e7cf"/>`).join('');
  return `<g transform="translate(${x} ${y})"><ellipse cx="6" cy="8" rx="50" ry="21" fill="#000" opacity=".42"/>
    ${Array.from({length:count},(_,i)=>`<g transform="translate(0 -${i*10})">
      <path d="M-45 0v9a45 18 0 0 0 90 0V0Z" fill="${edge}" stroke="${edge}" stroke-width="1.4"/>
      <path d="M-44 1v10l3 5V6M-33 12v10l9 3V15M-6 17v10H6V17M24 15v10l9-3V12M41 6v10l3-5V1" fill="#f1dfbf"/>
      <ellipse rx="45" ry="18" fill="${face}" stroke="${ink}" stroke-width="1.4"/>
    </g>`).join('')}
    <g transform="translate(0 -${(count-1)*10}) scale(1 .4)">${stripes}
      <circle r="31" fill="${face}" stroke="${rim}" stroke-width="3"/>
      <circle r="24" fill="none" stroke="#f5e4c6" stroke-dasharray="3 4"/>
      <path d="${spade}" fill="#f8ecd4" transform="scale(.36)"/>
    </g></g>`;
}
export function illustration(){
  return `<svg viewBox="0 0 520 304" class="opening-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="engrave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V4" stroke="#f6e7cb" stroke-width="1.2"/></pattern>
      <pattern id="card-grid" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#9c7344"/></pattern>
      <linearGradient id="porcelain" x2=".9" y2="1"><stop stop-color="#fff8eb"/><stop offset="1" stop-color="#eedec1"/></linearGradient>
    </defs>
    <ellipse cx="251" cy="162" rx="242" ry="120" fill="url(#card-grid)" opacity=".42"/>
    <g transform="rotate(-15 256 151)" stroke="#a87d48" fill="none">
      <ellipse cx="256" cy="151" rx="253" ry="92" stroke-dasharray="4 5"/>
      <ellipse cx="256" cy="151" rx="222" ry="111"/>
      <g fill="#e8be7a" stroke="#2d1e12" stroke-width="3.5">
        <circle cx="34" cy="151" r="6"/><circle cx="504" cy="133" r="6"/><circle cx="408" cy="232" r="7"/>
      </g>
    </g>
    <g transform="translate(207 137) rotate(-14)">
      <rect x="-71" y="-96" width="154" height="216" rx="12" fill="#000" opacity=".45"/>
      <g transform="translate(-75 -106)">${face('A')}</g>
    </g>
    <g transform="translate(311 157) rotate(12)">
      <rect x="-70" y="-97" width="154" height="216" rx="12" fill="#000" opacity=".38"/>
      <g transform="translate(-75 -106)">${face('9')}</g>
    </g>
    ${chips(116,230,4)}${chips(175,251,2,true)}
    <g stroke="#e8be7a" stroke-width="1.8" opacity=".85"><path d="M78 76h14m-7 -7v14M432 147h20m-10 -10v20M372 25h12m-6 -6v12"/></g>
  </svg>`;
}
