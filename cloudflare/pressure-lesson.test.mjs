import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText,studyText} from './study/documents.js';
import {readerData} from './study/reader.js';

const entry=articleById.get('bubble-defend');

test('a lesson with an exact table id embeds the same directional pressure report in the reader and Markdown',()=>{
  const pressurePreset={id:'t11601',hero:7,villain:0};
  const lesson={...entry.lesson,pressurePreset};
  const {pressure}=readerData(lesson).lesson;
  assert.deepEqual(pressure,pressurePreset);
  const md=articleText({...entry,lesson});
  const report=studyText('/study/pressure/t11601/7/0');
  assert.ok(report.includes('17.5782')&&report.includes('1.6641'));
  assert.ok(md.includes(report));
  assert.ok(!md.includes('/study/pressure/t11564/'),'never substitute equal stacks at the same stage');
});

test('an unknown table never borrows a tracked arrangement or makes the rest of the article unreadable',()=>{
  const pressurePreset={...entry.lesson.pressurePreset,id:'missing'};
  const md=articleText({...entry,lesson:{...entry.lesson,pressurePreset}});
  assert.ok(md.includes(entry.lesson.rule));
  assert.doesNotMatch(md,/\/study\/pressure\//);
  assert.ok(articleText(entry).includes('/study/pressure/t11601/7/0'));
});

test('the 8-player end of a timeline stays a timeline when copied',()=>{
  const sample=articleById.get('core-stage-blinds');
  assert.ok(!readerData(sample.lesson).lesson.final);
  const expected=studyText('/study/pressure/t17658/7/6/timeline');
  assert.ok(expected&&articleText(sample).includes(expected));
});
