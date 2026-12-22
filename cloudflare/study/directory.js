import {turnRoots,turnCompare} from './turn-compare.js';
import {historyText,stageText} from './notation.js';
import {approachCases,approachState,stageLabel,tracks} from './approach-model.js';
import {thirdLinks} from './third.js';
import nodes from './data.js';
import tables from './icm.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import {checkedReport} from './checked-report.js';
import reports from './matchups.json' with {type:'json'};

const base='https://ai-poker-wizard.app/study/';
const group=n=>n.board?'postflop':n.mode==='ChipEV'?'ChipEV-'+n.depth:
  n.mode==='ICM'?n.gametype.replace('MTTGeneral_ICM8m','ICM-'):n.mode;
const names=new Map([['approach','從 ChipEV 到泡沫期 · 固定牌桌看範圍變化'],['third','翻前三家攻防 · 位置與賽制對照'],['pressure','ICM 和決賽桌 · 逐桌 BF 與 RP'],['equity','權益光譜 · 各街與牌面'],
  ['turns','轉牌對照 · 翻牌行動與轉牌變化'],['reports','翻牌報表 · SRP、3bet、4bet'],['postflop','翻牌與轉牌的決策點'],['PKO','賞金賽']]);
for(const n of Object.values(nodes)){
  const key=group(n);
  if(!names.has(key))names.set(key,key.startsWith('ChipEV')?'ChipEV · 行動者 '+n.depth+'bb':(n.gametype.includes('8m200PT')?'':'千人賽 ')+stageText(n));
}
const line=(title,url)=>'- ['+title+']('+base+url+'.md)';
export const directory=[...names].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([key,label])=>line(label,'index/'+key)).join('\n');

export function listing(key){
  if(!names.has(key))return null;
  const rows=['# '+names.get(key)];
  if(key==='approach'){
    for(const path of approachCases()){
      const d=approachState(path.split('/'));
      rows.push(line([tracks[d.track],stageLabel(d.step),historyText(d.current.node)].join(' · '),path));
    }
  }else if(key==='third'){
    for(const {path,id} of thirdLinks()){
      const n=nodes[id];
      const depth=n.stacks.every(s=>s===n.stacks[0])?n.stacks[0]:n.stacks.join('/');
      rows.push(line([stageText(n),depth+'bb',historyText(n)].join(' · '),path));
    }
  }else if(key==='pressure'){
    rows.push('連結預選 BTN 對 BB，內含所有座位的雙向矩陣。');
    for(const t of tables)rows.push(line(t.field+' 人賽 · 剩 '+t.remaining+' 人 · '+t.stacks.join('/')+'bb','pressure/'+t.id+'/5/7'));
  }else if(key==='equity'){
    rows.push('打開圖表可更換手牌及勝率門檻。');
    for(const [id,s] of Object.entries(equity))rows.push(line([s.mode,s.depth+'bb',historyText(s)].join(' · '),'equity/'+id+'/QQ/80'));
  }else if(key==='turns'){
    rows.push('先行與過牌後的決策各自列出。點進去可固定四張牌比較翻牌路線，或固定完整的翻牌行動換轉牌。');
    for(const id of turnRoots())for(const role of ['oop','ip']){
      const row=turnCompare(id,role).current;
      if(row.id)rows.push(line([row.spot.label,historyText(nodes[row.id])].join(' · '),'turns/'+id+'/'+role+'/line/all'));
    }
  }else if(key==='reports'){
    rows.push('無位置的一方先行，有位置的一方只看對手過牌後的決策。');
    for(const m of reports)for(const r of ['oop','ip']){
      const subset=checkedReport(m,r);
      if(m[r].groups||subset)rows.push(line([m.depth+'bb',m.pot,m.opener,m.defender,r.toUpperCase(),m[r].actor,
        subset?'有過牌的 '+subset.groups.all.n+' 類翻牌':''].filter(Boolean).join(' · '),['report',m.depth,m.pot,m.opener,m.defender,r,'all'].join('/')));
    }
  }else{
    rows.push('座位依序為 UTG、UTG+1、LJ、HJ、CO、BTN、SB、BB。翻後只收錄部分牌型。');
    for(const [id,n] of Object.entries(nodes)){
      if(group(n)!==key)continue;
      rows.push(line([n.mode,n.actor,n.stacks.join('/')+'bb',historyText(n)].filter(Boolean).join(' · '),'spot/'+id));
    }
  }
  return rows.join('\n\n');
}
