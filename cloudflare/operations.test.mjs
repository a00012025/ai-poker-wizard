import assert from 'node:assert/strict';
import test from 'node:test';
import {operationResultFetch} from './operations.ts';

const env = {SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test',
  GTOW_SYNC_PEPPER:'x'.repeat(32)};
const ticket = 'T_-' + 'a'.repeat(29);
function request(value=ticket) {
  return operationResultFetch(new Request('https://api.example.org/v1/operations/result',{
    method:'POST',headers:{authorization:'Device ' + 'd'.repeat(48)},
    body:JSON.stringify({ticket:value,user_id:42}),
  }),env);
}
function db(t,rows,devices=[{user_id:17}]) {
  const requests=[];
  t.mock.method(globalThis,'fetch',async (url,opts) => {
    const {pathname,searchParams} = new URL(url);
    if (pathname === '/rest/v1/gtow_sync_devices') return Response.json(devices);
    requests.push({pathname,params:searchParams,method:opts.method});
    return Response.json(rows);
  });
  return requests;
}

test('authenticated reads use the paired owner, exact ticket and unexpired rows only', async t=>{
  const result = {summary:'personal'};
  const calls=db(t,[{status:200,result}]);
  const response=await request();
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),result);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(calls.length,1);
  const [{pathname,params,method}]=calls;
  assert.equal(method,'GET');
  assert.equal(pathname,'/rest/v1/companion_operations');
  assert.equal(params.get('user_id'),'eq.17');
  assert.equal(params.get('ticket'),'eq.'+ticket);
  assert.equal(params.get('select'),'status,result');
  assert.ok(params.get('expires_at').startsWith('gt.'));
});

test('malformed tickets and revoked devices cannot read any results',async t=>{
  const devices=[{user_id:17}];
  const calls=db(t,[],devices);
  for (const value of [null, [ticket], 'x'.repeat(31), '.'.repeat(32)]) {
    assert.equal((await request(value)).status,404);
  }
  devices.length=0;
  assert.equal((await request()).status,401);
  assert.equal(calls.length,0);
});

test('pending tickets wait without another delivery, expired rows are indistinguishable from unknown tickets',async t=>{
  const rows=[{status:null,result:null}];
  db(t,rows);
  const response=await request();
  assert.equal(response.status,202);
  assert.deepEqual(await response.json(),{ticket});
  assert.equal(response.headers.has('X-APW-Enqueue'),false);
  rows.length=0;
  assert.equal((await request()).status,404);
});

test('only companion error codes can reach the panel',async t=>{
  const rows=[{status:400,result:{error:'invalid hand'}}];
  db(t,rows);
  const response=await request();
  assert.equal(response.status,400);
  assert.deepEqual(await response.json(),rows[0].result);
  rows[0]={status:302,result:{error:'private'}};
  const invalid=await request();
  assert.equal(invalid.status,503);
  assert.ok(!(await invalid.text()).includes('private'));
});
