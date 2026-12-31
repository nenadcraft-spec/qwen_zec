const byId=id=>document.getElementById(id);
const catalog=WHR_CATALOG;
const showDuration=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function render(q=''){
 const value=q.toLocaleLowerCase().trim();const shown=catalog.filter(x=>(x.title+' '+x.style).toLocaleLowerCase().includes(value));
 byId('count').textContent=shown.length+' / '+catalog.length+' javnih verzija · izvor Suno';
 byId('catalog').replaceChildren(...shown.map(x=>{
 const card=document.createElement('article');card.className='card';
 const img=document.createElement('img');img.className='cover';img.src=x.cover;img.alt='Omot: '+x.title;img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{img.removeAttribute('src');img.alt='Omot trenutno nedostupan'};
 const d=document.createElement('div'),label=document.createElement('span');label.className='chip';label.textContent='JAVNO · '+x.model.toUpperCase();
 const h=document.createElement('h3');h.textContent=x.title;
 const p=document.createElement('span');p.className='thin';p.textContent=showDuration(x.duration)+' · '+x.artist;
 const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.className='button';a.textContent='Slušaj na Suno ↗';
 d.append(label,h,p,a);if(x.lrc){const lyrics=document.createElement('a');lyrics.textContent='Modelom usklađen LRC';lyrics.href=x.lrc;lyrics.download='';d.append(lyrics)}card.append(img,d);return card
 }));
}
byId('search').addEventListener('input',e=>render(e.target.value));render();
let active=null,objectUrl=null,cues=[];
function parseLrc(s){const out=[];for(const line of s.split(/\r?\n/)){const matches=[...line.matchAll(/\[(\d+):(\d{2})(?:[.:](\d{1,3}))?\]/g)];if(!matches.length)continue;const text=line.slice(matches.at(-1).index+matches.at(-1)[0].length);for(const m of matches){const t=Number(m[1])*60+Number(m[2])+Number('0.'+(m[3]||'0'));if(Number.isFinite(t)&&Number(m[2])<60)out.push({t,text})}}return out.sort((a,b)=>a.t-b.t)}
function cueAt(t){let lo=0,hi=cues.length;while(lo<hi){let m=(lo+hi)>>1;if(cues[m].t<=t)lo=m+1;else hi=m}return lo?cues[lo-1].text:''}
function refresh(){byId('lyrics').textContent=active&&cues.length?cueAt(active.currentTime)||'…':cues.length?'LRC učitan. Pokreni medij.':'Tekst prati vreme učitanog medija.'}
for(const id of ['audio','video'])for(const ev of ['timeupdate','seeked','loadedmetadata','ended'])byId(id).addEventListener(ev,refresh);
byId('media-file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;for(const id of ['audio','video']){const m=byId(id);m.pause();m.removeAttribute('src');m.load();m.hidden=true}if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(f);active=byId(f.type.startsWith('video/')||/\.mp4$/i.test(f.name)?'video':'audio');active.src=objectUrl;active.hidden=false;byId('player-status').textContent='Lokalno: '+f.name+' · proveri da je LRC za istu verziju.';refresh()});
byId('lrc-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;cues=parseLrc(await f.text());byId('player-status').textContent=cues.length?cues.length+' LRC linija učitano lokalno.':'Nema validnih vremenskih oznaka.';refresh()});
byId('use-kung').addEventListener('click',()=>{cues=parseLrc(WHR_KUNG_LRC);byId('player-status').textContent='Kung FU · 4:32.4 · '+cues.length+' linija, Suno model; slušna QA otvorena.';refresh()});
window.addEventListener('pagehide',()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)});
