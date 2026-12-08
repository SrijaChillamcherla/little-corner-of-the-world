// Work mode, round 2: the Tracker (like Tina's Excel sheet), board, deadlines, searchable archive,
// morning screen, logbook extras, tomorrow's top 3, work habits, calm, guide and the Chart room star map.
// Everything stays private in this browser (LC.D.work) and in backups.
(()=>{const I=window.WORKI,LC=window.LC;if(!I)return;const {W,proj,PRI,ST,PST,TYPES,taskRow,top3,progOf}=I;const esc=LC.esc,today=LC.today,uid=LC.uid;const $=id=>document.getElementById(id);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const monKey=()=>{const d=new Date();const g=(d.getDay()+6)%7;d.setDate(d.getDate()-g);return iso(d)};
const nextWorkday=()=>{const d=new Date();do{d.setDate(d.getDate()+1)}while(d.getDay()===0||d.getDay()===6);return iso(d)};
const daysTo=s=>Math.round((new Date(s+'T12:00')-new Date(today()+'T12:00'))/864e5);
const save=()=>{LC.save();I.scene()};
const rerender=()=>{if(I.place)I.panel(I.place,I.tab)};
function pDate(s){s=String(s||'').trim();if(!s)return'';if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;let m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);if(m){let y=+m[3];if(y<100)y+=2000;const d=new Date(y,+m[1]-1,+m[2]);return isNaN(d)?'':iso(d)}
 if(/\d{1,2}/.test(s.replace(/\d{4}/,''))&&/[a-z]{3}/i.test(s)){const d=new Date(s);if(!isNaN(d))return iso(d)}return''}
const pct=s=>{const n=parseFloat(String(s||'').replace('%',''));return isNaN(n)?'':Math.round(n)};
function stOf(s,task){s=String(s||'').toLowerCase();if(/progress|ongoing|active|doing|started/.test(s)&&!/not/.test(s))return task?'doing':'active';if(/wait|pending|review|submitted/.test(s))return 'waiting';if(/hold|pause|park/.test(s))return 'hold';if(/done|complete|finish|published|accepted/.test(s))return 'done';if(/not|to ?do|plan|idea/.test(s))return task?'todo':'notstarted';return task?'todo':'active'}
const live=()=>W().projects.filter(p=>p.st!=='done');
const effSum=k=>live().reduce((a,p)=>a+(+p[k]||0),0);

// ---------- extra styles ----------
const css=document.createElement('style');css.textContent=`
.tkwrap{overflow:auto;max-height:calc(100vh - 290px)}
table.tk{table-layout:auto;border-collapse:separate;border-spacing:0 3px;width:100%;font-size:17px;min-width:1260px}
table.tk th{white-space:nowrap;position:sticky;top:0;background:#efe9fb;color:#4a3d78;text-align:left;padding:6px;font-weight:600;z-index:1;font-size:19px}
table.tk td{padding:2px 3px;vertical-align:middle}
table.tk tr.tkp td{background:rgba(255,255,255,.85)}table.tk tr.tkp td:first-child{border-radius:10px 0 0 10px}table.tk tr.tkp td:last-child{border-radius:0 10px 10px 0}
table.tk tr.tks td{background:rgba(255,255,255,.4);font-size:19px}
table.tk input,table.tk select{width:100%;box-sizing:border-box;font-size:17px!important;padding:4px 6px;border:1px solid transparent;background:transparent;border-radius:7px;font-family:inherit}
table.tk input:hover,table.tk select:hover{border-color:#d9cff7}table.tk input:focus{border-color:#9f8ad6;background:#fff}
table.tk tr.tkp input[data-tk$="|n"]{font-weight:700;color:#4a3d78}
table.tk tr.tks .sub{padding-left:18px;white-space:nowrap}table.tk tr.tks .sub input{display:inline-block;width:calc(100% - 28px)!important}
.effb{display:flex;align-items:center;gap:8px;margin:3px 0;font-size:19px}.effb .bar{flex:1;height:12px;border-radius:7px;background:#ece6fb;overflow:hidden;position:relative}.effb .bar i{display:block;height:100%;background:#9f8ad6;border-radius:7px}.effb.over .bar i{background:#e07a6a}.effb .bar s{position:absolute;left:66.6%;top:0;bottom:0;border-left:2px dashed #4a3d78;opacity:.35}
.kb{display:grid;grid-template-columns:repeat(5,minmax(170px,1fr));gap:8px;overflow:auto}
.kb .col{background:rgba(255,255,255,.5);border-radius:12px;padding:8px;min-height:200px}.kb .col h3{margin:0 0 6px;font-size:20px}
.kc{background:#fff;border-radius:10px;padding:6px 8px;margin:5px 0;font-size:19px;box-shadow:0 1px 3px rgba(74,61,120,.12)}.kc .bt{display:flex;gap:4px;margin-top:4px}.kc .bt button{padding:1px 7px;font-size:19px}
.late{color:#c0504a;font-weight:700}
.hbar{display:flex;align-items:center;gap:8px;font-size:19px;margin:3px 0}.hbar span:first-child{width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hbar .bar{flex:1;height:14px;background:#ece6fb;border-radius:7px;overflow:hidden}.hbar .bar i{display:block;height:100%;background:#b9a6e8}
.wkb{display:flex;align-items:flex-end;gap:6px;height:120px;margin-top:6px}.wkb div{flex:1;background:#9cc7c0;border-radius:6px 6px 0 0;position:relative;min-height:2px}.wkb div b{position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:19px;color:#4a3d78}.wkl{display:flex;gap:6px}.wkl span{flex:1;text-align:center;font-size:18px;color:#6a5f86}
.hd{display:inline-block;width:14px;height:14px;border-radius:50%;margin:0 2px;background:#e3e0ea;vertical-align:middle}.hd.on{background:#7fb3a6}
#wMorning,#wGuide{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(60,55,90,.3)}
#wMorning .card{width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 30px);overflow:auto;padding:18px 20px}
#wMorning h2,#wGuide h2{margin:0 0 4px;font-family:"WB Script",cursive;color:#4a3d78;font-size:34px}
#wGuide{background:rgba(60,55,90,.18);align-items:flex-end;padding-bottom:90px;pointer-events:none}#wGuide .card{pointer-events:auto;width:min(560px,calc(100vw - 24px));padding:16px 18px}
#wGuide .ring{position:absolute;width:150px;height:150px;border-radius:50%;border:4px solid #ffd98a;box-shadow:0 0 0 9999px rgba(40,36,70,.25),0 0 30px #ffd98a;transform:translate(-50%,-50%);animation:ringp 1.6s ease-in-out infinite alternate}@keyframes ringp{to{transform:translate(-50%,-50%) scale(1.08)}}
#starC{width:100%;height:min(560px,calc(100vh - 250px));border-radius:14px;background:radial-gradient(ellipse at 50% 30%,#3c4370,#1f2240);cursor:pointer;display:block}
`;document.head.appendChild(css);

// ---------- weekly effort roll-over (Monday: next week becomes this week) ----------
function roll(){const w=W(),mon=monKey();if(w.effWeek&&w.effWeek!==mon){let n=0;w.projects.forEach(p=>{if(p.effN!==undefined&&p.effN!==''){n++}p.eff=p.effN===undefined?(p.eff||''):p.effN;p.effN=''});if(n)LC.toast('New week ⛵ Next week\'s effort moved into this week.')}w.effWeek=mon;LC.save()}

// ---------- depends on → waiting list ----------
function depSync(p){const w=W();const ex=w.waiting.find(q=>q.auto==='dep'&&q.p===p.id&&!q.done);if(p.dep){const other=w.projects.find(o=>o.id!==p.id&&o.n.toLowerCase()===p.dep.trim().toLowerCase());const who=other?'⛵ '+other.n:p.dep;if(ex){ex.who=who;ex.w=p.n+' depends on this'}else w.waiting.unshift({id:uid(),w:p.n+' depends on this',who,p:p.id,since:today(),auto:'dep'})}else if(ex)ex.done=today()}

// ---------- TRACKER ----------
function effBars(){const a=effSum('eff'),b=effSum('effN');const bar=(lbl,v)=>`<div class="effb ${v>100?'over':''}"><span style="width:96px">${lbl}</span><div class="bar"><i style="width:${Math.min(100,v/1.5)}%"></i><s title="100%"></s></div><b style="width:60px">${v}%</b>${v>100?'<span class="late">over 100%, something has to wait</span>':''}</div>`;return bar('This week',a)+bar('Next week',b)}
function trackerHTML(){const w=W();const ps=w.projects.filter(p=>p.st!=='done').sort((a,b)=>(+a.rank||999)-(+b.rank||999));
 const stSel=(id,cur)=>`<select data-tk="${id}|st">${Object.entries(PST).map(([k,v])=>`<option value="${k}" ${cur===k?'selected':''}>${v}</option>`).join('')}</select>`;
 const tSel=t=>`<select data-tks="${t.id}">${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${t.st===k?'selected':''}>${v}</option>`).join('')}</select>`;
 const inp=(p,f,ph,ty)=>`<input data-tk="${p.id}|${f}" value="${esc(f==='dlx'?(p.dl||p.dlTxt||''):(p[f]??''))}" ${ph?`placeholder="${ph}"`:''} ${ty?`type="${ty}"`:''}>`;
 const rows=ps.map(p=>{const ts=w.tasks.filter(t=>t.p===p.id&&(t.st!=='done'||t.doneAt>=LC.dayOff(-6)));
  return `<tr class="tkp"><td style="width:46px">${inp(p,'rank','–','number')}</td><td style="min-width:250px">${p.fixed?`<b style="padding:0 6px;color:#4a3d78">${esc(p.n)}</b>`:inp(p,'n')}</td><td style="width:112px">${stSel(p.id,p.st)}</td><td style="min-width:130px">${inp(p,'dep','')}</td><td style="min-width:130px">${inp(p,'collab','')}</td><td style="min-width:150px">${inp(p,'mile','')}</td><td style="width:132px">${inp(p,'dlx','mm/dd/yyyy')}</td><td style="width:70px">${inp(p,'eff','%','number')}</td><td style="width:70px">${inp(p,'effN','%','number')}</td><td style="min-width:140px">${inp(p,'notes','')}</td><td style="width:34px"><button title="Open boat" data-w="go|proj|${p.id}">⛵</button></td></tr>`+
  ts.map(t=>`<tr class="tks"><td></td><td class="sub">↳ <input data-tkt="${t.id}" value="${esc(t.t)}" style="width:calc(100% - 20px);${t.st==='done'?'text-decoration:line-through;opacity:.6':''}"></td><td>${tSel(t)}</td><td><input data-tkw="${t.id}" value="${esc(t.wait||'')}" placeholder="who?"></td><td></td><td>${PRI[t.pri||2][0]} <span class="small">${t.min?Math.round(t.min)+'m logged':''}</span></td><td><input data-tkd="${t.id}" value="${esc(t.dl||'')}" placeholder="mm/dd/yyyy"></td><td></td><td></td><td><input data-tkn="${t.id}" value="${esc(t.notes||'')}"></td><td>${t.st==='done'?'':`<button title="Done, log it" data-w="done|${t.id}">✓</button>`}</td></tr>`).join('')+
  `<tr class="tks"><td></td><td class="sub" colspan="2">↳ <input data-tknew="${p.id}" placeholder="+ add a sub-item (Enter)" style="width:calc(100% - 20px)"></td><td colspan="8"></td></tr>`}).join('');
 return `<div class="wsec" style="padding:8px 12px"><div class="row" style="align-items:flex-start;gap:14px;flex-wrap:wrap"><div style="flex:1;min-width:280px"><b style="color:#4a3d78">Effort planner</b> <span class="small">(dashed line = 100%)</span><div id="tkEff">${effBars()}</div></div>
 <div class="row" style="gap:6px;flex-wrap:wrap"><button class="main" data-w="tknew">＋ New project</button><button data-w="tkpaste">📋 Paste from Excel</button><button data-w="tkcsv">⬇ Export for Excel</button></div></div>
 <div class="small" style="margin-top:4px">Edit any cell, it saves by itself. Sub-items are tasks, so they show up in your top 3, board and logbook too. "Depends on" goes onto the Waiting list. Milestones fly as a flag on the boat. On Mondays, next week's effort moves into this week.</div></div>
 <div class="tkwrap"><table class="tk"><thead><tr><th>#</th><th>Project</th><th>Status</th><th title="Depends on">Needs</th><th>With</th><th>🚩 Milestone</th><th>📅 Target</th><th title="This week, % effort">This wk</th><th title="Next week, % effort">Next wk</th><th>Notes</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`}

