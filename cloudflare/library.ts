import {pairedRequest, reply} from "./paired.ts";
import type {SyncEnv} from "../supabase/functions/gtow-sync/handler.ts";

class Invalid extends Error {}

function fields(body: Record<string, unknown>) {
  function field(name: string, max: number) {
    const value = body[name] === undefined ? '' : body[name];
    if (typeof value !== 'string' || [...value].length > max || value.includes('\0')) {
      throw new Invalid('請確認收藏欄位與長度。');
    }
    return value.trim();
  }
  const label = field('label',120);
  const note = field('note',2000);
  const {kind,done=false} = body;
  if (!label || typeof done !== 'boolean' || (kind !== 'study' && kind !== 'drill')) {
    throw new Invalid('請填寫收藏名稱與類型。');
  }
  const url = kind === 'drill' ? field('url',8192) : '';
  const hand_text = kind === 'study' ? field('text',4000) : '';
  if (kind === 'drill' && !url.startsWith('https://app.gtowizard.com/')) {
    throw new Invalid('請使用 GTO Wizard 練習連結。');
  }
  if (kind === 'study' && !hand_text) throw new Invalid('請提供手牌。');
  return {label, note, kind, url, hand_text, done};
}

export async function libraryFetch(request: Request, env: SyncEnv) {
  const path = new URL(request.url).pathname;
  if (request.method !== 'POST' || !['/v1/library','/v1/library/save','/v1/library/delete'].includes(path)) {
    return reply({error:'找不到功能'},404);
  }
  try {
    const context = await pairedRequest(request,env);
    if (context instanceof Response) return context;
    const {db,owner,body} = context;
    const library = () => db.from("companion_library");
    if (path !== "/v1/library") {
      const remove = path === '/v1/library/delete';
      if (remove || 'id' in body) {
        if (typeof body.id !== 'string' ||
            !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.id)) {
          throw new Invalid('請確認收藏編號。');
        }
        const change = remove ? library().delete()
          : library().update({...fields(body),updated_at:new Date().toISOString()});
        const {data,error} = await change.eq('user_id',owner).eq('id',body.id).select('id');
        if (error) throw error;
        if (!data?.length) return reply({error:'找不到收藏'},404);
      } else {
        const {error} = await library().insert({...fields(body),user_id:owner});
        if (error) throw error;
      }
    }
    const {data,error} = await library().select('id,label,note,kind,url,text:hand_text,done,updated_at')
      .eq('user_id',owner).order('updated_at',{ascending:false});
    if (error) throw error;
    return reply({items:data});
  } catch (err) {
    if (err instanceof Invalid) return reply({error:err.message},400);
    return reply({error:'收藏暫時無法使用，請稍後重試。'},503);
  }
}
