const icons = {
  copy:'M9 9h11v12H9zM14 5V3H4v12h2',
  forward:'M4 12h15m-6-6 6 6-6 6',next:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  book:'M12 21C9 18 5 18 2 18V4c4 0 7 1 10 3 3-2 6-3 10-3v14c-3 0-7 0-10 3V7',
  layers:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  labs:'M3 20h18M5 16V9m7 7V3m7 13v-5',
  cards:'M4 5h11v16H4zM8 2l12 2-2 15M9 10v6m-3-3h6',
  tree:'M3 3h6v6H3zM15 3h6v6h-6zM9 16h6v6H9zM6 9v3h12V9m-6 3v4',
  target:'M20 12a8 8 0 1 1-8-8m4 8a4 4 0 1 1-4-4m0 4L22 2m-1 4h-3V3',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l4 3',
  order:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  chips:'M20 6a8 3 0 1 1-16 0 8 3 0 1 1 16 0ZM4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  wave:'M2 13h4l3-9 5 16 4-10 2 3h2'
};
export const icon=(name,w=20)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;

const mark=`<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path fill="currentColor" d="M20 1C17 8 2 13 2 24c0 8 10 12 16 5-1 5-3 8-5 9h14c-2-1-4-4-5-9 6 7 16 3 16-5C38 13 23 8 20 1Z"/><path fill="white" d="M10 18q5 0 9 3v8q-4-3-9-3zm20 0q-5 0-9 3v8q4-3 9-3z"/></svg>`;
export const titles={map:'基礎課程',advanced:'進階專題',search:'搜尋課程',tools:'研究工具',about:'資料說明'};
const tabs=['map','advanced','tools'];
const toolGroups={
  '翻前範圍':[
    ['ranges','翻前攻防','比較不同位置的平跟、3bet 和全下範圍','grid'],
    ['depth','碼量變化','看同一手牌從短碼到深碼怎麼打','chips'],
    ['line','行動樹','從一個決策，追到下一家的回應','tree'],
    ['third','翻前三家攻防','固定手牌，比較不同開池位置和賽制下，盲位與開池者怎麼回應','tree'],
    ['jam','全下與跟注','從一手接推的牌，找出讓跟棄難選的組合','target'],
  ],
  '賽事壓力':[
    ['payout','獎金與賞金','對照 ChipEV、ICM 和 PKO 的翻前策略','layers'],
    ['approach','從 25% 到泡沫期','把 ChipEV 和各階段的範圍疊在一起，找出進出最多的牌','grid'],
    ['icm','泡沫期的風險溢價','觀察接近錢圈時誰能對誰施壓','time'],
    ['final','決賽桌','換一組全桌碼量，找出誰能對誰施壓','target'],
    ['bounty','PKO 賽程對照','固定對手和籌碼，找出加上賞金後策略反轉的時候','wave'],
  ],
  '翻後與權益':[
    ['families','翻牌家族','選三張牌，辨認牌面結構','cards'],
    ['compare-flops','翻牌實例對照','固定三張公牌，換位置、碼量或底池，追蹤手牌怎麼打','layers'],
    ['matchups','位置對抗','從單加注底池一路比較到 4bet 底池','grid'],
    ['flops','翻牌報表','按位置和牌面比較下注頻率與尺寸','labs'],
    ['turns','轉牌對照','固定四張牌換翻牌行動，也可以固定行動換一張轉牌','cards'],
    ['equity','權益分布','選一手牌，看它落在兩家範圍的哪一段','wave'],
  ],
  '資料與來源':[
    ['solutions','解庫目錄','依賽制、人數和籌碼找出已有範圍或壓力表的解','order']
  ]
};
export const tools=Object.values(toolGroups).flat();
export function frame(active,main=''){
  return `<a class="skip-link" href="#view">跳至正文</a>
  <header class="top"><div class="wrap">
    <a class="identity" href="/study" data-home>${mark}<b>MTT 學堂</b></a>
    <nav aria-label="學堂導覽">${tabs.map(id=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${titles[id]}</a>`).join('')}</nav>
    <div class="top-actions"><a class="find" aria-label="搜尋課程" href="#search" ${active==='search'?'aria-current="page"':''}>${icon('search',19)}<span>搜尋課程</span></a>
      <button type="button" data-copy-article title="複製內文、圖表數值與來源">${icon('copy',16)}<span aria-live="polite">複製文章</span></button></div>
  </div></header>
  <main id="view" class="wrap" tabindex="-1">${main}</main>
  <footer class="wrap"><a href="/">AI Poker Wizard</a><span>限賽後學習</span><a href="#about">資料說明</a><a href="/privacy">隱私權</a></footer>`;
}
export function toolIndex(){
  const group=(title,list)=>`<section><h2>${title}</h2><div class="tool-rows">${list.map(([id,name,text,art])=>
    `<a href="#${id}">${icon(art,24)}<span><b>${name}</b><small>${text}</small></span>${icon('next',16)}</a>`).join('')}</div></section>`;
  return `<div class="hub"><h1>研究工具</h1>${Object.entries(toolGroups).map(([title,list])=>group(title,list)).join('')}</div>`;
}
export const articleLink=(l,body,cls='lesson')=>`<a class="${cls}" href="/study/lesson/${l.id}" data-read="${l.id}">${body}</a>`;

// Both the article reader and the tools hand off these destinations. An
// obsolete hash must not cause them to reload each other in a loop.
export function readerSection(hash){
  if(!hash||hash==='map'||hash==='path'||hash.startsWith('chapter/'))return 'map';
  if(hash==='advanced'||hash.startsWith('advanced/'))return 'advanced';
  if(['tools','search','about'].includes(hash))return hash;
}

export function enableNavigation(navigate,signal){
  window.addEventListener('hashchange',navigate,{signal});
  window.addEventListener('popstate',navigate,{signal});
  document.getElementById('app').addEventListener('click',event=>{
    if(event.target.closest('a.skip-link')){
      event.preventDefault();
      document.getElementById('view').focus();
    }
  },{signal});
}
