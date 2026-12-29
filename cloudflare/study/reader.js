import {rangeFigure} from './course/range-view.js';
import {share} from './share.js';
import {lessonVideo} from './video-lesson.js';
import {stageRangeFigure} from './opening-stages.js';
import {comparisonFigure} from './lesson-comparison.js';
import {growthData} from './growth-study.js';
import {growthFigure} from './growth-display.js';
import {potData} from './pot-study.js';
import {potLesson} from './pot-display.js';
import {riverData} from './river-study.js';
import {riverLesson} from './river-display.js';
import {afterSetup} from './lesson-chart.js';
import {impactFigure} from './turn-card-display.js';
import {suitMixFigure} from './suit-mixture.js';
import {denialFigure} from './denial.js';
import {replyPairFigure} from './reply-pair-study.js';
import {rangeSwapFigure} from './range-swap-study.js';
import {openingPairData} from './opening-pair-study.js';
import {openingPairFigure} from './opening-pair-display.js';
import {jamShiftData} from './jam-shift-study.js';
import {jamShiftFigure} from './jam-shift-display.js';
import {threeWayFigure} from './three-way.js';
import {buttonPrizeFigure} from './button-prize.js';
import {openingOverlapData} from './opening-overlap-study.js';
import {openingOverlapFigure} from './opening-overlap-display.js';
import {familyTurnGuide} from './family-turn-guide.js';
import {inlineCards,boardText} from './notation.js';
import {boardLesson,boardViews} from './board-lesson.js';
import nodes from './data.js';
import {experiments} from './experiments.js';
import {neighbors,nextLabel,unitPosition} from './course/library.js';
import {pad} from './content/core/index.js';
import {articleLink,icon} from './navigation.js';
import {tableMarkup} from './table.js';
import {openingState,openingMap,depthFigure,exampleRows} from './opening.js';
import {figure} from './figures.js';
import {foldSource} from './fold-window.js';
import {bookDepths,openingID,stems} from './opening-book.js';
import {packOpening} from './opening-codec.js';
import {classes} from './hand-classes.js';
import {blindTree} from './blind-trees.js';
import {blindWalk} from './blind-walk.js';
import {lessonStudy} from './lesson-study.js';

function support(id,name){
  return `<details class="support" data-material="${id}"><summary>${icon('labs',18)}${name}${icon('down',18)}</summary><div></div></details>`;
}

function passage(l,opening,{stageRange,ranges}){
  let rangeIndex=0;
  return l.sections.map(({title,paragraphs,chart,range,comparison,replyRange,growth,potStudy,riverStudy,openingPair,openingOverlap,jamShift,threeWay,buttonPrize,rangeSwap,replyPair,denial,suitMix,impact,boardLesson:showBoards,openingGrid,depthTrack,followCombo,jamExample},i)=>
    `<section class="passage" id="part-${i+1}"><h2>${inlineCards(title)}</h2>
      ${paragraphs.map((p,j)=>`<p>${inlineCards(p)}</p>`+
        (chart&&j===(chart.after??0)?figure(l,chart):'')+
        (comparison&&j===comparison.after?comparisonFigure(comparison):'')+
        (range&&j===(range.after??0)?rangeFigure(ranges[rangeIndex++]):'')+
        (replyRange&&j===replyRange.after?stageRangeFigure(stageRange.reply):'')+
        (openingPair&&j===afterSetup(paragraphs)?openingPairFigure(openingPairData(openingPair)):'')+
        (openingOverlap&&j===afterSetup(paragraphs)?openingOverlapFigure(openingOverlapData(openingOverlap)):'')+
        (jamShift&&j===afterSetup(paragraphs)?jamShiftFigure(jamShiftData(jamShift)):'')+
        (threeWay&&j===afterSetup(paragraphs)?threeWayFigure(threeWay,i):'')+
        (buttonPrize&&j===afterSetup(paragraphs)?buttonPrizeFigure(buttonPrize,i):'')+
        (rangeSwap&&j===afterSetup(paragraphs)?rangeSwapFigure(rangeSwap,i):'')+
        (impact&&j===afterSetup(paragraphs)?impactFigure(impact,i):'')+
        (suitMix&&j===afterSetup(paragraphs)?suitMixFigure(suitMix,i):'')+
        (denial&&j===afterSetup(paragraphs)?denialFigure(denial,i):'')+
        (replyPair&&j===afterSetup(paragraphs)?replyPairFigure(replyPair,i):'')+
        (openingGrid&&j===0?openingMap(opening):'')).join('')}
      ${followCombo?support('equity',inlineCards('在勝率圖上追蹤 '+boardText(followCombo))):''}
      ${(l.sourceId??l.id)==='core-bvb-preflop'&&i===2?blindWalk(blindTree()):''}
      ${l.approachStudy&&!l.stageRange&&i===0?support('approach','用 13×13 範圍圖逐階段比較 '+l.focus):''}
      ${l.squeezeStudy&&i===0?`<a class="back" href="/study/${l.squeezeStudy}">${icon('layers')} <span>拿 ${l.focus} 看擠壓範圍與可選碼量</span> ${icon('next',16)}</a>`:''}
      ${jamExample?support('jam',jamExample):''}
      ${growth?growthFigure(growthData(growth)):''}
      ${potStudy?potLesson(potData(potStudy)):''}
      ${riverStudy?riverLesson(riverData(riverStudy)):''}
      ${showBoards?boardLesson(showBoards):''}
      ${depthTrack||l.openingStudy&&i===0?depthFigure(opening):''}
      ${experiments[l.sourceId??l.id]&&i===0?'<div class="lab"></div>':''}</section>`
  ).join('');
}

