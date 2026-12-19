"""Execute admitted operations using only the identity on the claimed ticket."""
import asyncio

from src.companion import operations, study, training
from src.gtow.cache import operation_cache


async def run_operation(pool, uid, path, body):
    handle = study.handle if path.startswith("study/") else training.handle
    with operation_cache():
        return await asyncio.wait_for(handle(pool, uid, "/" + path, body), timeout=240)


async def execute_operation(pool, ticket: str):
    await operations.execute(pool, ticket, run_operation)
