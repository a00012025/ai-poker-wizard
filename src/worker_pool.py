"""Request-local PostgreSQL adapter for the private Hyperdrive service binding."""
import base64
from contextlib import asynccontextmanager
from datetime import date, datetime
from decimal import Decimal
import json
from uuid import UUID
from src.member_scope import bind_member, validate_user_id
from src.worker_timings import measured, span


def _param(value):
    if isinstance(value, (bytes,bytearray,memoryview)):
        return {"$bytes":base64.b64encode(value).decode()}
    if isinstance(value, (date,datetime)):
        return value.isoformat()
    if isinstance(value, (UUID,Decimal)) or type(value) is int and abs(value)>2**53-1:
        return str(value)
    if isinstance(value, (list,tuple)):
        return [_param(v) for v in value]
    if isinstance(value,dict):
        return json.dumps(value,allow_nan=False)
    return value


_types = {20:int,1700:Decimal,17:base64.b64decode,2950:UUID,1082:date.fromisoformat,
          1114:datetime.fromisoformat,1184:datetime.fromisoformat}


class Record(dict):
    def __getitem__(self,key):
        return tuple(self.values())[key] if isinstance(key,int) else super().__getitem__(key)


class Queries:
    async def fetch(self,sql,*params):
        result=await self._query(sql,params)
        fields=result['fields']
        return [Record((name,_types[oid](v) if v is not None and oid in _types else v)
                       for (name,oid),v in zip(fields,row)) for row in result['rows']]

    async def fetchrow(self,sql,*params):
        rows=await self.fetch(sql,*params)
        return rows[0] if rows else None

    async def fetchval(self,sql,*params,column=0):
        row=await self.fetchrow(sql,*params)
        return row[column] if row else None

    async def execute(self,sql,*params):
        return (await self._query(sql,params))['status']


def _result(encoded):
    data = json.loads(encoded)
    if "error" in data:
        raise RuntimeError("Database operation failed " + data["error"])
    return data


class Connection(Queries):
    def __init__(self,session):
        self.session=session
        self.depth=0

    async def _query(self,sql,params):
        with span("db_query"):
            return _result(await self.session.query(sql,json.dumps(_param(params),allow_nan=False)))

    async def executemany(self,sql,rows):
        with span("db_query"):
            await self.session.many(sql,json.dumps(_param(list(rows)),allow_nan=False))

    @asynccontextmanager
    async def transaction(self):
        nested=self.depth>0
        savepoint=f'apw_{self.depth}'
        await self.execute('SAVEPOINT '+savepoint if nested else 'BEGIN')
        self.depth+=1
        try:
            yield self
        except BaseException:
            await self.execute('ROLLBACK TO SAVEPOINT '+savepoint if nested else 'ROLLBACK')
            raise
        else:
            await self.execute('RELEASE SAVEPOINT '+savepoint if nested else 'COMMIT')
        finally:
            self.depth-=1


class Pool(Queries):
    def __init__(self,binding,key,uid):
        validate_user_id(uid)
        self.uid=uid
        self.binding=binding
        self.key=key

    @asynccontextmanager
    async def acquire(self):
        if hasattr(self.binding, "openMember"):
            session = await measured("db_open", self.binding.openMember(self.key, self.uid))
            conn = Connection(session)
            conn.depth = 1  # openMember has already begun the scoped transaction.
            commit = False
            try:
                yield conn
                commit = True
            finally:
                await measured("db_finish", session.finish(commit))
            return
        # Legacy bindings establish the same transaction one RPC at a time.
        session=await measured("db_open", self.binding.open(self.key))
        try:
            conn = Connection(session)
            async with conn.transaction():
                await bind_member(conn, self.uid)
                yield conn
        finally:
            await measured("db_finish", session.close())

    async def _query(self,sql,params):
        if hasattr(self.binding, "memberQuery"):
            encoded = json.dumps(_param(params), allow_nan=False)
            with span("db_query"):
                return _result(await self.binding.memberQuery(self.key, self.uid, sql, encoded))
        async with self.acquire() as conn:
            return await conn._query(sql,params)

    async def executemany(self,sql,rows):
        async with self.acquire() as conn:
            await conn.executemany(sql,rows)
