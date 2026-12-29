import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {replyFlow,replyFlowHTML,replyFlowText} from './study/reply-flow.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);

test('Qc8c compares a single bet of 1.9bb to conditional call and raise ranges, with blockers',()=>{
  const a=replyFlow('c30-BTN-7d6c5c-X','BTN','Qc8c');
  const b=replyFlow('c30-BTN-7d6c5c-XB','BTN','Qc8c');
  assert.equal(a.id,'c30-BTN-7d6c5c-XB');
  assert.deepEqual(a,b);
  assert.equal(a.move,'BTN 下注 1.9bb');
  assert.equal(a.rate,.281);
  near(a.total.equity,.67678);
  near(a.fold.share,.30353);
  near(a.call.equity,.64973);
  near(a.raise.equity,.5804);
  near(a.denied,.07015);
  const svg=replyFlowHTML(a);
  assert.match(svg,/64\.97%/);
  assert.match(svg,/58\.04%/);
  assert.match(svg,/Q☘️8☘️/);
  assert.doesNotMatch(svg,/F-F-|RAI|NaN|undefined|R[1-9]/);
  const doc=replyFlowText(a);
  assert.match(doc,/64\.973%/);
  assert.match(doc,/EV/);
  assert.match(doc,/990/);
  assert.match(doc,/7\.0\d/);
});

test('comparable fold shares conceal a large difference in foregone equity',()=>{
  const same='c30-BTN-7d6c5c-X';
  const pair=replyFlow(same,'BTN','Qs8s');
  const nuts=replyFlow(same,'BTN','9c8c');
  near(pair.call.equity,.45455);
  near(pair.fold.share,.28831);
  near(pair.denied,.10835);
  near(nuts.fold.share,.31411);
  near(nuts.denied,.00434);
  assert.ok(pair.denied>20*nuts.denied);
});

test('the player who just raised sees the response to the raise only, never their own check-raise rate',()=>{
  const a=replyFlow('c30-BTN-7d6c5c-XB','BB','Ac9c');
  assert.equal(a.id,'xr-call');
  assert.equal(a.move,'BB 加到 7.1bb');
  assert.equal(a.actor,'BTN');
  near(a.total.equity,.67524);
  near(a.call.share,.48923);
  assert.equal(replyFlow('xr-call','BTN','Ac9c'),null);
  assert.equal(replyFlow('c30-BTN-Ks7d2h-X','BB','Kd2d'),null);
  assert.equal(replyFlow('xr-call','BB',''),null);
  assert.equal(replyFlow('xr-call','BB','7d9d'),null);
  assert.equal(replyFlowHTML(null),'');
  assert.equal(replyFlowText(null),'');
});

test('thin branches name the amount of weight missed by a display cutoff, never a reversed winner',()=>{
  for(const [id,h,hero,kept,partial,full] of [
    ['c30-SB-Ad6s2h-XB','Ac8c','BB',.36547,.96748,.89804],
    ['c30-BB3-Ad6s2h-XB','QdJh','BTN',.55703,.13907,.22712]
  ]){
    const a=replyFlow(id,hero,h);
    near(a.keptShare,kept);
    near(a.keptEquity,partial);
    near(a.total.equity,full);
    for(const text of [replyFlowHTML(a),replyFlowText(a)]){
      assert.ok(text.includes('0.5%'));
      assert.ok(text.includes((100*partial).toFixed(1)+'%'));
      assert.ok(text.includes((100*full).toFixed(1)+'%'));
    }
  }
});

test('a raise from two slivers of 77 stays distinguishable from zero, and its equity has very little weight',()=>{
  const r=replyFlow('c30-BB3-Ad6s2h-B','BB','KhKd');
  near(r.raise.mass,.008);
  assert.ok(r.raise.share>0&&r.raise.share<.00005);
  assert.ok(replyFlowHTML(r).includes('＜0.01%'));
  for(const format of [replyFlowHTML,replyFlowText]){
    assert.match(format(r),/加注.*0\.008 組/);
    assert.match(format(r),/91\.62%/);
  }
});

test('a turn shove leaves exactly two replies and 44 rivers, with no future fold equity once called',()=>{
  const r=replyFlow('f80-co-btn-7d6c5c-9c-B','CO','KdKc');
  assert.equal(r.runouts,44);
  near(r.fold.share,.30475);
  near(r.call.equity,.45209);
  const html=replyFlowHTML(r);
  assert.equal(html.match(/data-response-pick=/g).length,2);
  assert.equal(html.match(/<path /g).length,2);
  for(const text of [html,replyFlowText(r)]){
    assert.match(text,/44 種河牌/);
    assert.match(text,/全下.*跟注/);
    assert.doesNotMatch(text,/990|加注|後續下注|這個動作沒有/);
  }
});

test('the only legal raise is all-in, and keeps its purple colour',()=>{
  const r=replyFlow('f80-lj-sb-Ad6s2h-9c-B','LJ','AsKs');
  near(r.raise.share,.03828);
  assert.match(replyFlowHTML(r),/data-response-pick="raise"[^>]*#8c50d0[^>]*>\s*<b>全下<\/b>/);
  for(const text of [replyFlowHTML(r),replyFlowText(r)]){
    assert.match(text,/44 種河牌/);
    assert.doesNotMatch(text,/各種加注尺寸/);
  }
});

test('a lesson, its chart, and the copied standalone study share the same conditional responses',async()=>{
  const {library,tracks}=await import('./study/catalog.js');
  const {studyText}=await import('./study/documents.js');
  const {lessonEquity}=await import('./study/equity-lines.js');
  const {default:nodes}=await import('./study/data.js');
  const {default:priced}=await import('./study/priced-replies.json',{with:{type:'json'}});
  const chapters=tracks.filter(t=>t.list.some(l=>l.replyStudy));
  const lessons=chapters.flatMap(t=>t.list).filter(l=>l.replyStudy);
  assert.ok(lessons.some(l=>l.id==='reply-blinds'));
  for(const group of [
    (await import('./study/content/flop/paired-response-lessons.js')).pairedResponseLessons,
    (await import('./study/content/flop/draw-response-lessons.js')).drawResponseLessons,
    (await import('./study/content/flop/lead-response-lessons.js')).leadResponseLessons,
  ]){
    assert.ok(group.length>0);
    assert.ok(group.every(l=>lessons.includes(l)),group[0].id);
  }
  for(const l of lessons){
    assert.ok(library.includes(l));
    const {id,combo}=l.replyStudy;
    const hero=nodes[l.spectrum].actor;
    const path=lessonEquity(l);
    if(Object.hasOwn(priced,id))assert.equal(path.at(-1),id);
    else assert.equal(path.at(-1),combo);
    const point=replyFlow(l.spectrum,hero,combo,path[6]);
    assert.equal(point.id,id);
    const text=replyFlowText(point);
    const chart=studyText('/study/equity/'+path.join('/'));
    for(const doc of [chart,studyText('/study/lesson/'+exampleId(l.id))]){
      assert.ok(doc.includes(text),l.id);
      assert.doesNotMatch(doc,/undefined|NaN/);
      assert.doesNotMatch(doc.replace(/\]\(https?:\/\/[^)]+\)/g,']'),/F-F-R/);
    }
  }
});
