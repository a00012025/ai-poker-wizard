import clips from '../study-videos.json' with {type:'json'};
import {escapeHtml} from '../seo.js';

const clock=seconds=>[Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');

export function lessonVideo(id){
  const clip=clips[id];
  if(!clip)return;
  const {title,url,start_sec,end_sec,seek_supported,note}=clip;
  const range=clock(start_sec)+'–'+clock(end_sec);
  const source=seek_supported?'YouTube':'GTO Wizard · 請手動跳至起點';
  const label='延伸影片 · '+range;
  return {
    html:`<aside class="lesson-video" aria-label="延伸影片">
      <h2>${label}</h2><p>${escapeHtml(note)}</p>
      <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(title)}&nbsp;↗</a>
      <small>${source}</small>
    </aside>`,
    text:`## ${label}\n\n${note}\n\n[${title}](${url}) · ${source}`,
  };
}
