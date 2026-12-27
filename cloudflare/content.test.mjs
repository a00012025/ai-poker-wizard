import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {articleById,library,readingTracks} from './study/catalog.js';

test('each lesson lists each tag only once',()=>{
  const repeated=library.flatMap(({id,tags})=>tags.filter((tag,i)=>tags.indexOf(tag)!==i).map(tag=>[id,tag]));
  assert.deepEqual(repeated,[]);
});

// Check both directions. An article left out of its index will never reach
// the normal catalog, navigation or generated Markdown tests.
test('published articles belong to their own topic and no lesson export is left out',async()=>{
  const study=new URL('./study/',import.meta.url);
  const owners=new Map();
  for(const path of readdirSync(study,{recursive:true})){
    const [folder,topic,file]=path.split('/');
    if(folder!=='content'||!file?.endsWith('.js')||file==='index.js')continue;
    const source=await import(new URL(path,study));
    for(const lesson of Object.values(source).flat()){
      if(!lesson?.id||!Array.isArray(lesson.sections))continue;
      assert.equal(articleById.get(lesson.id)?.lesson===lesson,true,path+' omitted '+lesson.id);
      assert.ok(!owners.has(lesson.id),'Duplicate lesson export '+lesson.id);
      owners.set(lesson.id,topic);
    }
  }
  for(const [id,{kind,chapter}] of articleById){
    const topic=kind==='core'?'core':kind==='history'?'archive':chapter.route;
    assert.equal(owners.get(id),topic,id);
  }
});

test('cross-topic reading order keeps the published sequence of tournament series',()=>{
  const keys=['approach-five-ace-ten','pko-cover','bubble-clock','third-pko-jacks',
    'late-lj','ft-cover','return-bounty-live','third-final-even-king','short-bounty-cover'];
  assert.deepEqual(readingTracks.map(t=>t.key).filter(k=>keys.includes(k)),keys);
});

test('every pinned equity example opens the named holding for the acting side',async()=>{
  const {equityPath,lessonEquity}=await import('./study/equity-lines.js');
  const {jointDeal}=await import('./study/deal-mass.js');
  const invalid=[];
  for(const {lesson} of articleById.values()){
    if(!lesson.spectrum)continue;
    const preset=lessonEquity(lesson);
    const [scene,key,,,side,combo]=preset;
    if(!equityPath(...preset)||combo&&!jointDeal(scene)[+side].rows.some(r=>r.combo===combo&&r.key===key)){
      invalid.push([lesson.id,scene,side,key,combo]);
    }
  }
  assert.deepEqual(invalid,[]);
});

test('every lesson matchup shares a report that opens on the same decision and board family',async()=>{
  const {lessonStudy}=await import('./study/lesson-study.js');
  const {reportPreset}=await import('./study/links.js');
  const {matchups}=await import('./study/matchups.js');
  for(const {lesson} of articleById.values()){
    if(!lesson.matchup)continue;
    const {controls,report}=lessonStudy(lesson);
    const state=reportPreset(report.replace('report/','matchups/'));
    assert.deepEqual(state,{metric:'bet',...lesson.matchup},lesson.id+' '+report);
    const panel={};
    matchups(panel,controls.matchup);
    assert.ok(panel.innerHTML.includes('data-link="/study/'+report+'"'),lesson.id);
  }
});

test('Instructional passages explain the decision directly, outside quoted thoughts and first-person hand histories',()=>{
  const asides=[];
  for(const {lesson:l,kind} of articleById.values()){
    if(kind==='history')continue;
    const text=[l.title,l.aim,l.intro,l.question,l.feedback,l.transfer,l.resolution,l.rule,
      ...l.sections.flatMap(s=>[s.title,...s.paragraphs,s.chart?.label,s.chart?.insight])];
    for(const part of text){
      const narration=part?.replace(/「[^」]*」|『[^』]*』/g,'');
      if(/我(?:不會|會先|習慣|都會先|想先|通常會)/.test(narration))asides.push(l.id);
    }
  }
  assert.deepEqual([...new Set(asides)],[]);
});
