// Cooper's satchel + Today board. Everything is saved in this browser only (localStorage).
(function(){
const KEY='littlecorner.v1';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayOff=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function fresh(){return{v:1,day:today(),top3:[],projects:['Misc'],tasks:[],habits:[{id:uid(),name:'Drink water',log:{}},{id:uid(),name:'Stretch',log:{}},{id:uid(),name:'Read 10 pages',log:{}}],jars:{wish:[],thought:[],idea:[]},focus:[],rewards:{flowers:0,lanterns:0},lanternDays:{},timer:{work:25,rest:5}}}
let D;try{D=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){D=fresh()}
const save=()=>{D.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}if(window.SYNC)SYNC.queue()};
// roll over: a new day keeps unfinished top 3, clears finished ones
if(D.day!==today()){D.top3=D.top3.filter(x=>!x.done);D.day=today();save()}
const awayDays=D.lastVisit?Math.round((new Date(today()+'T12:00')-new Date(D.lastVisit+'T12:00'))/864e5):0;let welcomeBack=awayDays>=2;D.lastVisit=today();save();
function streakOf(h){let n=0;const rest=D.rest||[];for(let i=0;i<1000;i++){const k=dayOff(-i);if(h.log[k])n++;else if(i===0||rest.includes(k))continue;else break}return n}
const bestStreak=()=>D.habits.reduce((m,h)=>Math.max(m,streakOf(h)),0);

// ---------- styles ----------
const css=`
#satBtn{position:fixed;right:16px;bottom:96px;width:66px;height:66px;border-radius:50%;padding:0;font-size:19px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(#c9e8c9,#8fc79a);color:#2f5a3c}
#satBtn b{font-size:24px;line-height:1}
#timerChip{position:fixed;right:96px;bottom:110px;padding:6px 14px;font-weight:900;display:none;cursor:pointer}
#sat{position:fixed;right:14px;top:14px;bottom:14px;width:min(430px,94vw);display:none;flex-direction:column;padding:0;overflow:hidden;z-index:5;background:rgba(255,248,239,.97)}
#sat.on{display:flex}
#sat header{display:flex;align-items:center;gap:10px;padding:14px 16px 6px}
#sat header h2{margin:0;font-size:21px;color:var(--deep);flex:1}
#sat nav{display:flex;gap:6px;padding:6px 12px 10px;flex-wrap:wrap}
#sat nav button{padding:7px 12px;font-size:19px;box-shadow:0 3px 0 rgba(91,74,139,.25)}
#sat nav button.on{background:linear-gradient(#c3b3ee,#9f8ad6);color:#fff}
#satBody{flex:1;overflow:auto;padding:4px 16px 18px;user-select:text;-webkit-user-select:text}
.sec{background:#fff;border-radius:16px;padding:12px 14px;margin:0 0 12px;box-shadow:0 2px 0 rgba(91,74,139,.15)}
.sec h3{margin:0 0 8px;font-size:19px;color:var(--deep)}
.row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.it{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed #f0dce4;font-size:19px}
.it:last-child{border-bottom:0}
.it .tx{flex:1;min-width:0;overflow-wrap:anywhere}
.it.done .tx{text-decoration:line-through;opacity:.55}
.chk{width:24px;height:24px;border-radius:8px;border:2.5px solid var(--pink);background:#fff;display:grid;place-items:center;cursor:pointer;flex:none;font-size:19px;color:#fff;padding:0;box-shadow:none}
.chk.on{background:var(--pink)}
.x{background:none;box-shadow:none;padding:2px 6px;color:#a89cc8;font-size:18px}
.tag{font-size:18px;font-weight:800;padding:2px 8px;border-radius:10px;background:#f6e7ee;color:var(--deep);white-space:nowrap}
.tag.due{background:#fff0c9;color:#8a5a10}.tag.late{background:#ffd6d6;color:#a03030}
.tag.waiting{background:#e3efff;color:#33558a}.tag.hold{background:#ececec;color:#666}.tag.doing{background:#dff3e2;color:#2f6a3c}
#sat input,#sat select,#sat textarea,#today input{font-family:inherit;font-size:19px;border:2px solid #dcd2ef;border-radius:12px;padding:8px 10px;background:#fffdfa;color:var(--ink);min-width:0}
#sat input:focus,#sat textarea:focus,#today input:focus{outline:none;border-color:var(--pink)}
#sat textarea{width:100%;box-sizing:border-box;min-height:60px;resize:vertical}
.small{font-size:19px;opacity:.85}
.big{font-size:48px;font-weight:900;color:var(--deep);text-align:center;letter-spacing:2px}
.dots{display:flex;gap:4px}.dots i{width:12px;height:12px;border-radius:50%;background:#f1e2ea}.dots i.on{background:#7fc8a0}
.jars{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.jar{border-radius:18px 18px 22px 22px;background:linear-gradient(180deg,rgba(220,240,255,.7),rgba(255,255,255,.9));border:3px solid #cfe3f0;padding:10px 6px;text-align:center;cursor:pointer;position:relative}
.jar.on{border-color:var(--pink);box-shadow:0 0 0 3px rgba(159,138,214,.3)}
.jar b{display:block;font-size:19px;color:var(--deep)}.jar span{font-size:26px}
.jar em{display:block;font-style:normal;font-size:18px;opacity:.7}
#today{background:rgba(255,248,239,.98);position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,94vw);max-height:90vh;overflow:auto;padding:18px 22px;pointer-events:auto;display:none;z-index:4}
#today.on{display:block}
#today h1{margin:0;color:var(--deep);font-size:26px}
#today .sub{font-size:19px;opacity:.8;margin-bottom:12px}
#today .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:640px){#today .grid{grid-template-columns:1fr}}
#today .sec{margin:0}
#today .foot{display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap}
.stats{display:flex;gap:14px;font-weight:800;font-size:19px;color:var(--deep);flex-wrap:wrap}
.hchip{padding:6px 12px;border-radius:14px;font-size:19px;box-shadow:0 2px 0 rgba(91,74,139,.2)}
.hchip.on{background:linear-gradient(#c9f0d6,#8fd3a6);color:#245a35}
.empty{font-size:19px;opacity:.6;font-style:italic}
`;
const st=document.createElement('style');st.textContent=css+`
.shelf{display:flex;justify-content:space-around;align-items:flex-end;padding:10px 6px 0;border-bottom:12px solid #9a6a45;border-radius:0 0 6px 6px;margin-bottom:14px;background:linear-gradient(#fff8ef00,#f6e7d8)}
.shelf .j{cursor:pointer;text-align:center;transition:transform .2s}.shelf .j:hover{transform:translateY(-4px)}.shelf .j.on{transform:translateY(-8px)}
.shelf .j b{display:block;font-size:19px;color:var(--deep)}
.bigjar{display:flex;flex-direction:column;align-items:center}
.bigjar svg .lid{transition:transform .6s cubic-bezier(.3,1.6,.5,1)}
.bigjar.open svg .lid{transform:translate(38px,-34px) rotate(24deg)}
.slips{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:10px}
.slip{background:#fffdf4;border-radius:4px;padding:10px 12px 8px;box-shadow:0 3px 8px rgba(60,30,70,.18);font-family:"Segoe Print","Bradley Hand","Comic Sans MS",cursive;font-size:19px;position:relative;animation:slipOut .5s both}
.slip .x{position:absolute;right:2px;top:0;font-family:inherit}
.slip i{display:block;font-style:normal;font-size:18px;opacity:.6;margin-top:4px}
@keyframes slipOut{from{opacity:0;transform:translateY(-60px) scale(.4) rotate(0)}}
.dropping{position:fixed;z-index:9;pointer-events:none;background:#fffdf4;padding:6px 10px;border-radius:4px;box-shadow:0 3px 8px rgba(60,30,70,.2);font-size:19px;transition:all .8s cubic-bezier(.5,0,.7,1)}
`;document.head.appendChild(st);

// ---------- DOM ----------
const wrap=document.createElement('div');wrap.innerHTML=`
<button id="satBtn" title="Cooper's satchel (B)"><b>🎒</b>satchel</button>
<div id="timerChip" class="card"></div>
<div id="sat" class="card"><header><h2>Cooper's satchel</h2><button class="x" id="satClose" title="Close (Esc)">✕</button></header>
<nav id="satNav"></nav><div id="satBody"></div></div>
<div id="today" class="card"></div>`;
document.body.appendChild(wrap);
const $=id=>document.getElementById(id);
const TABS=[['today','Today'],['tasks','Tasks'],['projects','Projects'],['goals','Goals'],['timer','Timer'],['habits','Habits'],['jars','Jars']];
const PEAKS=[['Mount Rainier','summit','Washington · 4,392 m'],['Mount Elbert','summit','Colorado 14er · 4,401 m'],['Longs Peak','summit','Colorado 14er · 4,346 m'],['Quandary Peak','summit','Colorado 14er · 4,348 m'],['Pikes Peak','summit','Colorado 14er · 4,302 m'],['Mount Bierstadt','summit','Colorado 14er · 4,287 m'],['Mount Whitney','summit','California · 4,421 m'],['Denali','summit','Alaska · 6,190 m'],['Annapurna Base Camp','trek','Nepal · trek'],['Annapurna Circuit','trek','Nepal · trek'],['Kedarkantha','summit','India · 3,810 m'],['Hampta Pass','trek','India · trek'],['Valley of Flowers','trek','India · trek'],['Sandakphu','trek','India · trek'],['Machu Picchu (Inca Trail)','trek','Peru · trek'],['Torres del Paine W Trek','trek','Patagonia · trek'],['Concepción volcano','summit','Nicaragua · 1,610 m'],['Kilimanjaro','summit','Tanzania · 5,895 m'],['Mount Fuji','summit','Japan · 3,776 m'],['Tour du Mont Blanc','trek','Alps · trek'],['The Storr','trek','Isle of Skye · hike'],['Kazbek','summit','Georgia · 5,054 m'],['Mount Kinabalu','summit','Borneo · 4,095 m']];
let tab='today',jarSel='wish',showDone=false,jarOpen=false;
const JARC={wish:['#ffd27a','#fff1c2','🌠','Wish jar','things I wish for'],thought:['#8fc7f0','#e3f1ff','💭','Thought jar','park a thought for later'],idea:['#bba8e6','#f0eafb','💡','Idea jar','ideas to come back to']};
function jarSVG(k,n,w){const [c,c2]=JARC[k];let sl='';const N=Math.min(n,30);for(let i=0;i<N;i++){const f=x=>x-Math.floor(x);const x=52+f(i*.618)*56,y=172-Math.floor(i/5)*13-f(i*.37)*6;const r=(f(i*.77)-.5)*70;sl+=k==='wish'?`<path transform="translate(${x},${y}) rotate(${r})" d="M0,-7 L2,-2 7,-2 3,1 5,7 0,3 -5,7 -3,1 -7,-2 -2,-2Z" fill="${i%2?c:'#fff6d0'}" stroke="#c9a020" stroke-width=".6"/>`:`<rect transform="translate(${x},${y}) rotate(${r})" x="-9" y="-4" width="18" height="8" rx="1.5" fill="${i%3?'#fffdf4':c2}" stroke="${c}" stroke-width=".8"/>`}
 return`<svg viewBox="0 0 160 210" width="${w}" height="${w*1.31}"><defs><linearGradient id="gl${k}${w}" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".25" stop-color="${c2}" stop-opacity=".25"/><stop offset=".8" stop-color="#ffffff" stop-opacity=".15"/><stop offset="1" stop-color="#ffffff" stop-opacity=".5"/></linearGradient></defs>
 <ellipse cx="80" cy="198" rx="52" ry="7" fill="rgba(60,30,70,.12)"/>${sl}<path d="M52 46 h56 v10 q24 10 24 42 v74 q0 22 -22 22 h-60 q-22 0 -22 -22 v-74 q0 -32 24 -42z" fill="url(#gl${k}${w})" stroke="#bcd6e6" stroke-width="3"/><path d="M40 100 q2 -26 18 -36" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>
 <rect x="58" y="104" width="44" height="26" rx="4" fill="#fff8ef" stroke="${c}" stroke-width="2"/><text x="80" y="122" text-anchor="middle" font-size="14">${JARC[k][2]}</text>
 <g class="lid"><rect x="48" y="30" width="64" height="18" rx="5" fill="#b07a4a"/><rect x="48" y="36" width="64" height="4" fill="#8a5a3c"/><path d="M60 32 q20 -14 40 0" stroke="${c}" stroke-width="3" fill="none"/></g></svg>`}

// ---------- actions ----------
function wake(){if(window.WORLD_SLEEPING&&window.SLEEP){SLEEP.set(false);setTimeout(()=>toast('The valley wakes up! Flowers open and lanterns glow again ✨'),3400)}}
function rewardTaskDone(k){wake();const g=k&&k.g&&(D.goals||[]).find(x=>x.id===k.g);if(g&&window.GOALS3D){D.rewards.trailFlowers=(D.rewards.trailFlowers||0)+1;save();GOALS3D.bloom(g.id);toast('Wildflowers bloomed on your trail up '+(g.peak||g.name)+' 🌸');return}D.rewards.flowers++;save();if(window.REWARD)REWARD.bloom();toast('A wildflower bloomed in your Bloom Garden 🌸')}
function checkTop3(){const t=D.top3;if(t.length===3&&t.every(x=>x.done)&&!D.lanternDays[today()]){D.lanternDays[today()]=1;D.rewards.lanterns++;save();if(window.REWARD)REWARD.lantern();toast('All three done! A lantern floats up from the Lantern Tree 🏮')}}
function toast(t){if(window.UI&&UI.toast)UI.toast(t)}
const A={
 top3Add(t){if(!t.trim()||D.top3.length>=3)return;D.top3.push({id:uid(),t:t.trim(),done:false});save();render()},
 top3Toggle(id){const x=D.top3.find(x=>x.id===id);if(!x)return;x.done=!x.done;if(x.done){let tk=null;if(x.task){tk=D.tasks.find(k=>k.id===x.task);if(tk&&tk.st!=='done'){tk.st='done';tk.doneAt=today()}}rewardTaskDone(tk);checkTop3()}save();render()},
 top3Del(id){D.top3=D.top3.filter(x=>x.id!==id);save();render()},
 taskAdd(t,p,due,g){if(!t.trim())return;D.tasks.unshift({id:uid(),t:t.trim(),p:p||'Misc',st:'todo',due:due||'',created:today(),min:0,g:g||''});save();render()},
 taskDone(id){const k=D.tasks.find(k=>k.id===id);if(!k)return;if(k.st==='done'){k.st='todo';k.doneAt=''}else{k.st='done';k.doneAt=today();rewardTaskDone(k);const tp=D.top3.find(x=>x.task===id);if(tp&&!tp.done){tp.done=true;checkTop3()}}save();render()},
 taskSt(id,v){const k=D.tasks.find(k=>k.id===id);if(!k)return;if(v==='done'&&k.st!=='done'){A.taskDone(id);return}k.st=v;save();render()},
 taskDel(id){D.tasks=D.tasks.filter(k=>k.id!==id);save();render()},
 taskTop(id){const k=D.tasks.find(k=>k.id===id);if(!k||D.top3.length>=3||D.top3.some(x=>x.task===id)){if(D.top3.length>=3)toast('Your top 3 is full for today');return}D.top3.push({id:uid(),t:k.t,done:false,task:id});save();render();toast('Added to today\'s top 3 ⭐')},
 projAdd(n){n=n.trim();if(!n||D.projects.includes(n))return;D.projects.push(n);save();render()},
 habitToggle(id){const h=D.habits.find(h=>h.id===id);if(!h)return;const k=today();if(h.log[k])delete h.log[k];else{h.log[k]=1;toast('Habit checked. Your stream grows a little 💧')}save();if(window.REWARD)REWARD.stream(bestStreak());render()},
 habitAdd(n){if(!n.trim())return;D.habits.push({id:uid(),name:n.trim(),log:{}});save();render()},
 habitDel(id){D.habits=D.habits.filter(h=>h.id!==id);save();render()},
 goalAdd(name,peak,kind,steps){if(!name.trim())return;D.goals=D.goals||[];if(D.goals.filter(g=>!g.done).length>=7){toast('Your valley has room for 7 mountains at once. Finish or remove one first.');return}const pk=PEAKS.find(p=>p[0]===peak);D.goals.push({id:uid(),name:name.trim(),peak:(peak||name).trim(),kind:kind||(pk?pk[1]:'summit'),steps:steps.split('\n').map(x=>x.trim()).filter(Boolean).map(t=>({id:uid(),t,done:false})),created:today(),flowers:0});save();if(window.GOALS3D)GOALS3D.sync();toast('A new mountain rose in your valley ⛰');render()},
 goalStep(gid,sid){const g=D.goals.find(x=>x.id===gid);const st=g&&g.steps.find(x=>x.id===sid);if(!st)return;st.done=!st.done;save();if(st.done)toast('Camp '+(g.steps.indexOf(st)+1)+' reached! The fire is lit 🔥');if(window.GOALS3D)GOALS3D.sync();render()},
 goalStepAdd(gid,t){const g=D.goals.find(x=>x.id===gid);if(!g||!t.trim())return;g.steps.push({id:uid(),t:t.trim(),done:false});save();if(window.GOALS3D)GOALS3D.sync();render()},
 goalDone(gid){const g=D.goals.find(x=>x.id===gid);if(!g)return;g.done=!g.done;g.doneAt=g.done?today():'';save();if(window.GOALS3D)GOALS3D.sync();if(g.done)toast('You summited '+(g.peak||g.name)+'! Your flag is flying 🚩');render()},
 goalDel(gid){D.goals=D.goals.filter(x=>x.id!==gid);D.tasks.forEach(k=>{if(k.g===gid)k.g=''});save();if(window.GOALS3D)GOALS3D.sync();toast('Removed. The mountain fades away next time you open the world.');render()},
 goalGo(gid){S.close();if(window.GOALS3D)GOALS3D.travel(gid)},
 projSt(n,v){D.projMeta=D.projMeta||{};D.projMeta[n]=Object.assign(D.projMeta[n]||{},{st:v});save();render()},
 jarAdd(t){if(!t.trim())return;D.jars[jarSel].unshift({id:uid(),t:t.trim(),d:today()});save();render()},
 jarDel(id){D.jars[jarSel]=D.jars[jarSel].filter(x=>x.id!==id);save();render()}};
window.SATCHEL_A=A;

// ---------- timer (only runs when started) ----------
const T={mode:'focus',left:D.timer.work*60,running:false,task:'',last:0};
function tick(){if(!T.running)return;const now=Date.now();T.left-=(now-T.last)/1000;T.last=now;if(T.left<=0){if(T.mode==='focus'){const mins=D.timer.work;D.focus.push({d:today(),min:mins,task:T.task});const k=D.tasks.find(k=>k.id===T.task);if(k)k.min=(k.min||0)+mins;save();toast('Focus session done! Rest for 5 minutes 🌿');chime();T.mode='rest';T.left=D.timer.rest*60}else{toast('Rest is over. Ready when you are ✨');chime();T.mode='focus';T.left=D.timer.work*60;T.running=false}}chip();if(tab==='timer'&&$('sat').classList.contains('on')){const b=$('tBig');if(b)b.textContent=fmt(T.left)}}
setInterval(tick,500);
const fmt=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function chip(){const c=$('timerChip');if(T.running||T.left<(T.mode==='focus'?D.timer.work:D.timer.rest)*60-1){c.style.display='block';c.textContent=(T.mode==='focus'?'⏳ focus ':'🌿 rest ')+fmt(T.left)+(T.running?'':' (paused)')}else c.style.display='none'}
function chime(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[660,880,1320].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0,a.currentTime+i*.18);g.gain.linearRampToValueAtTime(.15,a.currentTime+i*.18+.02);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+i*.18+.9);o.connect(g).connect(a.destination);o.start(a.currentTime+i*.18);o.stop(a.currentTime+i*.18+1)})}catch(e){}}
const TA={start(){T.running=true;T.last=Date.now();chip();render()},pause(){T.running=false;chip();render()},reset(){T.running=false;T.mode='focus';T.left=D.timer.work*60;chip();render()}};
window.SATCHEL_T=TA;window.SATCHEL_TS=T;window.SATCHEL_FMT=s=>fmt(s);


