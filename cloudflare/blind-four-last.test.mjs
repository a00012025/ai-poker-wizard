import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';

function read(slug,first,hand,...rest){
  const entry=articleById.get('blind-four-'+slug);
  assert.ok(entry,slug);
  const l=entry.lesson,c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],first);
  assert.equal(c.examples[0],hand);
  for(const id of rest)assert.ok(l.nodeIds.includes(id),id);
  for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,[45,50,35,25,40,20,10,15]);
  const doc=articleText(entry);
  return l.sections.map(({chart:v})=>{
    assert.ok(['%',' 個百分點','bb',' GTOW EV'].includes(v.unit),v.label);
    assert.ok(doc.includes(v.label)&&doc.includes(v.insight));
    return v.rows.map(([,value])=>value);
  });
}

test('SB has six left but the eligible pots differ after a button raise or a BB jam with or without an overcall',()=>{
  const r=read('nine','cold-9572-BTN-SB','K9s',...['small','back','final','third','short','both'].map(k=>'response-9572-'+k));
  assert.deepEqual(r[0],[8.49,39.31,20.86,39.82]);
  assert.deepEqual(r[1],[100,0,.04,21.49,78.51]);
  assert.deepEqual(r[2],[22,23,31]);
  assert.deepEqual(r[3],[27.27,26.09,19.35]);
  assert.deepEqual(r[4],[99.57,92.32,34.26]);
  assert.deepEqual(r[5],[.23788,.40005,-.06789,.14408,-.03074,-1.12603,.65256,1.31202,.02762]);
  assert.deepEqual(r[6],[31.16,28.72,33.28,34.19,39.2,43.57]);
  assert.deepEqual(r[7],[76.62,32.28,87.52]);
});

test('the same four blind raise gains folds approaching the bubble while the call with ace deuce loses value even as its equity rises',()=>{
  const r=read('deuce','cold-11588-BTN-SB','A2o',
    ...['11588','11601'].flatMap(i=>['R4-BB','R4-BTN','four-last'].map(k=>'response-'+i+'-'+k)));
  assert.deepEqual(r[0],[16.31,21.77,28.45,40.33]);
  assert.deepEqual(r[1],[4.37,86.38,57.52,10.12]);
  assert.deepEqual(r[2],[39.53,46.34,48.63,55.6,50.17,63.6,52.99,71.37]);
  assert.deepEqual(r[3],[8.49,39.82,9.15,42.59,9.2,41.88,6.01,39.75]);
  assert.deepEqual(r[4],[31.14,32.46,36.45,41.74]);
  assert.deepEqual(r[5],[4.31,9.74,16.18,19.72]);
  assert.deepEqual(r[6],[.11881,-.06099,-.20256,-.47266]);
  assert.deepEqual(r[7],[32.46,37.39,36.45,42.92,41.74,46.93]);
  assert.deepEqual(r[8],[.30641,.35983,.06935]);
});

test('the 15bb price excludes the 14.9bb alternative, pairs move up and action reverses between the blinds',()=>{
  const r=read('sevens','fu-11588-BTN-R15-SB','77','fu-9572-BTN-R15-SB','fu-11601-BTN-R15-SB','t11601-BB-BTN-jam');
  assert.deepEqual(r[0],[23.48,13.47,26.92,36.08]);
  assert.deepEqual(r[1],[19.88,16.63,15.61,12.69,12.93,10.28,8.87,11.02]);
  assert.deepEqual(r[2],[100,99.01,100,93.22]);
  assert.deepEqual(r[3],[.04033,-.20762,.08414,-.06707]);
  assert.deepEqual(r[4],[43.18,44.44]);
  assert.deepEqual(r[5],[4.31,5.89,9.74,11.78,16.18,16.38,19.72,17.55]);
  assert.deepEqual(r[6],[0,100,.41,100,0,100]);
  assert.deepEqual(r[7],[-.23276,-.14238,.00229,.15507]);
  assert.deepEqual(r[8],[63.74,60.11,60.89]);
});