function sidebar(l,context){
  const {chapter,chapterNumber,kind,number=1,back='#advanced',parent}=context;
  if(parent)return sidebar(parent,neighbors(parent));
  const items=chapter.list;
  const index=items.indexOf(l);
  const start=items.length>7?Math.max(0,Math.min(items.length-5,index-2)):0;
  const nearby=items.length>7?items.slice(start,start+5):items;
  const history=kind==='history';
  const link=`<a href="${back}" class="back">${icon('order',18)} ${chapterNumber?'第 '+chapterNumber+' 章　':''}${chapter.name}${kind==='advanced'&&items.length>7?' · 共 '+items.length+' 篇':''}</a>`;
  const list=history?'':`<ol>${nearby.map((a,i)=>{
    const no=pad(number-index+start+i);
    const text=`<span>${no}</span>${a.title}`;
    return `<li>${l===a?`<span aria-current="page">${text}</span>`:articleLink(a,text,'chapter-link')}</li>`;
  }).join('')}</ol>`;
  return `<div class="chapter-column"><aside class="lesson-nav">${link}${list}</aside></div>`;
}

function relatedLinks(entry){
  const {related,lesson}=entry;
  const track=entry.unit?.track;
  const more=track&&entry.unit.extensions.length>related.length?
    `<a class="back" href="#advanced/${track}">閱讀本單元全部 ${entry.unit.extensions.length} 篇專題 ${icon('next',16)}</a>`:'';
  return related.length?`<nav class="related-reading" aria-label="進階選讀">
      <h2>進階選讀</h2>
      ${related.map(({lesson,via})=>articleLink(lesson,
        `<small>${inlineCards(via)}</small><span>${inlineCards(lesson.title)}</span>${icon('next',16)}`,'see-also')).join('')}
      ${lesson.id==='core-ip-blinds'?'<a class="back" href="#advanced/boards">依十三種翻牌結構學習 '+icon('next',16)+'</a>':''}
      ${more}
    </nav>`:'';
}

