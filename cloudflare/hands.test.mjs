import test from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {handHandlers, handChecks} from './hands.ts';
import {InputError} from './execute.ts';

test('private hand worker receives only the claimed user and unexpired credentials',async t=>{
  const db=createClient('https://db.example.org','dummy');
  const calls=[];
  const env={APW_ALLOWED_TELEGRAM_ID:'18',HANDS:{async fetch(url,opts){
    calls.push(JSON.parse(opts.body));
    return Response.json({result:{options:[]}});
  }}};
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    const req=new Request(url,opts);
    assert.equal(new URL(req.url).searchParams.get('user_id'),'eq.17');
    return Response.json([{user_id:17,gto_access_token:'test',gto_access_token_exp:'2099-01-01T00:00Z'}]);
  });
  const checks=handChecks(env);
  assert.equal(await checks['study/analyze'](db,18),false);
  assert.equal(await checks['study/analyze'](db,17),true);
  const run=()=>handHandlers['drills/preview'](db,17,{hand:'ABC',owner:18},env);
  assert.deepEqual(await run(),{options:[]});
  assert.equal(calls[0].uid,17);
  assert.equal(calls[0].access.token,'test');
  env.HANDS.fetch=async()=>Response.json({error:'bad hand'},{status:400});
  await assert.rejects(run,InputError);
});
