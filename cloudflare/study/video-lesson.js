import clips from '../study-videos.json' with {type:'json'};
import {escapeHtml} from '../seo.js';

const clock=seconds=>[Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');

export function lessonVideo(id){
  const clip=clips[id];
  if(!clip)return;
  const {concept,takeaway,example,boundary,application,title,reference_url,at_sec,end_sec,seek_supported}=clip;
  const paragraphs=[takeaway,example+boundary,application];
  const reference='原片 · '+title;
  const span=clock(at_sec)+'–'+clock(end_sec);
  const manual=seek_supported?'':'請在 GTO Wizard 手動跳至 '+clock(at_sec)+'，可能需要登入。';
  return {
    html:`<aside class="lesson-video" aria-label="延伸比較">
      <h2>${escapeHtml(concept)}</h2>
      ${paragraphs.map(p=>'<p>'+escapeHtml(p)+'</p>').join('')}
      <a href="${escapeHtml(reference_url)}" target="_blank" rel="noreferrer">${escapeHtml(reference)} <span>${span} ↗</span></a>
      ${manual?'<small>'+manual+'</small>':''}
    </aside>`,
    text:['## '+concept,...paragraphs,'['+reference+' '+span+']('+reference_url+')',manual].filter(Boolean).join('\n\n'),
  };
}
