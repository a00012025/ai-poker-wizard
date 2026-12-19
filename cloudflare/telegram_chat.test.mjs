import test from 'node:test';
import assert from 'node:assert/strict';
import {handleTelegram} from './telegram.ts';

const user={id:17,first_name:'user'};
function message(fields={text:'AA BTN 30bb'}) {
  return {update_id:123,message:{message_id:90,date:12,chat:{id:17,type:'private'},from:user,...fields}};
}
function setup(t,{access=true,linked=true,result={state:'bmV3'},claimed=true,snapshot='b2xk',work}={}) {
  const calls=[],hands=[],lookups=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const request=new Request(url,init);
    const target=new URL(request.url);
    if (target.origin==="https://api.telegram.org") {
      calls.push({name:"sendMessage",body:await request.json()});
      return Response.json({ok:true});
    }
    assert.equal(target.origin,'https://db.example.org');
    if (target.pathname.endsWith('/users')) {
      lookups.push(target.searchParams.get("gto_refresh_token"));
      assert.equal(target.searchParams.get('user_id'),'eq.17');
      return Response.json(linked?[{user_id:17,gto_access_token:'sample',
        gto_access_token_exp:access?'2099-01-01':'2001-01-01'}]:[]);
    }
    const name=target.pathname.split('/').pop();
    calls.push({name,body:await request.json()});
    if(name==='claim_telegram_chat') return Response.json({claimed,state:snapshot});
    return Response.json(true);
  });
  const env={SUPABASE_URL:'https://db.example.org',SUPABASE_SECRET_KEY:'mock',
    ADMIN_CHAT_ID:'1',APW_ALLOWED_TELEGRAM_ID:'2',GTOW_SYNC_PEPPER:'x'.repeat(32),APW_HAND_KEY:'key',
    HANDS:{fetch:async(url,init)=>{
      assert.equal(url,'https://hands.internal/run');
      assert.equal(init.headers['X-APW-Hands'],'key');
      hands.push(JSON.parse(init.body));
      return work?work(init.signal):Response.json({result});
    }}};
  return {env,calls,hands,lookups};
}

for (const fields of [{text:'CO 15bb'},{photo:[{file_id:'id'}],caption:'CO'}]) {
  test('transfer compressed session and save under same lease for '+Object.keys(fields)[0],async t=>{
    const {env,calls,hands,lookups}=setup(t);
    const update=message(fields);
    assert.equal(await handleTelegram(update,env),true);
    assert.deepEqual(lookups,["neq."]);
    assert.deepEqual(hands[0].body,{message:update.message,state:'b2xk'});
    assert.equal(hands[0].uid,user.id);
    assert.equal(hands[0].access.token,'sample');
    assert.equal(hands[0].path,'telegram/chat');
    assert.deepEqual(calls.map(x=>x.name),['claim_telegram_chat','finish_telegram_chat']);
    assert.equal(calls[0].body.p_user,user.id);
    assert.equal(calls[0].body.p_lease,calls[1].body.p_lease);
    assert.equal(calls[1].body.p_state,'bmV3');
    assert.ok(!JSON.stringify(calls).includes('sample'));
  });
}

test('sensitive or unsupported messages are left untouched for the origin',async t=>{
  const {env,calls,hands}=setup(t);
  for(const fields of [{text:'/settoken test'},{text:'TM23'},{text:'請畫 range 圖'},{text:'查手牌 123456'},
      {text:'https://app.gtowizard.com/shared-hand/test'},{document:{}},
      {photo:[{}],media_group_id:'12'}, {text:'test',message_thread_id:1},
      {text:'test',from:{id:99}}, {text:'test',chat:{id:17,type:'group'}}])
    assert.equal(await handleTelegram(message(fields),env),false);
  for(const key of ['ADMIN_CHAT_ID','APW_ALLOWED_TELEGRAM_ID','OWNER_CHAT_ID'])
    assert.equal(await handleTelegram(message(),{...env,[key]:'17'}),false);
  assert.deepEqual([calls,hands],[[],[]]);
});
for(const options of [{access:false},{linked:false}]) {
  test('check '+JSON.stringify(options)+' before claim',async t=>{
    const {env,calls,hands}=setup(t,options);
    assert.equal(await handleTelegram(message(),env),false);
    assert.deepEqual([calls,hands],[[],[]]);
  });
}
test('completed update does not invoke another analysis',async t=>{
  const {env,calls,hands}=setup(t,{claimed:false});
  assert.equal(await handleTelegram(message(),env),true);
  assert.equal(calls.length,1);
  assert.equal(hands.length,0);
});
test('unsupported session yields lease back to origin',async t=>{
  const {env,calls}=setup(t,{result:{fallback:true}});
  assert.equal(await handleTelegram(message(),env),false);
  assert.equal(calls.at(-1).name,'finish_telegram_command');
  assert.equal(calls.at(-1).body.p_sent,false);
});
test('missing state retries without erasing saved context',async t=>{
  const {env,calls}=setup(t,{result:{}});
  await assert.rejects(handleTelegram(message(),env));
  assert.equal(calls.at(-1).name,'finish_telegram_command');
  assert.equal(calls.at(-1).body.p_sent,false);
});
test('in-flight analysis renews lease and stops renewing after delivery',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const entered=Promise.withResolvers(), release=Promise.withResolvers();
  const {env,calls}=setup(t,{work:async()=>{
    entered.resolve();
    await release.promise;
    return Response.json({result:{state:null}});
  }});
  const running=handleTelegram(message(),env);
  await entered.promise;
  t.mock.timers.tick(30000);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls[1].name,'renew_telegram_chat');
  assert.equal(calls[1].body.p_lease,calls[0].body.p_lease);
  release.resolve();
  assert.equal(await running,true);
  t.mock.timers.tick(60000);
  assert.equal(calls.length,3);
});

