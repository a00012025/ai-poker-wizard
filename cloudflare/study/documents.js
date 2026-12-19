import {tracks,library} from './catalog.js';
import {directory,listing} from './directory.js';
import {flopText} from './flops.js';
import {ladderText} from './ladder.js';
import {payoutText} from './payout-lab.js';
import {rangeText} from './range-text.js';
import {residual} from './residual.js';
import {pairText} from './ranges.js';
import {strategyText} from './strategy-panel.js';
import {extraText} from './extra.js';
import {treeText} from './journey.js';
import {experiments} from './experiments.js';
import {familyLessons} from './families.js';
import {visualText} from './visual-text.js';
import {actionName,approximate,matrixCells,strategyRows} from './evidence.js';
import {opposition,paths,reconstructionWarning} from './opposition.js';
import {boardText} from './board.js';
import {focusHand} from './learning.js';
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';

const base='https://ai-poker-wizard.app/study';
const pct=x=>(100*x).toFixed(1)+'%';
const source=n=>n.mode+' · '+n.gametype+' · '+n.actor+' '+n.depth+'bb · '+(n.line.filter(Boolean).join(' / ')||'未開池')+(n.board?' · '+n.board:'');
function spot(id,key){
  if(!Object.hasOwn(nodes,id))return null;
  const n=nodes[id];
  const hand=key||Object.keys(n.hands)[0];
  if(!Object.hasOwn(n.hands,hand)&&(!n.grid||!matrixCells(n).some(c=>c.name===hand)))return null;
  const rows=strategyRows(n,hand);
  const mix=approximate(n,hand);
  const parts=['# '+source(n)+' · '+hand,
    '依座位排列　'+n.positions.map((s,i)=>s+' '+n.stacks[i]+'bb').join(' / '),
    '底池 '+n.pot+'bb。R 指加到多少 bb，RAI 為全下。F 蓋牌，C 跟注或補盲，X 過牌。',
    '## '+n.actor+' 的行動分配',
    n.actions.map((a,i)=>{
      const r=rows?.[i];
      return '- '+a.code+' '+actionName(a)+'　全範圍 '+pct(a.freq)+'　'+hand+' '+
        (r?pct(r.freq)+'　EV '+r.ev+'　比最佳少 '+(r.loss==null?'—':r.loss.toFixed(4))+' '+n.unit:mix?'約 '+pct(mix[i]):'未收錄');
    }).join('\n'),
    '僅限同節點比較 EV。翻後按實際到達的花色組合加權。未附 EV 的翻前牌按 5 個百分點一格近似。'];
  if(n.mode==='PKO')parts.push('起始賞金（解庫 bb）　'+n.positions.map((s,i)=>s+' '+(n.bounties[i]??'—')).join(' / '));
  if(residual(n,hand))parts.push(residual(n,hand));
  if(!n.board&&(rows||mix)){
    let modeled=false;
    for(const target of paths(n)){
      const groups=opposition(target.n,hand);
      if(!groups.length)continue;
      modeled=true;
      const warning=reconstructionWarning(target.n,groups);
      parts.push('## '+n.actor+' '+target.code+' → '+target.n.actor+'（'+target.n.line[0]+'）',
        groups.map(g=>'- '+g.code+'　移除底牌前 '+pct(g.baseShare)+'，移除後 '+pct(g.share)+'。'+hand+' 對這段攤牌勝率 '+(g.eq==null?'—':pct(g.eq))+'。較多的牌有 '+g.kept.slice(0,4).map(h=>h.name+' × '+h.w.toFixed(1)).join('、')).join('\n'),
        warning,'[查看回應]('+base+'/spot/'+target.id+'.md)');
    }
    if(modeled)parts.push('組合數含到達權重，未模擬其他人的棄牌效應。攤牌勝率為獨立 eval7 估算，每對不同起手牌取 25 萬次單挑模擬，未計第三家和後續下注。');
  }
  parts.push(rangeText(n,hand));
  if(n.parent)parts.push('[上一步]('+base+'/spot/'+n.parent+'.md)');
  parts.push('[GTO Wizard 原解]('+n.url+')','[互動頁]('+base+'/spot/'+id+'/'+hand+')');
  return parts.join('\n\n');
}

