import {compileFunction} from 'node:vm';
import {unpackStudy} from './study-wire.mjs';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {decisionMenu} from './study-store.mjs';
import {includeLowReach} from './study/low-reach.js';
import {census} from './study/coverage.js';
import {build} from "esbuild";
import {browserPrograms} from "./browser-programs.mjs";
import {createHash} from "node:crypto";
import {mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {basename,join} from "node:path";
import {pathToFileURL} from "node:url";
import {gzipSync} from "node:zlib";
import {pipeline} from 'node:stream/promises';

// esbuild's ASCII mode leaves regular expressions untouched. Escape *all*
// non-ASCII code units so one localized regex cannot widen a 20 MiB script.
const ascii=text=>text.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));

// The book is built once. Only its public routes and validators enter
// the Worker. The source compiled here is our bundle, never request input.
async function renderIndex(source,files,paths,layout,coverage,hash){
  const inputs=Object.defineProperties({...files},{
    $chunks:{value:layout.chunks},$related:{value:layout.related},$spreads:{value:layout.reportSpreads},
  });
  const {toolRoutes,equityIndex,publication,studySources,solutionLinks,turnShapes,bookStyle,readerMenu,courseCounts}=compileFunction(source+'\nreturn studyPages;',
    ['STUDY_PATHS','STUDY_COVERAGE','STUDY_DATA'])(paths,coverage,inputs);
  const client=await browserPrograms(files,solutionLinks(),turnShapes());
  const byTable=new Map(Object.entries(files).map(([name,tab])=>[tab,name]));
  const order=studySources.map(tab=>byTable.get(tab));
  if(order.some(name=>!name))throw Error('Missing decision source');
  const assets={},tags={};
  const sheet='/study/styles/book-'+hash(bookStyle).slice(0,24)+'.css';
  for(const [path,type,body] of publication(sheet,client.programs)){
    if(!body||Object.hasOwn(tags,path))throw new Error('Duplicate or empty publication '+path);
    assets[path+(type==='text/html'?'.html':'')]=body;
    tags[path]={type,etag:'W/"'+hash(body)+'"'};
  }
  return {assets,tags,order,client,readerMenu,toolRoutes,courseCounts,equity:equityIndex(client.programs)};
}

// Public URLs always describe the original text. Keep directories and
// reference tables as text. Every preflop and board slice occupies one
// independent gzip member in the existing binary module.
function storeSlices({data,index,paths,versions}){
  const slices=Object.entries(index).map(([key,range])=>({
    key,raw:data.slice(...range),compressed:!!decisionMenu(key),
  }));
  const text=slices.filter(s=>!s.compressed).map(s=>s.raw).join('');
  const members=[],bounds={},registry={},staticFiles={};
  let plain=0,packed=text.length;
  for(const {key,raw,compressed} of slices){
    staticFiles[paths[key]]=raw;
    if(compressed){
      const member=gzipSync(raw);
      members.push(member);
      bounds[key]=[packed,packed+member.length];
      packed+=member.length;
    }else{
      bounds[key]=[plain,plain+raw.length];
      plain+=raw.length;
    }
    registry[paths[key]]=[...bounds[key],'W/"'+versions[key]+'"'];
  }
  return {text,boards:Buffer.concat(members),bounds,registry,staticFiles};
}

// Embedded in both lazy Worker modules. Workers give us an ArrayBuffer,
// while the self-contained preview already provides a Uint8Array.
function openSlices(text,boards,gunzip){
  const bytes=boards instanceof Uint8Array?boards:new Uint8Array(boards);
  return {slice(start,end){
    if(start<text.length)return text.slice(start,end);
    return gunzip(bytes.subarray(start-text.length,end-text.length)).toString('utf8');
  }};
}