function onward(entry){
  const {previous,next,kind,back='#advanced',parent,primer,cases=[]}=entry;
  if(parent)return `<section class="onward">
    <a class="case-section" href="/study/lesson/${parent.id}#part-${entry.passage}">回到對應段落 · ${inlineCards(parent.sections[entry.passage-1].title)} ${icon('forward',17)}</a>
    ${articleLink(parent,
    `<span><small>回到主題文章</small>${inlineCards(parent.title)}</span>${icon('forward',22)}`,'next-read')}
    ${relatedLinks(entry)}</section>`;
  const required=kind==='core';
  return `<section class="onward">
    ${next?articleLink(next,`<span><small>${nextLabel(entry)}</small>${inlineCards(next.title)}</span>${icon('forward',22)}`,'next-read'):
      `<a href="#advanced" class="next-read">${required?'學完基礎，探索進階專題':'回到進階專題'} ${icon('forward',22)}</a>`}
    <div class="return-row">${previous&&kind!=='history'?articleLink(previous,'回到上一'+(required?'課':'篇'),'back'):''}
      <a href="${back}" class="back">${required?'單元目錄':'返回目錄'}</a>
      ${primer?articleLink(primer,'回到主課','back'):''}</div>
    ${relatedLinks(entry)}
    ${cases.length?`<details class="case-index"><summary>查詢相關牌例 <span>${cases.length}</span> ${icon('down',17)}</summary>
      ${cases.map(l=>articleLink(l,`<span>${inlineCards(l.title)}</span>${icon('next',16)}`,'case-row')).join('')}
    </details>`:''}
  </section>`;
}

function references(l){
  const tools=[];
  if(l.jamStudy&&!l.sections.some(s=>s.jamExample))tools.push(['jam','調整全下牌，看看哪些組合在影響跟注']);
  if(l.thirdStudy)tools.push(['third','拿 '+l.focus+'，換位置或賽制看三家怎麼打']);
  if(l.nodeIds)tools.push(['hands','逐手比較範圍與 EV']);
  if(l.spectrum&&!l.sections.some(s=>s.followCombo))tools.push(['equity','看不同花色的權益分布']);
  if(l.matchup||l.family)tools.push(['report','對照完整翻牌報表']);
  if(l.rotation)tools.push(['pressure','比較同桌的獎金壓力與各位置策略']);
  else if(l.pressurePreset)tools.push(['pressure','比較各位置的獎金壓力']);
  if(!tools.length)return '';
  return `<section id="data">${tools.map(([id,name])=>support(id,name)).join('')}</section>`;
}
export function readingPage(l,context=neighbors(l),study=lessonStudy(l)){
  const {number,kind}=context;
  const {turn,compare,bounty,stageRange,controls:{nodeIds:order}}=study;
  const opening=openingState(l,{nodes,stems});
  return `<article class="reader">
    ${sidebar(l,context)}
    <div class="reading-column">
      ${share('lesson/'+l.id)}
      <div class="reading-title">
        <div class="reading-index">${kind==='core'?`第 ${number} 課<span class="unit-position">${unitPosition(context)}</span>`:kind==='history'?'歷史復盤':kind==='case'?'牌例　'+articleLink(context.parent,inlineCards(context.parent.title),'case-back'):unitPosition(context)}</div>
        <h1>${inlineCards(l.title)}</h1>
        <p>${inlineCards(l.intro)}</p>
      </div>
      ${!stageRange&&!l.hideReplay&&order?.length?'<div class="example-table">'+tableMarkup(exampleRows(order.map(id=>nodes[id]),opening,l.flopLead,l.holding),opening?.seats?opening:undefined)+'</div>':''}
      ${l.replayRange?rangeFigure(study.ranges[0]):''}
      ${l.question?`<section class="lead-in"><h2>${inlineCards(l.question)}</h2><p>${inlineCards(l.feedback)}</p></section>`:''}
      ${stageRange?stageRangeFigure(stageRange):''}
      ${passage(l,opening,study)}
      ${l.transfer?`<section class="transfer"><h2>${inlineCards(l.transfer)}</h2><p>${inlineCards(l.resolution)}</p></section>`:''}
      <section class="takeaway"><h2>帶回牌桌</h2><p>${inlineCards(l.rule)}</p></section>
      ${lessonVideo(l.sourceId??l.id)?.html??''}
      ${l.flopStudy?`<a class="back" href="/study/${compare}">${icon('layers')} 延伸比較同一手牌在不同對局的策略 ${icon('next',16)}</a>`:''}
      ${l.exploreStages?`<a class="back" href="/study/${l.exploreStages.path}">${icon('layers')} <span>${l.exploreStages.label}</span> ${icon('next',16)}</a>`:''}
      ${familyTurnGuide(l)}
      ${l.family?`<a class="back" href="/study/${compare}">${icon('layers')} <span>換位置看 ${inlineCards(l.sections[0].followCombo?boardText(l.sections[0].followCombo):l.focus??'這手牌')} 的打法</span> ${icon('next',16)}</a>`:''}
      ${bounty?`<a class="back" href="/study/${bounty}">${icon('wave')} 對照各階段的 PKO 與一般賽範圍 ${icon('next',16)}</a>`:''}
      ${l.strategyStudy?`<a class="back" href="/study/${l.strategyStudy}">${icon('layers')} <span>同桌對照 ${l.focus} 的 Chip EV 與決賽桌策略</span> ${icon('next',16)}</a>`:''}
      ${turn?`<a class="back" href="/study/${turn.path}">${icon('layers')} <span>${inlineCards(turn.label)}</span> ${icon('next',16)}</a>`:''}
      ${turn?.rangePath?`<a class="back" href="/study/${turn.rangePath}">${icon('layers')} <span>${turn.rangeLabel}</span> ${icon('next',16)}</a>`:''}<div class="lesson-origin">
        ${l.source?`<a href="${l.source}" target="_blank" rel="noreferrer">查看 Threads 原文</a>`:
          foldSource(l)??'資料來自 GTO Wizard。圖表呈現指定解，策略原因是根據數據的推論。'}
      </div>
    </div>
    ${stageRange?'':references(l)}
    ${onward(context)}
  </article>`;
}

