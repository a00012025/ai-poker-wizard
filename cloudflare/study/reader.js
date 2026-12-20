import {familyTurnGuide} from './family-turn-guide.js';
import {compareLesson} from './families.js';
import {bountyPath} from './knockout-lab.js';
import {inlineCards,boardText} from './notation.js';
import {boardLesson,boardViews} from './board-lesson.js';
import nodes from './data.js';
import {experiments} from './experiments.js';
import {openingTrack} from './catalog.js';
import {chapters,core,pad} from './curriculum.js';
import {articleLink,icon} from './navigation.js';
import {topicURL} from './browse.js';
import {tableMarkup} from './table.js';
import {openingState,openingMap,depthFigure,exampleRows} from './opening.js';
import {figure} from './figures.js';
import {bookDepths,openingID,stems} from './opening-book.js';
import {packOpening} from './opening-codec.js';
import {classes} from './hand-classes.js';
import {lessonExample,lessonSequence} from './learning.js';
import {lessonEquity} from './equity-lines.js';
import {turnContext} from './turn-context.js';
import {featuredStrategy} from './strategy-panel.js';

function support(id,name){
  return `<details class="support" data-material="${id}"><summary>${icon('labs',18)}${name}${icon('down',18)}</summary><div></div></details>`;
}

function passage(l,opening){
  return l.sections.map(({title,paragraphs,chart,boardLesson:showBoards,openingGrid,depthTrack,followCombo,jamExample},i)=>
    `<section class="passage"><h2>${inlineCards(title)}</h2>
      ${paragraphs.map((p,j)=>`<p>${inlineCards(p)}</p>${chart&&j===(chart.after??0)?figure(l,chart):''}${openingGrid&&j===0?openingMap(opening):''}`).join('')}
      ${followCombo?support('equity',inlineCards('在勝率圖上追蹤 '+boardText(followCombo))):''}
      ${l.approachStudy&&i===0?support('approach','用 13×13 範圍圖追蹤 '+l.focus+' · ChipEV 到泡沫期'):''}
      ${l.squeezeStudy&&i===0?`<a class="back" href="/study/${l.squeezeStudy}">${icon('layers')} <span>拿 ${l.focus} 看擠壓範圍與可選碼量</span> ${icon('next',16)}</a>`:''}
      ${jamExample?support('jam',jamExample):''}
      ${showBoards?boardLesson():''}
      ${depthTrack||l.openingStudy&&i===0?depthFigure(opening):''}
      ${experiments[l.id]&&i===0?'<div class="lab"></div>':''}</section>`
  ).join('');
}

function sidebar(l,{chapter}){
  const items=chapter.list;
  const start=items.length>7?Math.max(0,Math.min(items.length-5,items.indexOf(l)-2)):0;
  const nearby=items.length>7?items.slice(start,start+5):items;
  const parent=l.topic?'#chapter/'+(chapters.indexOf(chapter)+1):l.source?'#advanced':topicURL(chapter);
  const back=`<a href="${parent}" class="back">${icon('order',18)} ${l.topic?'第 '+(chapters.indexOf(chapter)+1)+' 章　':''}${l.source?'進階專題':chapter.name}${!l.source&&items.length>7?' · 共 '+items.length+' 篇':''}</a>`;
  const list=l.source?'':`<ol>${nearby.map((a,i)=>{
    const no=pad(l.topic?core.indexOf(a)+1:start+i+1);
    const text=`<span>${no}</span>${a.title}`;
    return `<li>${l===a?`<span aria-current="page">${text}</span>`:articleLink(a,text,'chapter-link')}</li>`;
  }).join('')}</ol>`;
  return `<div class="chapter-column"><aside class="lesson-nav">${back}${list}</aside></div>`;
}

