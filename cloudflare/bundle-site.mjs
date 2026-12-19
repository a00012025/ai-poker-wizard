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
      files.set(key,await readFile(path,"utf8"));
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
    define: {STUDY_CLIENT: JSON.stringify(client.outputFiles[0].text)},
    entryPoints: [new URL("site.js", import.meta.url).pathname],
    bundle: true,
    target: "es2022",
    format: "esm",
    loader: {".png": "binary"},
    write: false,
  });
  const data="{"+[...files].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+":"+v).join(",")+"}";
  const preamble="const STUDY_RAW="+JSON.stringify(data)+";const STUDY_DATA=JSON.parse(STUDY_RAW);\n";
  return Buffer.concat([Buffer.from(preamble),result.outputFiles[0].contents]);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await bundleSite());
}