export async function bundleSiteModules() {
  // Include the same immutable snapshots only once in the Worker upload.
  const files=new Map();
  const decisions=new Set();
  const nodeIndex=new URL('study/data.js',import.meta.url).pathname;
  const plugins=[{name:"study-data",setup(ctx){
    // Count the snapshots imported by the decision index, using this build's
    // JSON. Reconstructing every solver URL per directory visit is expensive.
    ctx.onResolve({filter:/\.json$/},({path,importer})=>{
      if(importer===nodeIndex&&path==='./'+basename(path))decisions.add(basename(path));
    });
    ctx.onLoad({filter:/\/study\/[^/]+\.json$/}, async ({path})=>{
      const key=basename(path);
      if(!files.has(key)){
        const data=JSON.parse(await readFile(path,"utf8"));
        if(key==='lesson-actions.json'){
          const excerpts=new URL('study/content/preflop/rare-responses.json',import.meta.url);
          files.set(key,includeLowReach(data,JSON.parse(await readFile(excerpts,'utf8'))));
        }else files.set(key,data);
      }
      return {contents:"export default STUDY_DATA["+JSON.stringify(key)+"]",loader:"js"};
    });
  }}];
  // No solver plugin here. Keep the reader's dependencies independent of
  // snapshots, the article catalog and the full research program.
  const reader=await build({
    entryPoints:[new URL("study/reader-boot.js",import.meta.url).pathname],
    bundle:true,format:"esm",target:"es2022",write:false,minify:true,charset:"utf8",
  });
  const pages = await build({
    plugins,
    entryPoints: [new URL("study-pages.js", import.meta.url).pathname],
    bundle: true,
    target: "es2022",
    format: "iife",globalName:'studyPages',
    minify:true,charset:"utf8",
    write: false,
  });
  const tools=await build({
    plugins,entryPoints:[new URL('study-tools.js',import.meta.url).pathname],
    bundle:true,format:'iife',globalName:'toolPages',target:'es2022',write:false,minify:true,charset:'utf8',
    metafile:true,
  });
  if(Object.keys(tools.metafile.inputs).some(name=>name.endsWith('study/catalog.js')))
    throw new Error('The tool renderer must not initialize the textbook');
  const license=await readFile(new URL("./node_modules/three/LICENSE",import.meta.url),"utf8");
  const film=await build({
    entryPoints:[new URL("deal.js",import.meta.url).pathname],bundle:true,format:"iife",
    target:"es2022",write:false,minify:true,charset:"ascii",legalComments:"inline",
  });
  const entry=await build({
    entryPoints:[new URL('site.js',import.meta.url).pathname],
    bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
    loader:{'.png':'binary','.webp':'binary','.woff2':'binary'},external:['./study-pages.js','./study-program.js'],
  });
  const sorted=Object.fromEntries([...files].sort(([a],[b])=>a.localeCompare(b)));
  const report=census([...decisions].flatMap(name=>Object.values(files.get(name))));
  const layout=sliceStudy(sorted);
  const {paths}=layout;
  const hash=text=>createHash('sha256').update(text).digest('hex');
  const {text,boards,bounds,registry,staticFiles}=storeSlices(layout);
  const unpack='const unpackStudy='+unpackStudy.toString()+';const applySlice='+applySlice.toString()+';\n';
  const pageSource=pages.outputFiles[0].text;
  const {assets,tags,order,client,readerMenu,toolRoutes,courseCounts,equity}=await renderIndex(pageSource,sorted,paths,layout,report,hash);
  const {programs,bodies:modules,shell}=client;
  const etags=Object.fromEntries(Object.entries(modules).map(([path,text])=>[path,'W/"'+hash(text)+'"']));
  const browser='const STUDY_PROGRAMS='+JSON.stringify(programs)+';\n';
  const main=unpack+browser+'const STUDY_PATHS='+JSON.stringify(layout.rootPaths)+';\n'+
    'const DECISION_FILES='+JSON.stringify(order)+';\n'+shell;
  const code=browser+'const STUDY_MENU='+JSON.stringify(readerMenu)+';\n'+reader.outputFiles[0].text;
  const lightweight=JSON.stringify({code,etag:'W/"'+hash(code)+'"'});
  // Worker requests for the application, data slices or documents all use
  // the same snapshot. A 304 never needs to open either data module.
  const wire='import text from "./study-data.txt";import boards from "./study-boards.bin";\n'+
    'import {gunzipSync} from "node:zlib";const DATA=('+openSlices.toString()+')(text,boards,gunzipSync);\n';
  const renderer=wire+browser+'const STUDY_PATHS='+JSON.stringify(paths)+';\n'+unpack+
    'const STUDY_MEMO=new Map();const STUDY_DATA=('+readSlices.toString()+')(DATA,'+
    JSON.stringify(bounds)+','+JSON.stringify(layout.manifest)+',unpackStudy,STUDY_MEMO);\n';
  const cacheVersion=hash(main+JSON.stringify(etags)+lightweight+tools.outputFiles[0].text+JSON.stringify(tags)).slice(0,16);
  return {
    'site.js':'const TOOL_ROUTES='+JSON.stringify(toolRoutes)+';const EQUITY_INDEX='+JSON.stringify(equity)+';const CACHE_VERSION='+JSON.stringify(cacheVersion)+';const DEAL_SCRIPT='+JSON.stringify("/*"+license+"*/\n"+film.outputFiles[0].text)+';const STUDY_COUNTS='+JSON.stringify(courseCounts)+';const STUDY_CODE='+JSON.stringify(etags)+';const STUDY_INDEX='+JSON.stringify(tags)+';const STUDY_READER='+lightweight+';const STUDY_ETAG='+JSON.stringify('W/"'+hash(main)+'"')+
      ';const STUDY_ASSETS='+JSON.stringify(registry)+';\n'+entry.outputFiles[0].text,
    assets:{...assets,...staticFiles,...modules},
    'study-pages.js':renderer+tools.outputFiles[0].text+'\nexport const {renderStudy}=toolPages;\n',
    'study-program.js':wire+'export const code='+JSON.stringify(modules)+';\nexport function slice(i,j){return DATA.slice(i,j)}\nexport default ['+JSON.stringify(main)+'];\n',
    'study-data.txt':text,
    'study-boards.bin':boards,
  };
}