test('folded cards reverse the BB equity order and a split is distinct from either winning or busting',()=>{
  const r=read('ace-seven','t11601-BB-BTN-jam','A7s','t11601-BTN','fu-11601-BTN-R15-SB',
    ...['UTG','UTG+1','LJ','HJ','CO'].map(k=>'t11601-'+k));
  assert.deepEqual(r[0],[-.14238,.02448,.15459,.15507]);
  assert.deepEqual(r[1],[63.73,60.12,60.9,65.99]);
  assert.deepEqual(r[2],[6.68,5.31,6.93,5.61]);
  assert.deepEqual(r[3],[-.58,.02,.27,-.6]);
  assert.deepEqual(r[4],[-2.3,1.13,1.51,-2.22]);
  assert.deepEqual(r[5],[60.86,61.27,62.68,63.18]);
  assert.deepEqual(r[6],[60.42,.88,38.7,58.06,6.41,35.53]);
  assert.deepEqual(r[7],[38.7,35.53,35.56,36.46]);
  assert.deepEqual(r[8],[61.77,57.69,58.22]);
  assert.deepEqual(r[9],[.02722,-.48587,-.488]);
});

test('ICM big blind faces the 15bb open both alone and after a 10bb call, excluding the 14.9bb branch',()=>{
  const r=read('over','response-11601-R15-over','AQs',...['9572','9524','11588'].map(i=>'response-'+i+'-R15-over'));
  assert.deepEqual(r[0],[31.5,41,31,10]);
  assert.deepEqual(r[1],[16.63,9.5,12.69,6.61,10.28,4.98,11.02,3.47]);
  assert.deepEqual(r[2],[100,100,4.12,100,0,100,0,99.99]);
  assert.deepEqual(r[3],[0,0,0,0,0,0,91.15,100]);
  assert.deepEqual(r[4],[100,93.22,99.99,0,95.3,0,100,100]);
  assert.deepEqual(r[5],[.48831,-.21885,.54269,-.55054,1.10435,.48625,1.04763,.04435]);
  assert.deepEqual(r[6],[.48625,.48638,.64369,.04435,-.07317,.10235]);
  assert.deepEqual(r[7],[.92674,-.07317,.83648,.10235]);
});

test('the main and side pots carry three-way and heads-up shares, with chips accumulated before rounding',()=>{
  const r=read('two-pots','response-11601-R15-over','TT','fu-11601-BTN-R15-SB','t11601-BTN','t11601-CO');
  assert.deepEqual(r[0],[38.5,40.29,43.14]);
  assert.deepEqual(r[1],[71.36,66.58,65.65]);
  assert.deepEqual(r[2],[11.934,7.136,12.49,6.658,13.373,6.565]);
  assert.deepEqual(r[3],[5.07,5.147,5.938]);
  assert.deepEqual(r[4],[37.99,1.12,32.42,.15,28.33]);
  assert.deepEqual(r[5],[37.99,36.2,38.92,32.42,22.26,18.34]);
  assert.deepEqual(r[6],[28.33,32.71,33.74]);
  assert.deepEqual(r[7],[.04435,-.07317,.10235]);
  assert.deepEqual(r[8],[31.71,28.33,25.33]);
});

test('an overcall with eights wins the side pot more often toward the bubble but earns fewer chips',()=>{
  const r=read('eight','response-9572-R15-over','88','response-11601-R15-over','t11588-CO','t9524-UTG');
  assert.deepEqual(r[0],[37.8,38.58,37.73,34.64]);
  assert.deepEqual(r[1],[38.8,61.74,36.92,60.96,34.81,61.98,31.47,65.01]);
  assert.deepEqual(r[2],[100,0,100,0,100,0,100,100]);
  assert.deepEqual(r[3],[3.66,100,30.49,99.04,86.59,0,76.42,0]);
  assert.deepEqual(r[4],[38.45,22.58,36.55,23.66,34.5,26.83,31.14,33.16]);
  assert.deepEqual(r[5],[12.028,6.174,9.757,6.501]);
  assert.deepEqual(r[6],[4.201,3.54,2.989,2.258]);
  assert.deepEqual(r[7],[.90477,-.00582,-.6343,-.99209]);
  assert.deepEqual(r[8],[5.031,4.201,3.203,2.258]);
});