// ---------- backup / restore ----------
function photoDB(){return new Promise((res,rej)=>{const r=indexedDB.open('littlecorner-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function allPhotos(){try{const db=await photoDB();return await new Promise(res=>{const out={};const c=db.transaction('p').objectStore('p').openCursor();c.onsuccess=()=>{const k=c.result;if(k){out[k.key]=k.value;k.continue()}else res(out)};c.onerror=()=>res(out)})}catch(e){return{}}}
async function putPhotos(ph){if(!ph)return;try{const db=await photoDB();await new Promise(res=>{const t=db.transaction('p','readwrite');const st=t.objectStore('p');for(const k in ph)st.put(ph[k],k);t.oncomplete=res;t.onerror=res})}catch(e){}}
async function doBackup(){const ph=await allPhotos();const txt=JSON.stringify(Object.keys(ph).length?Object.assign({},D,{photos:ph}):D,null,1);const fn='my-little-corner-backup-'+today()+'.json';let ok=false;
 try{if(window.claude&&claude.use){const dl=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),4000))]);if(dl){await dl.save({filename:fn,data:txt});ok=true}}}catch(e){if(e&&/declin|cancel|abort/i.test(String(e.message||e))){toast('Backup cancelled');return}}
 if(!ok){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);ok=true}catch(e){}}
 if(ok){D.lastBackup=today();save();toast('Backup saved 💾 Keep the file somewhere safe');render()}else toast('Could not save the backup here')}