// paste from Excel
let pend=null;
function parsePaste(txt){const lines=txt.replace(/\r/g,'').split('\n').filter(l=>l.trim());if(!lines.length)return null;const cells=lines.map(l=>l.split('\t'));
 const COLS=['num','n','st','dep','collab','mile','dl','eff','effN','rank','notes'];let map=null,start=0;
 const hi=cells.findIndex(r=>r.some(c=>/^\s*project\s*$/i.test(c)));
 if(hi>=0){map={};cells[hi].forEach((c,i)=>{const h=c.toLowerCase().trim();let k=null;if(h==='#'||h==='no'||h==='no.')k='num';else if(/^project/.test(h))k='n';else if(/status/.test(h))k='st';else if(/depend/.test(h))k='dep';else if(/collab/.test(h))k='collab';else if(/milestone/.test(h))k='mile';else if(/target|deadline|due/.test(h))k='dl';else if(/this week/.test(h))k='eff';else if(/next week/.test(h))k='effN';else if(/priority/.test(h))k='rank';else if(/note/.test(h))k='notes';if(k&&map[k]===undefined)map[k]=i});start=hi+1}
 else{map={};COLS.forEach((k,i)=>map[k]=i);if(cells[0].length<4){map={n:0}}}
 const g=(r,k)=>map[k]===undefined?'':String(r[map[k]]||'').trim();const out=[];let cur=null;
 cells.slice(start).forEach(r=>{const num=g(r,'num'),n=g(r,'n');if(!n&&!num)return;const indented=/^\s{2,}|^[-•↳*]/.test(r[map.n]||'');
  const isProj=map.num!==undefined?(/^\d+$/.test(num)&&!indented):(!indented||!cur);
  if(isProj){cur={n:n||('Project '+num),st:stOf(g(r,'st')),stTxt:g(r,'st'),dep:g(r,'dep'),collab:g(r,'collab'),mile:g(r,'mile'),dlTxt:g(r,'dl'),dl:pDate(g(r,'dl')),eff:pct(g(r,'eff')),effN:pct(g(r,'effN')),rank:pct(g(r,'rank'))||'',notes:g(r,'notes'),subs:[]};out.push(cur)}
  else{const st=stOf(g(r,'st'),1);cur.subs.push({t:n.replace(/^[\s\-•↳*]+/,''),st,dl:pDate(g(r,'dl')),notes:[g(r,'mile'),g(r,'notes')].filter(Boolean).join(' · '),wait:g(r,'dep'),eff:pct(g(r,'eff'))})}});
 return out}
