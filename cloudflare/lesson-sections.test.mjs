import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,neighbors} from './study/catalog.js';
import {syllabus} from './study/course-map.js';
import {studyText,articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';

const key='1/bvb-preflop/bvb-limp-back';
const blind=chapters[0].units.find(u=>u.key==='bvb-preflop');
const example=blind.list.find(l=>l.id==='core-bvb-limp-nine');

test('blind battles separate the first decision from subsequent raises, with entry points in both formats',()=>{
  const html=syllabus(0);
  assert.ok(html.includes('href="#chapter/'+key+'"'));
  const page=readingPage(example);
  assert.ok(page.includes('href="/study#chapter/'+key+'"'));
  const section=html.match(/<h4 [^>]*data-start="bvb-limp-back"[^>]*>([^<]+)<\/h4>/)[1];
  const txt=studyText('/study');
  const index=txt.indexOf('#### '+section);
  assert.ok(index>txt.indexOf('/lesson/core-bvb-isolate.md'));
  assert.ok(index<txt.indexOf('/lesson/core-bvb-limp-back.md'));
  assert.ok(articleText(neighbors(example)).includes(section));
});

test('each section starts at an existing lesson, preserves the reading order, and has one shortcut within the unit',()=>{
  for(const [i,c] of chapters.entries()){
    const html=syllabus(i);
    for(const u of c.units){
      const unit=html.split('data-unit-lessons="'+u.key+'"')[1].split('</section>')[0];
      const ids=Array.from(unit.matchAll(/data-read="(core-[^"]+)"/g),m=>m[1]);
      assert.deepEqual(ids,u.list.map(l=>l.id));
      const stops=Array.from(unit.matchAll(/data-start="([^"]+)"/g),m=>m[1]);
      if(!stops.length)continue;
      const jumps=Array.from(unit.matchAll(/href="#chapter\/[^/"]+\/[^/"]+\/([^"]+)"/g),m=>m[1]);
      assert.deepEqual(jumps,stops);
      assert.equal(stops[0],u.key);
      assert.ok(stops.length>1);
      const at=stops.map(s=>ids.indexOf('core-'+s));
      assert.ok(at.every((n,j)=>j===0?n===0:n>at[j-1]));
    }
  }
});
