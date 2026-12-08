// Piece 9: WORK MODE. A calm 2D lighthouse coast you switch to with a toggle.
// Everything here is saved privately in this browser (LC.D.work) and in backups. Art is drawn in code.
(()=>{const LC=window.LC,uid=LC.uid,esc=LC.esc,today=LC.today;const $=id=>document.getElementById(id);
function W(){const d=LC.D;if(!d.work)d.work={};const w=d.work;
 w.projects=w.projects||[{id:'general',n:'General',typ:'General',collab:'',st:'active',dl:'',notes:'',fixed:1},{id:'misc',n:'Misc',typ:'Misc',collab:'',st:'active',dl:'',notes:'',fixed:1}];
 w.tasks=w.tasks||[];w.top3=w.top3||{d:'',ids:[]};w.jars=w.jars||{thought:[],idea:[],worry:[]};w.learn=w.learn||[];w.refs=w.refs||[];w.ideas=w.ideas||[];w.wins=w.wins||[];w.waiting=w.waiting||[];w.people=w.people||[];w.pad=w.pad||'';w.shut=w.shut||{};w.wkend=w.wkend||{};w.reviews=w.reviews||[];w.timer=w.timer||{work:25,rest:5};return w}
const sv=()=>{LC.save();paint()};
const PRI={1:['🔴','Must today'],2:['🟠','Soon'],3:['🟢','Whenever']};
const ST={todo:'To do',doing:'In progress',waiting:'Waiting',hold:'On hold',done:'Done'};
const PST={notstarted:'Not started',active:'In progress',waiting:'Waiting',hold:'On hold',done:'Done / archived'};
const TYPES0=['Data curation','Publication','Analysis','Admin','Meeting','Learning','Other'];const TY=()=>{const w=W();if(!w.types)w.types=TYPES0.slice();return w.types};
const proj=id=>W().projects.find(p=>p.id===id)||{n:'Misc'};
const isWeekend=()=>{const g=new Date().getDay();return g===0||g===6};
const night=()=>{const h=new Date().getHours();return h>=19||h<6};
const doneToday=()=>W().tasks.filter(t=>t.st==='done'&&t.doneAt===today());
const progOf=p=>{const ts=W().tasks.filter(t=>t.p===p.id);return ts.length?ts.filter(t=>t.st==='done').length/ts.length:0};

// ---------- styles ----------
const css=document.createElement('style');css.textContent=`
@font-face{font-family:"WB Work";font-weight:400;font-display:swap;src:url(fonts/nunito-latin-400-normal.woff2) format("woff2")}@font-face{font-family:"WB Work";font-weight:700;font-display:swap;src:url(fonts/nunito-latin-700-normal.woff2) format("woff2")}@font-face{font-family:"WB Work";font-weight:800;font-display:swap;src:url(fonts/nunito-latin-800-normal.woff2) format("woff2")}
#work,#work *,#wDeep,#wDeep *{font-family:"WB Work",ui-rounded,system-ui,sans-serif!important}
#work h2,#work h3,#wSvg .lbl text:not(.s),#wDeep #wDeepT{font-weight:800!important;letter-spacing:0!important}
#work{position:fixed;inset:0;z-index:50;display:none;background:#e9e6ef;overflow:hidden}
#work.on{display:block}
#wSvg{position:absolute;inset:0;width:100%;height:100%}
#wSvg .whot{cursor:pointer}#wSvg .whot:hover .lbl rect{fill:#fff7dc}
#wSvg .lbl text{font-family:"WB Script",cursive;font-weight:700;font-size:25px;fill:#4a3d78}
#wSvg .lbl .s{font-family:"WB Hand",cursive;font-weight:400;font-size:17px;fill:#6a5f86}
#wSvg .waves{animation:wv 9s ease-in-out infinite alternate}@keyframes wv{to{transform:translateX(-40px)}}
#wSvg .bob{animation:bob 4s ease-in-out infinite alternate;transform-box:fill-box}@keyframes bob{to{transform:translateY(6px) rotate(1.5deg)}}
#wSvg .sailout{animation:sail 14s ease-in forwards}@keyframes sail{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(520px,-46px) scale(.45);opacity:.85}}
#work.calm #wSvg *{animation:none!important}#work.calm #wSvg{filter:saturate(.55) brightness(1.04)}
#wSvg .beam{transform-origin:1352px 236px;animation:beam 7s linear infinite}@keyframes beam{0%{transform:rotate(-30deg)}50%{transform:rotate(30deg)}100%{transform:rotate(-30deg)}}
#wTop{position:absolute;left:14px;top:12px;right:14px;display:flex;gap:10px;align-items:flex-start;pointer-events:none}
#wTop>*{pointer-events:auto}
#wTitle{padding:10px 18px}#wTitle h2{margin:0;font-family:"WB Script",cursive;color:#4a3d78;font-size:30px}#wTitle .small{color:#6a5f86}
#wBtns button{font-size:15px!important;padding:6px 10px!important}#wTitle .small{font-size:15px!important}#wBtns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
#wToday{position:absolute;left:14px;top:96px;width:340px;padding:12px 14px;max-height:calc(100vh - 230px);overflow:auto}
#wToday h3{margin:0 0 6px;font-family:"WB Script",cursive;color:#4a3d78}
#wToday.min .body{display:none}
#wAdd{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
#wAdd{align-items:center}#wAdd #wAddT{flex:1 1 100%;min-width:0;box-sizing:border-box}#wAdd select{flex:1 1 45%;min-width:0}#wAdd input[type=checkbox]{flex:none;min-width:0;width:auto}
#wP{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(780px,calc(100vw - 24px));max-height:calc(100vh - 40px);display:none;flex-direction:column;padding:16px 18px;z-index:3}
#wP.on{display:flex}.wsum{font-size:17px;color:#5b4a8b;margin:2px 0 6px}.wbar{height:8px;background:#ece6fb;border-radius:5px;margin-bottom:12px}.wbar i{display:block;height:100%;background:#9f8ad6;border-radius:5px}.wsumm{cursor:pointer;color:#4a3d78;font-weight:700}details.wsec[open] .wsumm{margin-bottom:6px}#wP.side{left:auto;right:0;top:72px;transform:none;height:calc(100vh - 80px);max-height:none;background-color:#f7f1e6!important;width:min(600px,100vw);border-radius:18px 0 0 18px;animation:slin .25s ease-out}@keyframes slin{from{transform:translateX(60px);opacity:0}}#wP.wide{width:min(1240px,calc(100vw - 24px))}#wP h2{margin:0 0 8px;font-family:"WB Script",cursive;color:#4a3d78;font-size:32px}
#wPx{position:absolute;right:14px;top:12px}
#wPt{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#wPt button.on{background:#d9cff7}
#wPb{overflow:auto;flex:1;padding-right:4px}
.wsec{background:rgba(255,255,255,.55);border-radius:14px;padding:10px 12px;margin-bottom:10px}
.wsec h3{margin:0 0 6px;color:#4a3d78;font-family:"WB Script",cursive;font-size:22px}
.wt{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.7);margin:4px 0;flex-wrap:wrap}
.wt .tx{flex:1;min-width:160px}.wt.done .tx{text-decoration:line-through;opacity:.6}
.wt button{padding:3px 9px;font-size:19px}
.wchip{display:inline-block;font-size:19px;padding:1px 8px;border-radius:9px;background:#ece6fb;color:#5b4a8b;margin-left:4px}
.wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.wstat{background:rgba(255,255,255,.7);border-radius:12px;padding:8px;text-align:center}.wstat b{display:block;font-size:26px;font-family:"WB Script",cursive;color:#4a3d78}
#wP label{display:block;font-size:19px;color:#5b4a8b;margin-top:6px}
#wP input,#wP select,#wP textarea{width:100%;box-sizing:border-box}#wP .row input,#wP .row select{width:auto;flex:1}
#wP textarea{min-height:70px}
#wGate{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(60,55,90,.35);z-index:4}
#wGate.on{display:flex}#wGate .card{padding:22px;max-width:420px;text-align:center}
#workBtn,#radioBtn{position:fixed;right:14px;z-index:5;font-size:19px;padding:6px 12px}
#workBtn{top:160px}#radioBtn{top:202px}
#radio{position:fixed;right:14px;top:290px;width:330px;padding:12px;z-index:55;display:none}#radio.on{display:block}
#radio iframe{width:100%;height:152px;border:0;border-radius:12px;margin-top:8px}
@media (max-width:700px){#wToday{width:calc(100vw - 28px)}#wTitle h2{font-size:22px}}
`;document.head.appendChild(css);

// ---------- scene ----------
const el=document.createElement('div');el.id='work';document.body.appendChild(el);
function sceneSVG(){const w=W(),nt=night(),done=doneToday().length,lit=Math.min(14,done);const shutT=w.shut[today()];
 const sky=nt?['#3f4466','#7d80a3']:(new Date().getHours()>=17?['#c9bde0','#f6d2b8']:['#cfd2e3','#f1eef0']);const sea=nt?'#4d5f7a':'#9db5c3';
 const act=w.projects.filter(p=>p.st!=='done');const sailing=w.projects.filter(p=>p.st==='done'&&p.doneAt===today());const eve=new Date().getHours()>=17&&!nt;
 let wins='';const WIN=[[96,470],[132,470],[214,452],[250,452],[332,478],[368,478],[96,515],[214,497],[250,497],[332,522],[368,522],[452,505],[488,505],[452,545]];
 WIN.forEach(([x,y],i)=>{const on=i<lit;wins+=`<rect x="${x}" y="${y}" width="22" height="26" rx="3" fill="${on?'#ffd98a':nt?'#2f3450':'#8f97ad'}" ${on?'filter="url(#glow)"':''}/>`});
 let boats='';const nB=act.length,cols=nB<=6?2:nB<=12?3:4,cw=680/cols,mx=Math.floor((cw-92)/9);act.forEach((p,i)=>{const pr=progOf(p);const c=i%cols,r=Math.floor(i/cols);const x=530+cw*c+40+pr*12,y=660+r*(nB>9?60:66);const col=['#b9a6e8','#e9b949','#9cc7c0','#e6a39a','#a9c0e8','#c7b38f'][i%6];
  const tx=({hold:'💤 ',waiting:'⏳ ',notstarted:'⚓ '}[p.st]||'')+esc(p.n.length>mx-5?p.n.slice(0,mx-6)+'…':p.n)+' · '+Math.round(pr*100)+'%';const m2=p.mile?'🚩 '+esc(p.mile.length>mx-2?p.mile.slice(0,mx-3)+'…':p.mile):'';const lw=Math.min(cw-80,Math.max(tx.length,m2.length)*9+18);
  boats+=`<g class="whot" data-go="proj|${p.id}"><title>${esc(p.n)}${p.mile?' · next: '+esc(p.mile):''}</title><g class="bob" style="animation-delay:${-i*0.7}s"><path d="M${x-30} ${y} L${x+30} ${y} L${x+21} ${y+14} L${x-21} ${y+14} Z" fill="#7a5a48"/><rect x="${x-1.5}" y="${y-42}" width="3" height="42" fill="#6b4a3a"/><path d="M${x+2} ${y-40} L${x+26} ${y-5} L${x+2} ${y-5} Z" fill="${p.st==='hold'?'#c9c6d2':col}"/><path d="M${x-2} ${y-34} L${x-20} ${y-5} L${x-2} ${y-5} Z" fill="#fbf6ea"/>${p.mile?`<path d="M${x} ${y-42} L${x-16} ${y-47} L${x} ${y-52}Z" fill="#e6a39a"/>`:''}</g>
  <g class="lbl"><rect x="${x+34}" y="${y-(m2?42:30)}" width="${lw}" height="${m2?40:25}" rx="9" fill="#fbf6ea" opacity=".93"/><text x="${x+42}" y="${y-(m2?24:12)}" class="s" style="font-size:16px">${tx}</text>${m2?`<text x="${x+42}" y="${y-6}" class="s" style="font-size:14px">${m2}</text>`:''}</g></g>`});
 sailing.forEach((p,i)=>{boats+=`<g class="whot sailout" data-go="proj|${p.id}" style="animation-delay:${i*1.5}s"><path d="M${1000+i*40} ${600-i*8} l36 0 l-8 10 l-20 0z" fill="#7a5a48"/><path d="M${1018+i*40} ${598-i*8} l0 -30 l18 26z" fill="#ffd98a"/><title>${esc(p.n)} is done and sailing home ⛵</title></g>`});
 const lbl=(x,y,t,s)=>{const W2=Math.max(150,t.length*14.2+28,(s||'').length*9.4+28);return `<g class="lbl"><rect x="${x-W2/2}" y="${y-31}" width="${W2}" height="${s?52:38}" rx="12" fill="#fbf6ea" opacity=".94" stroke="#c9bdf0" stroke-width="2"/><text x="${x}" y="${y-5}" text-anchor="middle">${t}</text>${s?`<text x="${x}" y="${y+15}" text-anchor="middle" class="s">${s}</text>`:''}</g>`};
 const lampOn=!!shutT||nt;const nb=(w.jars.thought.length+w.jars.idea.length+w.jars.worry.length);
 return `<svg id="wSvg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
 <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <radialGradient id="lampg"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
 <rect width="1600" height="900" fill="url(#wsky)"/>
 ${nt?Array.from({length:40},(_,i)=>`<circle cx="${(i*197)%1600}" cy="${(i*83)%300}" r="${1+i%2}" fill="#fff" opacity=".7"/>`).join(''):`<circle cx="1120" cy="150" r="46" fill="#fff6dc" opacity=".8"/>`}
 <path d="M0 470 Q200 380 420 430 T860 410 T1260 440 T1600 420 V560 H0Z" fill="${nt?'#5a6080':'#b8c0cc'}" opacity=".7"/>
 <rect y="560" width="1600" height="340" fill="${sea}"/>
 <g class="waves" opacity=".45">${Array.from({length:7},(_,i)=>`<path d="M-60 ${600+i*45} q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#fff" stroke-width="2"/>`).join('')}</g>
 <path d="M0 420 Q120 400 260 430 Q420 440 560 500 L620 600 L0 620Z" fill="${nt?'#6d6a7e':'#cdbfa6'}"/>
 <path d="M0 610 Q200 590 420 620 L420 900 L0 900Z" fill="${nt?'#8a8170':'#e8dcc0'}"/>
 <path d="M1180 900 L1240 560 Q1350 520 1480 560 L1600 600 V900Z" fill="${nt?'#6d6a7e':'#b9ad98'}"/>
 <!-- town -->
 <g>${[[80,450,90,'#e9e1f5'],[198,432,90,'#f3e6cf'],[316,458,90,'#dfe8ee'],[436,486,90,'#efe1e8']].map(([x,y,w2,c])=>`<rect x="${x}" y="${y}" width="${w2}" height="110" fill="${c}"/><path d="M${x-10} ${y} L${x+w2/2} ${y-50} L${x+w2+10} ${y}Z" fill="#8a7ab8"/>`).join('')}${wins}</g>
 <!-- harbourmaster office -->
 <g class="whot" data-go="office"><rect x="560" y="455" width="190" height="140" fill="#f6efe2"/><path d="M545 455 L655 385 L765 455Z" fill="#6f5fa3"/><rect x="636" y="525" width="38" height="70" fill="#7a5a48"/><rect x="580" y="485" width="34" height="34" fill="${lit?'#ffd98a':'#9aa3b6'}"/><rect x="696" y="485" width="34" height="34" fill="${lit>1?'#ffd98a':'#9aa3b6'}"/>${lbl(700,360,"Harbourmaster's office",'tasks · projects · today')}</g>
 <!-- pier -->
 <rect x="600" y="596" width="170" height="14" fill="#8a6a50"/>${[620,690,756].map(x=>`<rect x="${x}" y="596" width="10" height="60" fill="#6b4a3a"/>`).join('')}
 <!-- idea lantern hut -->
 <g class="whot" data-go="ideas"><rect x="860" y="400" width="80" height="62" fill="#efe6d6"/><path d="M850 400 L900 360 L950 400Z" fill="#9f8ad6"/><circle cx="900" cy="430" r="12" fill="#ffd98a" filter="url(#glow)"/>${lbl(900,290,'Lantern room','grow your ideas')}</g>
 <!-- chart room (star map) -->
 <g class="whot" data-go="chart"><rect x="1030" y="520" width="70" height="44" fill="#efe6d6"/><path d="M1026 522 A39 34 0 0 1 1104 522Z" fill="#4a3d78"/><circle cx="1052" cy="508" r="3" fill="#ffd98a"/><circle cx="1076" cy="500" r="2.5" fill="#ffd98a"/><rect x="1060" y="564" width="8" height="34" fill="#6b4a3a"/>${lbl(1065,450,'Chart room','star map of your work')}</g>
 <!-- beach basket: thoughts, ideas, worries, wins, habits -->
 <g class="whot" data-go="basket"><ellipse cx="300" cy="830" rx="60" ry="14" fill="#cdbfa6"/><path d="M245 790 L355 790 L342 832 L258 832Z" fill="#c9a77a"/><path d="M248 802 L352 802 M252 816 L348 816" stroke="#a9875e" stroke-width="3"/><path d="M260 790 Q300 742 340 790" fill="none" stroke="#a9875e" stroke-width="5"/>${[[275,782,'#a9d3c9'],[298,778,'#c9bdf0'],[320,782,'#f2d38a']].map(([x,y,c])=>`<rect x="${x-7}" y="${y-22}" width="14" height="26" rx="6" fill="${c}"/>`).join('')}<circle cx="332" cy="774" r="7" fill="#e9b949"/>${(window.WORKX?WORKX.poolDots():'')}${lbl(300,880,'Beach basket',nb+' notes · wins · habits')}</g>
 <!-- lighthouse -->
 <g class="whot" data-go="light">
 ${lampOn?`<g class="beam" opacity=".55"><path d="M1352 236 L1700 180 L1700 300Z" fill="url(#lampg)"/><path d="M1352 236 L1000 180 L1000 300Z" fill="url(#lampg)"/></g><circle cx="1352" cy="236" r="70" fill="url(#lampg)"/>`:''}
 <path d="M1312 560 L1324 270 L1380 270 L1392 560Z" fill="#fbf6ea"/><path d="M1318 420 L1386 420 L1388 460 L1316 460Z" fill="#9f8ad6"/><path d="M1321 330 L1383 330 L1384 360 L1320 360Z" fill="#9f8ad6"/>
 <rect x="1318" y="214" width="68" height="56" fill="${lampOn?'#ffe7a0':'#dfe4ee'}" stroke="#4a3d78" stroke-width="4"/><path d="M1310 214 L1352 176 L1394 214Z" fill="#4a3d78"/>
 ${lbl(1352,150,'Lighthouse',(shutT?'closed for today ✓':'focus · shutdown'))}</g>
 <!-- library shed -->
 <g class="whot" data-go="library"><rect x="1406" y="560" width="80" height="62" fill="#e2d6c2"/><path d="M1398 560 L1446 524 L1494 560Z" fill="#5f8fb0"/>${[0,1,2,3,4].map(i=>`<rect x="${1414+i*13}" y="583" width="10" height="34" fill="${['#9f8ad6','#e9b949','#9cc7c0','#e6a39a','#a9c0e8'][i]}"/>`).join('')}${lbl(1372,492,'Reference shed','papers · to learn')}</g>
 <!-- boats -->
 ${boats}
 </svg>`}

el.innerHTML=`<div id="wScene"></div><button id="wView" style="position:absolute;right:14px;bottom:14px;z-index:6;font-size:16px;padding:6px 12px">🖼️ Flat view</button><button id="wSnd" title="Work sounds: gentle harbour waves, and rain while you focus" style="position:absolute;right:14px;bottom:62px;z-index:6;font-size:16px;padding:6px 12px">🔇 Sounds off</button>
<div id="wTop"><div id="wTitle" class="card"><h2>Lighthouse Cove</h2><div class="small" id="wSub"></div></div>
<div id="wBtns"><button id="wFocus">🕯️ Focus</button><button id="wShut">🌙 Shutdown</button><button id="wLog">📖 Log</button><button id="wMorn">☀️ Morning</button><button id="wCalm">🌙 Calm</button><button id="wHelp">❔ Guide</button><button class="main" id="wBack">🌸 Back to Wildbloom</button></div></div>
<div id="wToday" class="card"><h3 id="wTodayT" style="cursor:pointer">⭐ Today's top 3 ▾</h3><div id="wAdd"><input id="wAddT" placeholder="Quick add a work task…"><select id="wAddP"></select><select id="wAddR"><option value="1">🔴 Must today</option><option value="2" selected>🟠 Soon</option><option value="3">🟢 Whenever</option></select><label style="display:flex;align-items:center;gap:4px;white-space:nowrap;margin:0" title="Also put it in today's top 3"><input type="checkbox" id="wAddS" style="width:auto"> ⭐ Today</label><button class="main" id="wAddGo">Add</button></div><div class="body" id="wTodayB"></div></div>

<div id="wP" class="card"><button id="wPx">✕</button><h2 id="wPh"></h2><div id="wPt"></div><div id="wPb"></div></div>
<div id="wGate"><div class="card"><h2 style="font-family:'WB Script',cursive;color:#4a3d78">The harbour rests on weekends 🌙</h2><p>Work is closed on Saturdays and Sundays. If you really need to, you can open it, and the time will be logged.</p><div class="row" style="justify-content:center"><button class="main" id="wGateNo">🌸 Stay in Wildbloom</button><button id="wGateYes">Open anyway (log it)</button></div></div></div>`;

let on=false,place=null,ptab=null,focusSel='';
let sndNow='none';function wSnd(){const w=W();const want=!on||w.sound!=='waves'?'none':(TM.run&&TM.mode==='focus'?'rain':'ocean');const b=$('wSnd');if(b)b.textContent=w.sound==='waves'?(want==='rain'?'🌧️ Rain (focus)':'🌊 Waves on'):'🔇 Sounds off';if(want!==sndNow){sndNow=want;if(window.FOCUS&&FOCUS.sound)FOCUS.sound(want)}}
$('wSnd').onclick=()=>{const w=W();w.sound=w.sound==='waves'?'off':'waves';LC.save();if(w.sound==='waves'&&window.AMBIENT)AMBIENT.stop();wSnd();LC.toast(w.sound==='waves'?'🌊 Harbour waves on. Rain plays while you focus.':'🔇 Sounds off')};
$('wView').onclick=()=>{const w=W();w.flat=!w.flat;LC.save();drawScene();LC.toast(w.flat?'Flat picture view 🖼️':'3D harbour 🧊')};
function sceneState(){const w=W(),nt=night(),h=new Date().getHours();return {night:nt,eve:h>=17&&!nt,lit:Math.min(14,doneToday().length),lamp:!!w.shut[today()]||nt,shut:!!w.shut[today()],nb:w.jars.thought.length+w.jars.idea.length+w.jars.worry.length,projects:w.projects.filter(p=>p.st!=='done').map(p=>({id:p.id,n:p.n,st:p.st,pr:progOf(p),mile:p.mile||''})),sailing:w.projects.filter(p=>p.st==='done'&&p.doneAt===today()).map(p=>({id:p.id}))}}
function drawScene(){const w=W();const v=$('wView');if(!w.flat&&innerWidth>=700&&window.HARBOUR&&HARBOUR.show($('wScene'),sceneState())){if(v){v.style.display='';v.textContent='🖼️ Flat view'}return}if(window.HARBOUR)HARBOUR.stop();$('wScene').innerHTML=sceneSVG();if(v){v.style.display=window.HARBOUR&&HARBOUR.ok()&&innerWidth>=700?'':'none';v.textContent='🧊 3D view'}}
function paint(){if(!on)return;drawScene();wSnd();const w=W();const dt=doneToday().length;
 $('wSub').textContent=`${new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})} · ${dt} done today · ${w.tasks.filter(t=>t.st!=='done').length} open`;
 $('wAddP').innerHTML=w.projects.filter(p=>p.st!=='done').map(p=>`<option value="${p.id}">${esc(p.n)}</option>`).join('');
 todayCard();if(place)panel(place,ptab)}
function top3(){const w=W();if(w.top3.d!==today()){const ok=id=>{const t=w.tasks.find(x=>x.id===id);return t&&t.st!=='done'};let ids=[];if(w.next&&w.next.for<=today())ids=w.next.ids.filter(ok);w.top3.ids.filter(ok).forEach(id=>{if(!ids.includes(id))ids.push(id)});w.top3={d:today(),ids:ids.slice(0,3)};if(w.next&&w.next.for<=today())delete w.next}return w.top3}
function todayCard(){const w=W(),T=top3();const ts=T.ids.map(id=>w.tasks.find(t=>t.id===id)).filter(Boolean);
 const sugg=w.tasks.filter(t=>t.st!=='done'&&!T.ids.includes(t.id)).sort((a,b)=>a.pri-b.pri||(a.dl||'9').localeCompare(b.dl||'9')).slice(0,3);
 const nw=w.waiting.filter(x=>!x.done).length;$('wTodayB').innerHTML=(ts.length?ts.map(t=>taskRow(t,1)).join(''):'<div class="small">⭐ Nothing chosen yet. Tick ⭐ Today when you add a task, or pick from the suggestions.</div>')+(ts.length<3&&sugg.length?`<div style="border-top:2px dashed #d9cff7;margin-top:8px;padding-top:6px;opacity:.8"><div class="small">💡 Suggestions (not in your top 3 yet). Click + to add.</div>${sugg.map(t=>`<div class="wt" style="background:rgba(255,255,255,.4)"><span class="tx">${PRI[t.pri][0]} ${esc(t.t)}</span><button data-w="pick|${t.id}" title="Add to today's top 3">＋</button></div>`).join('')}</div>`:'')+(nw?`<div class="small" style="margin-top:6px;cursor:pointer" data-w="go|office|waiting">⏳ ${nw} waiting on others</div>`:'')+
 `<div class="small" style="margin-top:8px">${doneToday().length} finished today · each one lights a window in town</div>`}
function taskRow(t,mini,noP){const p=proj(t.p);return `<div class="wt ${t.st==='done'?'done':''}"><span class="tx">${PRI[t.pri||2][0]} ${esc(t.t)}${mini||noP?'':`<span class="wchip">${esc(p.n)}</span>`}${t.dl?`<span class="wchip">📅 ${t.dl}</span>`:''}${t.st==='waiting'?'<span class="wchip">⏳ waiting</span>':''}${t.min?`<span class="wchip">⏱ ${Math.round(t.min)}m</span>`:''}</span>
 ${t.st==='done'?`<button data-w="undo|${t.id}">↺</button>`:`<button data-w="done|${t.id}" title="Done">✓</button>${mini?`<button data-w="unpick|${t.id}" title="Remove from today">–</button>`:`<button data-w="pick|${t.id}" title="Add to today">⭐</button><button data-w="tadd|${t.id}" title="Add time by hand">⏱+</button><button data-w="edit|${t.id}">✎</button>`}`}</div>`}

// ---------- panels ----------
const PLACES={
 office:["Harbourmaster's office",[['tracker','📋 Tracker'],['tasks','Tasks'],['board','Board'],['deadlines','Deadlines'],['waiting','⏳ Waiting'],['projects','Projects'],['people','People'],['archive','Archive']]],
 log:['📖 Logbook',[['log','Log'],['summary','Month / Year'],['charts','Charts'],['week','This week'],['notes','Notes pad'],['export','Export']]],
 basket:['🧺 Beach basket',[['thought','Thoughts'],['idea','Ideas'],['worry','Worries'],['wins','🌟 Wins'],['habits','🫧 Habits']]],
 chart:['Chart room',[['stars','Star map']]],
 pools:['Tide pools',[['habits','Work habits']]],
 light:['Lighthouse',[['focus','Focus'],['shut','Shutdown']]],
 bottles:['Message bottles',[['thought','Thoughts'],['idea','Ideas'],['worry','Worries']]],
 ideas:['Lantern room',[['grow','Grow an idea']]],
 library:['Reference shed',[['refs','References'],['learn','To learn']]],
 board:['Notice board',[['waiting','Waiting on'],['people','People + meeting prep']]],
 wins:['Wins jar',[['wins','Wins']]]};
function openP(pl,tab){place=pl;const P=pl.includes('|')?null:PLACES[pl];ptab=tab||(P?P[1][0][0]:null);$('wP').classList.add('on');panel(place,ptab)}
function closeP(){place=null;$('wP').classList.remove('on')}
function panel(pl,tab){const w=W();let h='',title='',tabs=[];
 if(pl.startsWith('proj|')){const p=w.projects.find(x=>x.id===pl.slice(5));if(!p){closeP();return}title='⛵ '+esc(p.n);const ts=w.tasks.filter(t=>t.p===p.id);const mins=ts.reduce((a,t)=>a+(t.min||0),0);
  h=`<div class="wsum">${Math.round(progOf(p)*100)}% done · ${ts.filter(t=>t.st!=='done').length} open task${ts.filter(t=>t.st!=='done').length===1?'':'s'} · ${(mins/60).toFixed(1)} h logged · <b>${PST[p.st]}</b>${p.mile?` · 🚩 ${esc(p.mile)}`:''}</div><div class="wbar"><i style="width:${Math.round(progOf(p)*100)}%"></i></div>
  <div class="wsec"><h3>Tasks</h3>${ts.filter(t=>t.st!=='done').sort((a,b)=>a.pri-b.pri).map(t=>taskRow(t,0,1)).join('')||'<div class="small">No open tasks.</div>'}<div class="row" style="margin-top:6px"><input id="ppAdd" placeholder="Add a task to this project…"><select id="ppAddR" style="max-width:170px"><option value="1">🔴 Must today</option><option value="2" selected>🟠 Soon</option><option value="3">🟢 Whenever</option></select><button class="main" data-w="padd|${p.id}">Add</button></div>
  ${ts.filter(t=>t.st==='done').length?`<details style="margin-top:6px"><summary class="small" style="cursor:pointer">Finished (${ts.filter(t=>t.st==='done').length})</summary>${ts.filter(t=>t.st==='done').map(t=>taskRow(t,0,1)).join('')}</details>`:''}</div>
  <details class="wsec"><summary class="wsumm">✎ Edit details</summary>${p.fixed?'':`<label>Name</label><input id="ppN" value="${esc(p.n)}">`}<div class="row"><div style="flex:1"><label>Type</label><select id="ppT">${TY().concat(['General','Misc']).map(x=>`<option ${p.typ===x?'selected':''}>${x}</option>`).join('')}</select></div><div style="flex:1"><label>Status</label><select id="ppS">${Object.entries(PST).map(([k,v])=>`<option value="${k}" ${p.st===k?'selected':''}>${v}</option>`).join('')}</select></div><div style="flex:1"><label>Deadline</label><input type="date" id="ppD" value="${p.dl||''}"></div></div>
  <label>Collaborators</label><input id="ppC" value="${esc(p.collab||'')}" placeholder="names, comma separated"><div class="row"><div style="flex:1"><label>🚩 Next milestone</label><input id="ppM" value="${esc(p.mile||'')}"></div><div style="flex:1"><label>⛓ Depends on</label><input id="ppDep" value="${esc(p.dep||'')}" placeholder="who or what this needs"></div></div><button class="main" data-w="psave|${p.id}" style="margin-top:8px">Save details</button></details>
  <details class="wsec" ${p.notes?'':''}><summary class="wsumm">📝 Notes${p.notes?' ·  '+esc(p.notes.split('\n')[0].slice(0,40))+(p.notes.length>40?'…':''):''}</summary><textarea id="ppNo" style="min-height:130px" placeholder="Meetings, decisions, things to remember">${esc(p.notes||'')}</textarea><button class="main" data-w="psave|${p.id}" style="margin-top:8px">Save notes</button></details>
  <div class="small">${[p.collab?'👥 '+esc(p.collab):'',p.dep?'⛓ Depends on '+esc(p.dep):'',p.dl||p.dlTxt?'📅 Target '+esc(p.dl||p.dlTxt):'',p.typ?esc(p.typ):''].filter(Boolean).join(' · ')}</div>`}
 else if(pl.startsWith('edit|')){const t=w.tasks.find(x=>x.id===pl.slice(5));if(!t){closeP();return}title='✎ Edit task';
  h=`<div class="wsec"><label>Task</label><input id="etT" value="${esc(t.t)}"><div class="row"><div style="flex:1"><label>Project</label><select id="etP">${w.projects.map(p=>`<option value="${p.id}" ${t.p===p.id?'selected':''}>${esc(p.n)}</option>`).join('')}</select></div><div style="flex:1"><label>Priority</label><select id="etR">${[1,2,3].map(k=>`<option value="${k}" ${t.pri==k?'selected':''}>${PRI[k].join(' ')}</option>`).join('')}</select></div></div>
  <div class="row"><div style="flex:1"><label>Status</label><select id="etS">${Object.entries(ST).filter(([k])=>k!=='done').map(([k,v])=>`<option value="${k}" ${t.st===k?'selected':''}>${v}</option>`).join('')}</select></div><div style="flex:1"><label>Deadline</label><input type="date" id="etD" value="${t.dl||''}"></div><div style="flex:1"><label>Type</label><select id="etY">${TY().map(x=>`<option ${t.typ===x?'selected':''}>${x}</option>`).join('')}</select></div></div>
  <label>Waiting on (who / what), if waiting</label><input id="etW" value="${esc(t.wait||'')}"><label>Notes</label><textarea id="etN">${esc(t.notes||'')}</textarea>
  <div class="row" style="margin-top:8px"><button class="main" data-w="esave|${t.id}">Save</button><button data-w="edel|${t.id}">Delete task</button></div></div>`}
 else if(pl.startsWith('fin|')){const t=w.tasks.find(x=>x.id===pl.slice(4));if(!t){closeP();return}title='✓ Log it in the logbook';
  h=`<div class="wsec"><b>${esc(t.t)}</b> <span class="wchip">${esc(proj(t.p).n)}</span><div class="row"><div style="flex:1"><label>Time spent (minutes)</label><input type="number" id="fnM" value="${Math.round(t.min||30)}" min="0"></div><div style="flex:1"><label>How hard was it?</label><select id="fnD">${[1,2,3,4,5].map(k=>`<option value="${k}" ${k===3?'selected':''}>${k} ${['','🪶 easy','🙂','😐 medium','😤','🧗 very hard'][k]}</option>`).join('')}</select></div><div style="flex:1"><label>Type</label><select id="fnY">${TY().map(x=>`<option ${(t.typ||proj(t.p).typ)===x?'selected':''}>${x}</option>`).join('')}</select></div></div>
  <label>One line about it (what you did, what you learned)</label><div class="small" style="margin:-2px 0 4px">🔒 Keep notes general, with no confidential details. Your log is saved in your private repo.</div><input id="fnN" value="${esc(t.note||'')}" placeholder="e.g. Cleaned 2,000 records and fixed the date format">
  <div class="row" style="margin-top:8px"><button class="main" data-w="fsave|${t.id}">Save to logbook ✨</button><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="fnWin" style="width:auto"> Also add to wins jar</label></div></div>`}
 else if(pl.includes('|')&&window.WORKX&&WORKX.single[pl.split('|')[0]]){const r=WORKX.single[pl.split('|')[0]](pl.slice(pl.indexOf('|')+1));title=r[0];h=r[1]}
 else{const P=PLACES[pl];title=P[0];tabs=P[1];const T=tab;
  if(pl==='office'&&T==='tasks'){const open=w.tasks.filter(t=>t.st!=='done');const by={};open.forEach(t=>(by[t.p]=by[t.p]||[]).push(t));
   h=`<div class="small" style="margin-bottom:6px">Sorted by priority: 🔴 Must today · 🟠 Soon · 🟢 Whenever. ⭐ adds to today's top 3.</div>`+(open.length?w.projects.filter(p=>by[p.id]).map(p=>`<div class="wsec"><h3 style="cursor:pointer" data-w="go|proj|${p.id}">⛵ ${esc(p.n)}</h3>${by[p.id].sort((a,b)=>a.pri-b.pri||(a.dl||'9').localeCompare(b.dl||'9')).map(t=>taskRow(t)).join('')}</div>`).join(''):'<div class="wsec">No open tasks. Add one with the bar at the bottom.</div>')}
  if(pl==='office'&&T==='projects'){h=`<div class="wsec"><h3>Your boats</h3>${w.projects.filter(p=>p.st!=='done').map(p=>`<div class="wt"><span class="tx" style="cursor:pointer" data-w="go|proj|${p.id}">⛵ <b>${esc(p.n)}</b><span class="wchip">${PST[p.st]}</span>${p.dl?`<span class="wchip">📅 ${p.dl}</span>`:''}<span class="wchip">${Math.round(progOf(p)*100)}%</span>${p.collab?`<span class="wchip">👥 ${esc(p.collab)}</span>`:''}</span><button data-w="go|proj|${p.id}">Open</button></div>`).join('')}</div>
   <div class="wsec"><h3>New project</h3><div class="row"><input id="npN" placeholder="Project name"><select id="npT">${TY().map(x=>`<option>${x}</option>`).join('')}</select><input type="date" id="npD"></div><input id="npC" placeholder="Collaborators (optional)" style="margin-top:6px"><button class="main" data-w="padd2" style="margin-top:6px">Launch boat ⛵</button></div>`+(window.WORKX?WORKX.typesHTML():'')}
  if(pl==='office'&&T==='archive'&&!window.WORKX){const dn=w.projects.filter(p=>p.st==='done');h=`<div class="wsec"><h3>Archived projects</h3>${dn.map(p=>`<div class="wt"><span class="tx">⚓ ${esc(p.n)} <span class="wchip">${w.tasks.filter(t=>t.p===p.id&&t.st==='done').length} tasks</span><span class="wchip">${(w.tasks.filter(t=>t.p===p.id).reduce((a,t)=>a+(t.min||0),0)/60).toFixed(1)} h</span></span><button data-w="go|proj|${p.id}">Open</button></div>`).join('')||'<div class="small">Finished projects dock here when you set their status to Done.</div>'}</div>`}
  if(pl==='log'&&T==='log'&&!window.WORKX){const dn=w.tasks.filter(t=>t.st==='done').sort((a,b)=>(b.doneAt||'').localeCompare(a.doneAt||''));const mins=dn.reduce((a,t)=>a+(t.min||0),0);
   h=`<div class="wgrid"><div class="wstat"><b>${dn.length}</b>tasks logged</div><div class="wstat"><b>${(mins/60).toFixed(1)}</b>hours</div><div class="wstat"><b>${dn.length?(dn.reduce((a,t)=>a+(t.diff||0),0)/dn.length).toFixed(1):'–'}</b>avg difficulty</div><div class="wstat"><b>${Object.keys(w.wkend).length}</b>weekend days opened</div></div>
   <div class="wsec"><h3>Every finished task</h3>${dn.slice(0,200).map(t=>`<div class="wt"><span class="tx"><b>${t.doneAt||''}</b> · ${esc(t.t)}<span class="wchip">${esc(proj(t.p).n)}</span><span class="wchip">${esc(t.typ||'')}</span><span class="wchip">⏱ ${Math.round(t.min||0)}m</span><span class="wchip">difficulty ${t.diff||'–'}</span>${t.note?`<br><span class="small">${esc(t.note)}</span>`:''}</span></div>`).join('')||'<div class="small">Finish a task and log it, and it lands here forever.</div>'}</div>`}
  if(pl==='log'&&T==='week'){const wk=d=>d&&d>=LC.dayOff(-6);const dn=w.tasks.filter(t=>t.st==='done'&&wk(t.doneAt));const by={};dn.forEach(t=>{const n=proj(t.p).n;by[n]=by[n]||{n:0,m:0};by[n].n++;by[n].m+=t.min||0});
   h=`<div class="wsec"><h3>This week (${LC.dayOff(-6)} to ${today()})</h3><div class="wgrid"><div class="wstat"><b>${dn.length}</b>tasks</div><div class="wstat"><b>${(dn.reduce((a,t)=>a+(t.min||0),0)/60).toFixed(1)}</b>hours</div><div class="wstat"><b>${w.wins.filter(x=>wk(x.d)).length}</b>wins</div></div>${Object.entries(by).map(([n,v])=>`<div class="small">⛵ ${esc(n)}: ${v.n} tasks · ${(v.m/60).toFixed(1)} h</div>`).join('')}</div>
   <div class="wsec"><h3>Look back</h3><label>🌼 What went well at work?</label><textarea id="wr1"></textarea><label>🪨 What got in the way?</label><textarea id="wr2"></textarea><label>🏮 Focus for next week</label><textarea id="wr3"></textarea><button class="main" data-w="rev" style="margin-top:6px">Save this week's review</button></div>
   ${w.reviews.slice(0,6).map(r=>`<div class="wsec small"><b>Week ending ${r.d}</b> · ${r.n} tasks · ${r.h} h<br>🌼 ${esc(r.a)}<br>🪨 ${esc(r.b)}<br>🏮 ${esc(r.c)}</div>`).join('')}`}
  if(pl==='log'&&T==='export'){h=(window.WORKX?WORKX.brag():'')+`<div class="wsec"><h3>Take your record with you</h3><p class="small">Download your whole logbook as a spreadsheet file (CSV) for performance reviews, CVs or job moves. It stays private: it only goes where you save it.</p><button class="main" data-w="csv">⬇ Download logbook (CSV)</button></div>`}
  if(pl==='light'&&T==='focus'){const open=w.tasks.filter(t=>t.st!=='done');h=`<div class="wsec" style="text-align:center"><div style="font-family:'WB Script',cursive;font-size:84px;color:#4a3d78" id="wfT">${fmt(TM.left)}</div><div class="small">${TM.mode==='rest'?'🌿 Rest. Look at the sea for a moment.':'The lighthouse keeps watch while you focus.'}</div>
   <select id="wfS" style="margin:8px 0"><option value="">Just focusing</option>${open.map(t=>`<option value="${t.id}" ${focusSel===t.id?'selected':''}>${PRI[t.pri][0]} ${esc(t.t)}</option>`).join('')}</select>
   <div class="row" style="justify-content:center"><button class="main" data-w="tgo">${TM.run?'Pause':'Start'}</button><button data-w="treset">Reset</button><button data-w="tdeep">🕯️ Full-screen focus</button></div><div class="small" style="margin-top:8px">${w.timer.work} min focus · ${w.timer.rest} min rest. Focus minutes are added to the task's time in your logbook.</div></div>`}
  if(pl==='light'&&T==='shut'){const dn=doneToday();const T3=top3();const left=T3.ids.map(id=>w.tasks.find(t=>t.id===id)).filter(t=>t&&t.st!=='done');const s=w.shut[today()];
   h=`<div class="wsec"><h3>🌙 End-of-day shutdown</h3>${s?`<p>You already closed the harbour today at ${s.at}. Rest well. ✨</p>`:''}<b>Done today (${dn.length})</b>${dn.map(t=>`<div class="small">✓ ${esc(t.t)}</div>`).join('')||'<div class="small">Nothing ticked today, and that\'s okay.</div>'}
   ${left.length?`<b style="display:block;margin-top:8px">Still open from today's top 3</b><div class="small">These roll over to tomorrow automatically.</div>${left.map(t=>`<div class="small">→ ${esc(t.t)}</div>`).join('')}`:''}
   <label>A note for tomorrow-you</label><textarea id="wsN" placeholder="Where you left off, first thing to do tomorrow…">${esc((s&&s.note)||'')}</textarea>
   <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="wsC" style="width:auto"> I've written down anything still on my mind (thought bottles are on the beach)</label>
   ${window.WORKX?WORKX.pickTomorrow():''}
   <button class="main" data-w="shut" style="margin-top:8px">Light the lamp and close the harbour 🌙</button></div>`}
  if(pl==='bottles'||(pl==='basket'&&['thought','idea','worry'].includes(T))){const k=T;const L=w.jars[k];h=`<div class="wsec"><div class="row"><input id="jbT" placeholder="${{thought:'A thought to set down',idea:'An idea for later',worry:'A worry to park for now'}[k]}"><button class="main" data-w="jadd|${k}">Into a bottle</button></div></div>${L.map(x=>`<div class="wt"><span class="tx">${esc(x.t)} <span class="small">${x.d}</span></span>${k==='idea'?`<button data-w="j2idea|${x.id}">🏮 Grow it</button>`:''}<button data-w="j2task|${k}|${x.id}">→ task</button><button data-w="jdel|${k}|${x.id}">✕</button></div>`).join('')||'<div class="small">No bottles yet.</div>'}`}
  if(pl==='ideas'){const SG=[['spark','✨ Spark'],['sketch','✏️ Sketch'],['plan','🗺️ Plan'],['task','✅ Task']];const Q={spark:['What problem does this solve?','Who would care about it?'],sketch:['What is the smallest test of this?','What would it look like if it were easy?'],plan:['What are the first 3 steps?','Who could help or give feedback?'],task:['Turn the next step into a real task.']};
   h=`<div class="wsec"><h3>New spark</h3><div class="row"><input id="idT" placeholder="A rough idea, any size"><button class="main" data-w="idadd">Light a lantern</button></div></div>${w.ideas.map(x=>`<div class="wsec"><h3>🏮 ${esc(x.t)}</h3><div class="row">${SG.map(([k,v])=>`<button class="${x.stage===k?'main':''}" data-w="idst|${x.id}|${k}">${v}</button>`).join('')}</div><div class="small" style="margin:6px 0">${Q[x.stage].map(q=>'💭 '+q).join('<br>')}</div><textarea data-idn="${x.id}" placeholder="Your thoughts…">${esc(x.notes||'')}</textarea><div class="row" style="margin-top:6px"><input data-idnext="${x.id}" placeholder="Next step"><button data-w="id2task|${x.id}">→ make it a task</button><button data-w="iddel|${x.id}">✕</button></div></div>`).join('')}`}
  if(pl==='library'&&T==='refs'){h=`${w.refs.length>3?`<input id="rfQ" placeholder="🔍 Search your references" style="margin-bottom:8px">`:''}<details class="wsec" ${w.refs.length?'':'open'}><summary style="cursor:pointer;color:#4a3d78;font-family:'WB Script',cursive;font-size:22px">＋ Add a reference</summary><input id="rfT" placeholder="Title"><div class="row" style="margin-top:6px"><input id="rfA" placeholder="Authors"><input id="rfY" placeholder="Year" style="max-width:90px"></div><input id="rfD" placeholder="DOI or link" style="margin-top:6px"><div class="row" style="margin-top:6px"><select id="rfP"><option value="">No project</option>${w.projects.map(p=>`<option value="${p.id}">${esc(p.n)}</option>`).join('')}</select><select id="rfS"><option>to read</option><option>reading</option><option>read</option><option>cited</option></select></div><textarea id="rfN" placeholder="Your notes, key findings, quotes" style="margin-top:6px"></textarea><button class="main" data-w="rfadd" style="margin-top:6px">Shelve it 📚</button></details>
   ${w.refs.map(r=>`<div class="wt" data-rq="${esc([r.ti,r.au,r.yr,r.notes,r.p?proj(r.p).n:''].join(' ').toLowerCase())}"><span class="tx"><b>${esc(r.ti)}</b> ${r.au?'· '+esc(r.au):''} ${r.yr?'('+esc(r.yr)+')':''}<span class="wchip">${esc(r.st)}</span>${r.p?`<span class="wchip">${esc(proj(r.p).n)}</span>`:''}${r.doi?`<br><a href="${/^https?:/.test(r.doi)?esc(r.doi):'https://doi.org/'+esc(r.doi)}" target="_blank" rel="noopener" class="small">${esc(r.doi)}</a>`:''}${r.notes?`<br><span class="small">${esc(r.notes)}</span>`:''}</span><select data-rfst="${r.id}" style="width:auto">${['to read','reading','read','cited'].map(s=>`<option ${r.st===s?'selected':''}>${s}</option>`).join('')}</select><button data-w="rfcite|${r.id}" title="Copy citation">📋</button><button data-w="rfdel|${r.id}">✕</button></div>`).join('')}`}
  if(pl==='library'&&T==='learn'){h=`<div class="wsec"><div class="row"><input id="lnT" placeholder="Something to learn (a tool, method, skill)"><input id="lnL" placeholder="Link (optional)"><button class="main" data-w="lnadd">Add</button></div></div>${w.learn.map(x=>`<div class="wt ${x.done?'done':''}"><span class="tx">📘 ${esc(x.t)} ${x.l?`<a href="${esc(x.l)}" target="_blank" rel="noopener" class="small">link</a>`:''}</span><button data-w="lndone|${x.id}">${x.done?'↺':'Learned it ✓'}</button><button data-w="lndel|${x.id}">✕</button></div>`).join('')||'<div class="small">Nothing on the list yet.</div>'}`}
  if((pl==='library'||pl==='log')&&T==='notes'){h=`<div class="wsec"><h3>Notes pad</h3><div class="small">For anything that doesn't belong to one project. Each project also has its own notes (click its boat).</div><textarea id="padT" style="min-height:260px">${esc(w.pad)}</textarea><button class="main" data-w="pad" style="margin-top:6px">Save notes</button></div>`}
  if((pl==='board'||pl==='office')&&T==='waiting'){h=`<div class="wsec"><h3>Waiting on others</h3><div class="row"><input id="woW" placeholder="What you're waiting for"><input id="woP" placeholder="From whom"><select id="woJ"><option value="">No project</option>${w.projects.map(p=>`<option value="${p.id}">${esc(p.n)}</option>`).join('')}</select><button class="main" data-w="woadd">Pin it</button></div></div>
   ${w.waiting.filter(x=>!x.done).map(x=>{const days=Math.round((Date.now()-new Date(x.since))/864e5);return `<div class="wt"><span class="tx">⏳ ${esc(x.w)} <span class="wchip">👤 ${esc(x.who||'?')}</span>${x.p?`<span class="wchip">${esc(proj(x.p).n)}</span>`:''}<span class="wchip">${days} days</span>${days>=7?' <span class="small">· maybe a gentle nudge?</span>':''}</span><button data-w="wodone|${x.id}">Got it ✓</button></div>`}).join('')||'<div class="small">Nobody owes you anything right now.</div>'}`}
  if((pl==='board'||pl==='office')&&T==='people'){h=`<div class="wsec"><h3>People you work with</h3><div class="row"><input id="peN" placeholder="Name"><input id="peR" placeholder="Role / team"><button class="main" data-w="peadd">Add</button></div></div>${w.people.map(x=>`<div class="wsec"><h3>👤 ${esc(x.n)} <span class="small">${esc(x.r||'')}</span></h3><div class="small">Things to bring up next time you meet:</div>${(x.prep||[]).map(q=>`<div class="wt ${q.done?'done':''}"><span class="tx">${esc(q.t)}</span><button data-w="pqdone|${x.id}|${q.id}">${q.done?'↺':'✓'}</button></div>`).join('')}<div class="row" style="margin-top:6px"><input data-peq="${x.id}" placeholder="Add a talking point"><button data-w="pqadd|${x.id}">Add</button><button data-w="pedel|${x.id}">Remove person</button></div><textarea data-pen="${x.id}" placeholder="Notes about working with them" style="margin-top:6px;min-height:50px">${esc(x.notes||'')}</textarea></div>`).join('')}`}
  if(pl==='wins'||(pl==='basket'&&T==='wins')){h=`<div class="wsec"><div class="small">Good feedback, things you're proud of, problems you solved. Gold for reviews and job applications.</div><div class="row" style="margin-top:6px"><input id="wnT" placeholder="A win, big or small"><button class="main" data-w="wnadd">Drop it in ✨</button></div></div>${w.wins.map(x=>`<div class="wt"><span class="tx">🌟 ${esc(x.t)} <span class="small">${x.d}</span></span><button data-w="wndel|${x.id}">✕</button></div>`).join('')}`}}
 if(!h&&window.WORKX&&WORKX.tabs[pl+'|'+tab]){const r=WORKX.tabs[pl+'|'+tab]();h=r}
 $('wP').classList.toggle('side',pl==='log');$('wP').classList.toggle('wide',(pl==='office'&&(tab==='tracker'||tab==='board'))||pl==='chart');
 $('wPh').innerHTML=title;$('wPt').innerHTML=tabs.map(([k,v])=>`<button data-wt="${k}" class="${k===tab?'on':''}">${v}</button>`).join('');
 const keepScroll=$('wPb').scrollTop;$('wPb').innerHTML=h;$('wPb').scrollTop=keepScroll}

// ---------- timer ----------
const TM={mode:'focus',left:W().timer.work*60,run:false,last:0};
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
setInterval(()=>{if(!TM.run)return;const now=Date.now(),dt=(now-TM.last)/1000;TM.last=now;TM.left-=dt;
 if(TM.mode==='focus'&&focusSel){const t=W().tasks.find(x=>x.id===focusSel);if(t)t.min=(t.min||0)+dt/60}
 if(TM.left<=0){if(TM.mode==='focus'){TM.mode='rest';TM.left=W().timer.rest*60;LC.toast('Focus done 🕯️ Time for a short rest.');LC.save()}else{TM.mode='focus';TM.left=W().timer.work*60;TM.run=false;LC.toast('Rest over. Ready when you are.')}}
 if(on)wSnd();const f=$('wfT');if(f)f.textContent=fmt(TM.left);const d=$('wDeepT');if(d)d.textContent=fmt(TM.left)},500);
function deepRain(o){const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';o.prepend(c);[...o.children].forEach(x=>{if(x!==c){x.style.position='relative';x.style.zIndex=1}});
 const g=c.getContext('2d');const D=Array.from({length:220},()=>({x:Math.random(),y:Math.random(),v:.4+Math.random()*.6,l:8+Math.random()*14}));
 (function fr(){if(!o.isConnected)return;requestAnimationFrame(fr);const w=c.width=c.clientWidth,h=c.height=c.clientHeight;const on=TM.run&&TM.mode==='focus';const calm=!!W().calm;g.clearRect(0,0,w,h);if(!on)return;g.strokeStyle='rgba(210,222,245,.32)';g.lineWidth=1.2;g.beginPath();D.forEach(d=>{d.y+=d.v*(calm?.004:.012);if(d.y>1.05){d.y=-.05;d.x=Math.random()}const x=d.x*w,y=d.y*h;g.moveTo(x,y);g.lineTo(x-1.5,y+d.l)});g.stroke()})()}
function deep(){const o=document.createElement('div');o.id='wDeep';o.style.cssText='position:fixed;inset:0;z-index:70;background:radial-gradient(ellipse at 50% 30%,#4c5378,#262a44);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff';
 const t=W().tasks.find(x=>x.id===focusSel);o.innerHTML=`<svg width="160" height="220" viewBox="0 0 160 220"><circle cx="80" cy="40" r="40" fill="#fff3c4" opacity=".35"/><path d="M60 210 L66 60 L94 60 L100 210Z" fill="#fbf6ea"/><rect x="62" y="30" width="36" height="30" fill="#ffe7a0"/><path d="M58 30 L80 10 L102 30Z" fill="#c9bdf0"/></svg><div id="wDeepT" style="font-family:'WB Script',cursive;font-size:110px">${fmt(TM.left)}</div><div style="font-size:22px;margin:6px 0 18px">${t?'✏️ '+esc(t.t):'✨ Just focusing'}</div><div class="row"><button class="main" id="wDeepGo">${TM.run?'Pause':'Start'}</button><button id="wDeepX">✕ Leave focus (Esc)</button></div>`;
 document.body.appendChild(o);deepRain(o);$('wDeepGo').onclick=()=>{toggleT();$('wDeepGo').textContent=TM.run?'Pause':'Start'};$('wDeepX').onclick=()=>o.remove()}
function toggleT(){TM.run=!TM.run;TM.last=Date.now();setTimeout(wSnd,0);if(TM.run&&!focusSel){const s=$('wfS');if(s)focusSel=s.value}}

// ---------- actions ----------
el.addEventListener('click',e=>{const g=e.target.closest('#wSvg .whot, #h3lay .whot');if(g){const go=g.dataset.go;openP(go);return}
 const tb=e.target.closest('[data-wt]');if(tb){ptab=tb.dataset.wt;panel(place,ptab);return}
 const b=e.target.closest('[data-w]');if(!b)return;const [a,x,y]=b.dataset.w.split('|');const w=W();const v=id=>{const q=$(id);return q?q.value.trim():''};const T=id=>w.tasks.find(t=>t.id===id);
 if(window.WORKX&&WORKX.act[a]){WORKX.act[a](x,y,b,e);return}
 if(a==='go'){openP(x+'|'+y);return}
 if(a==='pick'){const t3=top3();if(t3.ids.length>=3){LC.toast('Top 3 is full. Finish or remove one first.');return}t3.ids.push(x);sv();return}
 if(a==='unpick'){const t3=top3();t3.ids=t3.ids.filter(i=>i!==x);sv();return}
 if(a==='done'){if(window.WORKX&&place&&!place.includes('|'))WORKX.ret=[place,ptab];openP('fin|'+x);return}
 if(a==='fsave'){const t=T(x);t.st='done';t.doneAt=t.doneAt||today();t.min=+v('fnM')||0;t.diff=+v('fnD');t.typ=v('fnY');t.note=v('fnN');if($('fnWin').checked)w.wins.unshift({id:uid(),d:today(),t:t.t+(t.note?' · '+t.note:'')});if(window.WORKX&&WORKX.ret){const r=WORKX.ret;WORKX.ret=null;openP(r[0],r[1])}else closeP();LC.toast('Logged ✨ A window lights up in town.');sv();return}
 if(a==='undo'){const t=T(x);t.st='todo';delete t.doneAt;sv();return}
 if(a==='edit'){openP('edit|'+x);return}
 if(a==='esave'){const t=T(x);t.t=v('etT')||t.t;t.p=v('etP');t.pri=+v('etR');t.st=v('etS');t.dl=v('etD');t.typ=v('etY');t.wait=v('etW');t.notes=$('etN').value;if(t.st==='waiting'&&t.wait&&!w.waiting.some(q=>q.task===t.id&&!q.done))w.waiting.unshift({id:uid(),w:t.t,who:t.wait,p:t.p,since:today(),task:t.id});closeP();sv();return}
 if(a==='edel'){w.tasks=w.tasks.filter(t=>t.id!==x);closeP();sv();return}
 if(a==='psave'){const p=w.projects.find(q=>q.id===x);if($('ppN'))p.n=v('ppN')||p.n;p.typ=v('ppT');p.st=v('ppS');p.dl=v('ppD');p.collab=v('ppC');p.notes=$('ppNo').value;if($('ppM'))p.mile=v('ppM');if($('ppDep')){p.dep=v('ppDep');if(window.WORKX)WORKX.depSync(p)}if(p.st==='done'&&!p.doneAt){p.doneAt=today();LC.toast(p.n+' is done! Watch its boat sail out to sea ⛵🌅')}else if(p.st!=='done'){delete p.doneAt;LC.toast('Saved ⛵')}sv();return}
 if(a==='padd'){const t=v('ppAdd');if(!t)return;const id=uid();w.tasks.push({id,t,p:x,pri:+v('ppAddR'),st:'todo',created:today()});if($('ppAddS')&&$('ppAddS').checked){const t3=top3();if(t3.ids.length<3)t3.ids.push(id);else LC.toast('Top 3 is already full, so it went to the list only.')}sv();return}
 if(a==='padd2'){const n=v('npN');if(!n)return;w.projects.push({id:uid(),n,typ:v('npT'),dl:v('npD'),collab:v('npC'),st:'active',notes:''});LC.toast('A new boat joins the harbour ⛵');sv();return}
 if(a==='rev'){const wk=d=>d&&d>=LC.dayOff(-6);const dn=w.tasks.filter(t=>t.st==='done'&&wk(t.doneAt));w.reviews.unshift({d:today(),n:dn.length,h:(dn.reduce((s,t)=>s+(t.min||0),0)/60).toFixed(1),a:v('wr1'),b:v('wr2'),c:v('wr3')});LC.toast('Review saved 📖');sv();return}
 if(a==='csv'){const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';const rows=[['Date finished','Task','Project','Type','Minutes','Difficulty (1-5)','Note','Priority','Deadline']].concat(w.tasks.filter(t=>t.st==='done').map(t=>[t.doneAt,t.t,proj(t.p).n,t.typ,Math.round(t.min||0),t.diff,t.note,PRI[t.pri||2][1],t.dl]));
  const blob=new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'});const A=document.createElement('a');A.href=URL.createObjectURL(blob);A.download='work-logbook-'+today()+'.csv';document.body.appendChild(A);A.click();setTimeout(()=>{URL.revokeObjectURL(A.href);A.remove()},1500);return}
 if(a==='tgo'){toggleT();panel(place,ptab);paint();return}
 if(a==='treset'){TM.run=false;TM.mode='focus';TM.left=w.timer.work*60;panel(place,ptab);return}
 if(a==='tdeep'){const s=$('wfS');if(s)focusSel=s.value;deep();return}
 if(a==='shut'){if(window.WORKX)WORKX.saveTomorrow();w.shut[today()]={at:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),note:$('wsN').value,n:doneToday().length};LC.save();closeP();paint();LC.toast('The lamp is lit. Work is done for today 🌙');setTimeout(()=>close(),1800);return}
 if(a==='jadd'){const t=v('jbT');if(!t)return;w.jars[x].unshift({id:uid(),t,d:today()});sv();return}
 if(a==='jdel'){w.jars[x]=w.jars[x].filter(j=>j.id!==y);sv();return}
 if(a==='j2task'){const j=w.jars[x].find(q=>q.id===y);w.tasks.push({id:uid(),t:j.t,p:'misc',pri:2,st:'todo',created:today()});w.jars[x]=w.jars[x].filter(q=>q.id!==y);LC.toast('Moved to Misc tasks');sv();return}
 if(a==='j2idea'){const j=w.jars.idea.find(q=>q.id===x);w.ideas.unshift({id:uid(),t:j.t,stage:'spark',notes:''});w.jars.idea=w.jars.idea.filter(q=>q.id!==x);openP('ideas');sv();return}
 if(a==='idadd'){const t=v('idT');if(!t)return;w.ideas.unshift({id:uid(),t,stage:'spark',notes:''});sv();return}
 if(a==='idst'){const i=w.ideas.find(q=>q.id===x);i.stage=y;sv();return}
 if(a==='id2task'){const i=w.ideas.find(q=>q.id===x);const n=document.querySelector(`[data-idnext="${x}"]`).value.trim()||i.t;w.tasks.push({id:uid(),t:n,p:'general',pri:2,st:'todo',created:today()});i.stage='task';LC.toast('Added to General tasks 🏮');sv();return}
 if(a==='iddel'){w.ideas=w.ideas.filter(q=>q.id!==x);sv();return}
 if(a==='rfadd'){const t=v('rfT');if(!t)return;w.refs.unshift({id:uid(),ti:t,au:v('rfA'),yr:v('rfY'),doi:v('rfD'),p:v('rfP'),st:v('rfS'),notes:$('rfN').value});sv();return}
 if(a==='rfdel'){w.refs=w.refs.filter(r=>r.id!==x);sv();return}
 if(a==='rfcite'){const r=w.refs.find(q=>q.id===x);const c=`${r.au||''}${r.yr?' ('+r.yr+')':''}. ${r.ti}.${r.doi?' '+(/^https?:/.test(r.doi)?r.doi:'https://doi.org/'+r.doi):''}`;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>LC.toast('Citation copied 📋'),()=>LC.toast('Citation: '+c));return}
 if(a==='lnadd'){const t=v('lnT');if(!t)return;w.learn.unshift({id:uid(),t,l:v('lnL'),done:false});sv();return}
 if(a==='lndone'){const i=w.learn.find(q=>q.id===x);i.done=!i.done;sv();return}
 if(a==='lndel'){w.learn=w.learn.filter(q=>q.id!==x);sv();return}
 if(a==='pad'){w.pad=$('padT').value;LC.toast('Notes saved');LC.save();return}
 if(a==='woadd'){const t=v('woW');if(!t)return;w.waiting.unshift({id:uid(),w:t,who:v('woP'),p:v('woJ'),since:today()});sv();return}
 if(a==='wodone'){const i=w.waiting.find(q=>q.id===x);i.done=today();if(i.task){const t=T(i.task);if(t&&t.st==='waiting')t.st='todo'}sv();return}
 if(a==='peadd'){const n=v('peN');if(!n)return;w.people.push({id:uid(),n,r:v('peR'),prep:[],notes:''});sv();return}
 if(a==='pedel'){w.people=w.people.filter(q=>q.id!==x);sv();return}
 if(a==='pqadd'){const i=w.people.find(q=>q.id===x);const t=document.querySelector(`[data-peq="${x}"]`).value.trim();if(!t)return;i.prep.push({id:uid(),t});sv();return}
 if(a==='pqdone'){const i=w.people.find(q=>q.id===x);const q=i.prep.find(z=>z.id===y);q.done=!q.done;sv();return}
 if(a==='wnadd'){const t=v('wnT');if(!t)return;w.wins.unshift({id:uid(),d:today(),t});LC.toast('Into the wins jar 🌟');sv();return}
 if(a==='wndel'){w.wins=w.wins.filter(q=>q.id!==x);sv();return}});
el.addEventListener('change',e=>{const w=W();const t=e.target;
 if(t.dataset.rfst){w.refs.find(r=>r.id===t.dataset.rfst).st=t.value;LC.save()}
 if(t.dataset.idn){w.ideas.find(r=>r.id===t.dataset.idn).notes=t.value;LC.save()}
 if(t.dataset.pen){w.people.find(r=>r.id===t.dataset.pen).notes=t.value;LC.save()}
 if(t.id==='wfS')focusSel=t.value;if(window.WORKX)WORKX.chg.forEach(f=>f(t))});
el.addEventListener('input',e=>{if(window.WORKX)WORKX.inp.forEach(f=>f(e.target))});
function quickAdd(){const t=$('wAddT').value.trim();if(!t)return;const w=W();const id=uid();w.tasks.push({id,t,p:$('wAddP').value||'misc',pri:+$('wAddR').value,st:'todo',created:today()});$('wAddT').value='';if($('wAddS').checked){const t3=top3();if(t3.ids.length<3)t3.ids.push(id);else LC.toast('Top 3 is already full, so it went to the list only.');$('wAddS').checked=false}LC.toast('Added ⛵');sv()}
$('wAddGo').onclick=quickAdd;$('wAddT').addEventListener('keydown',e=>{if(e.key==='Enter')quickAdd()});
$('wPx').onclick=closeP;$('wTodayT').onclick=()=>$('wToday').classList.toggle('min');
$('wFocus').onclick=()=>openP('light','focus');$('wLog').onclick=()=>place==='log'?closeP():openP('log','log');$('wShut').onclick=()=>openP('light','shut');$('wBack').onclick=()=>close();
$('wHelp').onclick=()=>window.WORKX?WORKX.guide(0):LC.toast('Click anything in the cove: the office (tasks, projects), boats (each project), logbook, notice board, lantern room, reference shed, bottles, wins jar and lighthouse.');
$('wGateNo').onclick=()=>{$('wGate').classList.remove('on');close()};
$('wGateYes').onclick=()=>{$('wGate').classList.remove('on');setTimeout(()=>{if(window.WORKX)WORKX.onOpen()},400);W().wkend[today()]={opened:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};LC.save();LC.toast('Opened for the weekend. Logged it in your logbook.')};
// keys: keep the world's keys quiet while the harbour is open
addEventListener('keydown',e=>{if(!on)return;if(e.key==='Escape'){const d=$('wDeep');if(d)d.remove();else if(place)closeP();e.stopPropagation();e.preventDefault();return}e.stopPropagation()},true);

// ---------- open / close ----------
function open(){if(on)return;on=true;LC.D.mode='work';LC.save();if(window.FOCUS&&FOCUS.isOn())FOCUS.close();el.classList.add('on');if(window.UI)UI.paused=true;W();paint();if(W().sound==='waves'&&window.AMBIENT)AMBIENT.stop();wSnd();
 if(isWeekend()&&!W().wkend[today()])$('wGate').classList.add('on');else if(window.WORKX)WORKX.onOpen()}
function close(){if(!on)return;on=false;wSnd();if(window.AMBIENT)AMBIENT.start();LC.D.mode='personal';LC.save();el.classList.remove('on');closeP();if(window.UI)UI.paused=false;const d=$('wDeep');if(d)d.remove()}
window.WORK={open,close,isOn:()=>on};
window.WORKI={W,sv,paint,openP,closeP,panel,PLACES,proj,PRI,ST,PST,TYPES:TYPES0,TY,taskRow,top3,doneToday,progOf,isWeekend,el,fmt,scene:()=>{if(on)drawScene()},focusOn:()=>TM.run&&TM.mode==='focus',get place(){return place},get tab(){return ptab}};
// shutdown nudge between 5 and 6 pm on weekdays
let nudged='';setInterval(()=>{const n=new Date(),h=n.getHours();if(on&&!isWeekend()&&h===17&&nudged!==today()&&!W().shut[today()]){nudged=today();LC.toast('It\'s after 5 🌙 Time to start winding down. Click the lighthouse when you\'re ready to shut down.');paint()}},60000);
// ---------- toggle button ----------
const wb=document.createElement('button');wb.id='workBtn';wb.textContent='⚓ Work mode';wb.title='Switch to your calm work harbour';document.body.appendChild(wb);wb.onclick=open;
setTimeout(()=>{if(LC.D.mode==='work'&&!new URLSearchParams(location.search).get('at'))open()},1500);

// ---------- Spotify radio + vinyl player (personal) ----------
const rb=document.createElement('button');rb.id='radioBtn';rb.textContent='📻 radio';rb.title='Play your own Spotify playlists';document.body.appendChild(rb);
const rd=document.createElement('div');rd.id='radio';rd.className='card';document.body.appendChild(rd);
const vcss=document.createElement('style');vcss.textContent=`.crate{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;margin-top:8px}
.vin{cursor:pointer;text-align:center;font-size:19px;color:#3b3354}.vin .disc{width:96px;height:96px;margin:0 auto 4px;border-radius:50%;background:repeating-radial-gradient(circle,#1d1a26 0 2px,#2c2838 2px 4px);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(40,30,70,.35);position:relative}
.vin .vlab{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;line-height:1.05;color:#fff;text-align:center;padding:3px;box-sizing:border-box;font-family:"WB Hand",cursive;overflow:hidden}
.vin.on .disc{animation:spin 2.4s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.vin .del{font-size:18px;padding:1px 6px;margin-top:2px}
#radio .crate{max-height:240px;overflow:auto}`;document.head.appendChild(vcss);
const LABELS=['#9f8ad6','#e9b949','#e6a39a','#7fb3a6','#6f8fc9','#c7798f','#d9925a','#8aa65b'];
function spId(u){const m=String(u||'').match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/);return m?m[1]+'/'+m[2]:null}
function recs(){const d=LC.D;d.records=d.records||[];if(d.spotify&&!d.records.some(r=>r.url===d.spotify))d.records.unshift({id:uid(),url:d.spotify,n:'My playlist',a:'',c:LABELS[0]});return d.records}
function crateHTML(){const R=recs();return R.length?`<div class="crate">${R.map(r=>`<div class="vin ${LC.D.spotify===r.url?'on':''}" data-play="${r.id}"><div class="disc"><div class="vlab" style="background:${r.c}">${esc(r.n.slice(0,22))}</div></div><b>${esc(r.n)}</b>${r.a?`<br><span class="small">${esc(r.a)}</span>`:''}<br><button class="del" data-vdel="${r.id}">✕</button></div>`).join('')}</div>`:'<div class="small" style="margin-top:6px">No records yet. Add your first one below.</div>'}
function addHTML(){return `<div style="margin-top:10px"><b>Add a record</b><div class="small">In Spotify: Share → Copy link on a playlist, album or song, then paste it here.</div><input id="vU" placeholder="https://open.spotify.com/playlist/…" style="width:100%;margin-top:4px"><div class="row" style="margin-top:6px"><input id="vN" placeholder="Name on the label" style="flex:1"><input id="vA" placeholder="Artist (optional)" style="flex:1"></div><div class="row" style="margin-top:6px;align-items:center">${LABELS.map((c,i)=>`<span data-vc="${c}" style="width:22px;height:22px;border-radius:50%;background:${c};cursor:pointer;display:inline-block;border:3px solid ${i?'transparent':'#fff'};box-shadow:0 0 0 1px #c9bdf0"></span>`).join('')}<button class="main" id="vAdd" style="margin-left:auto">Into the crate</button></div></div>`}
function playerHTML(){const id=spId(LC.D.spotify);return id?`<iframe src="https://open.spotify.com/embed/${id}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" style="width:100%;height:152px;border:0;border-radius:12px;margin-top:8px"></iframe><div class="small">Full songs when you're signed in to Spotify in this browser, otherwise 30-second previews. It may not play inside the Claude preview; it will on your own website.</div>`:''}
function bindVinyl(r,refresh){let col=LABELS[0];
 r.querySelectorAll('[data-vc]').forEach(e=>e.onclick=()=>{col=e.dataset.vc;r.querySelectorAll('[data-vc]').forEach(x=>x.style.borderColor=x===e?'#fff':'transparent')});
 const add=r.querySelector('#vAdd');if(add)add.onclick=()=>{const u=r.querySelector('#vU').value.trim();if(!spId(u)){LC.toast('Paste a Spotify playlist, album or song link');return}recs().unshift({id:uid(),url:u,n:r.querySelector('#vN').value.trim()||'Untitled record',a:r.querySelector('#vA').value.trim(),c:col});LC.D.spotify=u;LC.save();LC.toast('Into the crate 🎶');refresh()};
 r.querySelectorAll('[data-play]').forEach(e=>e.onclick=ev=>{if(ev.target.closest('[data-vdel]'))return;const x=recs().find(q=>q.id===e.dataset.play);LC.D.spotify=x.url;LC.save();refresh()});
 r.querySelectorAll('[data-vdel]').forEach(e=>e.onclick=()=>{LC.D.records=recs().filter(q=>q.id!==e.dataset.vdel);const still=LC.D.records.some(q=>q.url===LC.D.spotify);if(!still)LC.D.spotify='';LC.save();refresh()})}
function radio(){rd.innerHTML=`<b style="font-family:'WB Script',cursive;font-size:22px;color:#4a3d78">📻 Wildbloom radio</b>${playerHTML()}${crateHTML()}${addHTML()}<button id="spX" style="margin-top:8px">Close</button>`;bindVinyl(rd,radio);$('spX').onclick=()=>rd.classList.remove('on')}
rb.onclick=()=>{rd.classList.toggle('on');if(rd.classList.contains('on'))radio()};
// the vinyl player inside the Lantern Tree
const prevHot=window.EXTRA_HOT;window.EXTRA_HOT=(id,X)=>{if(id==='vinyl'){const show=()=>X.panel('Vinyl player',`<div class="small">Your record crate. Click a record to put it on.</div>${playerHTML()}${crateHTML()}${addHTML()}`,r=>bindVinyl(r,show));show();return true}return prevHot?prevHot(id,X):false};
const RD=window.ROOMS_DEF;if(RD&&RD.home){RD.home.hots.push({id:'vinyl',label:'Vinyl player',sub:'your record crate',at:[3.6,2.4,5]});
 const hb=RD.home.build;RD.home.build=function(sc){hb.call(this,sc);const g=new THREE.Group();g.position.set(3.6,0,5);g.rotation.y=Math.PI+.5;sc.add(g);
  const m=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o||{}));const box=(w,h,d,mt,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);g.add(o);return o};
  box(2.2,1.2,1.4,m(0x8a5a3c),0,.6,0);box(2,.16,1.3,m(0x6b4a35),0,1.28,0);
  const plat=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.06,32),m(0x1d1a26,{roughness:.35}));plat.position.set(-.3,1.4,0);g.add(plat);
  const lab=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.07,24),m(0xe9b949,{emissive:0x6a4a10,emissiveIntensity:.3}));lab.position.set(-.3,1.41,0);g.add(lab);
  const arm=box(.06,.06,.9,m(0xd9d4e6,{metalness:.6,roughness:.3}),.45,1.5,.05);arm.rotation.y=.5;
  // record crate beside it
  const cr=new THREE.Group();cr.position.set(1.6,0,.2);g.add(cr);const cb=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.9),m(0xc9a77a));cb.position.y=.35;cr.add(cb);
  recs().slice(0,8).forEach((r,i)=>{const sl=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.04),m(new THREE.Color(r.c).getHex()));sl.position.set(0,.6,-.32+i*.09);sl.rotation.x=-.12;cr.add(sl)});
  let alive=true;const spin=()=>{if(!alive)return;if(!plat.parent||!plat.parent.parent){alive=false;return}if(LC.D.spotify){plat.rotation.y+=.05;lab.rotation.y+=.05}requestAnimationFrame(spin)};spin();
  const nt=document.createElement('canvas');nt.width=256;nt.height=128;const x=nt.getContext('2d');x.font='40px serif';x.fillText('♪',40,80);x.fillText('♫',150,60);const notes=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(nt),transparent:true}));notes.scale.set(1.2,.6,1);notes.position.set(-.3,2.2,0);g.add(notes)}}
})();
