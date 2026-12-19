import assert from 'node:assert/strict';
import test from 'node:test';
import { libraryFetch } from './library.ts';

const env = {SUPABASE_URL:'https://db.example.org', SUPABASE_SERVICE_ROLE_KEY:'test',
  GTOW_SYNC_PEPPER:'x'.repeat(32)};
const item = {label:' My hand ', kind:'study', text:' BB ', done:true};
const id = '91cb3017-4297-4646-a73e-49aa7ceb9bc1';
const auth = 'Device ' + 'd'.repeat(48);
function call(path='', body={}, authorization=auth) {
  return libraryFetch(new Request('https://api.example.org/v1/library'+path,
    {method:'POST',headers:{authorization},body:JSON.stringify(body)}),env);
}
function stub(t, db, devices=[{user_id:17}]) {
  t.mock.method(globalThis,'fetch',async (url,options) => {
    const req = new Request(url,options);
    const {pathname,searchParams} = new URL(req.url);
    if (pathname === '/rest/v1/gtow_sync_devices') {
      assert.equal(searchParams.get('revoked_at'),'is.null');
      return Response.json(devices);
    }
    assert.equal(pathname,'/rest/v1/companion_library');
    return db(req,searchParams);
  });
}

test('anonymous and revoked devices cannot list or write',async t=>{
  const db=t.mock.fn();
  stub(t, db, []);
  assert.equal((await call('',{},'')).status,401);
  assert.equal((await call('/save',item)).status,401);
  assert.equal(db.mock.callCount(),0);
});

test('save and list use only the paired owner and return the panel contract',async t=>{
  const items=[];
  stub(t,async(req,params)=>{
    if(req.method==='POST'){
      const row=await req.json();
      assert.equal(row.user_id,17);
      assert.equal(row.hand_text,'BB');
      assert.equal(row.label,'My hand');
      assert.equal(row.done,true);
      assert.equal(row.url,'');
      items.push({id,text:row.hand_text});
      return new Response(null,{status:201});
    }
    assert.equal(params.get('user_id'),'eq.17');
    assert.ok(params.get('select').includes('text:hand_text'));
    assert.equal(params.get('order'),'updated_at.desc');
    return Response.json(items);
  });
  const r=await call('/save',{...item,user_id:999});
  assert.equal(r.status,200);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.deepEqual(await r.json(),{items:[{id,text:'BB'}]});
});

test('unknown or foreign bookmark cannot be updated or deleted',async t=>{
  const methods=[];
  stub(t,async(req,params)=>{
    methods.push(req.method);
    assert.equal(params.get('user_id'),'eq.17');
    assert.equal(params.get('id'),'eq.'+id);
    if(req.method==='PATCH')assert.ok(!('user_id' in await req.json()));
    return Response.json([]);
  });
  for(const op of ['/save','/delete'])assert.equal((await call(op,{...item,id,user_id:18})).status,404);
  assert.deepEqual(methods,['PATCH','DELETE']);
});

test('invalid or oversized input cannot write library rows',async t=>{
  const db=t.mock.fn();
  stub(t,db);
  for(const body of [[],{...item,id:'bad'},{...item,text:' '},{...item,note:'x'.repeat(2001)},
    {...item,kind:'drill',url:'https://app.gtowizard.com@evil.example/'}]){
    assert.equal((await call('/save',body)).status,400);
  }
  assert.equal((await call('/save',{...item,text:'a'.repeat(65536)})).status,413);
  assert.equal(db.mock.callCount(),0);
});