function doRestore(file){const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!x||!x.v||!Array.isArray(x.tasks))throw 0;const ph=x.photos;delete x.photos;x.savedAt=Date.now();localStorage.setItem(KEY,JSON.stringify(x));putPhotos(ph).then(()=>{toast('Restored! Reloading…');setTimeout(()=>location.reload(),900)})}catch(e){toast('That file is not a My Little Corner backup')}};r.readAsText(file)}
function backupHTML(){const last=D.lastBackup;const old=!last||(Date.now()-new Date(last+'T12:00'))/864e5>30;return`<div class="sec"><h3>💾 Keep your data safe</h3><div class="small">Everything is saved privately in this browser. A backup file is your safety copy${last?` · last backup ${last}`:' · no backup yet'}.</div>${old?'<div class="small" style="color:#5b4a8b;font-weight:800;margin-top:4px">It has been a while, a fresh backup is a good idea.</div>':''}<div class="row" style="margin-top:8px"><button class="main" data-a="backup">Back up now</button><button data-a="restorePick">Restore from a file</button><input type="file" id="restoreIn" accept=".json,application/json" style="display:none"></div></div>`+(window.SYNC?SYNC.html():'')}

// ---------- render pieces ----------
const statusName={todo:'to do',doing:'doing',waiting:'waiting on',hold:'on hold',done:'done'};
function dueTag(k){if(!k.due||k.st==='done')return'';const t=today();const cls=k.due<t?'late':(k.due<=dayOff(3)?'due':'');const lbl=k.due===t?'today':(k.due===dayOff(1)?'tomorrow':k.due.slice(5).replace('-','/'));return`<span class="tag ${cls}">${k.due<t?'late · ':'due '}${lbl}</span>`}
function top3HTML(){const items=D.top3.map(x=>`<div class="it ${x.done?'done':''}"><button class="chk ${x.done?'on':''}" data-a="top3Toggle" data-id="${x.id}">${x.done?'✓':''}</button><span class="tx">${esc(x.t)}</span><button class="x" data-a="top3Del" data-id="${x.id}">✕</button></div>`).join('');
 const add=D.top3.length<3?`<div class="row" style="margin-top:6px"><input id="t3in" placeholder="Add one of today's top 3…" style="flex:1"><button class="main" data-a="top3Add">Add</button></div>`:'';
 return items+(D.top3.length?'':'<div class="empty">Pick up to three things that matter most today.</div>')+add+`<div class="small" style="margin-top:6px">Finish all three and a lantern floats up from the Lantern Tree.</div>`}
