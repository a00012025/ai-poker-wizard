import {build} from 'esbuild';
import {basename} from 'node:path';
import {fileURLToPath} from 'node:url';

// One graph lets esbuild share libraries across tools. Only the active
// exports and their static dependencies go into the initial preload list.
const entries={
  preflop:{ranges:'ranges'},
  opening:{ladder:'ladder','payout-lab':'payoutLab'},
  jam:{'jam-lab':'jamLab'},
  turns:{'turn-explorer':'turnExplorer'},
  equity:{spectrum:'spectrum,renderSpectrum'},
  flops:{'family-explorer':'familyExplorer',links:'reportPreset',matchups:'matchups',families:'familyIndex',flops:'renderFlops'},
  approach:{approach:'approach'},
  third:{third:'third'},
  catalogue:{solutions:'solutions'},
  events:{'knockout-lab':'bountyLab',pressure:'explore,pressurePreset','strategy-panel':'strategyPreset'},
  hands:{table:'table',evidence:'renderEvidence'},
  tree:{journey:'journey'}
};
const folder=fileURLToPath(new URL('.',import.meta.url));
const prefix='/study/code/';

export async function browserPrograms(files,links,shapes){
  const inputs={root:'study-client.js'};
  for(const name of Object.keys(entries))inputs[name]='entry:'+name;
  const output=await build({
    absWorkingDir:folder,entryPoints:inputs,outdir:'tools',publicPath:prefix,
    entryNames:'[name]-[hash]',chunkNames:'shared-[hash]',metafile:true,
    bundle:true,format:'esm',splitting:true,target:'es2022',write:false,minify:true,charset:'utf8',
    plugins:[{name:'program',setup(ctx){
      ctx.onResolve({filter:/^entry:/},({path})=>({path:path.slice(6),namespace:'tool'}));
      ctx.onLoad({filter:/.*/,namespace:'tool'},({path})=>({
        contents:Object.entries(entries[path]).map(([file,names])=>
          "export {"+names+"} from './study/"+file+".js';").join('\n'),
        resolveDir:folder,
      }));
      // Use the server's own directory projection, so browsing seats never
      // has to initialise the solver catalogue or the pressure matrices.
      ctx.onLoad({filter:/\/study\/solution-links\.js$/},()=>({
        contents:'export const solutionLinks=()=>('+JSON.stringify(links)+');',
      }));
      // Only the turns entry needs this compact projection. The Worker
      // still reads just the two selected deals for its text document.
      ctx.onLoad({filter:/\/study\/turn-shapes\.js$/},()=>({
        contents:'const shapes='+JSON.stringify(shapes)+';export const turnShapes=()=>shapes;',
      }));
      ctx.onLoad({filter:/\/study\/data\.js$/},()=>({
        contents:"import {files} from './tool-files.js';export default files.$nodes"
      }));
      ctx.onLoad({filter:/\/study\/[^/]+\.json$/},({path})=>{
        const name=basename(path);
        if(!Object.hasOwn(files,name))throw Error('Unregistered browser table '+name);
        // Reports can open without either solver catalogue. Keep each JSON
        // import live when a later tool fills that same table in place.
        const empty=Array.isArray(files[name])?'[]':'{}';
        return {contents:"import {files} from './tool-files.js';export default (files["+JSON.stringify(name)+"]??="+empty+")"};
      });
    }}],
  });
  const graph=output.metafile.outputs;
  const url=path=>prefix+basename(path);
  const programs={},bodies={};
  let shell;
  for(const file of output.outputFiles){
    const key='tools/'+basename(file.path);
    const entry=graph[key].entryPoint;
    if(entry==='study-client.js')shell=file.text;
    else bodies[url(key)]=file.text;
    if(!entry)continue;
    const name=entry==='study-client.js'?'root':entry.slice('tool:'.length);
    const paths=new Set();
    function add(path){
      if(paths.has(url(path)))return;
      paths.add(url(path));
      for(const imp of graph[path].imports)if(!imp.external)add(imp.path);
    }
    add(key);
    programs[name]=[...paths];
  }
  // The shell is always served at /study.js. It is small and carries the
  // current build's list of immutable chunk URLs.
  programs.root.shift();
  for(const key of Object.keys(entries)){
    programs[key]=[...new Set([...programs[key],...programs.root])];
  }
  return {programs,bodies,shell};
}
