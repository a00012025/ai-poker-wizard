// node cloudflare/build-reply-equity.mjs [--source <study dir>] [--workers 4]
// Every dependency is local. Restarting reuses completed scenes in --cache.
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {isMainThread,Worker,parentPort} from 'node:worker_threads';
import {encodeKept,encodeReply,legalReplies,replyLine,withThinReplies} from './study/reply-weights.js';
import {showdownRates} from './study/runout.js';

function compute({meta,opponents}){
  const rows=[],kept=[];
  for(const combo of meta.combos.match(/..../g)){
    const legal=legalReplies(combo,opponents);
    const rates=showdownRates(meta.board,combo,legal.map(r=>r.combo));
    rows.push(encodeReply(meta.actions,legal,rates));
    kept.push(encodeKept(legal,rates));
  }
  return {rows,kept};
}

async function scenes(source){
  const load=name=>import(pathToFileURL(resolve(source,name)).href);
  const {default:nodes}=await load('data.js');
  const {suitDecisions}=await load('suit-decisions.js');
  const charts=JSON.parse(readFileSync(resolve(source,'equity.json'),'utf8'));
  const thin=JSON.parse(readFileSync(resolve(source,'thin-replies.json'),'utf8'));
  const jobs=[];
  for(const [id,chart] of Object.entries(charts)){
    const node=nodes[id],actions=node.actions.map(a=>a.code);
    if(!actions.includes('F')||!actions.includes('C'))continue;
    const {hero,actor}=replyLine(id,nodes);
    const {board,line,mode,depth,players}=chart;
    if(mode!==node.mode||board!==node.board||depth!==node.depth||line.join('/')!==node.line.join('/')||
       Object.keys(players).length!==2||!players[hero]||!players[actor])throw new Error('Invalid reply node '+id);
    const combos=players[hero].rows.map(r=>r[0]);
    const published=suitDecisions(id).map(({combo,reach,freq})=>({combo,reach,freq}));
    if(!combos.length||new Set(combos).size!==combos.length||combos.some(s=>s.length!==4)||
       published.length!==players[actor].rows.length||!published.length)
      throw new Error('Incomplete reply ranges '+id);
    const meta={board,line,depth,actor,hero,actions,combos:combos.join('')};
    const opponents=withThinReplies(meta,published,thin[id]);
    jobs.push({id,meta,opponents});
  }
  if(!jobs.length)throw new Error('No heads-up reply nodes');
  return jobs;
}

function save(file,value){
  const tmp=file+'.'+process.pid+'.tmp';
  writeFileSync(tmp,JSON.stringify(value)+'\n');
  renameSync(tmp,file);
}

async function generate({source,output,workers,cache}){
  if(!Number.isInteger(+workers)||+workers<1||+workers>4)throw new Error('Use 1–4 workers');
  const jobs=await scenes(source),pending=[];
  const version=createHash('sha256');
  for(const file of ['./build-reply-equity.mjs','./study/runout.js','./study/reply-weights.js']){
    version.update(readFileSync(new URL(file,import.meta.url)));
  }
  mkdirSync(cache,{recursive:true});
  function finish(job,{rows,kept}){
    const {combos,actions}=job.meta;
    const invalid=v=>v!==null&&(!Number.isInteger(v)||v<0||v>100000);
    if(rows.length*4!==combos.length||kept.length!==rows.length||kept.some(invalid)||
       rows.some(r=>r.length!==actions.length||r.some(invalid)))throw new Error('Bad reply rows '+job.id);
    job.rows=rows;
    job.kept=kept;
  }
  for(const job of jobs){
    const key=version.copy().update(JSON.stringify(job)).digest('hex');
    job.file=join(cache,key+'.json');
    if(existsSync(job.file))finish(job,JSON.parse(readFileSync(job.file,'utf8')));
    else pending.push(job);
  }
  const cost=j=>j.meta.combos.length*j.opponents.length;
  pending.sort((a,b)=>cost(b)-cost(a));
  console.log('Reply nodes:',jobs.length,'cached:',jobs.length-pending.length);
  const pool=[];
  function start(){
    const worker=new Worker(new URL(import.meta.url));
    pool.push(worker);
    return new Promise((done,fail)=>{
      worker.on('error',fail);
      worker.on('exit',code=>{if(code)fail(new Error('Reply worker exited '+code))});
      function next(){
        const job=pending.shift();
        if(!job)return done();
        worker.once('message',result=>{
          try{
            finish(job,result);
            save(job.file,result);
            console.log(job.id,result.rows.length);
            next();
          }catch(e){fail(e)}
        });
        worker.postMessage({meta:job.meta,opponents:job.opponents});
      }
      next();
    });
  }
  try{
    await Promise.all(Array.from({length:Math.min(+workers,pending.length)},start));
  }finally{
    await Promise.all(pool.map(w=>w.terminate()));
  }
  save(output,Object.fromEntries(jobs.map(({id,meta,rows,kept})=>[id,{...meta,rows,kept}])));
}

if(isMainThread){
  const {values}=parseArgs({options:{
    source:{type:'string',default:fileURLToPath(new URL('./study/',import.meta.url))},
    output:{type:'string',default:fileURLToPath(new URL('./study/reply-equity.json',import.meta.url))},
    workers:{type:'string',default:'4'},
    cache:{type:'string',default:join(tmpdir(),'ai-poker-wizard-reply-equity')},
  }});
  await generate(values);
}else{
  parentPort.on('message',job=>parentPort.postMessage(compute(job)));
}
