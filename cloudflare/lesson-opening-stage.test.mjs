import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {library,neighbors} from './study/catalog.js';
import nodes from './study/data.js';
import {studyText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {tableChoices} from './study/table.js';
import {approachState} from './study/approach-model.js';

const openings={
  "core-icm-rfi": "i25a-HJ",
  "icm-big-blind": "c30-BB-UTG",
  "approach-open-ace": "i25-UTG",
  "approach-open-connectors": "i25-LJ",
  "approach-open-button": "i25-CO",
  "approach-open-small": "t11594-SB",
  "approach-blind-nine": "t11594-BB-HJ",
  "approach-cover-jack-ten": "t10246-BB-CO",
  "approach-back-connectors": "t10237-BTN-BB3",
  "approach-back-sixteen": "i25a-BTN-BB3",
  "approach-four-blockers": "ap-9765-BTN-BB-R2-R8-R16",
  "bubble-pairs": "i25-BB-BTN",
  "bubble-complete": "i15-SB",
  "bubble-steal": "t11601-BTN",
  "bubble-button": "t11601-BTN",
  "return-even-ace-king": "cold-7979-UTG-SB",
  "third-stage-flats": "cold-9648-BTN-SB",
  "third-stage-reshove": "cold-9648-BTN-BB",
  "third-stage-kicker": "cold-9572-CO-back",
  "return-cover-ace-jack": "cold-11623-BTN-SB",
  "ko-bubble-open": "k10204-BTN"
};

test('the opening question about Q9o starts on the 38bb hijack with one quarter of the field left',()=>{
  const l=library.find(l=>l.id==='core-icm-rfi');
  const {rows,lesson}=readerData(l);
  const choice=approachState(lesson.approachStudy.split('/'));
  assert.equal(rows[0].stage,'PCT25');
  assert.equal(rows[0].actor,'HJ');
  assert.equal(choice.current.id,'i25a-HJ');
  assert.equal(choice.reference.id,'s17657-HJ');
  assert.equal(choice.hand,'Q9o');
  assert.deepEqual(lesson.pressure,{hero:3,villain:7,remaining:250,track:'near'});
  assert.equal(rows[0].stacks[lesson.pressure.hero],38);
});

test('the initial table follows the first decision in the introduction, keeping later comparisons and evidence intact',()=>{
  for(const [id,first] of Object.entries(openings)){
    const l=library.find(l=>l.id===id);
    const {rows,stageRange,lesson:{nodeIds,examples}}=readerData(l);
    assert.equal(nodeIds[0],first,id);
    assert.deepEqual([...nodeIds].sort(),[...l.nodeIds].sort(),id);
    assert.ok(nodes[first].hands[examples[0]],id);
    const html=readingPage(l,neighbors(l));
    if(l.stageRange){
      const {seat,index,hand}=stageRange;
      assert.equal(l.stageRange.lines[seat][index],first,id);
      assert.equal(hand,examples[0],id);
      assert.ok(html.includes('data-phase="'+index+'" aria-pressed="true"'),id);
    }else{
      assert.deepEqual(rows.map(n=>[n.actor,n.line,n.stage,n.stacks]),
        nodeIds.map(k=>[nodes[k].actor,nodes[k].line,nodes[k].stage,nodes[k].stacks]),id);
      const option=html.match(/<select aria-label="切換牌局情境"><option value="0">([^<]*)<\/option>/)?.[1];
      assert.equal(option,'1. '+tableChoices(rows)[0],id);
    }
    const evidence=studyText('/study/lesson/'+exampleId(id)).split('## 解庫證據')[1];
    assert.equal(evidence.match(/\/spot\/([^/]+)\//)?.[1],first,id);
  }
});
