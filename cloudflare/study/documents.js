import {decisionNote} from './equity-note.js';
import {familyTurnGuideText} from './family-turn-guide.js';
import {approachText} from './approach-text.js';
import {thirdText} from './third.js';
import {jamText} from './jam-text.js';
import {actorChart,lessonEquity} from './equity-lines.js';
import {turnText} from './turn-text.js';
import {turnContext} from './turn-context.js';
import {familyExplorerText} from './family-explorer.js';
import {compareLesson} from './families.js';
import {bountyPath,bountyText} from './knockout-lab.js';
import {solutionsText} from './solutions.js';
import {boardLessonText} from './board-lesson.js';
import {historyText,stageText} from './notation.js';
import {tracks,chapters,library,neighbors,openingTrack} from './catalog.js';
import {directory,listing} from './directory.js';
import {flopText} from './flops.js';
import {bookDepths,bookTitle,ladderPath} from './opening-book.js';
import {pressurePath} from './pressure.js';
import {ladderText} from './ladder.js';
import {payoutText} from './payout-lab.js';
import {rangeText} from './range-text.js';
import {residual} from './residual.js';
import {pairText} from './ranges.js';
import {strategyText,featuredStrategy} from './strategy-panel.js';
import {extraText} from './extra.js';
import {treeText} from './journey.js';
import {experiments} from './experiments.js';
import {familyLessons} from './family-lessons.js';
import {visualText} from './visual-text.js';
import {actionLabel,approximate,matrixCells,strategyRows,frequencyText as pct} from './evidence.js';
import {opposition,paths,reconstructionWarning} from './opposition.js';
import {boardText} from './board.js';
import {handFrequency,initialClass} from './hand-classes.js';
import {lessonExample,lessonSequence} from './learning.js';
import {potText} from './pot-history.js';
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';

const base='https://ai-poker-wizard.app/study';
const source=n=>stageText(n)+' · '+n.depth+'bb · '+historyText(n);
function spot(id,key){
  if(!Object.hasOwn(nodes,id))return null;
  const n=nodes[id];
  const hand=key||initialClass(n);
  if(!Object.hasOwn(n.hands,hand)&&(!n.grid||!matrixCells(n).some(c=>c.name===hand)))return null;
  const rows=strategyRows(n,hand);
  const mix=approximate(n,hand);
  const equity=Object.entries(n.equity);
  const note=decisionNote(id);
  const parts=['# '+source(n)+' · '+hand,
    '依座位排列　'+n.positions.map((s,i)=>s+' '+n.stacks[i]+'bb').join(' / '),
    '底池 '+n.pot+'bb，座位標示的是起始碼量。',
    ...(equity.length?['雙方範圍權益（含平分底池）　'+equity.map(([seat,x])=>seat+' '+pct(x)).join(' / ')]:[]),
    ...(note?[note]:[]),
    '## '+n.actor+' 的行動分配',
    n.actions.map((a,i)=>{
      const r=rows?.[i];
      return '- '+actionLabel(a,n)+'　全範圍 '+pct(a.freq)+'　'+hand+' '+
        (r?pct(r.freq)+'　EV '+r.ev+'　比最佳少 '+(r.loss==null?'—':r.loss.toFixed(4))+' '+n.unit:mix?'約 '+pct(mix[i]):'未收錄');
    }).join('\n'),
    '僅限同節點比較 EV。翻後按實際到達的花色組合加權。未附 EV 的翻前牌按 5 個百分點一格近似。'];
  const history=potText(n);
  if(history)parts.push(history);
  if(n.mode==='PKO')parts.push('起始賞金（解庫 bb）　'+n.positions.map((s,i)=>s+' '+(n.bounties[i]??'—')).join(' / '));
  if(residual(n,hand))parts.push(residual(n,hand));
  if(!n.board&&(rows||mix)){
    let modeled=false;
    for(const target of paths(n)){
      const groups=opposition(target.n,hand);
      if(!groups.length)continue;
      modeled=true;
      const warning=reconstructionWarning(target.n,groups);
      parts.push('## '+historyText(target.n),
        groups.map(g=>'- '+actionLabel(g,target.n)+'　移除底牌前 '+pct(g.baseShare)+'，移除後 '+pct(g.share)+'。'+hand+' 對這段攤牌勝率 '+(g.eq==null?'—':pct(g.eq))+'。較多的牌有 '+g.kept.slice(0,4).map(h=>h.name+' × '+h.w.toFixed(1)).join('、')).join('\n'),
        warning,'[查看回應]('+base+'/spot/'+target.id+'.md)');
    }
    if(modeled)parts.push('組合數含到達權重，未模擬其他人的棄牌效應。攤牌勝率為獨立 eval7 估算，每對不同起手牌取 25 萬次單挑模擬，未計第三家和後續下注。');
  }
  parts.push(rangeText(n,hand));
  const chart=actorChart(id,hand);
  if(chart)parts.push('[對照 '+n.actor+' 的 '+hand+' 與整體範圍勝率]('+base+'/'+chart+'.md)');
  if(n.parent)parts.push('[上一步]('+base+'/spot/'+n.parent+'.md)');
  parts.push('[GTO Wizard 原解]('+n.url+')','[互動頁]('+base+'/spot/'+id+'/'+hand+')');
  return parts.join('\n\n');
}

