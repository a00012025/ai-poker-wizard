import {packStudy,unpackStudy} from './study-wire.mjs';
import {coverage} from './study/coverage.js';
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {basename} from "node:path";
import {pathToFileURL} from "node:url";

// esbuild's ASCII mode leaves regular expressions untouched. Escape *all*
// non-ASCII code units so one localized regex cannot widen a 20 MiB script.
const ascii=text=>text.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));

export async function bundleSite() {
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
    bundle: true, format:"esm", target:"es2022", write:false, minify:true, charset:"utf8",
  });
  // No solver plugin here. Keep the reader's dependencies independent of
  // snapshots, the article catalog and the full research program.
  const reader=await build({
    entryPoints:[new URL("study/reader-boot.js",import.meta.url).pathname],
    bundle:true,format:"esm",target:"es2022",write:false,minify:true,charset:"utf8",
  });
  const result = await build({
    plugins,
    entryPoints: [new URL("site.js", import.meta.url).pathname],
    bundle: true,
    target: "es2022",
    format: "esm",
    minify:true,charset:"utf8",
    loader: {".png": "binary"},
    write: false,
  });
  const sorted=Object.fromEntries([...files].sort(([a],[b])=>a.localeCompare(b)));
  const report=coverage([...decisions].flatMap(name=>Object.values(files.get(name))));
  const data=packStudy(sorted);
  const prefix='const STUDY_DATA=('+unpackStudy.toString()+')(String.raw`';
  const suffix='`);\n'+client.outputFiles[0].text;
  const version=createHash('sha256').update(prefix).update(data).update(suffix).digest('hex');
  const script=JSON.stringify({prefix,data,suffix,etag:'W/"'+version+'"'});
  const code=reader.outputFiles[0].text;
  const readerVersion=createHash('sha256').update(code).digest('hex');
  const lightweight=JSON.stringify({code,etag:'W/"'+readerVersion+'"'});
  const preamble='const STUDY_COVERAGE='+JSON.stringify(report)+';const STUDY_READER='+lightweight+
    ';const STUDY_MEMO=new Map();const STUDY_SCRIPT='+script+';const STUDY_DATA=('+
    unpackStudy.toString()+')(STUDY_SCRIPT.data,STUDY_MEMO);\n';
  return Buffer.from(ascii(preamble+result.outputFiles[0].text));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await bundleSite());
}