function pasteHTML(){return `<div class="wsec"><b>1.</b> In Excel, select your whole tracker (headers too) and copy it (Ctrl+C / ⌘C).<br><b>2.</b> Paste it in the box below (Ctrl+V / ⌘V) and press Read it.<div class="small">Rows with a number in the # column become projects. Rows under them without a number become sub-items (tasks). Matching projects are updated, not doubled.</div>
 <textarea id="pxT" style="min-height:150px;margin-top:8px;font-size:19px" placeholder="Paste your Excel rows here…"></textarea><div class="row" style="margin-top:6px"><button class="main" data-w="tkparse">Read it</button><button data-w="tkback">← Back to tracker</button></div></div>
 ${pend?`<div class="wsec"><h3>This is what I found</h3>${pend.length?pend.map(p=>`<div class="wt"><span class="tx">⛵ <b>${esc(p.n)}</b><span class="wchip">${PST[p.st]}</span>${p.eff!==''?`<span class="wchip">${p.eff}% this week</span>`:''}${p.rank?`<span class="wchip">priority ${p.rank}</span>`:''}${p.dlTxt?`<span class="wchip">📅 ${esc(p.dlTxt)}</span>`:''}${p.collab?`<span class="wchip">👥 ${esc(p.collab)}</span>`:''}${p.subs.length?`<br>${p.subs.map(s=>`<span class="small">↳ ${esc(s.t)} · ${ST[s.st]}</span>`).join('<br>')}`:''}</span></div>`).join('')+`<button class="main" data-w="tkimport" style="margin-top:8px">Bring ${pend.length} projects into the harbour ⛵</button>`:'<div class="small">I could not find any rows. Make sure you copied the cells from Excel.</div>'}</div>`:''}`}
function doImport(){const w=W();let np=0,nt=0;pend.forEach(r=>{let p=w.projects.find(x=>x.n.trim().toLowerCase()===r.n.trim().toLowerCase());if(!p){p={id:uid(),n:r.n,typ:/public|paper|manuscript/i.test(r.n)?'Publication':/curat|data/i.test(r.n)?'Data curation':'Other',notes:''};w.projects.push(p);np++}
  ['st','dep','collab','mile','dl','dlTxt','eff','effN','rank'].forEach(k=>{if(r[k]!==''&&r[k]!==undefined)p[k]=r[k]});if(r.notes)p.notes=p.notes&&!p.notes.includes(r.notes)?p.notes+'\n'+r.notes:r.notes;if(p.st==='done'&&!p.doneAt)p.doneAt=today();depSync(p);
  r.subs.forEach(s=>{let t=w.tasks.find(x=>x.p===p.id&&x.t.trim().toLowerCase()===s.t.trim().toLowerCase());if(!t){t={id:uid(),t:s.t,p:p.id,pri:2,st:'todo',created:today()};w.tasks.push(t);nt++}t.st=s.st;if(s.st==='done'&&!t.doneAt)t.doneAt=today();if(s.dl)t.dl=s.dl;if(s.notes)t.notes=s.notes;if(s.wait)t.wait=s.wait})});
 pend=null;LC.save();I.paint();I.openP('office','tracker');LC.toast(`Imported ✨ ${np} new boats, ${nt} new sub-items. Everything else was updated.`)}
function trackerCSV(){const w=W();const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';const rows=[['#','Project','Status','Depends on','Collaborator','Next milestone and Notes','Target date','This week (est. % effort)','Next week','Priority (1..n)','Notes']];let i=0;
 w.projects.filter(p=>p.st!=='done').sort((a,b)=>(+a.rank||999)-(+b.rank||999)).forEach(p=>{rows.push([++i,p.n,PST[p.st],p.dep,p.collab,p.mile,p.dl||p.dlTxt,p.eff!==''&&p.eff!=null?p.eff+'%':'',p.effN!==''&&p.effN!=null?p.effN+'%':'',p.rank,p.notes]);w.tasks.filter(t=>t.p===p.id&&t.st!=='done').forEach(t=>rows.push(['',t.t,ST[t.st],t.wait,'',t.notes,t.dl,'','','','']))});
 dl(rows.map(r=>r.map(q).join(',')).join('\n'),'work-tracker-'+today()+'.csv')}
function dl(txt,fn){const blob=new Blob(['﻿'+txt],{type:'text/csv'});const A=document.createElement('a');A.href=URL.createObjectURL(blob);A.download=fn;document.body.appendChild(A);A.click();setTimeout(()=>{URL.revokeObjectURL(A.href);A.remove()},1500)}

// ---------- BOARD ----------
let bdP='';
function boardHTML(){const w=W();const cols=['todo','doing','waiting','hold','done'];const order=cols;const ts=w.tasks.filter(t=>(!bdP||t.p===bdP)&&(t.st!=='done'||(t.doneAt||'')>=LC.dayOff(-6)));
 return `<div class="row" style="margin-bottom:8px"><span class="small">Show</span><select id="bdP" style="max-width:260px"><option value="">All projects</option>${live().map(p=>`<option value="${p.id}" ${bdP===p.id?'selected':''}>${esc(p.n)}</option>`).join('')}</select><span class="small">Move cards with ◀ ▶. Done shows the last 7 days.</span></div>
 <div class="kb">${cols.map(c=>`<div class="col"><h3>${{todo:'📝',doing:'🛶',waiting:'⏳',hold:'💤',done:'✅'}[c]} ${ST[c]} <span class="small">${ts.filter(t=>t.st===c).length}</span></h3>${ts.filter(t=>t.st===c).sort((a,b)=>a.pri-b.pri).map(t=>{const i=order.indexOf(c);return `<div class="kc">${PRI[t.pri||2][0]} ${esc(t.t)}<div class="small">⛵ ${esc(proj(t.p).n)}${t.dl?` · <span class="${t.dl<today()&&c!=='done'?'late':''}">📅 ${t.dl}</span>`:''}${t.wait&&c==='waiting'?` · 👤 ${esc(t.wait)}`:''}</div><div class="bt">${i>0&&c!=='done'?`<button data-w="bdmv|${t.id}|${order[i-1]}">◀</button>`:''}${i<3?`<button data-w="bdmv|${t.id}|${order[i+1]}">▶</button>`:''}${c!=='done'?`<button data-w="done|${t.id}" title="Done">✓</button><button data-w="pick|${t.id}" title="Top 3">⭐</button><button data-w="edit|${t.id}">✎</button>`:`<button data-w="undo|${t.id}">↺</button>`}</div></div>`}).join('')}</div>`).join('')}</div>`}

// ---------- DEADLINES ----------
function deadlinesHTML(){const w=W();const it=[];w.tasks.filter(t=>t.st!=='done'&&t.dl&&/^\d{4}/.test(t.dl)).forEach(t=>it.push({d:t.dl,h:`${PRI[t.pri||2][0]} ${esc(t.t)} <span class="wchip">⛵ ${esc(proj(t.p).n)}</span>`,go:'edit|'+t.id}));
 live().forEach(p=>{if(p.dl)it.push({d:p.dl,h:`⛵ <b>${esc(p.n)}</b> <span class="wchip">project target</span>${p.mile?` <span class="wchip">🚩 ${esc(p.mile)}</span>`:''}`,go:'proj|'+p.id})});
 it.sort((a,b)=>a.d.localeCompare(b.d));const G=[['Overdue',x=>daysTo(x.d)<0],['This week',x=>daysTo(x.d)>=0&&daysTo(x.d)<=7],['Next 30 days',x=>daysTo(x.d)>7&&daysTo(x.d)<=30],['Later',x=>daysTo(x.d)>30]];
 const rough=live().filter(p=>!p.dl&&p.dlTxt);
 const row=x=>{const n=daysTo(x.d);return `<div class="wt"><span class="tx">${x.h}</span><span class="${n<0?'late':'small'}">${n<0?Math.abs(n)+' days late':n===0?'today':n===1?'tomorrow':'in '+n+' days'} · ${x.d}</span><button data-w="go|${x.go}">Open</button></div>`};
 return (it.length?G.map(([n,f])=>{const L=it.filter(f);return L.length?`<div class="wsec"><h3>${n==='Overdue'?'🔥 ':''}${n}</h3>${L.map(row).join('')}</div>`:''}).join(''):'<div class="wsec">No dates yet. Add target dates in the Tracker or on a task.</div>')+
 (rough.length?`<div class="wsec"><h3>Rough targets</h3>${rough.map(p=>`<div class="wt"><span class="tx">⛵ ${esc(p.n)}</span><span class="small">${esc(p.dlTxt)}</span></div>`).join('')}</div>`:'')}

