import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,core,readingTracks,seriesByKey,sourceOwners,exampleId} from './study/course/library.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {assign,casePassage} from './study/course/compile.js';
import {advanced,topicData} from './study/browse.js';
import {familyTurnGuide} from './study/family-turn-guide.js';

test('每一則牌例都有對應的主文段落，網頁和 Markdown 都能直達',()=>{
  const examples=[];
  for(const entry of articleById.values())if(entry.kind==='case'){
    const {lesson,parent,passage}=entry;
    const section=parent.sections[passage-1];
    assert.ok(section?.range?.ids.some(id=>lesson.nodeIds?.includes(id))||
      section?.explains?.includes(lesson.sourceId??lesson.id),lesson.id);
    examples.push(entry);
  }
  assert.equal(examples.length,3008);
  for(const {lesson,parent,passage} of [examples[0],examples.at(-1)]){
    const html=readingPage(lesson),doc=studyText('/study/lesson/'+lesson.id);
    const path='/study/lesson/'+parent.id;
    assert.ok(html.includes('href="'+path+'"')&&doc.includes(path+'.md)'));
    assert.ok(html.includes('href="'+path+'#part-'+passage+'"'));
    assert.ok(readingPage(parent).includes('id="part-'+passage+'"'));
    assert.ok(doc.includes(path+'#part-'+passage+')')&&doc.includes(parent.sections[passage-1].title));
  }
});

test('只有牌型相同，沒有相同節點也沒寫進文章的舊例，編目時就應標出缺口',()=>{
  const primer={sections:[{title:'跟得最寬的 55',range:{ids:['a'],hand:'55'},paragraphs:[]}]};
  assert.throws(()=>casePassage(primer,{id:'lost-case',nodeIds:['b'],focus:'55'}),/lost-case/);
});

test('每個選讀小組的首篇和順序在目錄、主課與文字版一致',()=>{
  for(const t of readingTracks){
    if(t.list.length<8)continue;
    const page=advanced(t.key);
    assert.ok(t.groups?.length>=2,t.key);
    assert.equal(t.groups[0].first,t.list[0].id,t.key);
    const order=t.groups.map(g=>page.indexOf('>'+g.title+'<'));
    for(const [i,g] of t.groups.entries()){
      assert.ok(order[i]>(order[i-1]??0),t.key+' '+g.title);
      assert.ok(order[i]<page.indexOf('data-read="'+g.first+'"'));
    }
    if(t.key==='boards')continue;
    const primer=readingPage(t.primer);
    const text=studyText('/study/lesson/'+t.primer.id);
    for(const {first} of t.groups.slice(0,3)){
      assert.ok(primer.includes('/study/lesson/'+first+'"'),t.key+' '+first);
      assert.ok(text.includes('/study/lesson/'+first+'.md)'),t.key+' '+first);
    }
  }
  assert.equal(core.length,39);
});