function onward(l,{previous,next,chapter,related}){
  const back=l.topic?'#chapter/'+(chapters.indexOf(chapter)+1):l.source?'#advanced':topicURL(chapter);
  return `<section class="onward">
    ${next?articleLink(next,`<span><small>${l.topic?'下一課':'下一篇'}</small>${inlineCards(next.title)}</span>${icon('forward',22)}`,'next-read'):
      `<a href="#advanced" class="next-read">${l.topic?'學完基礎，探索進階專題':'回到進階專題'} ${icon('forward',22)}</a>`}
    <div class="return-row">${previous&&!l.source?articleLink(previous,'回到上一'+(l.topic?'課':'篇'),'back'):''}
      <a href="${back}" class="back">${l.topic?'本章目錄':'返回目錄'}</a></div>
    ${related.length?`<details><summary>延伸閱讀</summary>${related.map(a=>articleLink(a,a.title,'see-also')).join('')}</details>`:''}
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
export function readingPage(l,context){
  const {number}=context;
  const order=lessonSequence(l);
  const opening=openingState(l,{nodes,stems});
  const turn=turnContext(l);
  return `<article class="reader">
    ${sidebar(l,context)}
    <div class="reading-column">
      <div class="reading-title">
        <div class="reading-index">${l.topic?'第 '+number+' 課　／　共 '+core.length+' 課':l.source?'歷史復盤':'進階專題'}</div>
        <h1>${inlineCards(l.title)}</h1>
        <p>${inlineCards(l.intro)}</p>
      </div>
      ${order?.length?'<div class="example-table">'+tableMarkup(exampleRows(order.map(id=>nodes[id]),opening),opening?.seats?opening:undefined)+'</div>':''}
      <section class="lead-in"><h2>${inlineCards(l.question)}</h2><p>${inlineCards(l.feedback)}</p></section>
      ${passage(l,opening)}
      <section class="transfer"><h2>${inlineCards(l.transfer)}</h2><p>${inlineCards(l.resolution)}</p></section>
      <section class="takeaway"><h2>帶回牌桌</h2><p>${inlineCards(l.rule)}</p></section>
      ${l.topic==='rfi'?`<details class="depth-reading"><summary>逐段比較開池深度 · ${openingTrack.list.length} 篇延伸閱讀</summary>
        <p>想繼續看同一個問題，可以從自己最常打的碼量讀起。要按基礎課程走，下一課接著看短碼開池。</p>
        ${openingTrack.list.map((a,i)=>articleLink(a,'<span>'+pad(i+1)+'</span><b>'+a.title+'</b>'+icon('next',16),'read-depth')).join('')}</details>`:''}
      ${l.flopStudy?`<a class="back" href="/study/${compareLesson(l)}">${icon('layers')} 延伸比較同一手牌在不同對局的策略 ${icon('next',16)}</a>`:''}
      ${familyTurnGuide(l)}
      ${l.family?`<a class="back" href="/study/${compareLesson(l)}">${icon('layers')} <span>換位置看 ${inlineCards(boardText(l.sections[0].followCombo))} 的打法</span> ${icon('next',16)}</a>`:''}
      ${l.bountyStudy?`<a class="back" href="/study/${bountyPath(l.bountyStudy)}">${icon('wave')} 對照各階段的 PKO 與一般賽範圍 ${icon('next',16)}</a>`:''}
      ${l.strategyStudy?`<a class="back" href="/study/${l.strategyStudy}">${icon('layers')} <span>同桌對照 ${l.focus} 的 ChipEV 與決賽桌策略</span> ${icon('next',16)}</a>`:''}
      ${turn?`<a class="back" href="/study/${turn.path}">${icon('layers')} <span>${inlineCards(turn.label)}</span> ${icon('next',16)}</a>`:''}
      ${turn?.rangePath?`<a class="back" href="/study/${turn.rangePath}">${icon('layers')} <span>${turn.rangeLabel}</span> ${icon('next',16)}</a>`:''}<div class="lesson-origin">
        ${l.source?`<a href="${l.source}" target="_blank" rel="noreferrer">查看 Threads 原文</a>`:
          '資料來自 GTO Wizard。圖表呈現指定解，策略原因是根據數據的推論。'}
      </div>
    </div>
    ${references(l)}
    ${onward(l,context)}
  </article>`;
}

// Keep scenario order and duplicates. The replay reconstructs pots and active
// seats from the history, so no range, EV or opponent equity data is needed.
function replayNode({positions,stacks,actor,depth,board,line,mode,stage,gametype}){
  return {positions,stacks,actor,depth,board,line,mode,stage,gametype};
}

function openingData(l){
  if(!l.openingStudy&&l.topic!=='rfi')return;
  const seats=l.openingStudy?[l.openingStudy.seat]:nodes[l.nodeIds[0]].positions.slice(0,-1);
  const keys=l.openingStudy?[l.openingStudy.hand]:classes;
  const samples={};
  for(const book of ['multi','single'])for(const d of bookDepths(book))for(const seat of seats){
    const id=openingID(book,d,seat),n=nodes[id];
    samples[id]={...replayNode(n),actions:n.actions,pot:n.pot,...packOpening(n,keys)};
  }
  return {nodes:samples,keys,stems};
}

export function readerData(lesson){
  const {id,topic,focus,openingStudy,jamStudy,thirdStudy,approachStudy,rotation,matchup,family}=lesson;
  const nodeIds=lessonSequence(lesson);
  const group=nodeIds?.map(id=>nodes[id]);
  const examples=group?.length?group.map(lessonExample(lesson,group)):undefined;
  const spectrum=lesson.spectrum?lessonEquity(lesson):undefined;
  const pressure=rotation?featuredStrategy(lesson):lesson.pressurePreset;
  return {
    lesson:{id,topic,focus,openingStudy,nodeIds,jamStudy,thirdStudy,approachStudy,examples,spectrum,pressure,final:!!rotation,matchup,family},
    rows:nodeIds?.map(id=>replayNode(nodes[id])),
    opening:openingData(lesson),
    boards:lesson.sections.some(s=>s.boardLesson)?boardViews():undefined,
  };
}