// ---------- ARCHIVE (searchable) ----------
function archiveList(q){const w=W();q=(q||'').toLowerCase();const m=s=>!q||String(s||'').toLowerCase().includes(q);
 const ps=w.projects.filter(p=>p.st==='done'&&(m(p.n)||m(p.notes)||m(p.collab)));const ts=w.tasks.filter(t=>t.st==='done'&&(m(t.t)||m(t.note)||m(t.notes)||m(proj(t.p).n)||m(t.typ))).sort((a,b)=>(b.doneAt||'').localeCompare(a.doneAt||''));
 return `<div class="wsec"><h3>Archived projects (${ps.length})</h3>${ps.map(p=>`<div class="wt"><span class="tx">⚓ ${esc(p.n)} ${p.doneAt?`<span class="small">finished ${p.doneAt}</span>`:''}<span class="wchip">${w.tasks.filter(t=>t.p===p.id&&t.st==='done').length} tasks</span><span class="wchip">${(w.tasks.filter(t=>t.p===p.id).reduce((a,t)=>a+(t.min||0),0)/60).toFixed(1)} h</span></span><button data-w="go|proj|${p.id}">Open</button></div>`).join('')||'<div class="small">'+(q?'No archived projects match.':'Finished projects dock here when you set their status to Done.')+'</div>'}</div>
 <div class="wsec"><h3>Finished tasks (${ts.length})</h3>${ts.slice(0,150).map(t=>`<div class="wt"><span class="tx"><b>${t.doneAt||''}</b> · ${esc(t.t)}<span class="wchip">${esc(proj(t.p).n)}</span>${t.note?`<br><span class="small">${esc(t.note)}</span>`:''}</span></div>`).join('')||'<div class="small">Nothing found.</div>'}</div>`}
const archiveHTML=()=>`<input id="arcQ" placeholder="🔍 Search everything you've finished: projects, tasks, notes, people…" style="margin-bottom:8px"><div id="arcR">${archiveList('')}</div>`;

// ---------- LOGBOOK extras ----------
let lgP='',lgM='',lgQ='';
function logList(){const w=W();const q=lgQ.toLowerCase();const dn=w.tasks.filter(t=>t.st==='done'&&(!lgP||t.p===lgP)&&(!lgM||(t.doneAt||'').startsWith(lgM))&&(!q||(t.t+' '+(t.note||'')+' '+proj(t.p).n+' '+(t.typ||'')).toLowerCase().includes(q))).sort((a,b)=>(b.doneAt||'').localeCompare(a.doneAt||''));const mins=dn.reduce((a,t)=>a+(t.min||0),0);
 return `<div class="wgrid"><div class="wstat"><b>${dn.length}</b>tasks logged</div><div class="wstat"><b>${(mins/60).toFixed(1)}</b>hours</div><div class="wstat"><b>${dn.length?(dn.reduce((a,t)=>a+(t.diff||0),0)/dn.length).toFixed(1):'–'}</b>avg difficulty</div><div class="wstat"><b>${Object.keys(w.wkend).length}</b>weekend days opened</div></div>
 <div class="wsec"><h3>Entries</h3>${dn.slice(0,250).map(t=>`<div class="wt"><span class="tx"><b>${t.doneAt||''}</b> · ${esc(t.t)}<span class="wchip">${esc(proj(t.p).n)}</span><span class="wchip">${esc(t.typ||'')}</span><span class="wchip">⏱ ${Math.round(t.min||0)}m</span><span class="wchip">difficulty ${t.diff||'–'}</span>${t.note?`<br><span class="small">${esc(t.note)}</span>`:''}</span><button data-w="lgedit|${t.id}" title="Edit time, difficulty or note">✎</button><button data-w="undo|${t.id}" title="Not done after all">↺</button></div>`).join('')||'<div class="small">Nothing here yet. Finish a task and log it, and it lands here forever.</div>'}</div>`}
function logHTML(){const w=W();const months=[...new Set(w.tasks.filter(t=>t.doneAt).map(t=>t.doneAt.slice(0,7)))].sort().reverse();
 return `<div class="row" style="margin-bottom:8px;flex-wrap:wrap"><input id="lgQ" value="${esc(lgQ)}" placeholder="🔍 Search the logbook"><select id="lgP"><option value="">All projects</option>${w.projects.map(p=>`<option value="${p.id}" ${lgP===p.id?'selected':''}>${esc(p.n)}</option>`).join('')}</select><select id="lgM"><option value="">All time</option>${months.map(m=>`<option ${lgM===m?'selected':''} value="${m}">${new Date(m+'-15').toLocaleDateString(undefined,{month:'long',year:'numeric'})}</option>`).join('')}</select></div><div id="lgR">${logList()}</div>`}
function chartsHTML(){const w=W();const dn=w.tasks.filter(t=>t.st==='done');const recent=dn.filter(t=>(t.doneAt||'')>=LC.dayOff(-29));
 const bars=(L,key)=>{const by={};L.forEach(t=>{const k=key(t);by[k]=(by[k]||0)+(t.min||0)});const E=Object.entries(by).sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...E.map(e=>e[1]));return E.map(([k,v])=>`<div class="hbar"><span title="${esc(k)}">${esc(k)}</span><div class="bar"><i style="width:${v/mx*100}%"></i></div><b style="width:56px">${(v/60).toFixed(1)} h</b></div>`).join('')||'<div class="small">No logged time yet.</div>'};
 const wk=[];for(let i=7;i>=0;i--){const a=LC.dayOff(-i*7-6),b=LC.dayOff(-i*7);const L=dn.filter(t=>t.doneAt>=a&&t.doneAt<=b);wk.push({l:b.slice(5).replace('-','/'),n:L.length,h:L.reduce((s,t)=>s+(t.min||0),0)/60})}const mx=Math.max(1,...wk.map(x=>x.h));
 return `<div class="wsec"><h3>Hours per week (last 8 weeks)</h3><div class="wkb">${wk.map(x=>`<div style="height:${x.h/mx*100}%" title="${x.n} tasks"><b>${x.h.toFixed(1)}</b></div>`).join('')}</div><div class="wkl">${wk.map(x=>`<span>${x.l}</span>`).join('')}</div></div>
 <div class="wsec"><h3>Time by project, last 30 days</h3>${bars(recent,t=>proj(t.p).n)}</div>
 <div class="wsec"><h3>Time by kind of work, last 30 days</h3>${bars(recent,t=>t.typ||proj(t.p).typ||'Other')}</div>
 <div class="wsec"><h3>All time, by project</h3>${bars(dn,t=>proj(t.p).n)}</div>`}
