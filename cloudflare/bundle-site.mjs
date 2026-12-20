import {compileFunction} from 'node:vm';
import {unpackStudy} from './study-wire.mjs';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {census} from './study/coverage.js';
import {build} from "esbuild";
import {browserPrograms} from "./browser-programs.mjs";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {basename} from "node:path";
import {pathToFileURL} from "node:url";
import {gzipSync} from "node:zlib";

// esbuild's ASCII mode leaves regular expressions untouched. Escape *all*
// non-ASCII code units so one localized regex cannot widen a 20 MiB script.
const ascii=text=>text.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));

// Use the exact same renderer twice: at build time on the public JSON, and
// on demand for articles and spots with the Worker's lazy snapshot. The
// compiled source is our own bundle, never lesson data or request input.
async function renderIndex(source,files,paths,layout,coverage,hash){
  const programs={};
  const inputs=Object.defineProperties({...files},{
    $chunks:{value:layout.chunks},$related:{value:layout.related},
  });
  const {renderStudy:render,studySources,solutionLinks,turnShapes}=compileFunction(source+'\nreturn studyPages;',
    ['STUDY_PATHS','STUDY_COVERAGE','STUDY_DATA','STUDY_MEMO','STUDY_PROGRAMS'])(paths,coverage,inputs,new Map(),programs);
  const client=await browserPrograms(files,solutionLinks(),turnShapes());
  Object.assign(programs,client.programs);
  const byTable=new Map(Object.entries(files).map(([name,tab])=>[tab,name]));
  const order=studySources.map(tab=>byTable.get(tab));
  if(order.some(name=>!name))throw Error('Missing decision source');
  const bodies={},tags={};
  for(const path of ['/study','/study.md','/study/topics.json','/study/search.json']){
    const {body,type}=render(path,false);
    bodies[path]=body;
    tags[path]={type,etag:'W/"'+hash(body)+'"'};
  }
  return {bodies,tags,order,client};
}

// Public URLs always describe the original text. Internally, address the
// plain slices by JS string offsets, followed by independent gzip members
// addressed by byte offsets. Preserve the public catalogue order.
function storeSlices({data,index},hash){
  const slices=Object.entries(index).map(([key,range])=>({
    key,raw:data.slice(...range),board:key.startsWith('b-'),
  }));
  const text=slices.filter(s=>!s.board).map(s=>s.raw).join('');
  const boards=[],bounds={},paths={},registry={};
  let plain=0,packed=text.length;
  for(const {key,raw,board} of slices){
    if(board){
      const member=gzipSync(raw);
      boards.push(member);
      bounds[key]=[packed,packed+member.length];
      packed+=member.length;
    }else{
      bounds[key]=[plain,plain+raw.length];
      plain+=raw.length;
    }
    const version=hash(raw);
    const path='/study/assets/'+key+'/'+version.slice(0,24)+'.txt';
    paths[key]=path;
    registry[path]=[...bounds[key],'W/"'+version+'"'];
  }
  return {text,boards:Buffer.concat(boards),bounds,paths,registry};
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
      if(importer===nodeIndex)decisions.add(basename(path));
    });
    ctx.onLoad({filter:/\/study\/[^/]+\.json$/}, async ({path})=>{
      const key=basename(path);
      if(!files.has(key))files.set(key,JSON.parse(await readFile(path,"utf8")));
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
  const entry=await build({
    entryPoints:[new URL('site.js',import.meta.url).pathname],
    bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
    loader:{'.png':'binary'},external:['./study-pages.js','./study-program.js','./study-index.js'],
  });
  const sorted=Object.fromEntries([...files].sort(([a],[b])=>a.localeCompare(b)));
  const report=census([...decisions].flatMap(name=>Object.values(files.get(name))));
  const layout=sliceStudy(sorted);
  const hash=text=>createHash('sha256').update(text).digest('hex');
  const {text,boards,bounds,paths,registry}=storeSlices(layout,hash);
  const unpack='const unpackStudy='+unpackStudy.toString()+';const applySlice='+applySlice.toString()+';\n';
  const pageSource=pages.outputFiles[0].text;
  const {bodies,tags,order,client}=await renderIndex(pageSource,sorted,paths,layout,report,hash);
  const {programs,bodies:modules,shell}=client;
  const etags=Object.fromEntries(Object.entries(modules).map(([path,text])=>[path,'W/"'+hash(text)+'"']));
  const browser='const STUDY_PROGRAMS='+JSON.stringify(programs)+';\n';
  const main=unpack+browser+'const STUDY_PATHS='+JSON.stringify(paths)+';\n'+
    'const DECISION_FILES='+JSON.stringify(order)+';\n'+shell;
  const code=browser+reader.outputFiles[0].text;
  const lightweight=JSON.stringify({code,etag:'W/"'+hash(code)+'"'});
  // Worker requests for the application, data slices or documents all use
  // the same snapshot. A 304 never needs to open either data module.
  const wire='import text from "./study-data.txt";import boards from "./study-boards.bin";\n'+
    'import {gunzipSync} from "node:zlib";const DATA=('+openSlices.toString()+')(text,boards,gunzipSync);\n';
  const renderer=wire+browser+'const STUDY_PATHS='+JSON.stringify(paths)+';\n'+unpack+'const STUDY_COVERAGE='+JSON.stringify(report)+
    ';const STUDY_MEMO=new Map();const STUDY_DATA=('+readSlices.toString()+')(DATA,'+
    JSON.stringify(bounds)+','+JSON.stringify(layout.manifest)+',unpackStudy,STUDY_MEMO);\n';
  return {
    'site.js':'const STUDY_CODE='+JSON.stringify(etags)+';const STUDY_INDEX='+JSON.stringify(tags)+';const STUDY_READER='+lightweight+';const STUDY_ETAG='+JSON.stringify('W/"'+hash(main)+'"')+
      ';const STUDY_ASSETS='+JSON.stringify(registry)+';\n'+entry.outputFiles[0].text,
    'study-index.js':'export default '+JSON.stringify(bodies)+';\n',
    'study-pages.js':renderer+pageSource+'\nexport const {renderStudy}=studyPages;\n',
    'study-program.js':wire+'export const code='+JSON.stringify(modules)+';\nexport function slice(i,j){return DATA.slice(i,j)}\nexport default ['+JSON.stringify(main)+'];\n',
    'study-data.txt':text,
    'study-boards.bin':boards,
  };
}

// Offline previews and browser tests load a single data: URL. Bundle the same
// public modules in memory, including their dynamic imports.
export async function bundleSite(){
  const modules=await bundleSiteModules();
  const result=await build({
    entryPoints:['./site.js'],bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
    external:['node:zlib'],
    plugins:[{name:'offline-site',setup(ctx){
      ctx.onResolve({filter:/^\.\//},({path})=>({path:path.slice(2),namespace:'site'}));
      ctx.onLoad({filter:/.*/,namespace:'site'},({path})=>({
        contents:modules[path],loader:path.endsWith('.bin')?'binary':path.endsWith('.txt')?'text':'js',
      }));
    }}],
  });
  return Buffer.from(ascii(result.outputFiles[0].text));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if(process.argv[2]==='--modules'){
    const modules=await bundleSiteModules();
    // Only the local JSON pipe to deploy_site.py needs a text encoding.
    modules['study-boards.bin']=modules['study-boards.bin'].toString('base64');
    process.stdout.write(JSON.stringify(modules));
  }else process.stdout.write(await bundleSite());
}
