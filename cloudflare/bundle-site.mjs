import {packStudy,unpackStudy} from './study-wire.mjs';
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {basename} from "node:path";
import {pathToFileURL} from "node:url";

export async function bundleSite() {
  // Include the same immutable snapshots only once in the Worker upload.
  const files=new Map();
  const plugins=[{name:"study-data",setup(ctx){
    ctx.onLoad({filter:/\/study\/[^/]+\.json$/}, async ({path})=>{
      const key=basename(path);
      files.set(key,JSON.parse(await readFile(path,"utf8")));
      return {contents:"export default STUDY_DATA["+JSON.stringify(key)+"]",loader:"js"};
    });
  }}];
  const client = await build({
    plugins,
    entryPoints: [new URL("study/app.js", import.meta.url).pathname],
    bundle: true, format:"esm", target:"es2022", write:false, minify:true, charset:"utf8",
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
  const data=packStudy(sorted);
  const prefix='const STUDY_DATA=('+unpackStudy.toString()+')(JSON.parse(String.raw`';
  const suffix='`));\n'+client.outputFiles[0].text;
  const version=createHash('sha256').update(prefix).update(data).update(suffix).digest('hex');
  const script={prefix,data,suffix,etag:'W/"'+version+'"'};
  const preamble='const STUDY_SCRIPT='+JSON.stringify(script)+';const STUDY_DATA=('+
    unpackStudy.toString()+')(JSON.parse(STUDY_SCRIPT.data));\n';
  return Buffer.concat([Buffer.from(preamble),result.outputFiles[0].contents]);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await bundleSite());
}
