import {trainingProgress} from './training_progress.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingFetch} from './training.ts';

const day = (number, nodes=['rfi','ip_blinds']) => nodes.map((node,slot) => ({
  number, slot, node, assigned_on:'2026-01-02', finished_at:'2026-01-02T15:00:00Z',
  hands:50, score:0.82, url:'https://app.gtowizard.com/'+number, scope:'20bb',
}));

test('paired owner only, no previous day links, unfinished pairs survive rest days', async t => {
  const rows = [...day(1), ...day(2,['chip_bb','blinds_ip'])];
  Object.assign(rows.at(-1), {hands:0,score:null,finished_at:null});
  t.mock.method(globalThis, 'fetch', async (url,options) => {
    const {pathname,searchParams} = new URL(new Request(url,options).url);
    if (pathname.endsWith('/gtow_sync_devices')) return Response.json([{user_id:17}]);
    assert.equal(pathname,'/rest/v1/daily_training');
    assert.equal(searchParams.get('user_id'),'eq.17');
    assert.equal(searchParams.get('order'),'number.asc,slot.asc');
    const offset = Number(searchParams.get('offset'));
    const headers = {'content-range':offset===0 ? '0-1/4' : '2-3/4'};
    return Response.json(rows.slice(offset,offset+2),{headers});
  });
  const env = {SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test',
    GTOW_SYNC_PEPPER:'x'.repeat(32)};
  const call = authorization => trainingFetch(new Request('https://api.example.org/v1/training',
    {method:'POST',headers:{authorization},body:'{"user_id":99}'}),env);
  assert.equal((await call('')).status,401);
  const result = await call('Device '+'d'.repeat(48));
  assert.equal(result.status,200);
  assert.equal(result.headers.get('cache-control'),'no-store');
  const progress = await result.json();
  assert.equal(progress.number,2);
  assert.equal(progress.history[0].slots[0].url,null);
  assert.equal(progress.history[0].slots[0].scope,null);
  assert.deepEqual(progress.slots[1],{node:'blinds_ip',label:'SRP Blinds vs IP',score:null,
    hands:0,scope:'20bb',url:'https://app.gtowizard.com/2'});
});

test('Taipei date rolls into review day 49 before new cycle on day 50',()=>{
  const rows = day(48);
  const before = new Date('2026-01-02T15:59Z');
  const after = new Date('2026-01-02T16:00Z');
  assert.equal(trainingProgress(rows,before).number,48);
  const review = trainingProgress(rows,after);
  assert.deepEqual(review.slots,[]);
  assert.equal(review.number,49);
  assert.deepEqual(review.schedule.at(-1),{number:49,review:true,done:false,labels:[]});
  assert.equal(trainingProgress(day(49),after).schedule[0].number,50);
});

test('personal changes displace later regular slots independently, preserving review assignments',()=>{
  const progress = trainingProgress([...day(1,['chip_bb','oop_field']),...day(7)],new Date('2026-01-02T15:59Z'));
  assert.deepEqual(progress.schedule[1].labels,['RFI · ChipEV 等碼','SRP Blinds vs IP']);
  assert.equal(progress.schedule[2].labels[1],'SRP IP vs Blinds');
  assert.deepEqual(progress.schedule[6],{number:7,review:true,done:true,labels:['RFI · ChipEV 等碼','SRP IP vs Blinds']});
  assert.equal(progress.templates.length,31);
  assert.equal(progress.schedule.at(-1).labels[1],'綜合翻牌');
});
