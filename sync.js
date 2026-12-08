// Private saving to GitHub. Your data goes ONLY to a private repository you own (e.g. little-corner-data),
// using a key (fine-grained token) that you create and that stays in this browser. The website code never
// contains your data. The browser keeps a copy too, so the site still works offline.
(()=>{const LC=window.LC;if(!LC)return;const KEY='littlecorner.v1',GK='littlecorner.gh',PATH='data/littlecorner.json',PPATH='data/photos.json';
let cfg=null;try{cfg=JSON.parse(localStorage.getItem(GK)||'null')}catch(e){}
const keep=()=>{try{if(cfg)localStorage.setItem(GK,JSON.stringify(cfg));else localStorage.removeItem(GK)}catch(e){}};
let state='idle',msg='',timer=null,busy=false,again=false,found=null,ready=false,reloading=false;
const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(o)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const H=(raw)=>({Authorization:'Bearer '+cfg.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const url=p=>`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${p}`;
async function getFile(p){const r=await fetch(url(p)+'?t='+Date.now(),{headers:H()});if(r.status===404)return null;if(!r.ok)throw new Error('GitHub said '+r.status);const j=await r.json();let txt=j.content?unb64(j.content):'';if(!txt&&j.size){const r2=await fetch(url(p)+'?t='+Date.now(),{headers:H(true)});txt=await r2.text()}return {sha:j.sha,txt}}
async function putFile(p,txt,sha,m){const r=await fetch(url(p),{method:'PUT',headers:Object.assign({'Content-Type':'application/json'},H()),body:JSON.stringify({message:m,content:b64(txt),sha:sha||undefined})});if(r.status===409||r.status===422)return {conflict:true};if(!r.ok)throw new Error('GitHub said '+r.status);const j=await r.json();return {sha:j.content.sha}}
function setState(s,m){state=s;msg=m||'';const c=document.getElementById('syncState');if(c)c.innerHTML=stateHTML()}
const stateHTML=()=>({idle:'☁️ Ready',saving:'☁️ Saving…',saved:'☁️ Saved to your private repo'+(cfg&&cfg.last?' · '+new Date(cfg.last).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):''),error:'⚠️ '+msg,offline:'📴 Offline, saved in this browser. Will send when back online.'}[state]||'');
function adopt(txt){reloading=true;clearTimeout(timer);const x=JSON.parse(txt);if(cfg){cfg.base=x.savedAt||0;keep()}localStorage.setItem(KEY,JSON.stringify(x));sessionStorage.setItem('lc.adopted',String(x.savedAt||1))}
async function pullPhotos(){try{const f=await getFile(PPATH);if(f&&f.txt){cfg.psha=f.sha;const ph=JSON.parse(f.txt);cfg.pkeys=Object.keys(ph).sort().join('|');keep();await LC.putPhotos(ph)}}catch(e){}}
// push local data (debounced)
async function push(){if(!cfg||!cfg.token)return;if(reloading)return;if(!ready){queue();return}if(found||cfg.pending)return;if(busy){again=true;return}if(!navigator.onLine){setState('offline');return}busy=true;setState('saving');
 try{const txt=JSON.stringify(LC.D);let r=await putFile(PATH,txt,cfg.sha,'Save '+new Date().toISOString());
  if(r.conflict){const f=await getFile(PATH);const rem=f&&f.txt?JSON.parse(f.txt):null;
   if(rem&&(rem.savedAt||0)>(cfg.base||0)){adopt(f.txt);LC.toast('Newer data from your other device ☁️ Loading it…');setTimeout(()=>location.reload(),1200);busy=false;return}
   r=await putFile(PATH,txt,f&&f.sha,'Save '+new Date().toISOString())}
  if(r.sha){cfg.sha=r.sha;cfg.last=Date.now();cfg.base=LC.D.savedAt||0;keep()}
  const ph=await LC.allPhotos();const keys=Object.keys(ph).sort().join('|');if(keys!==(cfg.pkeys||'')){let p=await putFile(PPATH,JSON.stringify(ph),cfg.psha,'Photos '+new Date().toISOString());if(p.conflict){const f=await getFile(PPATH);p=await putFile(PPATH,JSON.stringify(ph),f&&f.sha,'Photos')}if(p.sha){cfg.psha=p.sha;cfg.pkeys=keys;keep()}}
  setState('saved')}catch(e){setState('error',String(e.message||e)+'. Your data is still safe in this browser.')}
 busy=false;if(again){again=false;queue()}}
function queue(){if(!cfg||!cfg.token||reloading)return;clearTimeout(timer);timer=setTimeout(push,4000)}
// check for newer data (on open, and when you come back to the tab)
async function check(first){if(!cfg||!cfg.token||!navigator.onLine){ready=true;return}try{const f=await getFile(PATH);ready=true;if(!f){queue();return}cfg.sha=f.sha;keep();const rem=JSON.parse(f.txt);if(cfg.pending){found={rem,txt:f.txt};LC.render();return}
 if((rem.savedAt||0)>(cfg.base||0)&&(rem.savedAt||0)!==(LC.D.savedAt||0)){if(sessionStorage.getItem('lc.adopted')===String(rem.savedAt)){cfg.base=rem.savedAt;keep();setState('saved');return}adopt(f.txt);await pullPhotos();LC.toast(first?'Loaded your data from GitHub ☁️':'Newer data from your other device ☁️ Loading it…');setTimeout(()=>location.reload(),900)}
 else if((LC.D.savedAt||0)>(cfg.base||0))queue();else setState('saved')}catch(e){ready=true;setState('error',String(e.message||e))}}
// connect / disconnect
async function connect(owner,repo,token){cfg={owner:owner.trim(),repo:(repo||'little-corner-data').trim(),token:token.trim()};setState('saving');
 try{const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`,{headers:H()});
  if(r.status===401){cfg=null;setState('error','That key did not work. Check you copied all of it.');LC.render();return}
  if(r.status===404){cfg=null;setState('error','I could not find that repo with this key. Check the name, and that the key has access to it.');LC.render();return}
  const j=await r.json();if(!j.private){cfg=null;setState('error','That repo is PUBLIC. Your data must only go to a private repo.');LC.render();return}
  keep();const f=await getFile(PATH);
  ready=true;if(f&&f.txt){const rem=JSON.parse(f.txt);cfg.sha=f.sha;keep();found={rem,txt:f.txt};cfg.pending=1;keep();LC.render();return}
  await push();LC.toast('Connected ☁️ Your data now saves to your private repo.');LC.render()}catch(e){setState('error',String(e.message||e));LC.render()}}
function html(){const d=(t)=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 if(cfg&&cfg.token&&found)return `<div class="sec"><h3>☁️ Found saved data in ${esc(cfg.repo)}</h3><div class="small">Saved ${found.rem.savedAt?d(found.rem.savedAt):'earlier'} · ${(found.rem.tasks||[]).length} tasks · ${((found.rem.work||{}).projects||[]).length} work projects.<br>This browser has ${(LC.D.tasks||[]).length} tasks · last change ${LC.D.savedAt?d(LC.D.savedAt):'unknown'}.</div><div class="row" style="margin-top:8px"><button class="main" data-sync="useRemote">Use the saved data (recommended on a new device)</button><button data-sync="useLocal">Keep this browser's data and save it there</button></div></div>`;
 if(cfg&&cfg.token)return `<div class="sec"><h3>☁️ Private GitHub saving is on</h3><div class="small">Saving to <b>${esc(cfg.owner)}/${esc(cfg.repo)}</b> (private) a few seconds after each change. Photos too. Every save is kept in the repo's history.</div><div class="small" id="syncState" style="margin-top:4px">${stateHTML()}</div><div class="row" style="margin-top:8px"><button data-sync="now">Save now</button><button data-sync="off">Disconnect this device</button></div></div>`;
 return `<div class="sec"><h3>☁️ Save privately to GitHub</h3><div class="small">Keeps your data safe in your own <b>private</b> repo and lets your phone and laptop share it. One-time setup on each device:</div>
 <ol class="small" style="margin:6px 0 6px 18px;padding:0"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub: new fine-grained token</a>.</li><li>Name it "My Little Corner". Expiration: up to 1 year (custom).</li><li>Repository access: <b>Only select repositories</b> → <b>little-corner-data</b>.</li><li>Permissions → Repository permissions → <b>Contents: Read and write</b>.</li><li>Generate token, copy it, and paste it below. It stays only in this browser.</li></ol>
 <div class="row"><input id="syO" placeholder="Your GitHub username"><input id="syR" value="little-corner-data"></div><input id="syT" type="password" placeholder="Paste your token (starts with github_pat_)" style="margin-top:6px;width:100%"><button class="main" data-sync="connect" style="margin-top:6px">Connect</button>${state==='error'?`<div class="small" style="color:#b04a42;margin-top:4px">⚠️ ${esc(msg)}</div>`:''}</div>`}
const esc=LC.esc;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sync]');if(!b)return;const a=b.dataset.sync;const v=id=>(document.getElementById(id)||{}).value||'';
 if(a==='connect'){if(!v('syO').trim()||!v('syT').trim()){LC.toast('Fill in your username and token');return}b.textContent='Connecting…';await connect(v('syO'),v('syR'),v('syT'))}
 if(a==='useRemote'){delete cfg.pending;adopt(found.txt);found=null;await pullPhotos();LC.toast('Loaded your data ☁️');setTimeout(()=>location.reload(),900)}
 if(a==='useLocal'){found=null;delete cfg.pending;keep();LC.D.savedAt=Date.now();LC.save();await push();LC.toast('Saved this browser\'s data to GitHub ☁️');LC.render()}
 if(a==='now'){await push()}
 if(a==='off'){cfg=null;keep();found=null;state='idle';LC.toast('Disconnected. Data stays in this browser and in your repo.');LC.render()}});
addEventListener('online',()=>{if(cfg)queue()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check(false);else if(timer){clearTimeout(timer);push()}});
window.SYNC={queue,push,html,check,on:()=>!!(cfg&&cfg.token)};
if(cfg&&cfg.token)setTimeout(()=>check(true),800);
})();