// Keep scenario order and duplicates. The replay reconstructs pots and active
// seats from the history, so no range, EV or opponent equity data is needed.
function replayNode({positions,stacks,actor,depth,board,line,mode,stage,gametype}){
  return {positions,stacks,actor,depth,board,line,mode,stage,gametype};
}

function openingData(l){
  if(!l.openingStudy&&(l.sourceId??l.id)!=='core-rfi')return;
  const seats=l.openingStudy?[l.openingStudy.seat]:nodes[l.nodeIds[0]].positions.slice(0,-1);
  const keys=l.openingStudy?[l.openingStudy.hand]:classes;
  const samples={};
  for(const book of ['multi','single'])for(const d of bookDepths(book))for(const seat of seats){
    const id=openingID(book,d,seat),n=nodes[id];
    samples[id]={...replayNode(n),actions:n.actions,pot:n.pot,...packOpening(n,keys)};
  }
  return {nodes:samples,keys,stems};
}

export function readerData(lesson,{controls,stageRange,ranges}=lessonStudy(lesson)){
  const growth=lesson.sections.filter(s=>s.growth).map(s=>growthData(s.growth));
  const pots=lesson.sections.filter(s=>s.potStudy).map(s=>potData(s.potStudy));
  const rivers=lesson.sections.filter(s=>s.riverStudy).map(s=>riverData(s.riverStudy));
  const openingPairs=lesson.sections.filter(s=>s.openingPair&&s.paragraphs.length).map(s=>openingPairData(s.openingPair).reader);
  const jamShifts=lesson.sections.filter(s=>s.jamShift&&s.paragraphs.length).map(s=>jamShiftData(s.jamShift).reader);
  const openingOverlaps=lesson.sections.filter(s=>s.openingOverlap&&s.paragraphs.length).map(s=>openingOverlapData(s.openingOverlap).reader);
  const comparison=lesson.sections.find(s=>s.boardLesson)?.boardLesson;
  return {
    lesson:controls,
    lead:lesson.flopLead,
    rows:stageRange||lesson.hideReplay?undefined:controls.nodeIds?.map(id=>replayNode(nodes[id])),
    stageRange,
    ranges:ranges.length?ranges:undefined,
    opening:openingData(lesson),
    blind:(lesson.sourceId??lesson.id)==='core-bvb-preflop'?blindTree():undefined,
    growth:growth.length?growth:undefined,
    pots:pots.length?pots:undefined,
    rivers:rivers.length?rivers:undefined,
    openingPairs:openingPairs.length?openingPairs:undefined,
    jamShifts:jamShifts.length?jamShifts:undefined,
    openingOverlaps:openingOverlaps.length?openingOverlaps:undefined,
    boards:comparison?boardViews(comparison):undefined,
  };
}
