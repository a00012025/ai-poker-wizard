import {turnRoots,turnCompare} from './turn-compare.js';
import {modeLabel,historyText,seatOrder,stageText} from './notation.js';
import {approachCases,approachState,metricName,stageLabel,stepName,tracks} from './approach-model.js';
import {thirdLinks} from './third.js';
import nodes from './data.js';
import tables from './icm.json' with {type:'json'};
import equity from './equity.json' with {type:'json'};
import {checkedReport} from './checked-report.js';
import {flopIndex} from './flop-index.js';
import reports from './matchups.json' with {type:'json'};

const base='https://ai-poker-wizard.app/study/';
const group=n=>n.board?'postflop':n.mode==='ChipEV'?'ChipEV-'+n.depth:
  n.mode==='ICM'?n.gametype.replace('MTTGeneral_ICM8m','ICM-'):n.mode;
const names=new Map([['approach','從 Chip EV 到泡沫期 · 固定牌桌看範圍變化'],['third','翻前三家攻防 · 位置與賽制對照'],['pressure','ICM 和決賽桌 · 逐桌 BF 與 RP'],['equity','權益光譜 · 各街與牌面'],
  ['turns','轉牌對照 · 翻牌行動與轉牌變化'],['flops','單次加注底池對 BB · 13 組翻牌與牌面特徵'],
  ['reports','翻牌報表 · SRP、3bet、4bet'],['postflop','翻牌與轉牌的決策點'],['PKO','賞金賽']]);
for(const n of Object.values(nodes)){
  const key=group(n);
  if(!names.has(key))names.set(key,key.startsWith('ChipEV')?'Chip EV · 行動者 '+n.depth+'bb':(n.gametype.includes('8m200PT')?'':'千人賽 ')+stageText(n));
}
const link=(title,url)=>'['+title+']('+base+url+'.md)';
const line=(title,url)=>'- '+link(title,url);
export const directoryKeys=[...names.keys()].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
export const directory=directoryKeys.map(key=>line(names.get(key),'index/'+key)).join('\n');

function potIndex(){
  const rows=[
    link('按牌面找單次加注底池對 BB 的策略','index/flops'),
    '開池位置列在前面。翻牌由 OOP 先行，IP 的報表只看對手過牌後的決策。'
  ];
  const bySeat=(a,b)=>seatOrder.indexOf(a.opener)-seatOrder.indexOf(b.opener)||
    seatOrder.indexOf(a.defender)-seatOrder.indexOf(b.defender);
  for(const [pot,set] of Object.entries(Object.groupBy(reports,m=>m.pot))){
    rows.push('## '+(pot==='SRP'?'單次加注底池（SRP）':pot+' 底池'));
    for(const [depth,tables] of Object.entries(Object.groupBy(set,m=>m.depth))){
      const lines=[];
      for(const m of tables.sort(bySeat)){
        const choices=[];
        const subset=checkedReport(m,'ip');
        for(const r of ['oop','ip']){
          if(m[r].groups||r==='ip'&&subset){
            choices.push(link(m[r].actor+' '+r.toUpperCase(),['report',depth,pot,m.opener,m.defender,r,'all'].join('/')));
          }
        }
        if(choices.length){
          if(!m.ip.groups&&!subset)choices.push('IP 報表尚未齊全');
          lines.push('- '+m.opener+'×'+m.defender+' '+choices.join(' · '));
        }
        if(subset)lines.push('  IP 只統計 '+m.oop.actor+' 有過牌的 '+subset.groups.all.n+' 類翻牌。');
      }
      if(lines.length)rows.push('### '+depth+'bb',lines.join('\n'));
    }
  }
  return rows;
}

export function listing(key){
  if(!names.has(key))return null;
  const rows=['# '+names.get(key)];
  if(key==='approach'){
    rows.push('先選一張牌桌，再沿著同一條行動線比較不同賽程。例牌優先挑各階段都還在範圍裡、行動組合數變化較大的牌。一手牌的增減不代表整個範圍跟著變。');
    let track;
    for(const path of approachCases()){
      const d=approachState(path.split('/'));
      if(track!==d.track){
        track=d.track;
        rows.push('## '+tracks[track]);
      }
      const ref=d.reference?'對照 '+stepName(d.ref):'此價位只收錄一期';
      const hand=d.hand+' '+metricName(d.metric,d.current.node,d.points);
      rows.push(line([stageLabel(d.step),historyText(d.current.node),hand,ref].join(' · '),path));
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
    for(const [id,s] of Object.entries(equity))rows.push(line([modeLabel(s.mode),s.depth+'bb',historyText(s)].join(' · '),'equity/'+id+'/QQ/80'));
  }else if(key==='turns'){
    rows.push('先行與過牌後的決策各自列出。點進去可固定四張牌比較翻牌路線，或固定完整的翻牌行動換轉牌。');
    for(const id of turnRoots())for(const role of ['oop','ip']){
      const row=turnCompare(id,role).current;
      if(row.id)rows.push(line([row.spot.label,historyText(nodes[row.id])].join(' · '),'turns/'+id+'/'+role+'/line/all'));
    }
  }else if(key==='flops'){
    rows.push(...flopIndex(link));
  }else if(key==='reports'){
    rows.push(...potIndex());
  }else{
    rows.push('座位依序為 UTG、UTG+1、LJ、HJ、CO、BTN、SB、BB。翻後只收錄部分牌型。');
    for(const [id,n] of Object.entries(nodes)){
      if(group(n)!==key)continue;
      rows.push(line([modeLabel(n.mode),n.actor,n.stacks.join('/')+'bb',historyText(n)].filter(Boolean).join(' · '),'spot/'+id));
    }
  }
  return rows.join('\n\n');
}