function article(l){
  const parts=['# '+l.title,l.tags.join(' · '),l.intro,'## '+l.question,
    l.options.map((o,i)=>'- '+o+(i===l.answer?' ✓':'')).join('\n'),l.feedback];
  for(const {title,paragraphs,chart} of l.sections){
    parts.push('## '+title,...paragraphs);
    if(chart)parts.push('### '+chart.label,chart.rows.map(([label,x])=>'- '+label+'　'+Number(x.toFixed(5))+chart.unit).join('\n'));
  }
  parts.push('## 換一個條件',l.transfer,l.resolution,'## 帶回實戰',l.rule);
  if(l.source)parts.push('[實戰復盤原文]('+l.source+')');
  if(l.nodeIds){
    parts.push('## 解庫證據','每一行連到完整決策說明。EV 僅限同節點比較。動機為教學推論。');
    for(const id of l.nodeIds){
      const n=nodes[id];
      const key=focusHand(l,n.hands);
      parts.push('- ['+source(n)+']('+base+'/spot/'+id+(key?'/'+key:'')+'.md)　'+n.actions.map((a,i)=>
        a.code+' '+pct(a.freq)+(key?'（'+key+' '+pct(n.hands[key].freq[i])+'，EV '+n.hands[key].ev[i]+' '+n.unit+'）':'')).join('、'));
    }
  }
  const m=l.matchup,p=l.pressurePreset;
  if(l.family)parts.push(flopText(['flop','30','BTN','ip','families',l.family,'bet']));
  const experiment=experiments[l.id];
  if(experiment){
    const {title,controls,result,explain}=experiment;
    const values=controls.map(c=>c[4]);
    parts.push('## 推算練習 · '+title,explain,controls.map(([label,min,max,,v,u])=>label+' '+v+u+'（可調 '+min+'–'+max+'）').join('、'),
      result(...values).replaceAll('<br>','\n').replace(/<[^>]+>/g,''));
  }
  if(m)parts.push(visualText(['report',String(m.depth),m.pot,m.opener,m.defender,m.role,m.family]));
  if(l.spectrum)parts.push(visualText(['equity',l.spectrum,l.focus||'QQ','80']));
  if(p){
    const t=tables.find(x=>x.track===p.track&&x.remaining===p.remaining);
    parts.push(visualText(['pressure',t.id,String(p.hero),String(p.villain)]));
  }
  parts.push('[互動文章]('+base+'/lesson/'+l.id+')','[學堂索引]('+base+'.md)');
  return parts.join('\n\n');
}

export function studyText(path){
  if(path==='/study'){
    return ['# MTT 學堂','公開、免登入，限賽後研究。文章按主題組成學習路徑。非盲位未開池採 no limp，ICM 與 PKO 只收錄翻前，翻後只看 ChipEV 單挑。圖表數字已轉成文字。每篇都有問題、推導、圖表和證據連結。移除 .md 可開啟互動版。',
      ...[...tracks,{name:'翻牌家族',list:familyLessons}].flatMap(t=>['## '+t.name,t.list.map(l=>'- ['+l.title+']('+base+'/lesson/'+l.id+'.md)').join('\n')]),
      '## 依位置、碼量與賽制查資料',directory].join('\n\n');
  }
  const parts=path.slice('/study/'.length).split('/');
  const [kind,key,hand]=parts;
  if(kind==='index'&&parts.length===2)return listing(key);
  if(kind==='flop')return flopText(parts);
  if(kind==='board')return boardText(parts);
  if(kind==='ladder')return ladderText(parts);
  if(kind==='pair')return pairText(parts);
  if(kind==='extra')return extraText(parts);
  if(kind==='tree')return treeText(parts);
  if(kind==='strategy')return strategyText(parts);
  if(kind==='payout')return payoutText(parts);
  if(kind==='lesson'&&parts.length===2){
    const l=library.find(x=>x.id===key);
    return l?article(l):null;
  }
  if(kind==='spot'&&[2,3].includes(parts.length))return spot(key,hand);
  if(['equity','report','pressure'].includes(kind))return visualText(parts);
  return null;
}
