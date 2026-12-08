// Piece 4: deep-focus screen, peaceful focus scenes, made-from-scratch sounds, calm switch.
(function(){
const $=id=>document.getElementById(id);const LC=window.LC,D=LC.D;
D.focusPrefs=D.focusPrefs||{style:'scene',scene:'ocean',sound:'ocean',vol:.5};D.calm=!!D.calm;
const SCENES=[['ocean','🌅','Sunset cliff','waves on the west cliff'],['pond','🪷','Lily Pond','ducks and still water'],['waterfall','💧','Dreamdrift falls','a floating waterfall'],['stars','✨','Lantern Tree night','lanterns and stars'],['garden','🌸','Bloom Garden','your own flowers'],['beach','🐚','Seashell Beach','waves, crabs and seals']];
const SOUNDS=[['none','🔇','Silence'],['ocean','🌊','Ocean waves'],['rain','🌧️','Soft rain'],['stream','💧','Babbling stream'],['fire','🔥','Crackling fire'],['forest','🐦','Forest birds'],['brown','🤎','Deep hum']];
const css=`
#focusScr{position:fixed;inset:0;z-index:60;display:none;pointer-events:none}
#focusScr.on{display:block}
#focusScr.deep{background:var(--paper),radial-gradient(ellipse at 30% 20%,#efe8fb,#d7cdf0 60%,#c4b6e6);pointer-events:auto}
#fsMid{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);text-align:center;pointer-events:auto}
#focusScr.scene #fsMid{top:auto;bottom:40px;transform:translateX(-50%)}
#fsTime{font-family:"WB Script",cursive;font-weight:700;font-size:118px;line-height:1;color:#4a3d78;text-shadow:0 2px 0 rgba(255,255,255,.6)}
#focusScr.scene #fsTime{font-size:76px;color:#fff;text-shadow:0 2px 12px rgba(40,30,70,.55)}
#fsTask{font-size:22px;margin:6px 0 14px;color:#3b3354}
#focusScr.scene #fsNap{color:#fff;text-shadow:0 1px 6px rgba(40,30,70,.7)}
#focusScr.scene #fsTask{color:#fff;text-shadow:0 1px 8px rgba(40,30,70,.7)}
#fsBar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#fsSide{position:absolute;right:16px;top:16px;width:250px;padding:12px 14px;pointer-events:auto;max-height:calc(100vh - 40px);overflow:auto}
#fsSide h3{margin:4px 0 6px;font-size:21px}
#fsSide .opts{display:flex;flex-wrap:wrap;gap:6px}
#fsSide .opts button{font-size:19px;padding:6px 9px}
#fsSide .opts button.on{background:var(--paper),radial-gradient(ellipse at 35% 30%,#ece4ff,#bfaeee 90%)!important}
#fsSide.min .body{display:none}
#fsPlant{font-size:19px;margin-top:8px;opacity:.85}
body.calm *{animation-iteration-count:1!important;transition-duration:.15s!important}

#calmBtn{position:fixed;right:14px;top:76px;z-index:5;font-size:19px;padding:6px 12px}
body.calm #calmBtn{background:var(--paper),radial-gradient(ellipse at 35% 30%,#ece4ff,#bfaeee 90%)!important}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const el=document.createElement('div');el.id='focusScr';el.innerHTML=`<div id="fsMid"><div id="fsTime">25:00</div><div id="fsTask"></div><div id="fsNap" style="font-size:19px;margin:-8px 0 12px;opacity:.85">🦊💤 Cooper is curled up, napping beside you</div><div id="fsBar">
<button class="main" id="fsGo">Start</button><button id="fsSwap">Switch to scene</button><button id="fsEnd">✕ Leave focus (Esc)</button></div></div>
<button id="fsEnd2" style="position:absolute;left:16px;top:16px;pointer-events:auto">✕ Leave focus</button><div id="fsSide" class="card"><h3 id="fsSideT" style="cursor:pointer">Focus settings ▾</h3><div class="body">
<div class="small">What are you working on?</div><select id="fsTaskSel" style="width:100%;margin:4px 0 10px"></select>
<div class="small">Peaceful scene</div><div class="opts" id="fsScenes"></div>
<div class="small" style="margin-top:10px">Sound</div><div class="opts" id="fsSounds"></div>
<input type="range" id="fsVol" min="0" max="1" step=".05" style="width:100%;margin-top:8px">
<div id="fsPlant"></div></div></div>`;
document.body.appendChild(el);
const cb=document.createElement('button');cb.id='calmBtn';cb.title='Calm switch: softer colours, less motion, quieter';document.body.appendChild(cb);
function calmLbl(){cb.textContent=D.calm?'🌙 leave Hush Glade':'🌙 calm';const gw=$('gladeW');if(gw){gw.style.display=D.calm?'flex':'none';gw.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.gw===(D.gladeW||'rain')))}document.body.classList.toggle('calm',D.calm);window.CALM=D.calm;if(window.CALM_APPLY)CALM_APPLY(D.calm);else setTimeout(calmLbl,500)}
const gw=document.createElement('div');gw.id='gladeW';gw.style.cssText='position:fixed;right:14px;top:244px;z-index:5;display:none;gap:6px';gw.innerHTML='<button data-gw="rain" style="font-size:19px;padding:6px 10px">🌧️ rain</button><button data-gw="golden" style="font-size:19px;padding:6px 10px">🌅 golden hour</button>';document.body.appendChild(gw);gw.onclick=e=>{const b=e.target.closest('[data-gw]');if(!b)return;D.gladeW=b.dataset.gw;LC.save();if(window.GLADE_WEATHER)GLADE_WEATHER(D.gladeW);calmLbl()};
cb.onclick=()=>{D.calm=!D.calm;LC.save();calmLbl();LC.toast(D.calm?'Welcome to Hush Glade 🌙 A quiet place. Your satchel, timer and jars all work here.':'Back to the valley.')};calmLbl();

// ---------- sounds: all generated live in the browser, no recordings ----------
let AC=null,master=null,cur=null;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
function noise(kind){const a=ac(),n=a.sampleRate*4,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.5}else if(kind==='pink'){last=.97*last+.03*w;d[i]=(last*3+w*.25)}else d[i]=w}const s=a.createBufferSource();s.buffer=b;s.loop=true;return s}
function stopSound(){if(cur){cur.forEach(x=>{try{x.stop?x.stop():clearInterval(x)}catch(e){}});cur=null}}
function playSound(k){stopSound();if(k==='none')return;const a=ac();const parts=[];const out=a.createGain();out.connect(master);
 if(k==='ocean'){const s=noise('pink');const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=700;const g=a.createGain();g.gain.value=.25;const l=a.createOscillator();l.frequency.value=.09;const lg=a.createGain();lg.gain.value=.22;l.connect(lg).connect(g.gain);const l2=a.createOscillator();l2.frequency.value=.09;const lg2=a.createGain();lg2.gain.value=450;l2.connect(lg2).connect(f.frequency);s.connect(f).connect(g).connect(out);s.start();l.start();l2.start();parts.push(s,l,l2)}
 if(k==='rain'){const s=noise('white');const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=900;const f2=a.createBiquadFilter();f2.type='lowpass';f2.frequency.value=7000;const g=a.createGain();g.gain.value=.13;s.connect(f).connect(f2).connect(g).connect(out);s.start();parts.push(s);
  const iv=setInterval(()=>{const o=a.createOscillator(),gg=a.createGain();o.frequency.value=1800+Math.random()*2600;o.type='sine';gg.gain.setValueAtTime(.025,a.currentTime);gg.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.05);o.connect(gg).connect(out);o.start();o.stop(a.currentTime+.06)},70);parts.push(iv)}
 if(k==='stream'){const s=noise('white');const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=.8;const g=a.createGain();g.gain.value=.3;const l=a.createOscillator();l.frequency.value=3.3;const lg=a.createGain();lg.gain.value=500;l.connect(lg).connect(f.frequency);s.connect(f).connect(g).connect(out);s.start();l.start();parts.push(s,l)}
 if(k==='fire'){const s=noise('brown');const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const g=a.createGain();g.gain.value=.5;s.connect(f).connect(g).connect(out);s.start();parts.push(s);
  const iv=setInterval(()=>{if(Math.random()<.55){const n=noise('white');const gg=a.createGain();const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=1500+Math.random()*2000;gg.gain.setValueAtTime(.18*Math.random(),a.currentTime);gg.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.03+Math.random()*.05);n.connect(hp).connect(gg).connect(out);n.start();n.stop(a.currentTime+.1)}},90);parts.push(iv)}
 if(k==='forest'){const s=noise('pink');const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=400;const g=a.createGain();g.gain.value=.12;s.connect(f).connect(g).connect(out);s.start();parts.push(s);
  const iv=setInterval(()=>{if(Math.random()<.35){const base=2200+Math.random()*1800,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++){const o=a.createOscillator(),gg=a.createGain(),t0=a.currentTime+i*.13;o.type='sine';o.frequency.setValueAtTime(base,t0);o.frequency.exponentialRampToValueAtTime(base*(1.25+Math.random()*.4),t0+.08);gg.gain.setValueAtTime(0,t0);gg.gain.linearRampToValueAtTime(.05,t0+.015);gg.gain.exponentialRampToValueAtTime(.0001,t0+.11);o.connect(gg).connect(out);o.start(t0);o.stop(t0+.12)}}},700);parts.push(iv)}
 if(k==='brown'){const s=noise('brown');const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g=a.createGain();g.gain.value=.55;s.connect(f).connect(g).connect(out);s.start();parts.push(s)}
 cur=parts}
function setVol(){if(master)master.gain.value=(D.focusPrefs.vol||0)*(D.calm?.6:1)}

// ---------- valley ambience: birds + wind by day, crickets by night ----------
let amb=null,ambG=null;D.ambient=D.ambient!==false;
function ambStop(){if(amb){amb.forEach(x=>{try{x.stop?x.stop():clearInterval(x)}catch(e){}});amb=null}}
function ambStart(){if(amb||!D.ambient||on||window.GLADE_ON)return;const a=ac();if(!ambG){ambG=a.createGain();ambG.connect(a.destination)}ambG.gain.value=D.calm?.12:.22;const parts=[];
 const w=noise('pink');const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const g=a.createGain();g.gain.value=.18;const l=a.createOscillator();l.frequency.value=.06;const lg=a.createGain();lg.gain.value=.12;l.connect(lg).connect(g.gain);w.connect(f).connect(g).connect(ambG);w.start();l.start();parts.push(w,l);
 const night=()=>{const s=window.SKYINFO;return s&&s.alt!=null&&s.alt<-4};
 const iv=setInterval(()=>{if(night()){if(Math.random()<.5){for(let i=0;i<3;i++){const o=a.createOscillator(),gg=a.createGain(),t0=a.currentTime+i*.07;o.type='sine';o.frequency.value=4300+Math.random()*300;gg.gain.setValueAtTime(0,t0);gg.gain.linearRampToValueAtTime(.025,t0+.01);gg.gain.exponentialRampToValueAtTime(.0001,t0+.05);o.connect(gg).connect(ambG);o.start(t0);o.stop(t0+.06)}}}
  else if(Math.random()<.22){const base=2000+Math.random()*2200,n=2+Math.floor(Math.random()*5),pan=a.createStereoPanner?a.createStereoPanner():null;if(pan){pan.pan.value=Math.random()*1.6-.8;pan.connect(ambG)}for(let i=0;i<n;i++){const o=a.createOscillator(),gg=a.createGain(),t0=a.currentTime+i*.12;o.type='sine';o.frequency.setValueAtTime(base,t0);o.frequency.exponentialRampToValueAtTime(base*(1.2+Math.random()*.5),t0+.07);gg.gain.setValueAtTime(0,t0);gg.gain.linearRampToValueAtTime(.04,t0+.012);gg.gain.exponentialRampToValueAtTime(.0001,t0+.1);o.connect(gg).connect(pan||ambG);o.start(t0);o.stop(t0+.11)}}},650);parts.push(iv);amb=parts}
const sb=document.createElement('button');sb.id='soundBtn';sb.style.cssText='position:fixed;right:14px;top:118px;z-index:5;font-size:19px;padding:6px 12px';document.body.appendChild(sb);
function sbl(){sb.textContent=D.ambient?'🔊 sounds':'🔈 sounds off'}sbl();
sb.onclick=()=>{D.ambient=!D.ambient;LC.save();sbl();if(window.GLADE_ON){gladeSound();return}D.ambient?ambStart():ambStop()};
const kick=()=>{if(window.STARTED)ambStart()};addEventListener('pointerdown',kick);addEventListener('keydown',kick);
window.AMBIENT={start:ambStart,stop:ambStop};
// ---------- focus screen ----------
const P=D.focusPrefs;let on=false;
function opts(){const T=window.SATCHEL_TS;
 $('fsScenes').innerHTML=SCENES.map(s=>`<button data-sc="${s[0]}" class="${P.scene===s[0]?'on':''}" title="${s[3]}">${s[1]} ${s[2]}</button>`).join('');
 $('fsSounds').innerHTML=SOUNDS.map(s=>`<button data-so="${s[0]}" class="${P.sound===s[0]?'on':''}">${s[1]} ${s[2]}</button>`).join('');
 const open=D.tasks.filter(k=>k.st!=='done');$('fsTaskSel').innerHTML='<option value="">Just focusing</option>'+open.map(k=>`<option value="${k.id}" ${T.task===k.id?'selected':''}>${LC.esc(k.t)}</option>`).join('');
 $('fsVol').value=P.vol;$('fsSwap').textContent=P.style==='deep'?'🌅 Show a scene':'⬜ Plain screen';
 const tdy=D.focus.filter(f=>f.d===LC.today()).reduce((a,f)=>a+f.min,0);$('fsPlant').textContent=`🌱 ${tdy} minutes focused today. Each finished session adds to the task's time log.`}
function paint(){const T=window.SATCHEL_TS;if(!T)return;$('fsTime').textContent=SATCHEL_FMT(T.left);const k=D.tasks.find(k=>k.id===T.task);$('fsTask').textContent=(T.mode==='rest'?'🌿 Rest time. Stretch, sip water, look far away.':k?'✏️ '+k.t:'✨ Just focusing');$('fsGo').textContent=T.running?'Pause':(T.left<(T.mode==='focus'?D.timer.work:D.timer.rest)*60-1?'Keep going':'Start')}
function look(){el.classList.toggle('deep',P.style==='deep');el.classList.toggle('scene',P.style!=='deep');if(P.style==='deep')window.CINE_SET&&CINE_SET(null);else window.CINE_SET&&CINE_SET(P.scene)}
const HIDE=['hud','actions','help','compass','prompt','satBtn','timerChip','calmBtn','bMap','soundBtn','workBtn','radioBtn','radio','gladeW'];
function open(){if(on)return;on=true;$('fsSide').classList.toggle('min',innerWidth<1150);window.SATCHEL&&(SATCHEL.close(),SATCHEL.closeToday&&$('today').classList.remove('on'));if(window.UI&&UI.closeMap&&$('mapui').classList.contains('on'))UI.closeMap();
 if(window.ROOM&&ROOM.active&&ROOM.leave)ROOM.leave();
 ambStop();el.classList.add('on');HIDE.forEach(i=>$(i)&&($(i).style.visibility='hidden'));if(window.UI)UI.paused=true;opts();look();paint();ac();setVol();playSound(P.sound)}
function close(){on=false;el.classList.remove('on');HIDE.forEach(i=>$(i)&&($(i).style.visibility='visible'));window.CINE_SET&&CINE_SET(null);stopSound();if(window.UI)UI.paused=false;setTimeout(()=>window.GLADE_ON?gladeSound():ambStart(),300)}
function gladeSound(){if(on)return;if(window.GLADE_ON){ambStop();if(!D.ambient){stopSound();return}ac();setVol();playSound(window.GLADE_W==='rain'?'rain':'stream')}else{stopSound();ambStart()}}
window.GLADE_SOUND=gladeSound;window.CALM_SYNC=()=>calmLbl();
setInterval(()=>{if(on)paint()},500);
$('fsGo').onclick=()=>{const T=SATCHEL_TS;T.running?SATCHEL_T.pause():SATCHEL_T.start();paint()};
$('fsEnd').onclick=close;$('fsEnd2').onclick=close;$('fsSwap').onclick=()=>{P.style=P.style==='deep'?'scene':'deep';LC.save();look();opts()};
$('fsSideT').onclick=()=>$('fsSide').classList.toggle('min');
$('fsTaskSel').onchange=e=>{SATCHEL_TS.task=e.target.value;paint()};
$('fsVol').oninput=e=>{P.vol=+e.target.value;setVol();LC.save()};
el.addEventListener('click',e=>{const s=e.target.closest('[data-sc]');if(s){P.scene=s.dataset.sc;P.style='scene';LC.save();look();opts();return}const o=e.target.closest('[data-so]');if(o){P.sound=o.dataset.so;LC.save();playSound(P.sound);setVol();opts()}});
addEventListener('keydown',e=>{if(!on)return;if(e.key==='Escape'){close();e.stopPropagation()}if(e.code==='Space'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('fsGo').click()}},true);
addEventListener('keydown',e=>{if(on||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='f'||e.key==='F')open();if(e.key==='c'||e.key==='C')cb.click()});
window.FOCUS={open,close,isOn:()=>on,sound:k=>{ac();setVol();playSound(k)}};
})();