function brag(){return `<div class="wsec"><h3>🌟 Brag sheet</h3><p class="small">A ready-to-paste summary of what you did between two dates: projects, finished tasks with your notes, hours, and wins. Perfect for reviews, CVs and job moves.</p><div class="row"><label style="margin:0">From</label><input type="date" id="bgA" value="${LC.dayOff(-182)}"><label style="margin:0">To</label><input type="date" id="bgB" value="${today()}"><button class="main" data-w="brag">Make it ✨</button></div><textarea id="bgT" style="min-height:0;height:0;padding:0;border:0;margin-top:6px"></textarea><button id="bgC" data-w="bragcp" style="display:none;margin-top:6px">📋 Copy</button></div>`}
function bragText(a,b){const w=W();const dn=w.tasks.filter(t=>t.st==='done'&&t.doneAt>=a&&t.doneAt<=b);const by={};dn.forEach(t=>(by[t.p]=by[t.p]||[]).push(t));
 let s=`Work summary, ${a} to ${b}\n${dn.length} tasks finished · ${(dn.reduce((x,t)=>x+(t.min||0),0)/60).toFixed(1)} hours logged\n`;
 Object.entries(by).forEach(([pid,L])=>{const p=proj(pid);s+=`\n${p.n}${p.typ?' ('+p.typ+')':''}${p.collab?' with '+p.collab:''}${p.st==='done'?' · completed '+(p.doneAt||''):''}\n`;L.sort((x,y)=>x.doneAt.localeCompare(y.doneAt)).forEach(t=>{s+=`  • ${t.t}${t.note?': '+t.note:''}\n`})});
 const wn=w.wins.filter(x=>x.d>=a&&x.d<=b);if(wn.length){s+=`\nWins\n`;wn.forEach(x=>s+=`  ★ ${x.t}\n`)}return s}

// ---------- TOMORROW'S TOP 3 (at shutdown) ----------
function pickTomorrow(){const w=W();const pre=(w.next&&w.next.ids)||top3().ids;const L=w.tasks.filter(t=>t.st!=='done').sort((a,b)=>(pre.includes(b.id)-pre.includes(a.id))||a.pri-b.pri||(a.dl||'9').localeCompare(b.dl||'9')).slice(0,12);
 return L.length?`<b style="display:block;margin-top:10px">⭐ Pick tomorrow's top 3 <span class="small">(${new Date(nextWorkday()+'T12:00').toLocaleDateString(undefined,{weekday:'long'})})</span></b>${L.map(t=>`<label style="display:flex;gap:6px;align-items:center;margin:2px 0"><input type="checkbox" class="tmrw" value="${t.id}" ${pre.includes(t.id)?'checked':''} style="width:auto"> ${PRI[t.pri||2][0]} ${esc(t.t)} <span class="wchip">${esc(proj(t.p).n)}</span></label>`).join('')}`:''}
function saveTomorrow(){const ids=[...document.querySelectorAll('.tmrw:checked')].map(x=>x.value).slice(0,3);if(ids.length)W().next={for:nextWorkday(),ids}}
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('tmrw')){const c=document.querySelectorAll('.tmrw:checked');if(c.length>3){e.target.checked=false;LC.toast('Three is plenty for one day 🌙')}}});

// ---------- WORK HABITS (tide pools) ----------
const wdays=n=>{const r=[];const d=new Date();while(r.length<n){if(d.getDay()!==0&&d.getDay()!==6)r.unshift(iso(d));d.setDate(d.getDate()-1)}return r};
const hstreak=h=>{let n=0;const L=wdays(200).reverse();for(let i=0;i<L.length;i++){if(h.log[L[i]])n++;else if(i===0)continue;else break}return n};
function habitsHTML(){const w=W();w.habits=w.habits||[];const D10=wdays(10);
 return `<div class="wsec"><div class="small">Small work rituals. Each one you tick today makes a tide pool sparkle. Weekends never break a streak.</div><div class="row" style="margin-top:6px"><input id="hbT" placeholder="e.g. Clear inbox to zero, Stretch at lunch, Write tomorrow's plan"><button class="main" data-w="hbadd">Add</button></div></div>
 ${w.habits.map(h=>`<div class="wt"><span class="tx">${h.log[today()]?'✨':'🫧'} <b>${esc(h.t)}</b> <span class="wchip">🔥 ${hstreak(h)} days</span><br>${D10.map(d=>`<span class="hd ${h.log[d]?'on':''}" title="${d}"></span>`).join('')}</span><button class="${h.log[today()]?'':'main'}" data-w="hbtg|${h.id}">${h.log[today()]?'↺':'Done today'}</button><button data-w="hbdel|${h.id}">✕</button></div>`).join('')||'<div class="small">No work habits yet.</div>'}`}
function poolDots(){const w=W();const n=(w.habits||[]).filter(h=>h.log[today()]).length;let s='';for(let i=0;i<Math.min(n*3,12);i++){const x=260+((i*37)%90),y=760+((i*13)%26);s+=`<circle cx="${x}" cy="${y}" r="3" fill="#fff" filter="url(#glow)" opacity=".9"/>`}return s}

// ---------- CHART ROOM: star map of your work ----------
let SM=null,smFin=false;
function starHTML(){return `<label style="display:flex;gap:6px;align-items:center;margin:0 0 6px"><input type="checkbox" id="smF" ${smFin?'checked':''} style="width:auto"> ✨ Show finished tasks as soft gold stars</label><div class="small" style="margin-bottom:6px">Your work as constellations: big stars are projects, small ones open tasks, 🌕 people, 📚 references and 🏮 ideas. Lines show what's connected. Click a star to open it.</div><canvas id="starC"></canvas>`}
function buildStars(){const w=W();const N=[],E=[];const add=(o)=>{N.push(Object.assign({x:Math.random()*2-1,y:Math.random()*2-1,vx:0,vy:0},o));return N.length-1};
 const PC=['#b9a6e8','#e9b949','#9cc7c0','#e6a39a','#a9c0e8','#c7b38f'];const pidx={};
 live().forEach((p,i)=>{pidx[p.id]=add({k:'p',l:p.n,r:9+progOf(p)*5,c:PC[i%6],go:'proj|'+p.id})});
 w.tasks.filter(t=>t.st!=='done'&&pidx[t.p]!==undefined).forEach(t=>{const j=add({k:'t',l:t.t,r:3,c:'#fff7dc',go:'edit|'+t.id});E.push([pidx[t.p],j])});if(smFin)w.tasks.filter(t=>t.st==='done'&&pidx[t.p]!==undefined).forEach(t=>{const j=add({k:'d',l:t.t,r:3,c:'rgba(240,200,110,.8)',go:null});E.push([pidx[t.p],j,0,1])});
 const people={};const pp=(n,pi)=>{n=n.trim();if(!n)return;const k=n.toLowerCase();if(people[k]===undefined)people[k]=add({k:'h',l:n,r:5,c:'#ffd98a'});E.push([pi,people[k]])};
 live().forEach(p=>{(p.collab||'').split(/[,;&\/]| and /).forEach(n=>pp(n,pidx[p.id]));if(p.dep){const o=w.projects.find(q=>q.id!==p.id&&q.n.toLowerCase()===p.dep.trim().toLowerCase());if(o&&pidx[o.id]!==undefined)E.push([pidx[p.id],pidx[o.id],1])}});
 w.refs.filter(r=>r.p&&pidx[r.p]!==undefined).forEach(r=>{const j=add({k:'r',l:r.ti,r:3.5,c:'#a9d3c9'});E.push([pidx[r.p],j])});
 w.ideas.forEach(x=>add({k:'i',l:x.t,r:4,c:'#ffb36b',go:null}));
 for(let it=0;it<320;it++){for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+1e-4;const f=.0016/d2;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}
  E.forEach(([i,j])=>{const a=N[i],b=N[j];const dx=b.x-a.x,dy=b.y-a.y;const k=.012;a.vx+=dx*k;a.vy+=dy*k;b.vx-=dx*k;b.vy-=dy*k});
  N.forEach(n=>{n.vx-=n.x*.004;n.vy-=n.y*.004;n.x+=n.vx;n.y+=n.vy;n.vx*=.82;n.vy*=.82})}
 return {N,E}}
