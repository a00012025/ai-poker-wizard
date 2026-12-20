import {bootAssets,currentAssets} from './study/tool-assets.js';
import {studyStore} from './study-store.mjs';

// The build injects the read-only decoder, content-addressed paths and tool
// factory. Only evaluate menu indexes once their small inputs are present.
const store=studyStore(STUDY_PATHS,fetch,unpackStudy,applySlice);
const embedded=document.getElementById('reader-data');
let app;
try{
  await store.assets([...bootAssets,...currentAssets()]);
  app=createProgram(store.files);
  app.installDemand(store.decisions);
}catch(error){
  // An embedded tool can retry through the reader's import boundary. Keep
  // the original HTML and reading position on a direct link as well.
  if(embedded)throw error;
  const banner=document.createElement('p');
  banner.setAttribute('role','alert');
  banner.innerHTML='研究工具載入失敗，仍可閱讀下方資料。 <button type="button">重試</button>';
  banner.querySelector('button').onclick=()=>location.reload();
  document.getElementById('view').prepend(banner);
}

export function start(aliases){
  app.start(aliases);
}

export function renderReference(...args){
  return app.renderReference(...args);
}

if(!embedded&&app)start();