const clear={text:'/clear',entities:[{type:'bot_command',offset:0,length:6}]};

test('clear needs no linked solver and persists only the resulting snapshot',async t=>{
  const {env,calls,hands}=setup(t,{linked:false,result:{state:null}});
  env.OWNER_CHAT_ID='17';
  assert.equal(await handleTelegram(message({...clear,text:'/clear extra'}),env),false);
  assert.equal(await handleTelegram(message(clear),env),true);
  assert.equal(hands.length,1);
  assert.equal(hands[0].access,null);
  assert.equal(hands[0].body.state,'b2xk');
  assert.equal(calls[1].name,'finish_telegram_chat');
  assert.equal(calls[1].body.p_state,null);
  assert.equal(calls[1].body.p_lease,calls[0].body.p_lease);
});

test('failed clear reply releases lease without writing state',async t=>{
  const {env,calls}=setup(t,{work:async()=>new Response(null,{status:503})});
  await assert.rejects(handleTelegram(message(clear),env));
  assert.equal(calls[1].name,'finish_telegram_command');
  assert.equal(calls[1].body.p_sent,false);
});

test('an invalid snapshot cannot turn a live session into a blank one',async t=>{
  const {env,calls,hands}=setup(t,{snapshot:'',result:{state:null}});
  await assert.rejects(handleTelegram(message(clear),env));
  assert.equal(hands.length,0);
  assert.equal(calls[1].body.p_sent,false);
});

test('unlinked private user gets pairing instructions without running analysis or replacing state',async t=>{
  const {env,calls,hands}=setup(t,{linked:false});
  env.BOT_TOKEN='test';
  assert.equal(await handleTelegram(message(),env),true);
  assert.deepEqual(calls.map(c=>c.name),['claim_telegram_chat','sendMessage','finish_telegram_command']);
  assert.equal(calls[1].body.chat_id,17);
  assert.match(calls[1].body.text,/\/pair/);
  assert.equal(calls[2].body.p_sent,true);
  assert.equal(hands.length,0);
});

for(const snapshot of [null,'b2xk']) {
  test('identical '+(snapshot?'packed':'empty')+' sessions finish delivery without rewriting chat state',async t=>{
    const {env,calls}=setup(t,{snapshot,result:{state:snapshot}});
    assert.equal(await handleTelegram(message(),env),true);
    assert.equal(calls[1].name,'finish_telegram_command');
    assert.deepEqual(calls[1].body,{p_update:123,p_lease:calls[0].body.p_lease,p_sent:true});
  });
}

test('an ordinary chat can share its delivery-scoped account lookup with fallback',async t=>{
  const {env,lookups,calls}=setup(t,{result:{fallback:true}});
  const ids=[];
  const lookup=async uid=>{
    ids.push(uid);
    return {access:{token:'fixture',client:null,expiry:Date.now()+60000}};
  };
  assert.equal(await handleTelegram(message(),env,lookup),false);
  assert.deepEqual(ids,[17]);
  assert.deepEqual(lookups,[]);
  assert.equal(calls.at(-1).body.p_sent,false);
});

test('private database handles chat with fresh access for the same user only',async t=>{
  const {env,calls,hands,lookups}=setup(t);
  const names=[];
  let row={user_id:18,gto_access_token:'sample',gto_access_token_exp:'2099-01-01'};
  env.TELEGRAM_DB={
    async account(uid){assert.equal(uid,17);return row;},
    async rpc(name){
      names.push(name);
      return {data:name==='claim_telegram_chat'?{claimed:true,state:null}:true,error:null};
    }
  };
  assert.equal(await handleTelegram(message(),env),false);
  row={...row,user_id:17,gto_access_token_exp:'2001-01-01'};
  assert.equal(await handleTelegram(message(),env),false);
  row.gto_access_token_exp='2099-01-01';
  assert.equal(await handleTelegram(message(),env),true);
  assert.deepEqual(hands.map(h=>h.uid),[17]);
  assert.deepEqual(names,['claim_telegram_chat','finish_telegram_chat']);
  assert.deepEqual([...calls,...lookups],[]);
});
