import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {library,neighbors} from './study/catalog.js';
import nodes from './study/data.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';

for(const [board,seed] of [['Ks7d2h','three-boundary-king'],['QhQd6h','three-boundary-queen']]){
  test('changing the pot on '+board+' retains the physical board and each article’s own price',()=>{
    const lesson=library.find(l=>l.id===seed);
    assert.ok(lesson);
    const {previous,next}=neighbors(lesson);
    const sizes=[];
    for(const l of [previous,lesson,next]){
      const {id,combo}=l.replyStudy;
      const n=nodes[id],preset=readerData(l).lesson.spectrum;
      assert.equal(n.board,board);
      assert.equal(preset[0],n.parent);
      assert.deepEqual(preset.slice(-2),[combo,id]);
      assert.ok(studyText('/study/lesson/'+exampleId(l.id)).includes('/'+combo+'/'+id));
      sizes.push(n.line[0].split('-').filter(step=>step.startsWith('R')).length);
    }
    assert.deepEqual(sizes,[1,2,3]);
  });
}
