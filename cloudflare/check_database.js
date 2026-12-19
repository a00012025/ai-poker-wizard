import {Client} from 'pg';
import {checkLocks} from './transactions.js';

export default {
  async fetch(req,env) {
    if(req.method!=='POST' || !env.PROBE_KEY || req.headers.get('Authorization')!=='Bearer '+env.PROBE_KEY)
      return new Response(null,{status:403});
    try {
      await checkLocks(()=>new Client({connectionString:env.DB.connectionString,connectionTimeoutMillis:8000}));
      return new Response('OK');
    } catch {
      return new Response(null,{status:503});
    }
  }
};