function article(l){
  const {number,chapter,previous,next,related}=neighbors(l);
  const link=a=>'['+a.title+']('+base+'/lesson/'+a.id+'.md)';
  const parts=['# '+l.title,
    ...(l.topic?['第 '+(chapters.indexOf(chapter)+1)+' 章 '+chapter.name+' ／ 第 '+number+' 課',l.aim]:[]),
    l.tags.join(' · '),l.intro,'## '+l.question,l.feedback];
  for(const {title,paragraphs,chart,boardLesson} of l.sections){
    parts.push('## '+title);
    paragraphs.forEach((p,i)=>{
      parts.push(p);
      if(chart&&i===(chart.after??0)){
        const values=chart.rows.map(([label,x])=>'- '+label+'　'+Number(x.toFixed(5))+chart.unit);
        parts.push('### '+chart.label,values.join('\n'),chart.insight);
      }
    });
    if(boardLesson)parts.push(boardLessonText());
  }
  parts.push('## 換一個條件',l.transfer,l.resolution,'## 帶回實戰',l.rule);
  if(l.family)parts.push(familyTurnGuideText(l,base));
  const turn=turnContext(l);
  if(turn)parts.push('['+turn.label+']('+base+'/'+turn.path+'.md)');
  if(turn?.rangePath)parts.push('['+turn.rangeLabel+']('+base+'/'+turn.rangePath+'.md)');
  if(l.topic==='rfi'||l.openingStudy){
    const {book='multi',seat,hand,depth}=l.openingStudy||{seat:'UTG',hand:l.focus,depth:30};
    const depths=bookDepths(book);
    const path=ladderPath(book,seat,depth,hand);
    parts.push('## '+bookTitle(book)+' · 從 '+depths[0]+'bb 到 '+depths.at(-1)+'bb 的行動分布',ladderText(path.split('/')),
      '[比較 '+seat+' 的 '+hand+' 在各碼量的頻率與 EV]('+base+'/'+path+'.md)');
    if(l.topic==='rfi')parts.push('## 分段閱讀開池策略',openingTrack.list.map(link).join('\n'),
      '### 各席位的資料',nodes[l.nodeIds[0]].positions.slice(0,-1).map(s=>'- ['+s+' 的開池頻率與尺寸]('+base+'/ladder/'+s+'/30/all.md)').join('\n'));
  }
  if(l.jamStudy)parts.push('## 跟棄分界的試算',jamText(l.jamStudy.split('/')).replace(/^#/gm,'##'));
  if(l.approachStudy)parts.push(approachText(l.approachStudy.split('/')).replace(/^#/gm,'##'));
  if(l.thirdStudy)parts.push(thirdText(l.thirdStudy.split('/')).replace(/^#/gm,'##'));
  if(l.squeezeStudy)parts.push('[追蹤 '+l.focus+' 的擠壓策略與可比較的碼量]('+base+'/'+l.squeezeStudy+'.md)');
  if(l.bountyStudy)parts.push('[對照同一決策在 PKO 與一般賽的頻率]('+base+'/'+bountyPath(l.bountyStudy)+'.md)');
  if(l.strategyStudy)parts.push('[同桌對照 '+l.focus+' 的 ChipEV 與決賽桌策略]('+base+'/'+l.strategyStudy+'.md)');
  if(l.source)parts.push('[實戰復盤原文]('+l.source+')');
  if(l.nodeIds){
    parts.push('## 解庫證據','每一行連到完整決策說明。EV 僅限同節點比較。動機為教學推論。');
    const ids=lessonSequence(l);
    const suggest=lessonExample(l,ids.map(id=>nodes[id]));
    for(const id of ids){
      const n=nodes[id];
      const key=suggest(n);
      parts.push('- ['+source(n)+']('+base+'/spot/'+id+(key?'/'+key:'')+'.md)　'+n.actions.map((a,i)=>
        actionLabel(a,n)+' '+pct(a.freq)+(key?'（'+key+' '+pct((n.board?n.hands[key].freq:handFrequency(key,n.hands[key]))[i])+'，EV '+n.hands[key].ev[i]+' '+n.unit+'）':'')).join('、'));
    }
  }
  const m=l.matchup,p=l.pressurePreset;
  if(l.family||l.flopStudy)parts.push('[比較其他對局與牌面的策略]('+base+'/'+compareLesson(l)+'.md)');
  if(l.family)parts.push(flopText(['flop','30','BTN','ip','families',l.family,'bet']));
  const experiment=experiments[l.id];
  if(experiment){
    const {title,controls,result,explain}=experiment;
    const values=controls.map(c=>c[4]);
    parts.push('## 推算練習 · '+title,explain,controls.map(([label,min,max,,v,u])=>label+' '+v+u+'（可調 '+min+'–'+max+'）').join('、'),
      result(...values).replaceAll('<br>','\n').replace(/<[^>]+>/g,''));
  }
  if(m)parts.push(visualText(['report',String(m.depth),m.pot,m.opener,m.defender,m.role,m.family]));
  if(l.spectrum)parts.push(visualText(['equity',...lessonEquity(l)]));
  if(l.rotation){
    const {hero,villain,metric}=l.rotation;
    if(!l.strategyStudy)parts.push('[看 '+l.focus+' 在這桌的行動分配]('+base+'/'+featuredStrategy(l).link+'.md)');
    parts.push(visualText(pressurePath(l.rotation,hero,villain,metric,true).split('/')));
  }
  if(p){
    const t=tables.find(x=>x.track===p.track&&x.remaining===p.remaining);
    parts.push(visualText(['pressure',t.id,String(p.hero),String(p.villain)]));
  }
  if(previous)parts.push('上一篇　'+link(previous));
  if(next)parts.push('下一篇　'+link(next));
  if(related.length)parts.push('進階選讀　'+related.map(link).join('、'));
  parts.push('[互動文章]('+base+'/lesson/'+l.id+')','[學堂索引]('+base+'.md)');
  return parts.join('\n\n');
}

export function studyText(path){
  if(path==='/study'){
    return ['# MTT 學堂','依序學習五章核心課程，再進入進階專題。圖表已轉成文字，移除 .md 可開啟互動版。',
      ...chapters.flatMap((c,i)=>['## 第 '+(i+1)+' 章　'+c.name,c.description,
        c.list.map(l=>neighbors(l).number+'. ['+l.title+']('+base+'/lesson/'+l.id+'.md)　'+l.aim).join('\n')]),
      '## 進階專題',
      ...[...tracks,{name:'翻牌家族',list:familyLessons}].flatMap(t=>['## '+t.name,t.list.map(l=>'- ['+l.title+']('+base+'/lesson/'+l.id+'.md)').join('\n')]),
      '## 依位置、碼量與賽制查資料','[從剩 25% 到泡沫期]('+base+'/approach/near/HJ/250/33/raise/chip.md) · [解庫目錄]('+base+'/solutions.md) · [PKO 賽程對照]('+base+'/bounty/k11969-BTN/all/enter.md) · [翻牌實例對照]('+base+'/compare-flops.md) · [轉牌對照]('+base+'/turns.md)',directory,
      '限賽後研究。非盲位開池採 no limp。ICM 和 PKO 只看翻前，翻後限 ChipEV 單挑。'].join('\n\n');
  }
  const parts=path.slice('/study/'.length).split('/');
  const [kind,key,hand]=parts;
  if(kind==='index'&&parts.length===2)return listing(key);
  if(kind==='turns')return turnText(parts);
  if(kind==='compare-flops')return familyExplorerText(parts);
  if(kind==='approach')return approachText(parts);
  if(kind==='third')return thirdText(parts);
  if(kind==='jam')return jamText(parts);
  if(kind==='bounty')return bountyText(parts);
  if(kind==='solutions')return solutionsText(parts);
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
