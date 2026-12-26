(()=>{
'use strict';
const $=s=>document.querySelector(s), saveKey='perspectives-save-v1';
const heroines={nia:{name:'Nia',title:'The Quiet Observer',color:'#d89788',desc:'A careful observer who leaves room in every drawing.'},maya:{name:'Maya',title:'The Soundtrack',color:'#c87376',desc:'A fearless first impression with a softer heart.'},mio:{name:'Mio',title:'The Unfamiliar Smile',color:'#a9c1d0',desc:'She is learning that asking for company is allowed.'}};
let chapterIndex=0,route=null,aff={nia:0,maya:0,mio:0},current=null,history=[],locked=false,started=false;
const nodeMap={},nextMap={};
chapters.forEach((ch,ci)=>ch.nodes.forEach(row=>{const[id,speaker,text,bg,effect,choices]=row;nodeMap[id]={id,speaker,text,bg:bg||ch.bg,effect,choices,chapter:ci}}));
function seq(ids){ids.forEach((id,i)=>{if(i<ids.length-1)nextMap[id]=ids[i+1]})}
for(const r of ['nia','maya','mio']){
 seq([`5${r}1`,`5${r}2`,`5${r}Choice`,`5${r}3`,`5${r}3-coda`]);
 seq([`6${r}1`,`6${r}2`,`6${r}Choice`,`6${r}3`,`6${r}3-coda`]);
 seq([`7${r}1`,`7${r}2`,`7${r}Choice`,`7${r}3`,`7${r}3-coda`]);
 seq([`8${r}1`,`8${r}2`,`8${r}Choice`,`8${r}end`]);
}
function portraitSvg(who){
 const p={nia:['#50372e','#a75f49','#344154','#bd855c'],maya:['#211b20','#c68d65','#28272e','#9a3b49'],mio:['#e4e5e4','#ecd2c5','#343b49','#aebbc9']}[who];
 return `<svg viewBox="0 0 420 620" width="100%" height="100%" aria-label="${heroines[who].name} portrait"><defs><linearGradient id="s${who}" x2="1"><stop stop-color="${p[1]}"/><stop offset="1" stop-color="#805447"/></linearGradient></defs><path fill="${p[0]}" d="M67 270Q37 117 112 54q70-65 166-10 91 52 73 206l-27 170-53 78H111l-44-94z"/><path fill="url(#s${who})" d="M126 155q9-76 80-78 70 4 84 78l-4 123q-18 73-80 84-61-10-80-84z"/><path fill="${p[0]}" d="M95 187Q80 85 143 54q47-26 81 3 46-31 83 16 32 41 13 112-24-17-31-50-38 38-81 27-49-9-91 37z"/><path fill="none" stroke="#3a2929" stroke-width="5" d="M151 216q23-18 48-1m43 0q24-18 48 0"/><ellipse cx="174" cy="220" rx="18" ry="12" fill="#292023"/><ellipse cx="266" cy="220" rx="18" ry="12" fill="#292023"/><circle cx="177" cy="217" r="5" fill="#fff4e8"/><circle cx="269" cy="217" r="5" fill="#fff4e8"/><path fill="none" stroke="#874c4a" stroke-width="4" d="M193 291q23 17 47-2"/><path fill="url(#s${who})" d="M181 350h57l20 55-48 36-50-38z"/><path fill="${p[2]}" d="M169 375l42 51 44-52 42 39-17 207H68l-10-205z"/><path fill="#f1eee8" d="M188 410l23 16 26-17 13 211h-74z"/><path fill="none" stroke="${p[3]}" stroke-width="8" d="M127 133q43-34 84-12m13 1q40-20 77 17"/></svg>`;
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),1800)}
function setPortrait(who){const left=$('#portraitLeft'),right=$('#portraitRight');left.classList.remove('show','left');right.classList.remove('show','right');if(!who)return;const el=who==='mio'?right:left;el.innerHTML=portraitSvg(who);el.className=`portrait ${who==='mio'?'right':'left'}`;requestAnimationFrame(()=>el.classList.add('show'))}
function setScene(bg){$('#scene').className='scene '+(bg||'spring')}
function lockRoute(){if(!route)return;route=Object.entries(aff).sort((a,b)=>b[1]-a[1])[0][0];locked=true}
function getRouteStart(ch){if(!route||ch.n===5||ch.n===6||ch.n===7||ch.n===8){const candidates=['nia','maya','mio'].filter(r=>aff[r]===Math.max(aff.nia,aff.maya,aff.mio));return route||(candidates.length===1?candidates[0]:null)}return route}
function beginChapter(i){chapterIndex=i;const ch=chapters[i];$('#chapterLabel').textContent=`Chapter ${['V','VI','VII','VIII'][i]} · ${ch.season}`;setScene(ch.bg);if(i===0&&route&&history.length===0){current=ch.routeStarts[route]}else if(i>=1&&route&&i<4){current=ch.routeStarts[route]}else current=ch.nodes[0][0];renderNode()}
function renderNode(){const n=nodeMap[current];if(!n){toast('The scene could not continue');return}history.push(current);setScene(n.bg);const speakerName=n.speaker==='Narration'?'':n.speaker==='System'?'Story':n.speaker;$('#speaker').textContent=speakerName;$('#text').textContent=n.text;if(n.speaker==='You')setPortrait(null);else if(n.speaker.toLowerCase() in heroines)setPortrait(n.speaker.toLowerCase());else if(route)setPortrait(route);else setPortrait(null);const choices=$('#choices');choices.innerHTML='';choices.classList.remove('show');if(n.choices){n.choices.forEach((c,idx)=>{const b=document.createElement('button');b.className='choice';b.textContent=c[0];b.onclick=()=>choose(c);choices.appendChild(b)});choices.classList.add('show')}}
function choose(c){for(const[r,v]of Object.entries(c[2]||{}))aff[r]+=v;current=c[1];renderNode();if(chapterIndex===0&&aff.nia+aff.maya+aff.mio>=4)lockRoute();toast('Your choices have been remembered')}
function advance(){const c=$('#choices');if(c.classList.contains('show'))return;const n=nodeMap[current];if(n&&n.id.endsWith('end')){toast(`${heroines[route]?.name||'The story'} · Graduation ending`);return}if(chapterIndex===1&&current==='c6end'){}if(nextMap[current]){current=nextMap[current];renderNode();return}const ids=chapters[chapterIndex].nodes.map(r=>r[0]);const i=ids.indexOf(current);if(i>=0&&i<ids.length-1){current=ids[i+1];renderNode();return}if(chapterIndex<chapters.length-1){beginChapter(chapterIndex+1)}else toast('Graduation complete — thank you for reading')}
function start(){started=true;$('#title').classList.add('hidden');$('#app').classList.add('game-on');beginChapter(0)}
function save(){localStorage.setItem(saveKey,JSON.stringify({chapterIndex,route,aff,current,history,locked}));toast('Progress saved')}
function load(){const raw=localStorage.getItem(saveKey);if(!raw){toast('No saved progress');return}try{const d=JSON.parse(raw);chapterIndex=d.chapterIndex;route=d.route;aff=d.aff;current=d.current;history=d.history||[];locked=d.locked||false;$('#title').classList.add('hidden');$('#app').classList.add('game-on');renderNode();toast('Progress loaded')}catch(e){toast('Save could not be loaded')}}
function updateRoutes(){const el=$('#routeCards');el.innerHTML=Object.entries(heroines).map(([id,h])=>`<div class="route-card" style="border-top:3px solid ${h.color}"><strong>${h.name}</strong><span>${h.title}</span><span>Affection ${aff[id]}${route===id?' · current route':''}</span></div>`).join('')}
function openJournal(){updateRoutes();$('#journal').classList.add('show')}
$('#start').addEventListener('click',start);$('#text').addEventListener('click',advance);$('#dialogue').addEventListener('click',advance);$('#saveBtn').addEventListener('click',save);$('#loadBtn').addEventListener('click',load);$('#journalBtn').addEventListener('click',openJournal);document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.remove('show'));
$('#menuSave').onclick=save;$('#menuLoad').onclick=load;$('#menuRestart').onclick=()=>location.reload();
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')advance();if(e.key==='Escape')document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'))});
})();
