// Internal service binding only. The HTTP entrypoint never accepts a query.
import {WorkerEntrypoint,RpcTarget} from 'cloudflare:workers';
import {Client,types} from 'pg';

class Connection extends RpcTarget {
  #client;
  constructor(client) { super(); this.#client=client; }
  async query(text,encoded) {
    try {
      const values=JSON.parse(encoded,(_,v)=>v && typeof v==='object' && !Array.isArray(v) &&
        Object.hasOwn(v,'$bytes')?Buffer.from(v.$bytes,'base64'):v);
      const {command,rowCount,fields,rows}=await this.#client.query({
        text,values,rowMode:'array',types:{getTypeParser(oid,format) {
          if([1082,1114,1184,114,3802].includes(oid)) return v=>v;
          if(oid===17) return v=>types.getTypeParser(oid,format)(v).toString('base64');
          return types.getTypeParser(oid,format);
        }},
      });
      const status=command==='INSERT'?'INSERT 0 '+rowCount:
        rowCount==null?command:command+' '+rowCount;
      return JSON.stringify({fields:fields.map(f=>[f.name,f.dataTypeID]),rows,status});
    } catch(e) {
      return JSON.stringify({error:/^[A-Z0-9]{5}$/.test(e.code)?e.code:'database'});
    }
  }
  async many(sql,encoded) {
    const rows=JSON.parse(encoded,(_,v)=>v && typeof v==="object" && Object.hasOwn(v,"$bytes")?Buffer.from(v.$bytes,"base64"):v);
    try {
      for(const values of rows) await this.#client.query(sql,values);
    } catch { throw Error("Database batch failed"); }
  }
  async close(){await this.#client.end();}
}
export default class extends WorkerEntrypoint {
  mode(name){return Object.hasOwn(MODES,name)?MODES[name]:null;}
  fetch(){return new Response(null,{status:404});}
  async open(key) {
    if(!key || key!==this.env.APW_DB_KEY) throw Error('Forbidden');
    const client=new Client({connectionString:this.env.DB.connectionString,connectionTimeoutMillis:10000});
    try {
      await client.connect();
      return new Connection(client);
    } catch {
      await client.end();
      throw Error('Database unavailable');
    }
  }
}
