import {rangeText} from './course/range-data.js';
import {rowMarkdown} from './course/range-links.js';
import {lessonVideo} from './video-lesson.js';
import {comparisonText} from './lesson-comparison.js';
import {stageRangeText,stageMatrixText,responseText} from './opening-stages-study.js';
import {toolText,source,base} from './tool-documents.js';
import {familyTurnGuideText} from './family-turn-guide.js';
import {approachText} from './approach-text.js';
import {thirdText} from './third.js';
import {jamText} from './jam-text.js';
import {blindTree} from './blind-trees.js';
import {blindText} from './blind-walk.js';
import {growthText} from './growth-study.js';
import {potText} from './pot-study.js';
import {riverText} from './river-study.js';
import {afterSetup,displayUnit} from './lesson-chart.js';
import {impactText} from './turn-card-display.js';
import {suitMixText} from './suit-mixture.js';
import {denialText} from './denial.js';
import {replyPairText} from './reply-pair-study.js';
import {rangeSwapText} from './range-swap-study.js';
import {openingPairText} from './opening-pair-study.js';
import {jamShiftText} from './jam-shift-study.js';
import {threeWayText} from './three-way.js';
import {buttonPrizeText} from './button-prize.js';
import {openingOverlapText} from './opening-overlap-study.js';
import {lessonStudy} from './lesson-study.js';
import {foldDetails,foldSource} from './fold-window.js';
import {splitDetails} from './split-window.js';
import {boardLessonText} from './board-lesson.js';
import {readingTracks,chapters,articleById,neighbors,nextLabel,unitPosition} from './course/library.js';
import {directory,listing} from './directory.js';
import {firstFlop,flopLink,flopText} from './flops.js';
import {bookDepths,bookTitle,ladderPath,stems} from './opening-book.js';
import {crossText,openingState} from './opening.js';
import {pressurePath,pressureTable} from './pressure.js';
import {ladderText} from './ladder.js';
import {experiments} from './experiments.js';
import {visualText} from './visual-text.js';
import {actionLabel,frequencyText as pct} from './evidence.js';
import {handFrequency} from './hand-classes.js';
import {historyText,boardText} from './notation.js';
import nodes from './data.js';

