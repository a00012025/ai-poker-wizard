import {unpackStudy} from './study-wire.mjs';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {bootAssets} from './study/tool-assets.js';
import {census} from './study/coverage.js';
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {basename} from "node:path";
import {pathToFileURL} from "node:url";

// esbuild's ASCII mode leaves regular expressions untouched. Escape *all*
// non-ASCII code units so one localized regex cannot widen a 20 MiB script.
const ascii=text=>text.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));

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
  const client = await build({
    plugins,
    entryPoints: [new URL("study/app.js", import.meta.url).pathname],
    bundle:true,format:'iife',globalName:'tools',target:'es2022',write:false,minify:true,charset:'utf8',
  });
  const loader=await build({
    entryPoints:[new URL('study-client.js',import.meta.url).pathname],
    bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
  });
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
    format: "esm",
    minify:true,charset:"utf8",
    write: false,
  });
  const entry=await build({
    entryPoints:[new URL('site.js',import.meta.url).pathname],
    bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
    loader:{'.png':'binary'},external:['./study-pages.js','./study-program.js'],
  });
  const sorted=Object.fromEntries([...files].sort(([a],[b])=>a.localeCompare(b)));
  const report=census([...decisions].flatMap(name=>Object.values(files.get(name))));
  const {data,index,manifest}=sliceStudy(sorted);
  const hash=text=>createHash('sha256').update(text).digest('hex');
  const paths={},registry={};
  for(const [name,range] of Object.entries(index)){
    const version=hash(data.slice(...range));
    const path='/study/assets/'+name+'/'+version.slice(0,24)+'.txt';
    paths[name]=path;
    registry[path]=[...range,'W/"'+version+'"'];
  }
  const unpack='const unpackStudy='+unpackStudy.toString()+';const applySlice='+applySlice.toString()+';\n';
  const main=unpack+'const STUDY_PATHS='+JSON.stringify(paths)+';\n'+
    'function createProgram(STUDY_DATA){'+client.outputFiles[0].text+';return tools;}\n'+loader.outputFiles[0].text;
  const boot='const STUDY_BOOT='+JSON.stringify(bootAssets.map(key=>paths[key]))+';\n';
  const code=boot+reader.outputFiles[0].text;
  const lightweight=JSON.stringify({code,etag:'W/"'+hash(code)+'"'});
  // Worker requests for the application, data slices or documents all use
  // the same snapshot. A 304 never needs to open the large text module.
  const wire='import DATA from "./study-data.txt";\n';
  const renderer=wire+boot+unpack+'const STUDY_COVERAGE='+JSON.stringify(report)+
    ';const STUDY_MEMO=new Map();const STUDY_DATA=('+readSlices.toString()+')(DATA,'+
    JSON.stringify(index)+','+JSON.stringify(manifest)+',unpackStudy,STUDY_MEMO);\n';
  return {
    'site.js':'const STUDY_READER='+lightweight+';const STUDY_ETAG='+JSON.stringify('W/"'+hash(main)+'"')+
      ';const STUDY_ASSETS='+JSON.stringify(registry)+';\n'+entry.outputFiles[0].text,
    'study-pages.js':renderer+pages.outputFiles[0].text,
    'study-program.js':wire+'export function slice(i,j){return DATA.slice(i,j)}\nexport default ['+JSON.stringify(main)+'];\n',
    'study-data.txt':data,
  };
}

// Offline previews and browser tests load a single data: URL. Bundle the same
// four public modules in memory, including their dynamic imports.
export async function bundleSite(){
  const modules=await bundleSiteModules();
  const result=await build({
    entryPoints:['./site.js'],bundle:true,format:'esm',target:'es2022',write:false,minify:true,charset:'utf8',
    plugins:[{name:'offline-site',setup(ctx){
      ctx.onResolve({filter:/^\.\//},({path})=>({path:path.slice(2),namespace:'site'}));
      ctx.onLoad({filter:/.*/,namespace:'site'},({path})=>({
        contents:modules[path],loader:path.endsWith('.txt')?'text':'js',
      }));
    }}],
  });
  return Buffer.from(ascii(result.outputFiles[0].text));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(process.argv[2]==='--modules'?JSON.stringify(await bundleSiteModules()):await bundleSite());
}