function dueSoon(){return D.tasks.filter(k=>k.st!=='done'&&k.due&&k.due<=dayOff(3)).sort((a,b)=>a.due<b.due?-1:1)}
function habitsChips(){return D.habits.length?`<div class="row">${D.habits.map(h=>`<button class="hchip ${h.log[today()]?'on':''}" data-a="habitToggle" data-id="${h.id}">${h.log[today()]?'✓ ':''}${esc(h.name)}</button>`).join('')}</div>`:'<div class="empty">No habits yet.</div>'}
function statsHTML(){const fm=D.focus.filter(f=>f.d===today()).reduce((a,f)=>a+f.min,0);return`<div class="stats"><span>🌸 ${D.rewards.flowers} flowers bloomed</span><span>🏮 ${D.rewards.lanterns} lanterns</span><span>💧 ${bestStreak()}-day habit stream</span><span>⏳ ${fm} min focused today</span></div>`}

function renderToday(){const d=new Date();const hr=d.getHours();const hi=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const ds=dueSoon();const wt=D.tasks.filter(k=>k.st==='waiting');
 const tiny=(D.top3.find(x=>!x.done)||{}).t||((D.tasks.find(k=>k.st!=='done')||{}).t)||'Drink a glass of water and stretch for a minute';
 const wb=welcomeBack?`<div class="sec" style="background:linear-gradient(135deg,#fff3d6,#eee8fa);margin-bottom:12px"><h3>🦊 Welcome back! Cooper missed you</h3><div>You were away ${awayDays} days. That's okay, nothing here ever dies.${window.WORLD_SLEEPING?' The valley dozed off while you were gone: finish one small thing to wake it up.':''}</div><div class="it" style="margin-top:6px"><span class="tx">One tiny thing to restart: <b>${esc(tiny)}</b></span><button class="main" data-a="tinyDone" style="padding:6px 12px;font-size:19px">I did it</button></div></div>`:'';
 const sk=window.SKYINFO;const skyLine=sk?`<div class="small" style="margin-top:6px">🌅 sunrise ${sk.sunrise} · 🌇 sunset ${sk.sunset} · 🌙 ${sk.moon}${sk.kp!=null&&sk.kp>=5?' · 🌌 northern lights possible tonight':''}</div>`:'';
 $('today').innerHTML=`${wb}<h1>${hi} ✨</h1><div class="sub">${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} · here's your day at a glance${skyLine}</div>
 <div class="grid">
  <div class="sec"><h3>⭐ Top 3 for today</h3>${top3HTML()}</div>
  <div class="sec"><h3>📅 Due soon</h3>${ds.length?ds.slice(0,6).map(k=>`<div class="it"><button class="chk" data-a="taskDone" data-id="${k.id}"></button><span class="tx">${esc(k.t)} <span class="small">· ${esc(k.p)}</span></span>${dueTag(k)}</div>`).join(''):'<div class="empty">Nothing due in the next 3 days.</div>'}</div>
  <div class="sec"><h3>⏸ Waiting on</h3>${wt.length?wt.slice(0,6).map(k=>`<div class="it"><span class="tx">${esc(k.t)} <span class="small">· ${esc(k.p)}</span></span></div>`).join(''):'<div class="empty">Nothing waiting on anyone.</div>'}</div>
  <div class="sec"><h3>💧 Habits today</h3>${habitsChips()}</div>
 </div>
 <div class="sec" style="margin-top:12px">${statsHTML()}${(!D.lastBackup||(Date.now()-new Date(D.lastBackup+'T12:00'))/864e5>30)&&(D.tasks.length+D.top3.length)>3?'<div class="small" style="margin-top:6px">💾 Time for a backup? <button data-a="backup" style="padding:4px 10px;font-size:19px">Back up now</button></div>':''}</div>
 <div class="foot"><button class="gold" data-a="openTimer">⏳ Start a focus session</button><button data-a="openTasks">🎒 Open satchel</button><button class="main" data-a="closeToday">Into the world ✦</button></div>`}

