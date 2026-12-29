import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById as evidence,seriesByKey as sourceGroups} from './study/catalog.js';
import {articleById,core,readingTracks,sourceOwners,chapters,seriesByKey,aliases,routeByKey} from './study/course/library.js';
import {chapterLinksByPath} from './study/course-map.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';

test('每個原網址只能歸入一個完整判斷，舊牌例保留所有決策和雙向導覽',()=>{
  assert.equal(sourceOwners.size,evidence.size);
  const owned=new Set();
  for(const [id,e] of evidence){
    const lesson=articleById.get(id);
    const parent=articleById.get(sourceOwners.get(id));
    assert.ok(parent?.lesson.guide,id+' has no course owner');
    if(parent===lesson)continue;
    assert.equal(lesson.kind,'case',id);
    assert.equal(lesson.parent.id,parent.lesson.id);
    assert.ok(parent.cases.includes(lesson.lesson));
    assert.deepEqual(lesson.lesson.nodeIds,e.lesson.nodeIds,id);
    for(const n of lesson.lesson.nodeIds??[])owned.add(n);
  }
  assert.ok(owned.size>0);
  for(const a of articleById.values())if(a.kind==='case')assert.equal(a.next,undefined);
});

test('主課走完七章，進階閱讀只在同一課題間前進，舊系列書籤仍可抵達',()=>{
  assert.equal(chapters.length,7);
  assert.equal(core.length,39);
  assert.deepEqual(core,chapters.flatMap(c=>c.units.map(u=>u.list[0])));
  for(const path of [core,...readingTracks.map(t=>t.list)]){
    for(const [i,l] of path.entries()){
      const e=articleById.get(l.id);
      assert.ok(l.guide,l.id);
      assert.equal(e.previous?.id,path[i-1]?.id,l.id);
      assert.equal(e.next?.id,path[i+1]?.id,l.id);
      assert.ok(e.related.every(a=>articleById.get(a.lesson.id)?.kind==='advanced'));
    }
  }
  for(const id of Object.values(chapterLinksByPath))assert.ok(articleById.has(id),id);
  for(const key of sourceGroups.keys())assert.ok(seriesByKey.has(aliases[key])||routeByKey.has(aliases[key]),key);
  assert.equal(seriesByKey.get('boards').list.length,13);
});

test('所有主課和專題的圖都能在正文及複製版找到，初始牌不與牌面衝突',()=>{
  for(const e of articleById.values()){
    const l=e.lesson;
    if(!l.guide)continue;
    const id=l.id;
    assert.ok(l.sections.length>=3,id);
    const study=lessonStudy(l);
    const data=readerData(l,study);
    const page=readingPage(l,e,study),doc=articleText(e,study);
    assert.equal(page.match(/data-decision-range/g)?.length??0,study.ranges.length,id);
    if(!l.stageRange)assert.ok(!page.includes('class="transfer"'),id);
    const start=nodes[data.lesson.nodeIds?.[0]];
    if(l.holding&&start?.board){
      for(const card of l.holding.match(/../g))assert.ok(!start.board.includes(card),id+' '+card);
    }
    for(const s of l.sections){
      for(const c of [s.chart,s.comparison,s.range].filter(Boolean)){
        assert.ok((c.after??0)>=0&&(c.after??0)<s.paragraphs.length,id+' missing figure '+c.label);
        assert.ok(doc.includes(c.label),id+' Markdown lost '+c.label);
      }
    }
    for(const range of study.ranges){
      for(const s of range.spots){
        assert.ok(nodes[s.id],id);
        assert.ok(doc.includes('/spot/'+s.id+'.md'),id);
        if(s.players)for(const p of s.players){
          assert.ok(Math.abs(p.bands.reduce((n,v)=>n+v,0)-1)<1e-6,id+' '+s.id);
        }
      }
    }
    assert.doesNotMatch(doc.replace(/\]\(https?:\/\/[^\s)]+\)/g,']'),/## undefined|NaN%|Infinity%|F-F-(?:F|R\d)|第一個說話|可開可不開/,id);
  }
});

test('沿用首篇網址的專題也能查回原有的價格、圖表及逐手資料，牌例只回到所屬文章',()=>{
  for(const [id,source] of evidence){
    const owner=articleById.get(sourceOwners.get(id));
    if(!owner||owner.lesson.id!==id||['history','edges'].includes(source.chapter.route)||source.kind==='history'||source.lesson.stageRange)continue;
    const proof=owner.cases.find(c=>c.id==='case-'+id);
    assert.ok(proof,id);
    assert.deepEqual(proof.nodeIds,source.lesson.nodeIds,id);
    assert.equal(proof.example,true);
    for(const [i,s] of source.lesson.sections.entries()){
      assert.equal(proof.sections[i].chart,s.chart,id+' '+i);
    }
    const entry=articleById.get(proof.id);
    assert.equal(entry.parent,owner.lesson,id);
    assert.equal(entry.next,undefined,id);
    assert.equal(entry.previous,undefined,id);
  }
});

test('同一張翻牌跨街閱讀，從哪一街進入都能在網頁與複製版找到另一篇',()=>{
  const a='blind-flop-ace',b='blind-turn-king-nine';
  for(const [from,to] of [[a,b],[b,a]]){
    const entry=articleById.get(from);
    assert.ok(entry.related.some(e=>e.lesson.id===to));
    const study=lessonStudy(entry.lesson);
    assert.ok(readingPage(entry.lesson,entry,study).includes(`href="/study/lesson/${to}"`));
    assert.ok(articleText(entry,study).includes(`/study/lesson/${to}.md)`));
  }
});

test('LJ 的 66，網頁及 Markdown 都要區分起始碼量與每手 EV 差距',()=>{
  const e=articleById.get('six-crossing');
  const rendered=readingPage(e.lesson,e);
  const md=articleText(e);
  assert.ok(rendered.includes('<span>12bb</span>'));
  assert.match(md,/12bb　0\.013bb/);
  assert.match(md,/20bb　-0\.084bb/);
});

test('相同翻牌能接到不同打法時，短標籤能區別兩條路徑',()=>{
  for(const [id,entry] of articleById){
    if(entry.kind!=='advanced'||entry.chapter.route!=='flop'||!entry.related.length)continue;
    const labels=entry.related.map(a=>a.via);
    assert.equal(new Set(labels).size,labels.length,id);
    assert.ok(labels.length<=2,id);
  }
});
