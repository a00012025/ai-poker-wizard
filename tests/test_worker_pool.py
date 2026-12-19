import asyncio
import json
from datetime import datetime, timezone
from uuid import UUID

import pytest

from src.worker_pool import Pool


class Stub:
    def __init__(self):
        self.calls = []

    async def open(self,key):
        assert key=='internal'
        return self

    async def query(self,sql,args):
        self.calls.append((sql,json.loads(args)))
        return json.dumps({'fields':[['id',20],['at',1184],['key',2950],['doc',3802],['n',17]],
                           'rows':[['9223372036854775000','2026-01-01T00:00:00+00:00',
                                    '00000000-0000-0000-0000-000000000001','{"x":1}','AQI=']],
                           'status':'UPDATE 1'})

    async def close(self):
        self.calls.append(('CLOSED',[]))


def test_native_types_and_rollback():
    stub=Stub()
    async def run():
        pool=Pool(stub,'internal',17)
        async with pool.acquire() as c:
            async with c.transaction():
                with pytest.raises(ValueError):
                    async with c.transaction():
                        row=await c.fetchrow('read',9223372036854775000)
                        assert row['id']==row[0]==9223372036854775000
                        assert row['doc']=='{"x":1}' and row['n']==b'\x01\x02'
                        assert row['at']==datetime(2026,1,1,tzinfo=timezone.utc)
                        assert row['key']==UUID(int=1)
                        raise ValueError
                assert await c.execute('write',row['at'],row['key'])=='UPDATE 1'
    asyncio.run(run())
    names=[s.split()[0] for s,a in stub.calls]
    assert names[0]=='BEGIN' and names[-2:]==['COMMIT','CLOSED']
    assert 'SAVEPOINT' in names and 'ROLLBACK' in names
    assert dict(stub.calls)['read']==['9223372036854775000']


def test_batch_uses_one_rpc_with_typed_parameters():
    class Batch(Stub):
        async def many(self,sql,rows):
            self.calls.append((sql,json.loads(rows)))
    stub=Batch()
    asyncio.run(Pool(stub,'internal',17).executemany('insert',[(n,b'x') for n in range(200)]))
    assert sum(sql=='insert' for sql,_ in stub.calls)==1
    assert len(dict(stub.calls)['insert'])==200
    assert dict(stub.calls)['insert'][199]==[199,{'$bytes':'eA=='}]


@pytest.mark.parametrize("uid", [None, True, 0, -12, "42"])
def test_pool_refuses_missing_or_invalid_telegram_identity(uid):
    with pytest.raises(ValueError):
        Pool(Stub(), "internal", uid)


def test_scoped_rpc_counts_and_failure_cleanup():
    class Fast(Stub):
        async def open(self,key):
            self.calls.append(("open",key))
            return await super().open(key)

        async def openMember(self,key,uid):
            self.calls.append(("openMember", (key, uid)))
            return self

        async def memberQuery(self,key,uid,sql,params):
            self.calls.append((sql,(key,uid,json.loads(params))))
            return '{"fields":[["id",20]],"rows":[["17"]]}'

        async def finish(self,commit):
            self.calls.append(("finish",commit))

    async def run():
        db=Fast()
        pool=Pool(db,"internal",17)
        row=await pool.fetchrow("read",b'x')
        assert len(db.calls)==1
        assert row[0]==17 and db.calls[0][1]==("internal",17,[{"$bytes":"eA=="}])
        db.calls.clear()
        async with pool.acquire() as conn:
            await conn.execute("write")
            await conn.execute("update")
        assert len(db.calls)==4 and db.calls[-1]==("finish",True)
        db.calls.clear()
        with pytest.raises(ValueError):
            async with pool.acquire() as conn:
                async with conn.transaction():
                    raise ValueError()
        assert ("ROLLBACK TO SAVEPOINT apw_1",[]) in db.calls and db.calls[-1]==("finish",False)
    asyncio.run(run())
