import {packStudy,unpackStudy} from './study-wire.mjs';
import {build} from "esbuild";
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
    define: {STUDY_CLIENT: JSON.stringify(client.outputFiles[0].text),STUDY_DECODER:JSON.stringify(unpackStudy.toString())},
    entryPoints: [new URL("site.js", import.meta.url).pathname],
    bundle: true,
    target: "es2022",
    format: "esm",
    loader: {".png": "binary"},
    write: false,
  });
  const sorted=Object.fromEntries([...files].sort(([a],[b])=>a.localeCompare(b)));
  const data=packStudy(sorted);
  const preamble="const STUDY_RAW="+JSON.stringify(data)+";const STUDY_DATA=("+unpackStudy.toString()+")(JSON.parse(STUDY_RAW));\n";
  return Buffer.concat([Buffer.from(preamble),result.outputFiles[0].contents]);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await bundleSite());
}