// Offline previews and browser tests load one self-contained module. Bundle
// the same public modules, including their dynamic imports.
export async function bundleSite(prebuilt){
  const {assets,...modules}=prebuilt??await bundleSiteModules();
  const bounds={},members=[];
  let offset=0;
  for(const [path,body] of Object.entries(assets)){
    const part=gzipSync(body,{level:1});
    bounds[path]=[offset,offset+=part.length];
    members.push(part);
  }
  modules['preview.bin']=Buffer.concat(members);
  modules['preview.js']=`import worker from './site.js';
    import files from './preview.bin';
    import {gunzipSync} from 'node:zlib';
    const bounds=${JSON.stringify(bounds)};
    const STUDY_PUBLIC={async fetch(url){
      const range=bounds[new URL(url).pathname];
      return range?new Response(gunzipSync(files.subarray(...range))):new Response(null,{status:404});
    }};
    export default {fetch:request=>worker.fetch(request,{STUDY_PUBLIC})};`;
  // Sending the binary textbook over esbuild's JS plugin pipe takes minutes.
  // Let the same bundler read the inputs and write its output directly.
  const dir=await mkdtemp(join(tmpdir(),'apw-preview-'));
  try {
    for(const [name,body] of Object.entries(modules)){
      if(name!==basename(name))throw Error('Unexpected preview module path');
      await writeFile(join(dir,name),body);
    }
    await build({
      absWorkingDir:dir,entryPoints:['./preview.js'],outfile:'worker.mjs',
      bundle:true,format:'esm',target:'es2022',minify:true,charset:'utf8',
      external:['node:zlib'],loader:{'.bin':'binary','.txt':'text'},
    });
    return Buffer.from(ascii(await readFile(join(dir,'worker.mjs'),'utf8')));
  }finally{
    await rm(dir,{recursive:true,force:true});
  }
}

// The local deployment pipe accepts one JSON object. A course can exceed
// V8's string limit, so never concatenate the asset bodies into one string.
export function* deploymentChunks({assets,...modules}){
  yield '{"assets":{';
  let first=true;
  for(const [path,body] of Object.entries(assets)){
    yield (first?'':',')+JSON.stringify(path)+':'+JSON.stringify(body);
    first=false;
  }
  yield '}';
  for(const [name,body] of Object.entries(modules)){
    yield ','+JSON.stringify(name)+':';
    yield JSON.stringify(name==='study-boards.bin'?body.toString('base64'):body);
  }
  yield '}';
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if(process.argv[2]==='--modules'){
    const modules=await bundleSiteModules();
    await pipeline(deploymentChunks(modules),process.stdout);
  }else process.stdout.write(await bundleSite());
}