test('翻牌主課可以直接進入牌面專題，十三類翻牌各有對應的轉牌牌例',()=>{
  const master=articleById.get('core-ip-blinds').lesson;
  assert.ok(readingPage(master).includes('#advanced/boards'));
  for(const f of seriesByKey.get('boards').list){
    const original=articleById.get(exampleId(f.id)).lesson;
    const page=familyTurnGuide(original);
    const links=[...page.matchAll(/data-read="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(links.length,2,f.id);
    for(const id of links){
      const {lesson,kind}=articleById.get(id);
      assert.equal(kind,'case',id);
      assert.ok(lesson.spectrum,id);
      assert.equal(sourceOwners.get(lesson.sourceId??id),articleById.get(id).parent.id);
    }
  }
});

test('歷史復盤能從舊書籤閱讀，對照解不會冒充實際局面的重播',()=>{
  const data=topicData();
  const reviews=seriesByKey.get('reviews');
  for(const l of reviews.list)assert.ok(data.topics.reviews.includes('/study/lesson/'+l.id+'"'),l.id);
  for(const id of ['squeeze','donk']){
    const l=articleById.get(id).lesson;
    assert.ok(l.source);
    assert.ok(!readingPage(l).includes('class="example-table"'),id);
    assert.equal(readerData(l).rows,undefined,id);
    assert.ok(readerData(l).ranges.length,id);
  }
});

test('移除問答之後，範圍工具仍在每個節點預選原本分析的手牌',async()=>{
  const {articleById:evidence}=await import('./study/catalog.js');
  const {lessonSequence,lessonExample}=await import('./study/learning.js');
  const {default:nodes}=await import('./study/data.js');
  for(const [id,{lesson:original}] of evidence){
    const proof=articleById.get(exampleId(id)).lesson;
    if(!proof.example||!original.nodeIds?.length)continue;
    const examples=l=>{
      const group=lessonSequence(l).map(key=>nodes[key]);
      return group.map(lessonExample(l,group));
    };
    assert.equal(proof.question,undefined);
    assert.deepEqual(examples(proof),examples(original),id);
  }
});

test('跨到下一個比較主題，正文與文字版從第一篇重新標示小組閱讀進度',()=>{
  const track=seriesByKey.get('decisions-squeeze');
  const [one,two,three]=track.groups;
  const split=track.list.findIndex(l=>l.id===two.first);
  const end=track.list.findIndex(l=>l.id===three.first);
  assert.ok(split>1&&end>split);
  for(const [index,title,progress] of [[split-1,one.title,split+' / '+split],[split,two.title,'1 / '+(end-split)]]){
    const l=track.list[index];
    const page=readingPage(l);
    const label=page.match(/<div class="reading-index">([\s\S]+?)<\/div>/)[1];
    const text=studyText('/study/lesson/'+l.id);
    assert.ok(label.includes(title)&&label.includes(progress),l.id);
    assert.ok(text.includes(title)&&text.includes(progress),l.id);
  }
});

test('多張圖包含同一個牌例時，回到當事人的決定，再優先顯示相同底牌的段落',()=>{
  for(const [id,key,hero,hand] of [
    ['core-sb-flat-same-eight','srp25-co-sb-Th5d2c-X','CO','87s'],
    ['core-field-squeeze-pairs','sq50-LJ-HJ-BTN-raise-F','HJ','99'],
    ['case-core-icm-threebet','t11601-BTN-BB3-jam','BTN','A9o'],
  ]){
    const {parent,passage,lesson}=articleById.get(id);
    const section=parent.sections[passage-1];
    assert.equal(lesson.focus,hand);
    assert.ok(section.range.ids.includes(key),id+' 應指向 '+hero+' 的決定');
    assert.equal(section.range.hand,hand,id);
  }
});

test('12bb BTN 的 44 從舊牌例回到對應的 4bb 大盲桌，可以直接驗證 SB 的兩種回應',()=>{
  const {parent,passage}=articleById.get(exampleId('core-icm-short-rfi'));
  assert.ok(passage);
  const s=parent.sections[passage-1];
  assert.deepEqual(s.range.ids,['ai20-BTN']);
  assert.equal(s.range.hand,'44');
  const rows=s.comparison.rows.find(r=>r[0]==='55');
  assert.deepEqual(rows[1],[1,0]);
});

test('正文已說明原牌例的段落優先，不能借用其他課的牌例或指定兩個落點',()=>{
  const primary='core-icm-short-rfi';
  const source=articleById.get(exampleId(primary)).lesson;
  const setup={range:{ids:source.nodeIds},paragraphs:[]};
  const text={explains:[primary],paragraphs:['BTN 12bb 拿 44。']};
  const lesson={id:primary,sources:[],sections:[setup,text]};
  assert.equal(casePassage(lesson,source),2);
  assert.throws(()=>assign([{...lesson,sections:[text,text]}]),/Duplicate passage/);
  assert.throws(()=>assign([{...lesson,sections:[{...text,explains:['core-rfi']}]}]),/Unassigned/);
});

test('從 30bb UTG 開池的 K7s 牌例回到五個階段的 98s 對照段落',()=>{
  const entry=articleById.get('core-bubble-early');
  assert.equal(entry.parent.id,'approach-open-ace');
  const text=entry.parent.sections[entry.passage-1]?.paragraphs.join(' ');
  for(const hand of ['K7s','98s'])assert.ok(text?.includes(hand));
});
