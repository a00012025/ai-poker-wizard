import test from 'node:test';
import assert from 'node:assert/strict';
import {transaction,checkLocks} from './transactions.js';

test('rollback and disconnect after an interrupted transaction',async()=>{
  let pending=false;
  const client={
    async connect(){},async end(){assert.equal(pending,false);this.closed=true;},
    async query(sql){ if(sql==='BEGIN') pending=true; if(sql==='ROLLBACK') pending=false; }
  };
  await assert.rejects(transaction(client,async()=>{assert.equal(pending,true);throw Error('interrupted');}),/interrupted/);
  assert.equal(client.closed,true);
});

test('the probe rejects an ineffective lock and a lock that survives rollback',async()=>{
  for(const values of [[true,true],[true,false,true,false]]) {
    const client=()=>({async connect(){},async end(){},async query(sql){
      if(sql.includes('pg_try_advisory_xact_lock')) return {rows:[{held:values.shift()}]};
    }});
    await assert.rejects(checkLocks(client));
  }
});
