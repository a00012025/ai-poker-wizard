import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyIngest} from '../supabase/functions/gtow-sync/legacy.ts';

test('old extension ingest still wakes the event consumer with only its device identity',async t=>{
  const relay=t.mock.method(globalThis,'fetch',async (url,opts)=>{
    assert.equal(url,'https://api.ai-poker-wizard.app/ingest');
    assert.equal(opts.redirect,'manual');
    const headers=new Headers(opts.headers);
    assert.equal(headers.get('authorization'),'Device sample');
    assert.equal(headers.has('apikey'),false);
    return Response.json({request_id:'test'});
  });
  const req=new Request('https://example.org/functions/v1/gtow-sync/ingest',{method:'POST',
    headers:{authorization:'Device sample',apikey:'private'}});
  assert.equal((await legacyIngest(req)).status,200);
  assert.equal(relay.mock.callCount(),1);
});