function renderSat(){$('satNav').innerHTML=TABS.map(([k,n])=>`<button class="${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('');let h='';
 if(tab==='today'){h=`<div class="sec"><h3>⭐ Top 3 for today</h3>${top3HTML()}</div><div class="sec"><h3>💧 Habits today</h3>${habitsChips()}</div><div class="sec">${statsHTML()}</div><div class="row" style="margin-bottom:12px"><button data-a="showToday" style="flex:1">Show the Today board</button><button data-a="weekRev" style="flex:1">📖 Weekly review</button></div>${backupHTML()}`}
 if(tab==='tasks'){const groups={};D.tasks.filter(k=>showDone||k.st!=='done').forEach(k=>{(groups[k.p]=groups[k.p]||[]).push(k)});
  h=`<div class="sec"><h3>➕ Quick add</h3><div class="row"><input id="qT" placeholder="What needs doing?" style="flex:1 1 100%"></div><div class="row" style="margin-top:6px"><select id="qP">${D.projects.map(p=>`<option>${esc(p)}</option>`).join('')}</select><input id="qD" type="date" title="Deadline (optional)">${(D.goals||[]).filter(g=>!g.done).length?`<select id="qG" title="Part of a goal?"><option value="">no goal</option>${(D.goals||[]).filter(g=>!g.done).map(g=>`<option value="${g.id}">⛰ ${esc(g.peak||g.name)}</option>`).join('')}</select>`:''}<button class="main" data-a="taskAdd">Add</button></div></div>
  <div class="row" style="margin:0 0 10px"><input id="pN" placeholder="New project name" style="flex:1"><button data-a="projAdd">+ Project</button><label class="small" style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="sDone" ${showDone?'checked':''}>show done</label></div>`+
  (Object.keys(groups).length?D.projects.concat(Object.keys(groups).filter(p=>!D.projects.includes(p))).filter(p=>groups[p]).map(p=>`<div class="sec"><h3>📁 ${esc(p)} <span class="small">${groups[p].filter(k=>k.st!=='done').length} open</span></h3>${groups[p].map(k=>`<div class="it ${k.st==='done'?'done':''}"><button class="chk ${k.st==='done'?'on':''}" data-a="taskDone" data-id="${k.id}">${k.st==='done'?'✓':''}</button><span class="tx">${esc(k.t)} ${dueTag(k)} ${k.st!=='todo'&&k.st!=='done'?`<span class="tag ${k.st}">${statusName[k.st]}</span>`:''}${k.min?` <span class="small">· ${k.min} min</span>`:''}</span><select data-st="${k.id}" title="Status">${Object.keys(statusName).map(s=>`<option value="${s}" ${k.st===s?'selected':''}>${statusName[s]}</option>`).join('')}</select><button class="x" title="Add to top 3" data-a="taskTop" data-id="${k.id}">⭐</button><button class="x" data-a="taskDel" data-id="${k.id}">✕</button></div>`).join('')}</div>`).join(''):'<div class="empty">No tasks yet. Add one above. Each one you finish plants a flower in the Bloom Garden.</div>')}
 if(tab==='projects'){const PM=D.projMeta||{};const stN={active:'active',hold:'on hold',done:'finished'};h=D.projects.map(p=>{const ts=D.tasks.filter(k=>k.p===p);const done=ts.filter(k=>k.st==='done').length;const open=ts.filter(k=>k.st!=='done');const wait=open.filter(k=>k.st==='waiting').length;const mins=ts.reduce((a,k)=>a+(k.min||0),0);const due=open.filter(k=>k.due).sort((a,b)=>a.due<b.due?-1:1)[0];const pst=(PM[p]&&PM[p].st)||'active';const pct=ts.length?Math.round(done/ts.length*100):0;
   return`<div class="sec" style="${pst!=='active'?'opacity:.6':''}"><h3 style="display:flex;justify-content:space-between;align-items:center">📁 ${esc(p)}<select data-pst="${esc(p)}" style="font-size:19px;padding:4px 6px">${Object.keys(stN).map(k=>`<option value="${k}" ${pst===k?'selected':''}>${stN[k]}</option>`).join('')}</select></h3>
   <div style="height:12px;border-radius:6px;background:#f1e2ea;overflow:hidden"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#8fd3a6,#5fb3c4)"></div></div>
   <div class="row small" style="margin:6px 0;gap:12px"><span>${done}/${ts.length} done</span><span>${open.length} open</span>${wait?`<span class="tag waiting">${wait} waiting</span>`:''}${due?dueTag(due):''}<span>⏳ ${Math.floor(mins/60)}h ${mins%60}m logged</span></div>
   ${open.slice(0,3).map(k=>`<div class="it"><button class="chk" data-a="taskDone" data-id="${k.id}"></button><span class="tx">${esc(k.t)}</span>${dueTag(k)}</div>`).join('')||'<div class="empty">No open tasks.</div>'}</div>`}).join('')+`<div class="row"><input id="pN" placeholder="New project name" style="flex:1"><button class="main" data-a="projAdd">+ Project</button></div>`}
 if(tab==='goals'){const G=D.goals||[];h=`<details class="sec" ${G.length?'':'open'}><summary style="font-weight:900;color:var(--deep);cursor:pointer">⛰ Add a goal (it becomes a mountain)</summary>
   <input id="gN" placeholder="Your goal, e.g. Summit Mount Rainier" style="width:100%;box-sizing:border-box;margin:8px 0 6px">
   <div class="row"><select id="gP" style="flex:1"><option value="">Pick a real mountain or trek…</option>${PEAKS.map(p=>`<option value="${esc(p[0])}">${esc(p[0])} (${esc(p[2])})</option>`).join('')}<option value="__own">Type my own…</option></select></div>
   <input id="gOwn" placeholder="Any mountain or place in the world" style="width:100%;box-sizing:border-box;margin-top:6px;display:none">
   <div class="row" style="margin-top:6px"><label class="small"><input type="radio" name="gK" value="summit" checked> summit</label><label class="small"><input type="radio" name="gK" value="trek"> trek</label></div>
   <textarea id="gS" placeholder="Steps to get there, one per line. Each step is a camp on the trail. e.g.&#10;Walk 5 km with a pack&#10;Book permits&#10;Practice with crampons" style="margin-top:6px"></textarea>
   <button class="main" data-a="goalAdd" style="width:100%;margin-top:6px">Raise my mountain</button></details>`+
  (G.map(g=>{const n=g.steps.length,dn=g.steps.filter(s=>s.done).length;const linked=D.tasks.filter(k=>k.g===g.id);return`<div class="sec"><h3>${g.done?'🚩':'⛰'} ${esc(g.peak||g.name)} <span class="small">${esc(g.kind)}</span></h3><div class="small" style="margin-bottom:6px">${esc(g.name)}</div>
   <div style="height:12px;border-radius:6px;background:#f1e2ea;overflow:hidden"><div style="height:100%;width:${g.done?100:(n?Math.round(dn/n*100):0)}%;background:linear-gradient(90deg,#ffd27a,#9f8ad6)"></div></div>
   ${g.steps.map((st,i)=>`<div class="it ${st.done?'done':''}"><button class="chk ${st.done?'on':''}" data-gs="${g.id}|${st.id}">${st.done?'✓':''}</button><span class="tx">Camp ${i+1} · ${esc(st.t)}</span></div>`).join('')}
   <div class="row" style="margin-top:6px"><input id="gsa_${g.id}" placeholder="Add a step" style="flex:1"><button data-gsa="${g.id}">Add</button></div>
   <div class="small" style="margin:6px 0">${linked.length} linked tasks · ${g.flowers||0} flower clumps on the trail</div>
   <div class="row"><button class="gold" data-a="goalGo" data-id="${g.id}">Go to my mountain</button><button data-a="goalDone" data-id="${g.id}">${g.done?'Not summited yet':'I summited! 🚩'}</button><button class="x" data-a="goalDel" data-id="${g.id}" title="Remove goal">✕</button></div></div>`}).join('')||'<div class="empty">No goals yet. Add one above and a real mountain rises in your valley, east of the village past Basecamp.</div>')}
 if(tab==='timer'){const open=D.tasks.filter(k=>k.st!=='done');h=`<div class="sec" style="text-align:center"><h3>${T.mode==='focus'?'⏳ Focus':'🌿 Rest'}</h3><div class="big" id="tBig">${fmt(T.left)}</div><div class="small">${D.timer.work} minutes focus · ${D.timer.rest} minutes rest · only runs when you start it</div>
  <div class="row" style="justify-content:center;margin-top:10px"><select id="tTask"><option value="">No task picked</option>${open.map(k=>`<option value="${k.id}" ${T.task===k.id?'selected':''}>${esc(k.t)}</option>`).join('')}</select></div>
  <div class="row" style="justify-content:center;margin-top:10px">${T.running?'<button class="gold" data-ta="pause">Pause</button>':'<button class="main" data-ta="start">Start</button>'}<button data-ta="reset">Reset</button></div><div class="row" style="justify-content:center;margin-top:10px"><button class="gold" data-a="focusScr">🌅 Open the focus screen (F)</button></div></div>
  <div class="sec"><h3>📜 Focus log</h3>${D.focus.length?D.focus.slice(-8).reverse().map(f=>{const k=D.tasks.find(k=>k.id===f.task);return`<div class="it"><span class="tx">${f.min} min${k?' · '+esc(k.t):''}</span><span class="small">${f.d}</span></div>`}).join(''):'<div class="empty">Finished focus sessions are logged here, with the task you worked on.</div>'}</div>`}
 if(tab==='habits'){h=`<div class="sec"><h3>💧 Habits</h3>${D.habits.map(h=>{const days=[...Array(7)].map((_,i)=>dayOff(i-6));return`<div class="it"><button class="chk ${h.log[today()]?'on':''}" data-a="habitToggle" data-id="${h.id}">${h.log[today()]?'✓':''}</button><span class="tx">${esc(h.name)}<br><span class="small">${streakOf(h)}-day streak</span></span><div class="dots">${days.map(d=>`<i class="${h.log[d]?'on':''}" title="${d}"></i>`).join('')}</div><button class="x" data-a="habitDel" data-id="${h.id}">✕</button></div>`}).join('')||'<div class="empty">No habits yet.</div>'}
  <div class="row" style="margin-top:8px"><input id="hN" placeholder="New habit" style="flex:1"><button class="main" data-a="habitAdd">Add</button></div><div class="small" style="margin-top:6px">Your longest streak becomes a glowing stream flowing from the Bloom Garden toward the Lily Pond.</div></div>`}
 if(tab==='jars'){const J=JARC;const items=D.jars[jarSel];
  h=`<div class="shelf">${Object.keys(J).map(k=>`<div class="j ${jarSel===k?'on':''}" data-jar="${k}">${jarSVG(k,D.jars[k].length,70)}<b>${J[k][3]}</b><span class="small">${D.jars[k].length} inside</span></div>`).join('')}</div>
  <div class="bigjar ${jarOpen?'open':''}" id="bigjar"><div data-a="jarToggle" style="cursor:pointer">${jarSVG(jarSel,items.length,150)}</div><div class="small" style="margin-top:-4px">${J[jarSel][4]}</div>
  <div class="row" style="margin-top:8px"><button class="${jarOpen?'':'main'}" data-a="jarToggle">${jarOpen?'Close the jar':'Open the jar'} (${items.length})</button></div></div>
  <div class="sec" style="margin-top:12px"><textarea id="jT" placeholder="Write it on a slip and drop it in…"></textarea><div class="row" style="margin-top:6px;justify-content:flex-end"><button class="main" data-a="jarAdd">Drop it in</button></div></div>
  ${jarOpen?`<div class="slips">${items.map((x,i)=>`<div class="slip" style="transform:rotate(${((i*37)%7)-3}deg);animation-delay:${Math.min(i,12)*.06}s;border-top:4px solid ${J[jarSel][0]}">${esc(x.t)}<i>${x.d}</i><button class="x" data-a="jarDel" data-id="${x.id}">✕</button></div>`).join('')||'<div class="empty">This jar is empty. Drop something in!</div>'}</div>`:''}`}
 $('satBody').innerHTML=h}

function render(){renderSat();if($('today').classList.contains('on'))renderToday()}

// ---------- open/close ----------
const S={open(t){if(t)tab=t;document.body.classList.add('satOpen');$('sat').classList.add('on');render();pause(true)},close(){document.body.classList.remove('satOpen');$('sat').classList.remove('on');pause(false)},toggle(){$('sat').classList.contains('on')?S.close():S.open()},
 today(){renderToday();$('today').classList.add('on');pause(true)},closeToday(){$('today').classList.remove('on');pause(false);if(!window.STARTED){const b=$('start');b&&b.onclick()}}};
function pause(on){if(window.UI)UI.paused=on||$('sat').classList.contains('on')||$('today').classList.contains('on')||!!(window.ROOM&&ROOM.active);if(UI.paused&&window.TOUCH)Object.keys(TOUCH).forEach(k=>TOUCH[k]=false)}
window.SATCHEL=S;

// ---------- events ----------
document.addEventListener('click',e=>{const gs=e.target.closest('[data-gs]');if(gs){const [g,st]=gs.dataset.gs.split('|');A.goalStep(g,st);return}const ga=e.target.closest('[data-gsa]');if(ga){const i=$('gsa_'+ga.dataset.gsa);A.goalStepAdd(ga.dataset.gsa,i?i.value:'');return}const b=e.target.closest('[data-a],[data-tab],[data-ta],[data-jar]');if(!b)return;
 if(b.dataset.tab){tab=b.dataset.tab;render();const sb=$('satBody');sb.classList.remove('flip');void sb.offsetWidth;sb.classList.add('flip');return}
 if(b.dataset.ta){TA[b.dataset.ta]();return}
 if(b.dataset.jar){if(jarSel!==b.dataset.jar){jarSel=b.dataset.jar;jarOpen=false}render();return}
 const a=b.dataset.a,id=b.dataset.id;const root=b.closest('#today')?'#today ':'#sat ';
 if(a==='top3Add'){const i=document.querySelector(root+'#t3in');A.top3Add(i?i.value:'');return}
 if(a==='taskAdd'){A.taskAdd($('qT').value,$('qP').value,$('qD').value,$('qG')?$('qG').value:'');setTimeout(()=>$('qT')&&$('qT').focus(),0);return}
 if(a==='projAdd'){A.projAdd($('pN').value);return}
 if(a==='habitAdd'){A.habitAdd($('hN').value);return}
 if(a==='jarToggle'){jarOpen=!jarOpen;render();return}
 if(a==='jarAdd'){const ta=$('jT'),v=ta.value;if(!v.trim())return;const r1=ta.getBoundingClientRect(),j=document.querySelector('#bigjar svg');const r2=j?j.getBoundingClientRect():r1;const sl=document.createElement('div');sl.className='dropping';sl.textContent=v.slice(0,30);sl.style.left=r1.left+'px';sl.style.top=r1.top+'px';document.body.appendChild(sl);requestAnimationFrame(()=>{sl.style.left=(r2.left+r2.width/2-30)+'px';sl.style.top=(r2.top+20)+'px';sl.style.transform='scale(.3) rotate(20deg)';sl.style.opacity='.2'});setTimeout(()=>{sl.remove();A.jarAdd(v);toast('Dropped into your '+JARC[jarSel][3].toLowerCase()+' ✨')},820);return}
 if(a==='goalAdd'){let pk=$('gP').value;if(pk==='__own')pk=$('gOwn').value;const kind=(document.querySelector('input[name=gK]:checked')||{}).value;A.goalAdd($('gN').value||pk,pk,kind,$('gS').value);return}
 if(a==='openTimer'){S.closeToday();if(window.FOCUS)FOCUS.open();else S.open('timer');return}
 if(a==='focusScr'){if(window.FOCUS)FOCUS.open();return}
 if(a==='openTasks'){S.closeToday();S.open('tasks');return}
 if(a==='closeToday'){S.closeToday();return}
 if(a==='showToday'){S.close();S.today();return}
 if(a==='weekRev'){S.close();if(window.COOPERUI)COOPERUI.open('week');return}
 if(a==='backup'){doBackup();return}
 if(a==='tinyDone'){welcomeBack=false;const t=D.top3.find(x=>!x.done);if(t){A.top3Toggle(t.id)}else{const k=D.tasks.find(k=>k.st!=='done');if(k)A.taskDone(k.id);else{wake();D.rewards.flowers++;save();if(window.REWARD)REWARD.bloom();toast('Lovely. A flower bloomed for you 🌸')}}render();return}
 if(a==='restorePick'){const i=document.getElementById('restoreIn');if(i){i.onchange=()=>{if(i.files[0])doRestore(i.files[0])};i.click()}return}
 if(A[a])A[a](id)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.st){A.taskSt(t.dataset.st,t.value);return}if(t.id==='sDone'){showDone=t.checked;render()}if(t.id==='tTask'){T.task=t.value}if(t.dataset&&t.dataset.pst){A.projSt(t.dataset.pst,t.value)}if(t.id==='gP'){$('gOwn').style.display=t.value==='__own'?'block':'none';const pk=PEAKS.find(p=>p[0]===t.value);if(pk){document.querySelectorAll('input[name=gK]').forEach(r=>r.checked=r.value===pk[1]);if(!$('gN').value)$('gN').value=(pk[1]==='trek'?'Trek ':'Summit ')+pk[0]}}});
document.addEventListener('keydown',e=>{const inField=e.target.closest&&e.target.closest('input,textarea,select');
 if(e.key==='Enter'&&inField){const id=e.target.id;if(id==='t3in')A.top3Add(e.target.value);if(id==='qT')A.taskAdd(e.target.value,$('qP').value,$('qD').value,$('qG')?$('qG').value:''),setTimeout(()=>$('qT')&&$('qT').focus(),0);if(id==='pN')A.projAdd(e.target.value);if(id==='hN')A.habitAdd(e.target.value);if(id==='t3in'){setTimeout(()=>{const i=document.querySelector('#'+(e.target.closest('#today')?'today':'sat')+' #t3in');i&&i.focus()},0)}return}
 if(inField)return;
 if(e.key==='Escape'){if($('sat').classList.contains('on'))S.close();else if($('today').classList.contains('on'))S.closeToday();return}
 if((e.key==='b'||e.key==='B')&&window.STARTED&&!$('today').classList.contains('on'))S.toggle();
 if((e.key==='t'||e.key==='T')&&window.STARTED&&!$('sat').classList.contains('on'))$('today').classList.contains('on')?S.closeToday():S.today()});
$('satBtn').onclick=()=>S.toggle();$('satClose').onclick=()=>S.close();$('timerChip').onclick=()=>S.open('timer');

// world rewards once the world is ready
function initWorld(){if(window.REWARD){REWARD.init({flowers:D.rewards.flowers,lanterns:D.rewards.lanterns,streak:bestStreak()})}else setTimeout(initWorld,300)}
initWorld();chip();
window.LC={allPhotos,putPhotos,awayDays,D,save,toast,uid,esc,today,dayOff,render,streakOf,openSat:(t)=>S.open(t),setJar:(j)=>{jarSel=j}};
})();