function drawStars(){const c=$('starC');if(!c){SM=null;return}if(!SM||SM.c!==c){SM=Object.assign(buildStars(),{c,t0:performance.now()});c.onclick=ev=>{const r=c.getBoundingClientRect();const mx=ev.clientX-r.left,my=ev.clientY-r.top;let best=null,bd=400;SM.N.forEach(n=>{const d=(n.sx-mx)**2+(n.sy-my)**2;if(d<bd){bd=d;best=n}});if(best&&best.go)I.openP(best.go);else if(best&&best.k==='i')I.openP('ideas');else if(best&&best.k==='h')I.openP('office','people');else if(best&&best.k==='r')I.openP('library','refs')}}
 const dpr=Math.min(2,devicePixelRatio||1),W2=c.clientWidth,H=c.clientHeight;if(c.width!==W2*dpr){c.width=W2*dpr;c.height=H*dpr}const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W2,H);
 const t=(performance.now()-SM.t0)/1000;for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${.15+.25*Math.abs(Math.sin(t*.6+i))})`;g.fillRect((i*137)%W2,(i*71)%H,1.4,1.4)}
 const xs=SM.N.map(n=>n.x),ys=SM.N.map(n=>n.y);const mnx=Math.min(...xs,-.1),mxx=Math.max(...xs,.1),mny=Math.min(...ys,-.1),mxy=Math.max(...ys,.1);const pad=110;
 SM.N.forEach(n=>{n.sx=pad+(n.x-mnx)/(mxx-mnx)*(W2-pad*2);n.sy=pad*.7+(n.y-mny)/(mxy-mny)*(H-pad*1.4)});
 SM.E.forEach(([i,j,dep,fin])=>{const a=SM.N[i],b=SM.N[j];g.strokeStyle=dep?'rgba(230,163,154,.8)':fin?'rgba(233,196,106,.16)':'rgba(220,210,255,.28)';g.setLineDash(dep?[6,5]:[]);g.lineWidth=dep?2:1;g.beginPath();g.moveTo(a.sx,a.sy);g.lineTo(b.sx,b.sy);g.stroke()});g.setLineDash([]);
 SM.N.forEach((n,i)=>{const tw=1+.15*Math.sin(t*2+i);const gr=g.createRadialGradient(n.sx,n.sy,0,n.sx,n.sy,n.r*3*tw);gr.addColorStop(0,n.c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(n.sx,n.sy,n.r*3*tw,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(n.sx,n.sy,n.r*.55,0,7);g.fill();
  if(n.k!=='d'&&(n.k==='p'||n.k==='h'||SM.N.length<40)){g.font=(n.k==='p'?'600 15px':'12px')+' system-ui,sans-serif';g.fillStyle=n.k==='p'?'#fff7dc':'rgba(235,230,255,.8)';g.textAlign='center';g.fillText((n.k==='h'?'🌕 ':n.k==='r'?'📚 ':n.k==='i'?'🏮 ':'')+n.l.slice(0,28),n.sx,n.sy-n.r*1.6-4)}});
 if(!SM.N.length){g.fillStyle='#fff7dc';g.font='16px system-ui';g.textAlign='center';g.fillText('Add a project and its stars will appear ✨',W2/2,H/2)}
 requestAnimationFrame(()=>{if(I.place==='chart')drawStars();else SM=null})}


// ---------- add time by hand ----------
function timeHTML(id){const w=W();const t=w.tasks.find(x=>x.id===id);if(!t)return['⏱ Add time','<div class="small">That task is gone.</div>'];
 return ['⏱ Add time by hand',`<div class="wsec"><b>${esc(t.t)}</b> <span class="wchip">${esc(proj(t.p).n)}</span><div class="small">Already logged: ${Math.round(t.min||0)} min</div>
 <div class="row" style="margin-top:6px"><div style="flex:1"><label>Minutes</label><input type="number" id="tmM" value="30" min="1"></div><div style="flex:1"><label>Day</label><input type="date" id="tmD" value="${today()}"></div></div>
 <label>What was it? (optional)</label><input id="tmN" placeholder="e.g. Meeting with Lee about the methods"><div class="small" style="margin-top:4px">🔒 Keep it general, no confidential details.</div>
 <div class="row" style="margin-top:8px"><button class="main" data-w="tmsave|${t.id}">Add time ✨</button><button data-w="tmback">Cancel</button></div></div>
 ${(w.timeLog||[]).filter(x=>x.task===id).slice(0,10).map(x=>`<div class="small">${x.d} · +${x.min} min${x.note?' · '+esc(x.note):''}</div>`).join('')}`]}
// ---------- monthly / yearly summary ----------
let smP='';
function summaryHTML(){const w=W();const months=[...new Set([...w.tasks.filter(t=>t.doneAt).map(t=>t.doneAt.slice(0,7)),...(w.timeLog||[]).map(x=>x.d.slice(0,7)),today().slice(0,7)])].sort().reverse();const years=[...new Set(months.map(m=>m.slice(0,4)))];
 if(!smP)smP=today().slice(0,7);const isY=smP.length===4;const inP=d=>d&&d.startsWith(smP);const lab=isY?smP:new Date(smP+'-15').toLocaleDateString(undefined,{month:'long',year:'numeric'});
 const dn=w.tasks.filter(t=>t.st==='done'&&inP(t.doneAt));const mins=dn.reduce((a,t)=>a+(t.min||0),0);const hand=(w.timeLog||[]).filter(x=>inP(x.d)).reduce((a,x)=>a+x.min,0);const dids=new Set(dn.map(t=>t.id));const tot=mins+(w.timeLog||[]).filter(x=>inP(x.d)&&!dids.has(x.task)).reduce((a,x)=>a+x.min,0);const wn=w.wins.filter(x=>inP(x.d));const wk=Object.keys(w.wkend).filter(inP).length;
 const by=(f)=>{const o={};dn.forEach(t=>{const k=f(t);o[k]=o[k]||{n:0,m:0};o[k].n++;o[k].m+=t.min||0});return Object.entries(o).sort((a,b)=>b[1].m-a[1].m)};const mx=Math.max(1,...by(t=>proj(t.p).n).map(e=>e[1].m));
 const bars=L=>L.map(([k,v])=>`<div class="hbar"><span title="${esc(k)}">${esc(k)}</span><div class="bar"><i style="width:${v.m/mx*100}%"></i></div><b style="width:120px">${v.n} · ${(v.m/60).toFixed(1)} h</b></div>`).join('')||'<div class="small">Nothing finished in this period yet.</div>';
 const top=by(t=>proj(t.p).n)[0];const hard=dn.filter(t=>(t.diff||0)>=4).length;
 return `<div class="row" style="margin-bottom:8px"><span class="small">Show</span><select id="smP" style="max-width:260px">${years.map(y=>`<option value="${y}" ${smP===y?'selected':''}>📅 All of ${y}</option>`).join('')}${months.map(m=>`<option value="${m}" ${smP===m?'selected':''}>${new Date(m+'-15').toLocaleDateString(undefined,{month:'long',year:'numeric'})}</option>`).join('')}</select></div>
 <div class="wsec"><h3>${lab}</h3><div class="wgrid"><div class="wstat"><b>${dn.length}</b>tasks finished</div><div class="wstat"><b>${(tot/60).toFixed(1)}</b>hours logged</div><div class="wstat"><b>${wn.length}</b>wins</div><div class="wstat"><b>${hard}</b>tough tasks (4–5)</div></div>
 <p style="margin:8px 0 0">${dn.length?`In ${lab} you finished <b>${dn.length}</b> task${dn.length===1?'':'s'} and logged <b>${(tot/60).toFixed(1)} hours</b>${top?`, with most time on <b>${esc(top[0])}</b>`:''}.${hand?` ${(hand/60).toFixed(1)} h of that was added by hand.`:''}${wk?` You opened the harbour on ${wk} weekend day${wk===1?'':'s'}.`:''}`:'A quiet stretch so far. That\'s okay.'}</p></div>
 <div class="wsec"><h3>By project</h3>${bars(by(t=>proj(t.p).n))}</div><div class="wsec"><h3>By kind of work</h3>${bars(by(t=>t.typ||'Other'))}</div>
 ${wn.length?`<div class="wsec"><h3>🌟 Wins</h3>${wn.map(x=>`<div class="small">${x.d} · ${esc(x.t)}</div>`).join('')}</div>`:''}`}
// ---------- your own task types ----------
function typesHTML(){const L=I.TY();return `<div class="wsec"><h3>Task types</h3><div class="small">Used when you log a task. Add your own, or remove ones you don't use.</div><div style="margin:6px 0">${L.map(t=>`<span class="wchip" style="font-size:15px;padding:3px 10px;margin:3px">${esc(t)} <a href="#" data-w="tydel|${encodeURIComponent(t)}" style="text-decoration:none;color:#b04a42">✕</a></span>`).join('')}</div><div class="row"><input id="tyN" placeholder="New type, e.g. Data QC"><button class="main" data-w="tyadd">Add type</button></div></div>`}
// ---------- MORNING SCREEN ----------
function morningHTML(){const w=W();const T=top3();const ts=T.ids.map(id=>w.tasks.find(t=>t.id===id)).filter(Boolean);const lastNote=Object.entries(w.shut).filter(([d,s])=>d<today()&&s.note).sort((a,b)=>b[0].localeCompare(a[0]))[0];
 const sugg=w.tasks.filter(t=>t.st!=='done'&&!T.ids.includes(t.id)).sort((a,b)=>a.pri-b.pri||(a.dl||'9').localeCompare(b.dl||'9')).slice(0,5);
 const soon=[...w.tasks.filter(t=>t.st!=='done'&&t.dl&&daysTo(t.dl)<=7).map(t=>({d:t.dl,n:t.t})),...live().filter(p=>p.dl&&daysTo(p.dl)<=7).map(p=>({d:p.dl,n:'⛵ '+p.n}))].sort((a,b)=>a.d.localeCompare(b.d));
 const wait=w.waiting.filter(x=>!x.done&&Math.round((Date.now()-new Date(x.since))/864e5)>=7);const eff=effSum('eff');const h=new Date().getHours();
 return `<div class="card"><h2>${h<12?'Good morning':h<17?'Good afternoon':'Good evening'} ☀️</h2><div class="small">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} · the harbour is waking up</div>
 ${lastNote?`<div class="wsec" style="margin-top:10px"><b>📝 Your note from ${lastNote[0]===LC.dayOff(-1)?'yesterday':lastNote[0]}</b><div>${esc(lastNote[1].note)}</div></div>`:''}
 <div class="wsec" style="margin-top:10px"><b>⭐ Today's top 3</b>${ts.length?ts.map(t=>`<div class="wt"><span class="tx">${PRI[t.pri||2][0]} ${esc(t.t)} <span class="wchip">${esc(proj(t.p).n)}</span></span><button data-w="mun|${t.id}">–</button></div>`).join(''):'<div class="small">Nothing picked yet.</div>'}
 ${ts.length<3&&sugg.length?`<div class="small" style="margin-top:6px">Most urgent first:</div>${sugg.map(t=>`<div class="wt"><span class="tx">${PRI[t.pri||2][0]} ${esc(t.t)} <span class="wchip">${esc(proj(t.p).n)}</span>${t.dl?`<span class="wchip">📅 ${t.dl}</span>`:''}</span><button data-w="mpick|${t.id}">＋</button></div>`).join('')}`:''}</div>
 ${soon.length?`<div class="wsec"><b>📅 Coming up this week</b>${soon.map(x=>`<div class="small ${x.d<today()?'late':''}">${x.d<today()?'late · ':''}${x.d.slice(5).replace('-','/')} · ${esc(x.n)}</div>`).join('')}</div>`:''}
 ${wait.length?`<div class="wsec"><b>⏳ Waiting a week or more</b>${wait.map(x=>`<div class="small">${esc(x.w)} · 👤 ${esc(x.who||'?')}</div>`).join('')}<div class="small">Maybe a gentle nudge today?</div></div>`:''}
 ${eff?`<div class="wsec"><b>⛵ This week's plan: ${eff}% effort</b>${eff>100?' <span class="late">(over 100%)</span>':''}</div>`:''}
 <div class="row" style="justify-content:center;margin-top:8px"><button class="main" data-w="mgo">Start the day ⛵</button></div></div>`}
function morning(){const w=W();let o=$('wMorning');if(!o){o=document.createElement('div');o.id='wMorning';I.el.appendChild(o)}o.innerHTML=morningHTML()}

// ---------- GUIDE ----------
const GS=[[null,'Welcome to Lighthouse Cove ⚓','This is your calm work harbour. Everything here is about work, and it stays private. Here is a quick tour. You can open it again with ❔ Guide.'],
 [[41,48],"Harbourmaster's office",'Your desk. The 📋 Tracker is your Excel sheet: projects, status, depends on, collaborators, milestones, target dates, weekly effort and priority. You can paste your sheet straight in. Also here: tasks, a board, deadlines, ⏳ waiting on others, people and meeting prep, and the archive.'],
 [[50,72],'Boats are projects','Each project is a boat with its name, progress and 🚩 next milestone. When a project is done, its boat sails off into the sunset.'],
 [[3,6],"Today's top 3",'Only what you choose goes in your top 3. Tick ⭐ Today when you add a task, or click + on a suggestion.'],
 [[66,4],'📖 Log','The Log button opens your logbook from the side. When you finish a task you log the time, how hard it was and a line about it. It keeps a lasting record with charts, search, a notes pad and a brag sheet.'],
 [[86,40],'The lighthouse','🕯️ Focus timer (25/5) and 🌙 shutdown. At shutdown you leave a note for tomorrow and pick tomorrow\'s top 3.'],
 [[22,88],'Beach basket','One basket for stray thoughts, ideas and worries, your wins, and small work habits.'],
 [[67,52],'Lantern room, chart room and reference shed','The lantern room grows ideas. The chart room shows all your work as a star map. The reference shed holds papers and things to learn.'],
 [[12,22],'Every day','Quick add in the Today card drops a task into any project (tick ⭐ Today to put it straight in your top 3). ☀️ Morning shows your day, 🌙 Calm stills the scene, and 🌸 Back to Wildbloom takes you home. Weekends are closed unless you open them.']];
function guide(i){const w=W();let o=$('wGuide');if(i==null||i>=GS.length){if(o)o.remove();w.guided=1;LC.save();return}if(!o){o=document.createElement('div');o.id='wGuide';I.el.appendChild(o)}const [at,h,t]=GS[i];
 o.innerHTML=`${at?`<div class="ring" style="left:${at[0]}%;top:${at[1]}%"></div>`:''}<div class="card"><h2>${h}</h2><div>${t}</div><div class="row" style="margin-top:10px;justify-content:space-between"><span class="small">${i+1} / ${GS.length}</span><span class="row" style="gap:6px">${i?`<button data-w="gd|${i-1}">Back</button>`:''}<button data-w="gd|99">Skip</button><button class="main" data-w="gd|${i+1}">${i===GS.length-1?'Done ✨':'Next'}</button></span></div></div>`}

// ---------- open hook ----------
function onOpen(){roll();const w=W();I.el.classList.toggle('calm',!!w.calm);$('wCalm').textContent=w.calm?'🌊 Lively':'🌙 Calm';if(!w.guided){guide(0);return}
 const g=new Date().getDay();if(w.morn!==today()&&!I.isWeekend()){morning();return}
 if(g===5&&new Date().getHours()>=14&&!(w.reviews[0]&&w.reviews[0].d>=LC.dayOff(-4)))LC.toast('It\'s Friday afternoon 🌅 The logbook has a weekly review when you\'re ready.')}
$('wMorn').onclick=()=>morning();
$('wCalm').onclick=()=>{const w=W();w.calm=!w.calm;LC.save();I.el.classList.toggle('calm',w.calm);$('wCalm').textContent=w.calm?'🌊 Lively':'🌙 Calm';LC.toast(w.calm?'Calm: the cove is still now.':'The waves are back.')};

// ---------- actions ----------
const act={
 tknew(){const w=W();const mx=Math.max(0,...w.projects.map(p=>+p.rank||0));const p={id:uid(),n:'New project',typ:'Other',st:'notstarted',rank:mx+1,notes:'',eff:'',effN:''};w.projects.push(p);save();rerender();setTimeout(()=>{const q=document.querySelector(`[data-tk="${p.id}|n"]`);if(q){q.focus();q.select()}},50)},
 tkpaste(){pend=null;I.openP('paste|x')},
 tkparse(){pend=parsePaste($('pxT').value)||[];const keep=$('pxT').value;I.panel('paste|x');$('pxT').value=keep},
 tkimport(){doImport()},tkback(){I.openP('office','tracker')},tkcsv(){trackerCSV()},
 bdmv(x,y){const t=W().tasks.find(q=>q.id===x);if(!t)return;t.st=y;if(y==='waiting'&&!t.wait){LC.toast('Tip: ✎ to add who you are waiting on')}save();rerender()},
 lgedit(x){I.openP('fin|'+x);WORKX.ret=['log','log']},
 brag(){const t=$('bgT');t.style.cssText='min-height:260px;margin-top:6px;font-size:19px';t.value=bragText($('bgA').value,$('bgB').value);$('bgC').style.display=''},
 bragcp(){const v=$('bgT').value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>LC.toast('Copied 📋'),()=>{$('bgT').select();LC.toast('Select all and copy it')})},
 hbadd(){const t=$('hbT').value.trim();if(!t)return;const w=W();w.habits=w.habits||[];w.habits.push({id:uid(),t,log:{}});save();rerender()},
 hbtg(x){const h=W().habits.find(q=>q.id===x);if(h.log[today()])delete h.log[today()];else{h.log[today()]=1;LC.toast('A tide pool sparkles ✨')}save();rerender()},
 hbdel(x){const w=W();w.habits=w.habits.filter(q=>q.id!==x);save();rerender()},
 mpick(x){const T=top3();if(T.ids.length<3&&!T.ids.includes(x))T.ids.push(x);LC.save();I.paint();morning()},
 mun(x){const T=top3();T.ids=T.ids.filter(i=>i!==x);LC.save();I.paint();morning()},
 mgo(){W().morn=today();LC.save();const o=$('wMorning');if(o)o.remove();LC.toast('Have a good day at the harbour ⛵')},
 gd(x){guide(+x)},
 tadd(x){const pl=I.place,tb=I.tab;WORKX.ret=pl?(pl.includes('|')?[pl,null]:[pl,tb]):null;I.openP('time|'+x)},
 tmsave(x){const w=W();const t=w.tasks.find(q=>q.id===x);const m=Math.max(0,+$('tmM').value||0);if(!t||!m)return;t.min=(t.min||0)+m;w.timeLog=w.timeLog||[];w.timeLog.unshift({id:uid(),task:x,d:$('tmD').value||today(),min:m,note:$('tmN').value.trim()});LC.save();LC.toast('+'+m+' min added ⏱');act.tmback()},
 tmback(){const r=WORKX.ret;WORKX.ret=null;if(r)I.openP(r[0],r[1]);else I.closeP();I.paint()},
 tyadd(){const v=$('tyN').value.trim();if(!v)return;const L=I.TY();if(!L.includes(v))L.push(v);LC.save();rerender()},
 tydel(x,y,b,e){if(e)e.preventDefault();const v=decodeURIComponent(x);const w=W();w.types=I.TY().filter(t=>t!==v);if(!w.types.length)w.types=['Other'];LC.save();rerender()}};
const chg=[t=>{const w=W();const d=t.dataset;if(!d)return;
 if(d.tk){const [id,f]=d.tk.split('|');const p=w.projects.find(q=>q.id===id);if(!p)return;let v=t.value.trim();
  if(f==='dlx'){p.dl=pDate(v);p.dlTxt=p.dl?'':v}else if(f==='eff'||f==='effN'||f==='rank')p[f]=v===''?'':+v;else if(f==='n'){if(v)p.n=v}else p[f]=v;
  if(f==='st'){if(v==='done'&&!p.doneAt){p.doneAt=today();LC.toast(p.n+' is done! Its boat sails out to sea ⛵🌅')}else if(v!=='done')delete p.doneAt}
  if(f==='dep')depSync(p);save();const e=$('tkEff');if(e)e.innerHTML=effBars();if(f==='st'&&v==='done')rerender();return}
 const T=id=>w.tasks.find(q=>q.id===id);
 if(d.tks){const k=T(d.tks);if(t.value==='done'){t.value=k.st;WORKX.ret=['office','tracker'];I.openP('fin|'+k.id);return}k.st=t.value;if(k.st==='waiting'&&k.wait&&!w.waiting.some(q=>q.task===k.id&&!q.done))w.waiting.unshift({id:uid(),w:k.t,who:k.wait,p:k.p,since:today(),task:k.id});save();return}
 if(d.tkt){const k=T(d.tkt);if(t.value.trim())k.t=t.value.trim();save();return}
 if(d.tkd){const k=T(d.tkd);k.dl=pDate(t.value)||'';if(t.value&&!k.dl)LC.toast('I could not read that date. Try 12/20/2026.');t.value=k.dl;save();return}
 if(d.tkn){T(d.tkn).notes=t.value;save();return}
 if(d.tkw){T(d.tkw).wait=t.value.trim();save();return}
 if(t.id==='bdP'){bdP=t.value;rerender()}
 if(t.id==='smP'){smP=t.value;rerender()}
 if(t.id==='smF'){smFin=t.checked;SM=null;rerender()}
 if(t.id==='lgP'){lgP=t.value;$('lgR').innerHTML=logList()}
 if(t.id==='lgM'){lgM=t.value;$('lgR').innerHTML=logList()}}];
const inp=[t=>{if(t.id==='rfQ'){const q=t.value.toLowerCase();document.querySelectorAll('[data-rq]').forEach(r=>r.style.display=r.dataset.rq.includes(q)?'':'none')}if(t.id==='arcQ')$('arcR').innerHTML=archiveList(t.value);if(t.id==='lgQ'){lgQ=t.value;$('lgR').innerHTML=logList()}}];
// Enter in "+ add a sub-item"
I.el.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t.dataset&&t.dataset.tknew){const v=t.value.trim();if(!v)return;W().tasks.push({id:uid(),t:v,p:t.dataset.tknew,pri:2,st:'todo',created:today()});save();rerender();setTimeout(()=>{const q=document.querySelector(`[data-tknew="${t.dataset.tknew}"]`);if(q)q.focus()},30)}});
const tabs={'office|tracker':trackerHTML,'office|board':boardHTML,'office|deadlines':deadlinesHTML,'office|archive':archiveHTML,'log|log':logHTML,'log|charts':chartsHTML,'log|summary':summaryHTML,'pools|habits':habitsHTML,'basket|habits':habitsHTML,'chart|stars':()=>{setTimeout(drawStars,30);return starHTML()}};
const single={paste:()=>['📋 Paste from Excel',pasteHTML()],time:timeHTML};
window.WORKX={typesHTML,tabs,single,act,chg,inp,depSync,pickTomorrow,saveTomorrow,onOpen,guide,brag,poolDots,morning,ret:null,parsePaste};
roll();
})();