export function articleText(entry,study=lessonStudy(entry.lesson)){
  const {lesson:l,number,chapter,chapterNumber,previous,next,related}=entry;
  const {turn,compare,bounty,report,controls}=study;
  const link=a=>'['+a.title+']('+base+'/lesson/'+a.id+'.md)';
  const parts=['# '+l.title,
    ...(entry.parent?[
      '相關分析　'+link(entry.parent),
      '[對應段落　'+entry.parent.sections[entry.passage-1].title+']('+base+'/lesson/'+entry.parent.id+'#part-'+entry.passage+')'
    ]:[]),
    ...(chapterNumber?['第 '+chapterNumber+' 章 '+unitPosition(entry)+' ／ 第 '+number+' 課',l.aim]:[]),
    ...(entry.kind==='advanced'?[unitPosition(entry)]:[]),
    l.tags.map(tag=>tag==='冷 4bet'?'冷 4b':tag==='cold 4bet'?'Cold 4b':tag).join(' · '),l.intro,
    ...(l.flopLead?[l.flopLead.hero+' 視角 · '+(l.holding?boardText(l.holding)+' · ':'')+historyText(l.flopLead)]:[]),
    ...(l.question?['## '+l.question,l.feedback]:[])];
  if(l.replayRange)parts.push(rangeText(study.ranges[0],'##'));
  if(l.stageRange)parts.push(stageRangeText(l));
  let rangeIndex=0;
  for(const {title,paragraphs,chart,range,comparison,replyRange,boardLesson,growth,potStudy,riverStudy,openingPair,openingOverlap,jamShift,threeWay,buttonPrize,rangeSwap,replyPair,denial,suitMix,impact} of l.sections){
    parts.push('## '+title);
    paragraphs.forEach((p,i)=>{
      parts.push(p);
      if(comparison&&i===comparison.after)parts.push(comparisonText(comparison));
      if(range&&i===(range.after??0))parts.push(rangeText(study.ranges[rangeIndex++]));
      if(replyRange&&i===replyRange.after)parts.push(responseText(study.stageRange.reply));
      if(chart&&i===(chart.after??0)){
        const details=chart.folds?foldDetails(chart.folds):[];
        const values=chart.rows.map(([label,x],k)=>'- '+rowMarkdown(label+(chart.rowUnit??''),chart.links?.[k])+'　'+Number(x.toFixed(5))+displayUnit(chart.unit)+(details[k]??''));
        parts.push('### '+chart.label,chart.splits?splitDetails(chart.splits):values.join('\n'),chart.insight);
      }
      if(openingPair&&i===afterSetup(paragraphs))parts.push(openingPairText(openingPair,base));
      if(openingOverlap&&i===afterSetup(paragraphs))parts.push(openingOverlapText(openingOverlap));
      if(jamShift&&i===afterSetup(paragraphs))parts.push(jamShiftText(jamShift));
      if(threeWay&&i===afterSetup(paragraphs))parts.push(threeWayText(threeWay));
      if(buttonPrize&&i===afterSetup(paragraphs))parts.push(buttonPrizeText(buttonPrize));
      if(rangeSwap&&i===afterSetup(paragraphs))parts.push(rangeSwapText(rangeSwap));
      if(impact&&i===afterSetup(paragraphs))parts.push(impactText(impact));
      if(suitMix&&i===afterSetup(paragraphs))parts.push(suitMixText(suitMix));
      if(denial&&i===afterSetup(paragraphs))parts.push(denialText(denial));
      if(replyPair&&i===afterSetup(paragraphs))parts.push(replyPairText(replyPair));
    });
    if(growth)parts.push(growthText(growth));
    if(potStudy)parts.push(potText(potStudy));
    if(riverStudy)parts.push(riverText(riverStudy));
    if(boardLesson)parts.push(boardLessonText(boardLesson));
  }
  if(l.transfer)parts.push(...(l.stageRange?['## '+l.transfer]:['## 換一個條件',l.transfer]),l.resolution);
  parts.push('## 帶回實戰',l.rule);
  const video=lessonVideo(l.sourceId??l.id);
  if(video)parts.push(video.text);
  if((l.sourceId??l.id)==='core-bvb-preflop')parts.push(blindText(blindTree(),base));
  if(l.family)parts.push(familyTurnGuideText(l,base));
  if(turn)parts.push('['+turn.label+']('+base+'/'+turn.path+'.md)');
  if(turn?.rangePath)parts.push('['+turn.rangeLabel+']('+base+'/'+turn.rangePath+'.md)');
  if((l.sourceId??l.id)==='core-rfi'||l.openingStudy){
    const {book='multi',seat,hand,depth}=l.openingStudy||{seat:'UTG',hand:l.focus,depth:30};
    const depths=bookDepths(book);
    const path=ladderPath(book,seat,depth,hand);
    parts.push('## '+bookTitle(book)+' · 從 '+depths[0]+'bb 到 '+depths.at(-1)+'bb 的行動分布',ladderText(path.split('/')),
      '[比較 '+seat+' 的 '+hand+' 在各碼量的頻率與 EV]('+base+'/'+path+'.md)');
    if((l.sourceId??l.id)==='core-rfi')parts.push(crossText(openingState(l,{nodes,stems})),
      '### 各席位的資料',nodes[l.nodeIds[0]].positions.slice(0,-1).map(s=>'- ['+s+' 的開池頻率與尺寸]('+base+'/ladder/'+s+'/30/all.md)').join('\n'));
  }
  if(l.jamStudy)parts.push('## 跟棄分界的試算',jamText(l.jamStudy.split('/')).replace(/^#/gm,'##'));
  if(l.exploreStages)parts.push('['+l.exploreStages.label+']('+base+'/'+l.exploreStages.path+'.md)');
  if(l.approachStudy)parts.push(l.stageRange?'[比較完整開池策略]('+base+'/'+l.approachStudy+'.md)':
    approachText(l.approachStudy.split('/')).replace(/^#/gm,'##'));
  if(l.thirdStudy)parts.push(thirdText(l.thirdStudy.split('/')).replace(/^#/gm,'##'));
  if(bounty)parts.push('[對照同一決策在 PKO 與一般賽的頻率]('+base+'/'+bounty+'.md)');
  if(l.squeezeStudy)parts.push('[追蹤 '+l.focus+' 的擠壓策略與可比較的碼量]('+base+'/'+l.squeezeStudy+'.md)');
  if(l.strategyStudy)parts.push('[同桌對照 '+l.focus+' 的 Chip EV 與決賽桌策略]('+base+'/'+l.strategyStudy+'.md)');
  if(l.source)parts.push('[實戰復盤原文]('+l.source+')');
  const note=foldSource(l);
  if(note)parts.push(note);
  if(l.nodeIds){
    parts.push('## 解庫證據');
    if(study.stageRange)parts.push(stageMatrixText(study.stageRange));
    if(study.stageRange?.reply)parts.push(stageMatrixText(study.stageRange.reply));
    parts.push('每一行連到完整決策說明。EV 僅限同節點比較。動機為教學推論。');
    for(const [i,id] of controls.nodeIds.entries()){
      const n=nodes[id];
      const key=controls.examples[i];
      const ref='- ['+source(n)+']('+base+'/spot/'+id+(key?'/'+key:'')+'.md)';
      if(study.stageRange){
        parts.push(ref);
        continue;
      }
      parts.push(ref+'　'+n.actions.map((a,j)=>
        actionLabel(a,n)+' '+pct(a.freq)+(key?'（'+key+' '+pct((n.board?n.hands[key].freq:handFrequency(key,n.hands[key]))[j])+'，EV '+n.hands[key].ev[j]+' '+n.unit+'）':'')).join('、'));
    }
  }
  const p=l.pressurePreset;
  if(compare)parts.push('[比較其他對局與牌面的策略]('+base+'/'+compare+'.md)');
  if(l.family)parts.push(flopText(['flop','30','BTN','ip','families',l.family,'bet'],{embedded:true}));
  const experiment=experiments[l.sourceId??l.id];
  if(experiment){
    const {title,controls:inputs,result,explain}=experiment;
    const values=inputs.map(c=>c[4]);
    parts.push('## 推算練習 · '+title,explain,inputs.map(([label,min,max,,v,u])=>label+' '+v+u+'（可調 '+min+'–'+max+'）').join('、'),
      result(...values).replaceAll('<br>','\n').replace(/<[^>]+>/g,''));
  }
  if(report)parts.push(visualText(report.split('/')));
  if(controls.spectrum)parts.push(visualText(['equity',...controls.spectrum]));
  if(l.rotation){
    const {hero,villain,metric}=l.rotation;
    if(!l.strategyStudy)parts.push('[看 '+l.focus+' 在這桌的行動分配]('+base+'/'+controls.pressure.link+'.md)');
    parts.push(visualText(pressurePath(l.rotation,hero,villain,metric,true).split('/')));
  }
  if(p){
    const t=pressureTable(p);
    if(t)parts.push(visualText(pressurePath(t,p.hero,p.villain,p.pressureMetric,controls.final).split('/')));
  }
  if(previous)parts.push('上一篇　'+link(previous));
  if(next)parts.push(nextLabel(entry)+'　'+link(next));
  if(related.length)parts.push('## 進階選讀',related.map(({lesson,via})=>'- '+via+'　'+link(lesson)).join('\n'));
  if(l.id==='core-ip-blinds')parts.push('[依十三種翻牌結構學習]('+base+'#advanced/boards)');
  if(entry.primer)parts.push('主課　'+link(entry.primer));
  if(entry.cases?.length)parts.push('## 相關牌例',entry.cases.map(l=>'- '+link(l)).join('\n'));
  parts.push('[互動文章]('+base+'/lesson/'+l.id+')','[學堂索引]('+base+'.md)');
  return parts.join('\n\n');
}

function unitText(unit){
  const [l]=unit.list;
  return ['### '+unit.name,neighbors(l).number+'. ['+l.title+']('+base+'/lesson/'+l.id+'.md)　'+l.aim];
}

export function studyText(path){
  if(path==='/study'){
    return ['# MTT 學堂','依序學習 '+chapters.length+' 章核心課程，再進入進階專題。各課末尾的「進階選讀」可以比較其他手牌或情境。圖表已轉成文字，移除 .md 可開啟互動版。',
      '想比較翻牌策略，可以從 '+flopLink(firstFlop,'30bb BTN 對 BB 的同花面')+' 開始，固定牌面換碼量或開池位置。',
      ...chapters.flatMap((c,i)=>['## 第 '+(i+1)+' 章　'+c.name,c.description,
        ...c.units.flatMap(unitText)]),
      '## 進階專題',
      ...readingTracks.flatMap(t=>['## '+t.name,t.list.map(l=>'- ['+l.title+']('+base+'/lesson/'+l.id+'.md)').join('\n')]),
      '## 依位置、碼量與賽制查資料','[從剩 25% 到泡沫期]('+base+'/approach/near/HJ/250/33/raise/chip.md) · [解庫目錄]('+base+'/solutions.md) · [PKO 賽程對照]('+base+'/bounty/k11969-BTN/all/enter.md) · [翻牌實例對照]('+base+'/compare-flops.md) · [轉牌對照]('+base+'/turns.md)',directory,
      '限賽後研究。非盲位開池採 no limp。ICM 和 PKO 只看翻前，翻後限 Chip EV 單挑。'].join('\n\n');
  }
  if(path.startsWith('/study/lesson/')){
    const key=path.slice(14);
    const entry=articleById.get(key);
    return entry?articleText(entry):null;
  }
  if(path.startsWith('/study/index/'))return listing(path.slice('/study/index/'.length));
  return toolText(path);
}
