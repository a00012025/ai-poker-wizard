// Original card illustration. Keep the two corner indices clear as the hand fans out.
const ace = (suit, color, x, angle) => `
  <g transform="translate(${x} 387) rotate(${angle})">
    <g class="${suit}">
      <rect x="-88" y="-118" width="176" height="236" rx="16" fill="var(--ink)" transform="translate(3 7)"/>
      <rect x="-88" y="-118" width="176" height="236" rx="16" fill="ivory"/>
      <g fill="${color}" stroke="none">
        ${[0,180].map(turn => `<g transform="rotate(${turn}) translate(-64 -80)">
          <text text-anchor="middle" font-family="Georgia,serif" font-size="34" font-weight="bold">A</text>
          <use href="#${suit}" transform="translate(0 16) scale(.27)"/>
        </g>`).join('')}
        <use href="#${suit}" transform="scale(1.15)"/>
      </g>
    </g>
  </g>`;

export const wizard = `
<svg class="wizard" viewBox="0 0 580 575" role="img" aria-label="星帽巫師亮出黑桃 A 和紅心 A">
  <defs>
    <path id="heart" d="M0 38C-7 26-44 8-44-14A23 23 0 0 1 0-24A23 23 0 0 1 44-14C44 8 7 26 0 38"/>
    <path id="spade" d="M0-45C12-27 43-12 43 8C43 29 19 35 5 20Q6 34 19 42H-19Q-6 34-5 20C-19 35-43 29-43 8C-43-12-12-27 0-45"/>
    <path id="spark" d="M0-29Q3-3 22 0Q3 3 0 29Q-3 3-22 0Q-3-3 0-29"/>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#241950"/></pattern>
  </defs>
  <ellipse cx="295" cy="538" rx="155" ry="13" fill="#201937" opacity=".14"/>
  <g stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="var(--ink)">
    <g fill="#ffcc36" stroke-width="3">
      <use href="#spark" x="95" y="123" class="glint"/>
      <use href="#spark" x="518" y="204"/>
      <use href="#spark" x="39" y="448"/>
      <use href="#spark" x="539" y="454" class="glint"/>
    </g>
    <path d="M134 88l-12-22m35 17-2-31M48 322l-24-2m25-17-16-9m482 58 26-10m-22 29 19 2" fill="none"/>
    <path d="M188 162Q122 232 130 345L87 459Q179 500 311 505Q419 500 494 450L431 330Q440 212 368 151Z"/>
    <g transform="rotate(-9 280 212)" fill="#ffda46" stroke="none">
      <ellipse cx="236" cy="218" rx="14" ry="21"/>
      <ellipse cx="314" cy="218" rx="14" ry="21"/>
    </g>
    <g class="hat" fill="var(--purple)">
      <path d="M78 240C43 189 326 97 443 111C521 119 460 159 389 175Q239 181 154 243Q94 266 78 240Z" fill="#49309b"/>
      <path d="M78 240Q43 203 167 160C207 18 293 35 408 25Q358 61 356 109C461 97 493 120 469 143C371 118 189 189 78 240Z"/>
      <path d="M79 239Q120 196 196 177L166 160Q49 207 79 239M405 27Q305 66 306 131L356 110Q352 73 405 27" fill="url(#dots)" stroke="none"/>
      <path d="M166 160Q183 165 213 152M356 109l-24 5M214 101Q242 65 295 61" fill="none"/>
      <path d="M186 112Q259 126 355 79L356 109Q240 166 168 157Z" fill="#ffcc36"/>
      <use href="#spade" transform="translate(271 125) rotate(-14) scale(.55)" fill="var(--ink)"/>
      <use href="#spark" transform="translate(413 52) rotate(14) scale(.72)" fill="#ffcc36"/>
    </g>
    ${ace("spade","var(--ink)",211,-17)}
    ${ace("heart","#f43e32",353,13)}
    <g transform="translate(0 56)" fill="var(--purple)">
      <path id="mitt" d="M112 309C58 300 47 365 104 386C137 399 157 377 140 359C163 358 162 332 142 329C164 314 138 287 112 309Z"/>
      <path id="fold" d="M142 329l-15 1m13 29-14-5" fill="none"/>
      <g transform="translate(573 -28) scale(-1 1)"><use href="#mitt"/><use href="#fold"/></g>
    </g>
  </g>
</svg>`;
