import {createClient} from '@supabase/supabase-js';
import {authenticateDevice, readBody, syncService, type SyncEnv}
  from '../supabase/functions/gtow-sync/handler.ts';

export function reply(body: object, status=200) {
  return Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
}

export async function pairedRequest(request: Request, env: SyncEnv) {
  const service = syncService(env,createClient);
  const auth = await authenticateDevice(request,service);
  if (!auth || !Number.isSafeInteger(auth.device.user_id)) {
    return reply({error:'請重新配對此裝置'},401);
  }
  try {
    const body = await readBody(request,65536);
    return {db:service.db,owner:auth.device.user_id,deviceId:auth.device.id,body};
  } catch (err) {
    if (err instanceof Error && err.message === 'BODY_TOO_LARGE') return reply({error:'請縮短輸入內容'},413);
    return reply({error:'請確認輸入內容與手牌格式'},400);
  }
}
