import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {bundleSite} from './bundle-site.mjs';

// Site and SEO tests each have their own process. Share only this run's
// immutable bundle, with independent Worker instances and module caches.
let directory;
export async function globalSetup(){
  const bytes=await bundleSite();
  directory=await mkdtemp(join(tmpdir(),'apw-site-test-'));
  const path=join(directory,'preview.mjs');
  await writeFile(path,bytes);
  process.env.APW_SITE_PREVIEW=path;
}

export async function globalTeardown(){
  if(directory)await rm(directory,{recursive:true,force:true});
}

export async function testSite(){
  const path=process.env.APW_SITE_PREVIEW;
  if(path)return {site:(await import(pathToFileURL(path))).default,bytes:()=>readFile(path)};
  // A standalone node --test invocation has no global setup.
  const bundle=await bundleSite();
  return {site:(await import('data:text/javascript;base64,'+bundle.toString('base64'))).default,bytes:()=>bundle};
}
