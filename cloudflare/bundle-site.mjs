import {build} from "esbuild";
import {pathToFileURL} from "node:url";

export async function bundleSite() {
  const result = await build({
    entryPoints: [new URL("site.js", import.meta.url).pathname],
    bundle: true,
    target: "es2022",
    format: "esm",
    loader: {".png": "binary"},
    write: false,
  });
  return result.outputFiles[0].contents;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(await bundleSite());
}
