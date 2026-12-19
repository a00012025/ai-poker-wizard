// A transaction pins one PostgreSQL connection, including across awaited work.
export async function transaction(client,run) {
  try {
    await client.connect();
    await client.query('BEGIN');
    try {
      const value=await run(client);
      await client.query('COMMIT');
      return value;
    } catch(error) {
      await client.query('ROLLBACK');
      throw error;
    }
  } finally {
    await client.end();
  }
}

async function tryLock(client,id) {
  const {rows}=await client.query(
    "SELECT pg_try_advisory_xact_lock(hashtextextended('gtow-session:' || $1::text,0)) AS held",
    [id]);
  if(typeof rows[0]?.held!=='boolean') throw Error('Missing lock result');
  return rows[0].held;
}

export async function checkLocks(connect) {
  // Synthetic keys cannot collide with numeric Telegram IDs in the same namespace.
  const id='probe-'+crypto.randomUUID();
  const rollback=Error('intentional rollback');
  try {
    await transaction(connect(),async first=>{
      if(!await tryLock(first,id)) throw Error('First lock unavailable');
      await transaction(connect(),async second=>{
        if(await tryLock(second,id)) throw Error('Concurrent acquisition');
        if(!await tryLock(second,id+'-other')) throw Error('Unrelated lock blocked');
      });
      throw rollback;
    });
  } catch(error) {
    if(error!==rollback) throw error;
  }
  if(!await transaction(connect(),client=>tryLock(client,id))) throw Error('Lock not released');
}
