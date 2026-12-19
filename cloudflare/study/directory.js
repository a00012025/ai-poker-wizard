import nodes from './data.js';
import tables from './icm.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import reports from './matchups.json' with {type:'json'};

const base='https://ai-poker-wizard.app/study/';
const group=n=>n.board?'postflop':n.mode==='ChipEV'?'ChipEV-'+n.depth:
  n.mode==='ICM'?n.gametype.replace('MTTGeneral_ICM8m','ICM-'):n.mode;
const names=new Map([['pressure','ICM 和決賽桌 · 逐桌 BF 與 RP'],['equity','權益光譜 · 各街與牌面'],
  ['reports','翻牌報表 · SRP、3bet、4bet'],['postflop','翻牌與轉牌的決策點'],['PKO','賞金賽']]);
for(const n of Object.values(nodes)){
  const key=group(n);
  if(!names.has(key))names.set(key,key.startsWith('ChipEV')?'ChipEV · 行動者 '+n.depth+'bb':key);
}
const line=(title,url)=>'- ['+title+']('+base+url+'.md)';
export const directory=[...names].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([key,label])=>line(label,'index/'+key)).join('\n');

export function listing(key){
  if(!names.has(key))return null;
  const rows=['# '+names.get(key)];
  if(key==='pressure'){
    rows.push('連結預選 BTN 對 BB，內含所有座位的雙向矩陣。網址最後兩碼可換成不同座位索引。UTG 為 0，BB 為 7。');
    for(const t of tables)rows.push(line(t.field+' 人賽 · 剩 '+t.remaining+' 人 · '+t.stacks.join('/')+'bb','pressure/'+t.id+'/5/7'));
  }else if(key==='equity'){
    rows.push('網址最後兩項可更換手牌（如 A5s）及勝率門檻（0 到 100 的整數）。');
    for(const [id,s] of Object.entries(equity))rows.push(line([s.mode,s.depth+'bb',s.board,...s.line.filter(Boolean)].join(' · '),'equity/'+id+'/QQ/80'));
  }else if(key==='reports'){
    rows.push('OOP 先行，IP 面對過牌。最後一項 all 可改為 trips、pairHigh、pairLow、mono、run、gap1、gap2、broad、aceDry、aceWet、king、jack 或 small。');
    for(const m of reports)for(const r of ['oop','ip']){
      if(m[r].groups)rows.push(line([m.depth+'bb',m.pot,m.opener,m.defender,r,m[r].actor].join(' · '),['report',m.depth,m.pot,m.opener,m.defender,r,'all'].join('/')));
    }
  }else{
    rows.push('座位依序為 UTG、UTG+1、LJ、HJ、CO、BTN、SB、BB。翻前可在 .md 前加 /66、/A5s 或 /AKo 等手牌名稱。翻後只收錄部分牌型。');
    for(const [id,n] of Object.entries(nodes)){
      if(group(n)!==key)continue;
      rows.push(line([n.mode,n.actor,n.stacks.join('/')+'bb',...n.line.filter(Boolean),n.board].filter(Boolean).join(' · '),'spot/'+id));
    }
  }
  return rows.join('\n\n');
}
