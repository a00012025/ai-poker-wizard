const issues = [
  ['two-pair','A♦ 6♠ 2♥','BB vs LJ   /   30bb','同樣是兩對，','哪手最想加注？','A6、A2、62s 都中了兩對。面對 LJ 打三分之一池，如果只能選一手 check raise，你會選哪手？'],
  ['back-jam','6· 6·','BTN vs BB   /   25bb','拿 66 推回去，','他得蓋掉多少牌？','我看過他拿 ATo squeeze。如果這個 read 是對的，還需要他有多少組 raise fold，我才推得動？'],
  ['squeeze','5♠ 8♣ 2♣','BB vs SB   /   45bb','K8o 中了頂對，','翻前就打錯了嗎？','原本想研究 Turn 要不要打光，回頭看翻前，卻先碰到一個問題。K5o 換成 K8o，哪個行動賺得更多？'],
  ['short-ace','A· 6·','BTN vs UTG   /   9bb','只剩 9bb，','A6s 就能推了嗎？','我記得這個深度很多 A 小同花都能推。把 open 的人從 UTG 換成 HJ，會差多少？']
];

export function cards(board) {
  const pieces = board.split(' ');
  return pieces.map(([rank,suit], i)=>{
    const j = i-(pieces.length-1)/2;
    const ink = {'·':'#101e2a','♦':'#276abc','♥':'#d44643','♣':'#008470','♠':'#101e2a'}[suit];
    return `<span class="poker" style="--j:${j};--ink:${ink}"><b>${rank}</b><small>${suit}</small><i>${suit}</i></span>`;
  }).join('');
}

function contours() {
  const paths = Array.from({length:48},(_,i)=>{
    const y=340-i*6;
    return `<path d="M-10 ${y} C155 ${y+100-i*3} 180 ${10+i*5} 340 ${220-i*3} S580 ${380-i*10} 740 ${120-i*4}" stroke-opacity="${.12+i*.006}"/>`;
  }).join('');
  return `<svg viewBox="0 0 720 400" preserveAspectRatio="none" class="contours" aria-hidden="true" stroke="currentColor" fill="none">${paths}</svg>`;
}

export function cover(el, index=0) {
  const [id,board,spot,title,question,intro] = issues[index];
  el.innerHTML = `<div class="feature">
    <div class="art">${contours()}<div class="fan" aria-label="${board}">${cards(board)}</div>
      <div class="spot">${spot}</div></div>
    <div class="lead">
      <div class="eyebrow"><span class="signal"></span> 實戰選讀　/　0${index+1}</div>
      <h1>${title}<br><span>${question}</span></h1>
      <p>${intro}</p>
      <div class="flow"><a class="primary" href="#${id}">試打這手牌　→</a>
        <div class="switch"><button aria-label="上一篇選讀">←</button><span>0${index+1} / 0${issues.length}</span><button aria-label="下一篇選讀">→</button></div></div>
    </div>
  </div>`;
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>cover(el,(index+(i?1:-1)+issues.length)%issues.length));
}
