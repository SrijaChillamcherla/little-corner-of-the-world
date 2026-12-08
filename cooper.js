// Piece 5: Cooper's welcome guide, Cooper growing up, tricks, weekly review.
(function(){
const $=id=>document.getElementById(id);const LC=window.LC;const D=()=>LC.D;
const STAGES=[[0,'Little kit','a tiny fox with a candle-sized glow',.78,.8],[40,'Young fox','curious, bouncy and brave',.95,1],[150,'Lantern fox','his tail lights the whole path',1.08,1.35],[400,'Star fox','his tail glows like a falling star',1.2,1.8]];
const TRICKS=[['bow','🙇','Bow',0],['jump','🦘','Hop',0],['spin','🌀','Spin',1],['sparkle','✨','Tail sparkle',1],['dance','💃','Happy dance',2],['flip','🤸','Backflip',3]];
function dk(off){const d=new Date();d.setDate(d.getDate()-off);return d.toISOString().slice(0,10)}
function inWeek(d,start=0){if(!d)return false;for(let i=start;i<start+7;i++)if(d===dk(i))return true;return false}
function points(){const x=D();const done=(x.tasks||[]).filter(k=>k.st==='done').length;const foc=(x.focus||[]).length;const hab=(x.habits||[]).reduce((a,h)=>a+Object.keys(h.log||{}).length,0);const jr=(x.journal||[]).length;const st=(x.goals||[]).reduce((a,g)=>a+(g.steps||[]).filter(s=>s.done).length,0);const ci=Object.keys(x.checkins||{}).length;return done*3+foc*4+hab+jr*2+st*5+ci}
function stage(){const p=points();let i=0;STAGES.forEach((s,k)=>{if(p>=s[0])i=k});return{i,p,s:STAGES[i],next:STAGES[i+1]}}
function apply(){const s=stage();window.COOPER=Object.assign(window.COOPER||{},{scale:s.s[3],glow:s.s[4]*(D().calm?.7:1),stage:s.i})}
apply();setInterval(apply,4000);
function trick(n){const s=stage(),t=TRICKS.find(x=>x[0]===n);if(!t||t[3]>s.i){LC.toast('Cooper learns that trick when he grows a little more.');return}window.COOPER.trick=n;window.COOPER.start=performance.now();window.COOPER.off=0}

const css=`
#coopP{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.96);width:min(560px,94vw);max-height:86vh;display:none;flex-direction:column;z-index:40;opacity:0;transition:all .2s}
#coopP.on{display:flex;opacity:1;transform:translate(-50%,-50%)}
#coopP header{display:flex;align-items:center;justify-content:space-between;padding:12px 18px 0}#coopP header h2{margin:0;font-size:30px}
#coopP nav{display:flex;gap:6px;padding:8px 18px}#coopP nav button{font-size:19px;padding:6px 12px}
#coopP nav button.on{background:var(--paper),radial-gradient(ellipse at 35% 30%,#ece4ff,#bfaeee 90%)!important}
#coopB{overflow:auto;padding:4px 18px 18px;user-select:text}
.cbar{height:14px;border-radius:9px;background:rgba(159,138,214,.18);border:1.2px solid rgba(59,51,84,.35);overflow:hidden;margin:6px 0}.cbar i{display:block;height:100%;background:linear-gradient(90deg,#e9b949,#ffe29a)}
.tricks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tricks button{font-size:19px;padding:8px 6px}.tricks button.lock{opacity:.45}
.wstat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.wstat div{background:rgba(255,255,255,.55);border:1.2px dashed rgba(91,74,139,.35);border-radius:12px 8px 14px 9px;padding:8px;text-align:center}.wstat b{display:block;font-family:"WB Script",cursive;font-size:28px;color:var(--deep)}
#coopB textarea{width:100%;box-sizing:border-box;min-height:54px;font-family:inherit;font-size:18px;background:rgba(255,255,255,.55);border:1.4px dashed rgba(91,74,139,.45);border-radius:10px 14px 9px 13px;padding:8px}
#coopB label{display:block;margin:10px 0 3px;font-weight:700}
.pastrev{border-top:1px dashed rgba(91,74,139,.3);padding:8px 0;font-size:19px}
#guide{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);width:min(520px,92vw);z-index:70;display:none;padding:14px 18px 12px}
#guide.on{display:block}
#guide .who{display:flex;gap:12px;align-items:flex-start}#guide .fox{font-size:42px;line-height:1}
#guide h3{margin:0 0 2px;font-size:24px}#guide p{margin:0 0 10px;font-size:18px;line-height:1.35}
#guide .row{display:flex;gap:8px;justify-content:flex-end;align-items:center}#guide .dots{margin-right:auto;font-size:19px;opacity:.7}
.ghi{outline:3px dashed #e9b949!important;outline-offset:5px;animation:ghi 1s ease-in-out infinite alternate}@keyframes ghi{to{outline-color:#9f8ad6}}
`;
const stl=document.createElement('style');stl.textContent=css;document.head.appendChild(stl);
const P=document.createElement('div');P.id='coopP';P.className='card';P.innerHTML=`<header><h2>🦊 Cooper's corner</h2><button class="x" id="coopX">✕</button></header><nav id="coopN"></nav><div id="coopB"></div>`;document.body.appendChild(P);
const G=document.createElement('div');G.id='guide';G.className='card';document.body.appendChild(G);
let tab='cooper';
function render(){const x=D();$('coopN').innerHTML=[['cooper','Cooper'],['week','Weekly review'],['guide','Guide']].map(t=>`<button data-ct="${t[0]}" class="${tab===t[0]?'on':''}">${t[1]}</button>`).join('');let h='';
 if(tab==='cooper'){const s=stage();const pct=s.next?Math.round((s.p-s.s[0])/(s.next[0]-s.s[0])*100):100;
  h=`<div class="sec"><h3>${s.s[1]}</h3><div class="small">${s.s[2]}</div><div class="cbar"><i style="width:${pct}%"></i></div>
  <div class="small">${s.next?`${s.next[0]-s.p} more care points until he grows into a <b>${s.next[1]}</b>.`:'Fully grown. He is the brightest fox in Wildbloom Hollow.'}</div>
  <div class="small" style="margin-top:6px">Cooper grows when you look after yourself: finished tasks (3), focus sessions (4), goal steps (5), journal entries (2), habits and check-ins (1 each). He never shrinks or gets sad if you take a break.</div></div>
  <div class="sec"><h3>Tricks</h3><div class="tricks">${TRICKS.map(t=>`<button data-tr="${t[0]}" class="${t[3]>s.i?'lock':''}">${t[1]} ${t[2]}${t[3]>s.i?'<br><span class="small">at '+STAGES[t[3]][1]+'</span>':''}</button>`).join('')}</div><div class="small" style="margin-top:6px">Press K in the world for a random trick he knows.</div></div>`}
 if(tab==='week'){const fin=(x.tasks||[]).filter(k=>k.st==='done'&&inWeek(k.doneAt));const foc=(x.focus||[]).filter(f=>inWeek(f.d)).reduce((a,f)=>a+f.min,0);let hd=0;(x.habits||[]).forEach(h=>Object.keys(h.log||{}).forEach(d=>{if(inWeek(d))hd++}));const jr=(x.journal||[]).filter(j=>inWeek(j.d)).length;const ci=Object.keys(x.checkins||{}).filter(k=>inWeek(k));const goalsMoving=(x.goals||[]).filter(g=>!g.done).length;
  const byProj={};fin.forEach(k=>{byProj[k.p||'Misc']=(byProj[k.p||'Misc']||0)+1});
  h=`<div class="sec"><h3>Your week</h3><div class="small">${dk(6)} to ${dk(0)}</div>
  <div class="wstat"><div><b>${fin.length}</b>tasks finished</div><div><b>${Math.round(foc/6)/10}</b>hours focused</div><div><b>${hd}</b>habit check-ins</div><div><b>${jr}</b>journal pages</div><div><b>${ci.length}</b>daily check-ins</div><div><b>${goalsMoving}</b>goals on the go</div></div>
  ${fin.length?`<div class="small">Finished: ${Object.entries(byProj).map(([p,n])=>LC.esc(p)+' '+n).join(' · ')}</div>`:''}</div>
  <div class="sec"><h3>Look back, look ahead</h3>
  <label>🌼 What went well?</label><textarea id="rv1"></textarea><label>🪨 What felt hard?</label><textarea id="rv2"></textarea><label>🏮 One thing to focus on next week</label><textarea id="rv3"></textarea>
  <div class="row" style="margin-top:10px"><button class="main" data-ca="saveRev">Save this week's review</button></div></div>
  ${(x.reviews||[]).length?`<div class="sec"><h3>Past reviews</h3>${x.reviews.slice(0,8).map(r=>`<div class="pastrev"><b>Week ending ${r.d}</b> · ${r.n} tasks · ${r.h} hours<br>🌼 ${LC.esc(r.a)}<br>🪨 ${LC.esc(r.b)}<br>🏮 ${LC.esc(r.c)}</div>`).join('')}</div>`:''}`}
 if(tab==='guide'){h=`<div class="sec"><h3>Cooper's welcome guide</h3><div class="small">A quick walk through everything in Wildbloom Hollow, with Cooper. Takes about a minute.</div><div class="row" style="margin-top:10px"><button class="gold" data-ca="guide">Start the guide</button></div></div>
  <div class="sec"><h3>Keys</h3><div class="small">Arrows or WASD walk · Shift run · Space jump, again to fly · E go inside · M map · B satchel · T today · F focus screen · C calm switch · K Cooper trick · H this guide</div></div><div class="sec"><h3>Credits</h3><div class="small">Everyone whose work this site uses.</div><div class="row" style="margin-top:6px"><button data-ca="credits">Open credits</button></div></div>`}
 $('coopB').innerHTML=h}
function open(t){if(t)tab=t;render();P.classList.add('on');if(window.UI)UI.paused=true}
function close(){P.classList.remove('on');if(window.UI)UI.paused=!!(window.ROOM&&ROOM.active)}
$('coopX').onclick=close;
P.addEventListener('click',e=>{const t=e.target.closest('[data-ct]');if(t){tab=t.dataset.ct;render();return}const tr=e.target.closest('[data-tr]');if(tr){close();trick(tr.dataset.tr);return}const a=e.target.closest('[data-ca]');if(!a)return;
 if(a.dataset.ca==='saveRev'){const x=D();const fin=(x.tasks||[]).filter(k=>k.st==='done'&&inWeek(k.doneAt)).length;const foc=(x.focus||[]).filter(f=>inWeek(f.d)).reduce((s,f)=>s+f.min,0);x.reviews=x.reviews||[];x.reviews.unshift({d:dk(0),n:fin,h:Math.round(foc/6)/10,a:$('rv1').value,b:$('rv2').value,c:$('rv3').value});x.lastReview=dk(0);LC.save();LC.toast('Review saved. Cooper does a happy dance! 💃');close();trick('dance');}
 if(a.dataset.ca==='guide'){close();guide(0)}
 if(a.dataset.ca==='credits'){close();window.CREDITS&&CREDITS.open()}});

// ---------- welcome guide ----------
const STEPS=[
 ['Hi, I\'m Cooper!','Welcome to Wildbloom Hollow, your little corner of the world. I\'ll show you around. Everything you add stays private, saved on this device.',null],
 ['Walking and flying','Use the arrow keys or WASD to walk, Shift to run. Press Space to jump, and Space again in the air to fly with your lantern glider.','help'],
 ['Your Today board','Press T any time for today: your top 3, what\'s due, who you\'re waiting on, and your habits. Finish all three and a lantern floats up from the Lantern Tree.',null],
 ['My satchel','Press B (or tap the satchel) for tasks, projects, goals, the focus timer, habits and your three jars: wishes, thoughts and ideas.','satBtn'],
 ['The map','Press M for the map. Click a place to see the route, then travel there or walk with me. A magnifying glass lets you peek at the world.','bMap'],
 ['Going inside','When you\'re at a door, press E. The Lantern Tree has your journal, check-in, kitchen and jar shelf. There\'s also the library, theatre, gym and basecamp.',null],
 ['Rewards','Finished tasks bloom flowers: on your goal\'s mountain trail if they\'re for a goal, otherwise in the Bloom Garden. Habits make the brook grow.',null],
 ['Focus and calm','Press F for the focus screen with peaceful scenes and gentle sounds. Press C for the calm switch when you want softer colours and less movement.','calmBtn'],
 ['Me!','Click your picture (or press K) to visit me. I grow as you take care of things, learn tricks, and help with a weekly review. Have fun exploring!','hud']];
let gi=-1;
function guide(i){gi=i;document.querySelectorAll('.ghi').forEach(e=>e.classList.remove('ghi'));if(i<0||i>=STEPS.length){G.classList.remove('on');D().guideDone=true;LC.save();if(i>=STEPS.length)trick('sparkle');return}
 const s=STEPS[i];G.innerHTML=`<div class="who"><div class="fox">🦊</div><div style="flex:1"><h3>${s[0]}</h3><p>${s[1]}</p></div></div><div class="row"><span class="dots">${i+1} of ${STEPS.length}</span><button data-g="skip">Skip</button>${i?'<button data-g="back">Back</button>':''}<button class="main" data-g="next">${i===STEPS.length-1?'Let\'s go!':'Next'}</button></div>`;G.classList.add('on');if(s[2]&&$(s[2])){$(s[2]).style.visibility='visible';$(s[2]).style.display=s[2]==='help'?'block':$(s[2]).style.display;$(s[2]).classList.add('ghi')}}
G.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;if(g==='next')guide(gi+1);if(g==='back')guide(gi-1);if(g==='skip')guide(-1)});
// first time the game starts, run the guide once
const st=$('start');if(st){const o=st.onclick;st.onclick=function(){o&&o.apply(this,arguments);if(!D().guideDone&&!/[?&]at=/.test(location.search))setTimeout(()=>guide(0),900)}}
// Sunday nudge for the weekly review
setTimeout(()=>{const d=new Date();if(d.getDay()===0&&D().lastReview!==dk(0)&&window.STARTED)LC.toast('It\'s Sunday! Cooper has your weekly review ready (click your picture).')},20000);
const hud=$('hud');if(hud){hud.style.cursor='pointer';hud.title="Visit Cooper";hud.addEventListener('click',()=>open())}
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='Escape'&&P.classList.contains('on'))close();
 if(e.key==='k'||e.key==='K'){const s=stage();const ok=TRICKS.filter(t=>t[3]<=s.i);trick(ok[Math.floor(Math.random()*ok.length)][0])}
 if(e.key==='h'||e.key==='H')guide(0)});
window.COOPERUI={open,close,guide,trick,stage};
})();
