// Interiors: go inside places with E. Each room is a small 3D scene with glowing spots you click.
(function(){
if(!window.THREE)return;
const LCx=()=>window.LC;const D=()=>LC.D;const sv=()=>LC.save();
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>LC.today();
const uid=()=>Math.random().toString(36).slice(2,9);
function ensure(){const d=D();d.journal=d.journal||[];d.checkins=d.checkins||{};d.recipes=d.recipes||[];d.films=d.films||[];d.watchlist=d.watchlist||[];d.books=d.books||[];d.learn=d.learn||[];d.workouts=d.workouts||[];d.protein=d.protein||{};d.proteinGoal=d.proteinGoal||100;d.body=d.body||[];d.recovery=d.recovery||{steps:[],note:''};d.mind=d.mind||{stars:[],links:[],pos:{}}}

// ---------- styles + DOM ----------
const css=`
#roomUI{position:fixed;inset:0;pointer-events:none;display:none;z-index:3}
#roomUI.on{display:block}
#roomTitle{position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:8px 26px;text-align:center;pointer-events:auto}
#roomTitle h1{margin:0;font-size:24px;color:var(--deep)}#roomTitle div{font-size:19px;font-style:italic;opacity:.8}
#roomLeave{position:fixed;left:16px;bottom:16px;pointer-events:auto}
#roomHint{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);padding:8px 18px;font-size:19px;font-weight:700}
.hot{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;padding:6px 12px;border-radius:14px;background:rgba(255,248,239,.94);border:2px solid #fff;box-shadow:0 4px 0 rgba(91,74,139,.3),0 0 18px rgba(255,214,140,.7);white-space:nowrap;font-weight:800;font-size:19px;color:var(--deep);transition:transform .15s}
.hot:hover{transform:translate(-50%,-100%) scale(1.1)}
.hot i{display:block;font-style:normal;font-weight:600;font-size:18px;opacity:.75}
.hot:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-5px;border:5px solid transparent;border-top-color:rgba(255,248,239,.95)}
#roomPanel{position:fixed;right:14px;top:14px;bottom:14px;width:min(460px,94vw);display:none;flex-direction:column;z-index:6;padding:0;overflow:hidden;background:#fffaf0;background-image:repeating-linear-gradient(180deg,transparent 0 27px,rgba(91,74,139,.07) 27px 28px)}
#roomPanel.on{display:flex}
#roomPanel header{display:flex;align-items:center;padding:14px 16px 4px;gap:8px}
#roomPanel header h2{flex:1;margin:0;font-size:21px;color:var(--deep)}
#rpBody{flex:1;overflow:auto;padding:6px 16px 18px;user-select:text;-webkit-user-select:text}
#rpBody input,#rpBody select,#rpBody textarea{font-family:inherit;font-size:19px;border:2px solid #dcd2ef;border-radius:12px;padding:8px 10px;background:#fffdfa;color:var(--ink);min-width:0;box-sizing:border-box}
#rpBody textarea{width:100%;min-height:80px;resize:vertical}
#rpBody input:focus,#rpBody textarea:focus{outline:none;border-color:var(--pink)}
.stub{display:flex;gap:10px;align-items:center;background:linear-gradient(90deg,#eee8fa,#fff3d6);border-radius:10px;padding:8px 12px;margin:6px 0;border-left:6px dashed #9f8ad6}
.stub .tx{flex:1}
.stars{color:#f2b544;letter-spacing:1px;white-space:nowrap}
.starpick button{background:none;box-shadow:none;padding:0 2px;font-size:22px;color:#e6d2b8}
.starpick button.on{color:#f2b544}
.moods button{font-size:24px;padding:4px 8px;background:#fff;box-shadow:0 2px 0 rgba(91,74,139,.2)}
.moods button.on{background:linear-gradient(#ffe6a6,#ffc86b)}
.card2{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0;box-shadow:0 2px 0 rgba(91,74,139,.15)}
.card2 h4{margin:0 0 4px;color:var(--deep)}
#mindWrap{position:relative;height:340px;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#2c2a5a,#14122e);margin:6px 0}
#mindCv{width:100%;height:100%;display:block;cursor:grab}
#bEnter{display:none}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const ui=document.createElement('div');ui.innerHTML=`<div id="roomUI"><div id="hots"></div><div id="roomTitle" class="card"><h1></h1><div></div></div><button id="roomLeave" class="main">⟵ Back outside</button><div id="roomHint" class="card">Click a glowing spot · ← → look around · Esc to leave</div></div>
<div id="roomPanel" class="card"><header><h2 id="rpTitle"></h2><button class="x" id="rpClose" style="background:none;box-shadow:none;font-size:19px;color:#a89cc8">✕</button></header><div id="rpBody"></div></div>`;
document.body.appendChild(ui);
const $=id=>document.getElementById(id);
// touch "Enter" button next to the action buttons
{const b=document.createElement('button');b.id='bEnter';b.className='gold';b.innerHTML='<b>🚪</b>enter';document.getElementById('actions').prepend(b);b.onclick=()=>UI.act();setInterval(()=>{b.style.display=window.NEAR_DOOR&&!ROOM.active?'flex':'none'},300)}

// ---------- 3D helpers ----------
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
const G=(color,em,int)=>M(color,{emissive:em||color,emissiveIntensity:int==null?1:int});
function add(sc,geo,mat,x,y,z,par){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;(par||sc).add(m);return m}
function grp(par,x,y,z,ry){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;par.add(g);return g}
function cvTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const plankTex=(a,b)=>{const t=cvTex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(0,i*32,w,32);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,i*32,w,2);g.fillRect((i*97)%w,i*32,2,32)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const barkTex=()=>{const t=cvTex(256,256,(g,w,h)=>{g.fillStyle='#7a5238';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(${40+Math.random()*30},${25+Math.random()*20},15,.35)`;g.lineWidth=2+Math.random()*5;const x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+10,h*.3,x-10,h*.6,x+5,h);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const sparkTex=cvTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,250,220,1)');r.addColorStop(.3,'rgba(255,210,140,.7)');r.addColorStop(1,'rgba(255,180,120,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
function glowSprite(sc,x,y,z,s,col){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,color:col||0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.set(x,y,z);sp.scale.setScalar(s||2);sc.add(sp);return sp}
function motes(sc,n,r,h,col){const p=[];for(let i=0;i<n;i++)p.push((Math.random()-.5)*r*2,Math.random()*h,(Math.random()-.5)*r*2);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({map:sparkTex,size:.35,color:col||0xffe2a8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(pts);return pts}
function book(sc,x,y,z,ry,col,par){const b=grp(par||sc,x,y,z,ry);add(sc,new THREE.BoxGeometry(1.4,.12,1),M(col||0xb0557a),0,0,0,b);const p=add(sc,new THREE.BoxGeometry(.66,.06,.9),M(0xfffaf0),-.34,.09,0,b);p.rotation.z=.08;const q=add(sc,new THREE.BoxGeometry(.66,.06,.9),M(0xfffaf0),.34,.09,0,b);q.rotation.z=-.08;return b}
function jar(sc,x,y,z,col,par){const j=grp(par||sc,x,y,z);add(sc,new THREE.CylinderGeometry(.42,.38,1,16),M(0xdff3ff,{transparent:true,opacity:.35,roughness:.05}),0,.5,0,j);add(sc,new THREE.CylinderGeometry(.3,.3,.55,12),G(col,col,.9),0,.32,0,j);add(sc,new THREE.CylinderGeometry(.3,.3,.15,12),M(0x8a5a3c),0,1.05,0,j);glowSprite(sc,x,y+.5,z,1.6,col);return j}
function chair(sc,x,z,ry,col){const c=grp(sc,x,0,z,ry);add(sc,new THREE.BoxGeometry(1.6,.5,1.5),M(col),0,.9,0,c);add(sc,new THREE.BoxGeometry(1.6,1.5,.35),M(col),0,1.6,-.6,c);[-.7,.7].forEach(a=>add(sc,new THREE.BoxGeometry(.3,.8,1.5),M(col),a,1.3,0,c));[[-.65,-.6],[.65,-.6],[-.65,.6],[.65,.6]].forEach(([a,b])=>add(sc,new THREE.CylinderGeometry(.07,.07,.7,6),M(0x6b4a35),a,.35,b,c));return c}
function lanternHang(sc,x,y,z,col){add(sc,new THREE.CylinderGeometry(.02,.02,2,4),M(0x5a4232),x,y+1.4,z);const l=add(sc,new THREE.CylinderGeometry(.35,.28,.6,10),G(col||0xffc46b,col||0xffa94d,.55),x,y,z);glowSprite(sc,x,y,z,3,col||0xffc070);return l}

// ---------- rooms ----------
const ROOMS={
home:{title:'Inside the Lantern Tree',sub:'your cosy home',bg:0x3a2418,build(sc){
  const bark=barkTex();bark.repeat.set(6,2);
  add(sc,new THREE.CylinderGeometry(11,11,10,48,1,true),M(0xffffff,{map:bark,side:THREE.BackSide}),0,5,0);
  const fl=plankTex('#c08a5a','#b37d50');fl.repeat.set(4,4);const f=add(sc,new THREE.CircleGeometry(11,48),M(0xffffff,{map:fl}),0,0,0);f.rotation.x=-Math.PI/2;
  add(sc,new THREE.ConeGeometry(11,4,48,1,true),M(0x6b4630,{side:THREE.BackSide}),0,12,0);
  const rug=add(sc,new THREE.CircleGeometry(4,40),M(0xf2a6b8),0,.02,1);rug.rotation.x=-Math.PI/2;const rug2=add(sc,new THREE.RingGeometry(3.3,3.6,40),M(0xfff0d6),0,.03,1);rug2.rotation.x=-Math.PI/2;
  [-1.2,-.4,.5,1.3].forEach(a=>{const w=add(sc,new THREE.CircleGeometry(1.1,24),G(0xffe6a8,0xffc46b,.9),Math.sin(a)*10.9,5.5,-Math.cos(a)*10.9);w.lookAt(0,5.5,0);const fr=add(sc,new THREE.TorusGeometry(1.15,.12,8,24),M(0x5a3a28),Math.sin(a)*10.85,5.5,-Math.cos(a)*10.85);fr.lookAt(0,5.5,0)});
  [[-3,7,-2],[3,7.5,-3],[0,8,3],[-5,7,3],[5,7,2]].forEach(([x,y,z],i)=>lanternHang(sc,x,y,z,[0xffc46b,0xffa0b8,0xffd88a][i%3]));
  // journal nook (left)
  const desk=grp(sc,-7,0,-2,1.2);add(sc,new THREE.BoxGeometry(3.2,.2,1.6),M(0x9a6a45),0,2,0,desk);[[-1.4,-.6],[1.4,-.6],[-1.4,.6],[1.4,.6]].forEach(([a,b])=>add(sc,new THREE.BoxGeometry(.15,2,.15),M(0x7a5238),a,1,b,desk));book(sc,-.3,2.17,0,.2,0x5fb3c4,desk);add(sc,new THREE.CylinderGeometry(.12,.12,.4,8),M(0xfff3dd),1.1,2.3,-.2,desk);add(sc,new THREE.SphereGeometry(.09,8,6),G(0xffd27a,0xffa94d,2),1.1,2.56,-.2,desk);
  chair(sc,-5.6,-1,1.2+Math.PI,0xb0557a);
  // check-in armchair + mood lamp
  chair(sc,-4.5,4.5,2.4,0xf2a6b8);const lamp=add(sc,new THREE.SphereGeometry(.45,16,12),G(0xfff0c8,0xffc46b,1.2),-6.5,2.4,3.2);add(sc,new THREE.CylinderGeometry(.6,.6,1.8,10),M(0x9a6a45),-6.5,.9,3.2);ROOMS.home._lamp=lamp;
  // kitchen (right)
  const k=grp(sc,7,0,-1,-1.2);add(sc,new THREE.BoxGeometry(5,2.2,1.6),M(0xf3e6cf),0,1.1,0,k);add(sc,new THREE.BoxGeometry(5.2,.15,1.8),M(0x9a6a45),0,2.25,0,k);add(sc,new THREE.CylinderGeometry(.5,.45,.6,16),M(0x5fb3c4),-1.4,2.6,0,k);add(sc,new THREE.CylinderGeometry(.08,.08,.5,6),M(0x333333),-1,2.75,0,k).rotation.z=1.4;
  const stand=grp(k,1.2,2.33,0);add(sc,new THREE.BoxGeometry(.8,.1,.6),M(0x7a5238),0,.05,0,stand);const rb=book(sc,0,.5,0,0,0xe2574c,stand);rb.rotation.x=-1;
  [0,1,2,3].forEach(i=>add(sc,new THREE.CylinderGeometry(.2,.2,.45,10),M([0xffd27a,0xf28fb0,0x8fd3a6,0xc9a7f5][i]),-2+i*.6,4.2,-.5,k));add(sc,new THREE.BoxGeometry(3,.12,.7),M(0x9a6a45),-1.1,3.9,-.5,k);
  // jar shelf (back right)
  const js=grp(sc,4.5,0,-7.5,-.5);add(sc,new THREE.BoxGeometry(4,.18,1),M(0x9a6a45),0,2.6,0,js);[-1.9,1.9].forEach(a=>add(sc,new THREE.BoxGeometry(.18,2.6,1),M(0x7a5238),a,1.3,0,js));jar(sc,-1.2,2.7,0,0xffd27a,js);jar(sc,0,2.7,0,0x8fc7f0,js);jar(sc,1.2,2.7,0,0xf2a6b8,js);
  // spiral stairs (back left) up to dome
  const pole=add(sc,new THREE.CylinderGeometry(.35,.35,10,10),M(0x6b4630),-3.5,5,-7.5);for(let i=0;i<18;i++){const a=i*.55;const s=add(sc,new THREE.BoxGeometry(2.2,.18,.9),M(0xb37d50),-3.5+Math.cos(a)*1.2,.4+i*.52,-7.5+Math.sin(a)*1.2);s.rotation.y=-a}
  glowSprite(sc,-3.5,9.5,-7.5,5,0xbfd8ff);
  // Cooper's basket
  const bk=add(sc,new THREE.CylinderGeometry(1.1,.9,.5,20),M(0xc69466),2.5,.25,4.5);add(sc,new THREE.CylinderGeometry(.95,.95,.2,20),M(0xfff0d6),2.5,.5,4.5);
  const fox=grp(sc,2.5,.7,4.5,.6);add(sc,new THREE.SphereGeometry(.5,14,10),M(0xf08a3c),0,0,0,fox).scale.set(1.3,.6,1);add(sc,new THREE.SphereGeometry(.32,12,10),M(0xf08a3c),.55,.15,.1,fox);const tl=add(sc,new THREE.SphereGeometry(.3,10,8),G(0xfff3d6,0xffd27a,1.5),-.55,.05,.35,fox);tl.scale.set(1.6,.6,.8);glowSprite(sc,1.95,.8,4.9,1.6,0xffd27a);
  motes(sc,120,9,9);
  const pl=new THREE.PointLight(0xffc27a,1.6,30,1.6);pl.position.set(0,7,0);sc.add(pl);const pl2=new THREE.PointLight(0xffa0b8,.8,18,2);pl2.position.set(-6,3,3);sc.add(pl2);
 },cam:[0,5,10],look:[0,3,-2],
 hots:[{id:'journal',label:'Journal nook',sub:'write freely',at:[-7,3,-2]},{id:'checkin',label:'Daily check-in',sub:'mood · energy · sleep',at:[-5.5,3.6,4]},{id:'recipes',label:'Kitchen',sub:'your recipe book',at:[6.2,3.6,-.2]},{id:'jars',label:'Jar shelf',sub:'wish · thought · idea',at:[4.5,4.4,-7.4]},{id:'up',label:'Spiral stairs',sub:'up to the stargazing dome',at:[-3.5,7,-7]}]},

dome:{title:'The Stargazing Dome',sub:'top of the Lantern Tree',bg:0x0d0c26,build(sc){
  add(sc,new THREE.SphereGeometry(14,40,20,0,Math.PI*2,0,Math.PI/2),M(0x1a1840,{side:THREE.BackSide,emissive:0x0c0b28}),0,0,0);
  const sp=[];for(let i=0;i<500;i++){const a=Math.random()*6.28,e=Math.random()*1.4+.1,r=13.6;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sc.add(new THREE.Points(g,new THREE.PointsMaterial({map:sparkTex,size:.6,color:0xfff6d8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
  const fl=plankTex('#5a3f55','#4e3650');fl.repeat.set(4,4);const f=add(sc,new THREE.CircleGeometry(14,48),M(0xffffff,{map:fl}),0,0,0);f.rotation.x=-Math.PI/2;
  const tg=grp(sc,0,0,-2);add(sc,new THREE.CylinderGeometry(.1,.1,2.4,6),M(0x8a6a4a),0,1.2,0,tg);const tube=add(sc,new THREE.CylinderGeometry(.35,.5,3.4,16),M(0xc9a35a,{metalness:.6,roughness:.3}),0,3,0,tg);tube.rotation.z=.9;tube.rotation.y=.4;
  const tab=grp(sc,4,0,1);add(sc,new THREE.CylinderGeometry(2,2,.15,32),M(0x7a5238),0,2,0,tab);add(sc,new THREE.CylinderGeometry(.3,.4,2,8),M(0x6b4630),0,1,0,tab);const chart=add(sc,new THREE.CircleGeometry(1.8,32),G(0x24305e,0x3a4a9a,.6),0,2.09,0,tab);chart.rotation.x=-Math.PI/2;
  for(let i=0;i<9;i++)glowSprite(sc,4+Math.cos(i*.7)*1.2*Math.random(),2.2,1+Math.sin(i*1.3)*1.2*Math.random(),.6,0xbfe0ff);
  const pole=add(sc,new THREE.CylinderGeometry(.35,.35,2,10),M(0x6b4630),-6,1,-4);
  motes(sc,80,10,8,0xbfd8ff);const pl=new THREE.PointLight(0x9fb8ff,1.2,30,1.5);pl.position.set(0,8,0);sc.add(pl);const pl2=new THREE.PointLight(0xffc27a,.8,14,2);pl2.position.set(4,4,1);sc.add(pl2);
 },cam:[0,4,11],look:[0,3,-3],
 hots:[{id:'mind',label:'Star chart',sub:'your mind map',at:[4,3.4,1]},{id:'scope',label:'Telescope',sub:'tonight\'s sky',at:[0,5,-2]},{id:'down',label:'Stairs down',sub:'back to the tree room',at:[-6,2.8,-4]}]},

cinema:{title:'Mushroom Movie Theatre',sub:'film log + ratings',bg:0x1c0f18,build(sc){
  add(sc,new THREE.BoxGeometry(22,10,26),M(0x5a1f2e,{side:THREE.BackSide}),0,5,0);
  const fl=plankTex('#4a2430','#42202b');fl.repeat.set(5,5);const f=add(sc,new THREE.PlaneGeometry(22,26),M(0xffffff,{map:fl}),0,.01,0);f.rotation.x=-Math.PI/2;
  const scr=cvTex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#e4dcf7');gr.addColorStop(.5,'#ffe9b8');gr.addColorStop(1,'#bfe3ff');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#5b4a8b';g.font='italic bold 44px Georgia';g.textAlign='center';g.fillText('Now showing:',w/2,110);g.font='italic 36px Georgia';g.fillText('your favourite films',w/2,165)});
  const s=add(sc,new THREE.PlaneGeometry(14,7),new THREE.MeshBasicMaterial({map:scr}),0,5.2,-12.8);
  [-1,1].forEach(a=>{const c=add(sc,new THREE.BoxGeometry(2.6,9,.6),M(0xb0283c),a*8.3,4.5,-12.4);});add(sc,new THREE.BoxGeometry(19,1.2,.6),M(0xb0283c),0,9.3,-12.4);
  for(let r=0;r<4;r++)for(let c=-3;c<=3;c++){if(c===0)continue;const sg=grp(sc,c*1.8,r*.35,-3+r*2.6);add(sc,new THREE.BoxGeometry(1.5,.5,1.3),M(0xd8384f),0,.8,0,sg);add(sc,new THREE.BoxGeometry(1.5,1.4,.3),M(0xd8384f),0,1.4,.6,sg);add(sc,new THREE.BoxGeometry(1.5,.55,1.3),M(0x3a1520),0,.28,0,sg)}
  const booth=grp(sc,-7.8,0,1,Math.PI/2);add(sc,new THREE.BoxGeometry(3,2.4,1.6),M(0xf6efe4),0,1.2,0,booth);add(sc,new THREE.BoxGeometry(3.4,.4,2),M(0xe2574c),0,2.6,0,booth);add(sc,new THREE.BoxGeometry(1.4,.8,.1),G(0xffe6a8,0xffc46b,.8),0,1.6,.82,booth);
  const pop=grp(sc,7.8,0,1,-Math.PI/2);add(sc,new THREE.BoxGeometry(1.6,1.2,1.4),M(0xe2574c),0,.6,0,pop);add(sc,new THREE.BoxGeometry(1.6,1.6,1.4),M(0xfff6e0,{transparent:true,opacity:.5}),0,2,0,pop);for(let i=0;i<30;i++)add(sc,new THREE.SphereGeometry(.12,6,5),M(0xfff3c4),(Math.random()-.5)*1.3,1.4+Math.random()*.7,(Math.random()-.5)*1.1,pop);
  for(let i=0;i<14;i++){glowSprite(sc,-10.5,1+i*.6,-10+i*1.5,.8,0xffd27a);glowSprite(sc,10.5,1+i*.6,-10+i*1.5,.8,0xffd27a)}
  const pl=new THREE.PointLight(0xffd2e0,1.5,30,1.6);pl.position.set(0,6,-8);sc.add(pl);const pl2=new THREE.PointLight(0xffc27a,1,24,1.6);pl2.position.set(0,6,8);sc.add(pl2);motes(sc,60,9,8,0xffe8f0);
 },cam:[0,5,12],look:[0,4,-6],
 hots:[{id:'ticket',label:'Ticket booth',sub:'log a film you watched',at:[-7.8,3.6,1]},{id:'filmwall',label:'The big screen',sub:'all your films + ratings',at:[0,9.6,-12]},{id:'watch',label:'Popcorn stand',sub:'films to watch',at:[7.8,3.6,1]}]},

library:{title:'Story Library',sub:'reading + learning',bg:0x2a1d16,build(sc){
  add(sc,new THREE.BoxGeometry(20,11,20),M(0x6b4a3a,{side:THREE.BackSide}),0,5.5,0);
  const fl=plankTex('#a8744c','#9a6a45');fl.repeat.set(5,5);const f=add(sc,new THREE.PlaneGeometry(20,20),M(0xffffff,{map:fl}),0,.01,0);f.rotation.x=-Math.PI/2;
  const cols=[0xb0557a,0x5fb3c4,0xf2b544,0x8fc79a,0xc9a7f5,0xe2574c,0xf6efe4,0x4a6a9a];const bg=new THREE.BoxGeometry(.3,1,.9);const im=new THREE.InstancedMesh(bg,M(0xffffff),1400);let n=0;const m4=new THREE.Matrix4(),c=new THREE.Color();
  function shelf(x,z,ry,w){const s=grp(sc,x,0,z,ry);add(sc,new THREE.BoxGeometry(w,9,1.2),M(0x7a5238),0,4.5,-.1,s);for(let r=0;r<6;r++){add(sc,new THREE.BoxGeometry(w,.15,1.2),M(0x5a3a28),0,.6+r*1.45,0,s);let px=-w/2+.3;while(px<w/2-.3&&n<1400){const bw=.22+Math.random()*.18,bh=.8+Math.random()*.4;s.updateMatrixWorld();const v=new THREE.Vector3(px+bw/2,.68+r*1.45+bh/2,.1).applyMatrix4(s.matrixWorld);m4.compose(v,new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,(Math.random()<.08?.25:0))),new THREE.Vector3(bw/.3,bh,1));im.setMatrixAt(n,m4);im.setColorAt(n,c.setHex(cols[(Math.random()*cols.length)|0]));n++;px+=bw+.03}}}
  shelf(0,-9.3,0,16);shelf(-9.3,-1,Math.PI/2,14);shelf(9.3,-1,-Math.PI/2,14);im.count=n;sc.add(im);
  const lad=grp(sc,4,0,-8.2,0);[-.5,.5].forEach(a=>{const r=add(sc,new THREE.BoxGeometry(.12,9,.12),M(0x9a6a45),a,4.5,0,lad)});for(let i=0;i<9;i++)add(sc,new THREE.BoxGeometry(1,.1,.1),M(0x9a6a45),0,.8+i*.95,0,lad);lad.rotation.x=-.12;
  chair(sc,-4,2,.6,0x5fb3c4);const lampP=add(sc,new THREE.CylinderGeometry(.06,.06,3.2,6),M(0x333333),-6,1.6,1);add(sc,new THREE.ConeGeometry(.6,.6,16,1,true),G(0xffe6a8,0xffc46b,.8),-6,3.3,1);glowSprite(sc,-6,3.1,1,3);
  const desk=grp(sc,4,0,3,-.3);add(sc,new THREE.BoxGeometry(3.6,.2,1.8),M(0x9a6a45),0,2,0,desk);[[-1.6,-.7],[1.6,-.7],[-1.6,.7],[1.6,.7]].forEach(([a,b])=>add(sc,new THREE.BoxGeometry(.15,2,.15),M(0x7a5238),a,1,b,desk));book(sc,-.6,2.17,0,.3,0xf2b544,desk);const gl=add(sc,new THREE.SphereGeometry(.55,20,14),M(0x6fb3d4),1.1,2.75,0,desk);add(sc,new THREE.TorusGeometry(.62,.04,6,24),M(0xc9a35a),1.1,2.75,0,desk);
  const win=add(sc,new THREE.CircleGeometry(1.6,24),G(0xffe6a8,0xffc46b,.7),0,8.5,-9.2);
  motes(sc,100,9,10);const pl=new THREE.PointLight(0xffc27a,1.6,30,1.6);pl.position.set(0,8,2);sc.add(pl);
 },cam:[0,5,11],look:[0,3.5,-4],
 hots:[{id:'books',label:'Bookshelves',sub:'my books',at:[0,9.4,-8.8]},{id:'learn',label:'Reading desk',sub:'learning notes',at:[4,3.6,3]},{id:'quote',label:'Reading chair',sub:'favourite quotes',at:[-4,3.4,2]}]},

basecamp:{title:'Basecamp',sub:'every goal is a real summit',bg:0x2a2018,build(sc){
  add(sc,new THREE.BoxGeometry(18,9,16),M(0x9a6a45,{side:THREE.BackSide}),0,4.5,0);
  for(let k=0;k<16;k++){const l=add(sc,new THREE.CylinderGeometry(.28,.28,18,8),M(k%2?0x8a5e3c:0x9a6a45),0,.3+k*.55,-7.7);l.rotation.z=Math.PI/2}
  const fl=plankTex('#a8744c','#9a6a45');fl.repeat.set(4,4);const f=add(sc,new THREE.PlaneGeometry(18,16),M(0xffffff,{map:fl}),0,.01,0);f.rotation.x=-Math.PI/2;
  const G=(LC.D.goals||[]);const bt=cvTex(512,320,(g,w,h)=>{g.fillStyle='#2f4a3c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 34px Georgia';g.textAlign='center';g.fillText('My climbs',w/2,44);g.textAlign='left';g.font='22px Georgia';
   if(!G.length){g.fillText('No goals yet: add one in the satchel',40,120)}G.slice(0,7).forEach((x,i)=>{const n=x.steps.length,d=x.steps.filter(s=>s.done).length;const y=90+i*32;g.fillStyle='#fff';g.fillText((x.done?'🚩 ':'⛰ ')+String(x.peak||x.name).slice(0,22),30,y);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(330,y-16,150,14);g.fillStyle='#ffd27a';g.fillRect(330,y-16,150*(x.done?1:(n?d/n:0)),14)})});
  const board=add(sc,new THREE.PlaneGeometry(7,4.4),new THREE.MeshBasicMaterial({map:bt}),0,4.2,-7.3);add(sc,new THREE.BoxGeometry(7.4,4.8,.2),M(0x6b4a35),0,4.2,-7.45);
  const tab=grp(sc,-4.5,0,0);add(sc,new THREE.BoxGeometry(4,.2,2.6),M(0x9a6a45),0,2,0,tab);[[-1.8,-1.1],[1.8,-1.1],[-1.8,1.1],[1.8,1.1]].forEach(([a,b])=>add(sc,new THREE.BoxGeometry(.18,2,.18),M(0x7a5238),a,1,b,tab));
  const mp=cvTex(256,160,(g,w,h)=>{g.fillStyle='#f3e2c0';g.fillRect(0,0,w,h);g.strokeStyle='#b08a5a';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(Math.random()*w,Math.random()*h);g.bezierCurveTo(Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h);g.stroke()}g.fillStyle='#7a5a8a';for(let i=0;i<9;i++){g.beginPath();g.moveTo(30+i*25,120);g.lineTo(42+i*25,80+Math.random()*20);g.lineTo(54+i*25,120);g.fill()}});
  const mpm=add(sc,new THREE.PlaneGeometry(3.6,2.3),new THREE.MeshBasicMaterial({map:mp}),0,2.12,0,tab);mpm.rotation.x=-Math.PI/2;
  const sh=grp(sc,5,0,-2,-Math.PI/2);add(sc,new THREE.BoxGeometry(4,.15,1),M(0x7a5238),0,2.4,0,sh);add(sc,new THREE.BoxGeometry(4,.15,1),M(0x7a5238),0,1.2,0,sh);
  add(sc,new THREE.BoxGeometry(1,1.3,.7),M(0xe2574c),-1,3.1,0,sh);add(sc,new THREE.TorusGeometry(.4,.12,8,16),M(0xf2b544),.4,2.9,0,sh);add(sc,new THREE.CylinderGeometry(.35,.35,.9,12),M(0x5fb3c4),1.4,1.75,0,sh);add(sc,new THREE.BoxGeometry(.9,.5,.6),M(0x8fc79a),-1.2,1.55,0,sh);
  const stove=add(sc,new THREE.CylinderGeometry(.8,.9,1.6,14),M(0x3a3a3a),4.5,.8,4);glowSprite(sc,4.5,1,4.8,2.5,0xffa050);
  motes(sc,60,8,8);const pl=new THREE.PointLight(0xffc27a,1.6,28,1.6);pl.position.set(0,7,2);sc.add(pl);
 },cam:[0,5,10],look:[0,3,-3],
 hots:[{id:'climbs',label:'Climbing board',sub:'all your goals',at:[0,6.9,-7]},{id:'maptable',label:'Map table',sub:'the world map',at:[-4.5,3.2,0]},{id:'gear',label:'Gear shelf',sub:'trip prep',at:[5,4.2,-2]}]},

studio:{title:'Strength Studio',sub:'fitness + food',bg:0x24221e,build(sc){
  add(sc,new THREE.BoxGeometry(22,9,20),M(0xf3e6cf,{side:THREE.BackSide}),0,4.5,0);
  const fl=plankTex('#d6a874','#c99a66');fl.repeat.set(5,5);const f=add(sc,new THREE.PlaneGeometry(22,20),M(0xffffff,{map:fl}),0,.01,0);f.rotation.x=-Math.PI/2;
  const mats=[[-4,2,0x5fb3c4],[0,2,0xf2a6b8],[4,2,0x8fc79a]];mats.forEach(([x,z,c])=>add(sc,new THREE.BoxGeometry(3.4,.12,5),M(c),x,.06,z));
  add(sc,new THREE.PlaneGeometry(10,5),M(0xdff0ff,{metalness:.6,roughness:.1}),0,3.5,-9.95);
  const rack=grp(sc,-5,0,-7,.3);[-1.2,1.2].forEach(a=>add(sc,new THREE.BoxGeometry(.2,4,.2),M(0x333333),a,2,0,rack));add(sc,new THREE.CylinderGeometry(.06,.06,4,8),M(0xaaaaaa,{metalness:.8,roughness:.3}),0,3.2,.2,rack).rotation.z=Math.PI/2;[-1.7,1.7].forEach(a=>{const p=add(sc,new THREE.CylinderGeometry(.6,.6,.2,20),M(0x444444),a,3.2,.2,rack);p.rotation.z=Math.PI/2});
  const bar=grp(sc,5,0,-7,-.3);[-1.3,1.3].forEach(a=>add(sc,new THREE.BoxGeometry(.2,5.5,.2),M(0x7a5238),a,2.75,0,bar));add(sc,new THREE.CylinderGeometry(.06,.06,2.8,8),M(0xaaaaaa,{metalness:.8}),0,5.3,0,bar).rotation.z=Math.PI/2;
  [-.6,0,.6].forEach((a,i)=>{add(sc,new THREE.SphereGeometry(.35,14,10),M([0xf28fb0,0x5fb3c4,0xf2b544][i]),-2+a,.35,-8)});
  const fr=grp(sc,7,0,-2,-1.1);add(sc,new THREE.BoxGeometry(2,4,1.6),M(0xbfe3ef,{roughness:.3}),0,2,0,fr);add(sc,new THREE.BoxGeometry(.1,1.2,.1),M(0x888888),.7,2.6,.82,fr);add(sc,new THREE.BoxGeometry(1.8,.04,.02),M(0x9fc9d8),0,2.9,.81,fr);
  const board=grp(sc,-7,0,-2,1.1);add(sc,new THREE.BoxGeometry(3.4,2.4,.2),M(0x2f4a3c),0,3.4,0,board);add(sc,new THREE.BoxGeometry(3.7,.2,.3),M(0x9a6a45),0,2.15,0,board);
  const btex=cvTex(256,180,(g,w,h)=>{g.fillStyle='#2f4a3c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([8,8]);g.beginPath();g.moveTo(20,150);g.bezierCurveTo(80,60,160,160,236,40);g.stroke();g.fillStyle='#fff';g.font='bold 24px Georgia';g.fillText('Recovery trail',40,32);[[20,150],[110,110],[236,40]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,8,0,6.3);g.fill()})});
  const bp=add(sc,new THREE.PlaneGeometry(3.2,2.2),new THREE.MeshBasicMaterial({map:btex}),0,3.4,.11,board);
  const sc2=grp(sc,3,0,-7);add(sc,new THREE.BoxGeometry(1.2,.15,1.2),M(0xffffff),0,.08,0,sc2);
  const plant=add(sc,new THREE.CylinderGeometry(.5,.4,.9,12),M(0xc69466),-9.5,.45,-8.5);add(sc,new THREE.SphereGeometry(1,12,10),M(0x6fb257),-9.5,1.6,-8.5);
  const pl=new THREE.PointLight(0xfff0d6,1.4,32,1.5);pl.position.set(0,7,0);sc.add(pl);motes(sc,60,9,8,0xfff6e0);
 },cam:[0,5,11],look:[0,2.5,-3],
 hots:[{id:'recovery',label:'Recovery trail',sub:'start gently',at:[-7,5.2,-2]},{id:'workout',label:'Training log',sub:'lifting · jiu-jitsu · more',at:[-5,4.8,-7]},{id:'food',label:'Food + protein',sub:'daily protein',at:[7,4.8,-2]},{id:'body',label:'Body trend',sub:'a gentle trend',at:[3,1.6,-7]},{id:'recipes',label:'Recipe book',sub:'shared with the kitchen',at:[5,6.4,-7]}]}
};

// ---------- room runtime ----------
const ROOM=window.ROOM={active:false,id:null,scene:null,cam:new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.1,200),yaw:0,mx:0,my:0,
 enter(id){if(!ROOMS[id]){if(window.EXTRA_HOT){UI.paused=true;this.outdoor=true;openHot(id)}return}const go=()=>{ensure();this.build(id);this.active=true;UI.paused=true;$('roomUI').classList.add('on');['hud','actions','help','compass','prompt','satBtn','timerChip','calmBtn','soundBtn','workBtn','radioBtn'].forEach(i=>$(i)&&($(i).style.visibility='hidden'))};UI.swirl?UI.swirl(go):go()},
 leave(){const back=()=>{this.active=false;this.closePanel();$('roomUI').classList.remove('on');['hud','actions','help','compass','prompt','satBtn','timerChip','calmBtn','soundBtn','workBtn','radioBtn'].forEach(i=>$(i)&&($(i).style.visibility='visible'));UI.paused=$('sat').classList.contains('on')||$('today').classList.contains('on');if(this.scene){this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.scene=null}};UI.swirl?UI.swirl(back):back()},
 build(id){this.id=id;const r=ROOMS[id];const sc=new THREE.Scene();sc.background=new THREE.Color(r.bg);sc.fog=new THREE.Fog(r.bg,25,60);sc.add(new THREE.HemisphereLight(0xfff0e0,0x553344,.7));const dl=new THREE.DirectionalLight(0xfff0d6,.5);dl.position.set(3,10,6);sc.add(dl);r.build(sc);this.scene=sc;this.yaw=0;
  this.cam.aspect=innerWidth/innerHeight;this.cam.updateProjectionMatrix();this.base=new THREE.Vector3(...r.cam);this.look=new THREE.Vector3(...r.look);
  $('roomTitle').querySelector('h1').textContent=r.title;$('roomTitle').querySelector('div').textContent=r.sub;
  const H=$('hots');H.innerHTML='';r.hots.forEach(h=>{const e=document.createElement('div');e.className='hot';e.innerHTML=`✨ ${h.label}<i>${h.sub}</i>`;e.onclick=()=>openHot(h.id);h.el=e;H.appendChild(e)});
  if(id==='home')this.moodLamp()},
 moodLamp(){const l=ROOMS.home._lamp;if(!l)return;const ci=D().checkins&&D().checkins[today()];const col={1:0x8fa8ff,2:0xa8c8ff,3:0xfff0c8,4:0xffd27a,5:0xffa0b8}[ci&&ci.mood]||0xfff0c8;l.material.color.setHex(col);l.material.emissive.setHex(col)},
 frame(dt,t){const r=ROOMS[this.id];if(!r)return;const k=window.__keys||{};if(k.arrowleft||k.a)this.yaw=Math.min(.7,this.yaw+dt*.8);if(k.arrowright||k.d)this.yaw=Math.max(-.7,this.yaw-dt*.8);
  const b=this.base;const ang=this.yaw+this.mx*.12;const dx=b.x-this.look.x,dz=b.z-this.look.z;const c=Math.cos(ang),s=Math.sin(ang);this.cam.position.set(this.look.x+dx*c-dz*s,b.y+Math.sin(t*.5)*.12-this.my*.4,this.look.z+dx*s+dz*c);this.cam.lookAt(this.look);
  this.scene.traverse(o=>{if(o.isSprite)o.material.opacity=.75+Math.sin(t*2+o.position.x*3)*.25});
  const v=new THREE.Vector3();r.hots.forEach(h=>{v.set(...h.at).project(this.cam);const on=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;h.el.style.display=on?'block':'none';h.el.style.left=((v.x+1)/2*innerWidth)+'px';h.el.style.top=((1-v.y)/2*innerHeight)+'px'})},
 closePanel(){$('roomPanel').classList.remove('on');if(this.outdoor&&!this.active){this.outdoor=false;UI.paused=$('sat').classList.contains('on')||$('today').classList.contains('on')}}};
addEventListener('resize',()=>{ROOM.cam.aspect=innerWidth/innerHeight;ROOM.cam.updateProjectionMatrix()});
addEventListener('mousemove',e=>{ROOM.mx=-(e.clientX/innerWidth-.5)*2;ROOM.my=(e.clientY/innerHeight-.5)*2});
window.ROOMS_DEF=ROOMS;window.ROOM_OPEN=id=>openHot(id);window.__keys={};addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;window.__keys[e.key.toLowerCase()]=true;if(!ROOM.active)return;if(e.key==='Escape'){if($('roomPanel').classList.contains('on'))ROOM.closePanel();else ROOM.leave()}});
addEventListener('keyup',e=>{window.__keys[e.key.toLowerCase()]=false});
$('roomLeave').onclick=()=>ROOM.leave();$('rpClose').onclick=()=>ROOM.closePanel();

// ---------- panels ----------
function panel(title,html,bind){$('rpTitle').textContent=title;$('rpBody').innerHTML=html;$('roomPanel').classList.add('on');if(bind)bind($('rpBody'))}
const starsTxt=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function starPicker(name,val){return`<span class="starpick" data-name="${name}">${[1,2,3,4,5].map(i=>`<button type="button" data-v="${i}" class="${i<=val?'on':''}">★</button>`).join('')}</span>`}
function bindStars(root){root.querySelectorAll('.starpick').forEach(sp=>{sp.dataset.val=sp.querySelectorAll('.on').length;sp.querySelectorAll('button').forEach(b=>b.onclick=()=>{sp.dataset.val=b.dataset.v;sp.querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v<=+b.dataset.v))})})}
const val=(r,id)=>{const e=r.querySelector('#'+id);return e?e.value.trim():''};
function fmtD(d){try{return new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}catch(e){return d}}

function openHot(id){const d=D();ensure();if(window.EXTRA_HOT&&EXTRA_HOT(id,{panel,d,sv,esc,today,openHot,starPicker,bindStars,val:(r,i)=>val(r,i)}))return;
 if(id==='up'){ROOM.build('dome');return}
 if(id==='down'){ROOM.build('home');return}
 if(id==='jars'){LC.openSat('jars');return}
 if(id==='journal'){panel('Journal nook',`<div class="small">Write anything. It stays private, on this device.</div><textarea id="jt" placeholder="Today I…"></textarea><div class="row" style="justify-content:flex-end;margin-top:6px"><button class="main" id="jsave">Save entry</button></div>${d.journal.slice().reverse().map(j=>`<div class="card2"><h4>${fmtD(j.d)}</h4><div style="white-space:pre-wrap">${esc(j.t)}</div><button class="x" data-del="${j.id}" style="background:none;box-shadow:none;font-size:19px;color:#a89cc8">remove</button></div>`).join('')}`,r=>{r.querySelector('#jsave').onclick=()=>{const t=val(r,'jt');if(!t)return;d.journal.push({id:uid(),d:today(),t});sv();openHot('journal');LC.toast('Saved in your journal 📖')};r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.journal=d.journal.filter(j=>j.id!==b.dataset.del);sv();openHot('journal')})});return}
 if(id==='checkin'){const c=d.checkins[today()]||{};const moods=[[1,'😞'],[2,'😕'],[3,'😐'],[4,'🙂'],[5,'😄']];const last=[...Array(7)].map((_,i)=>LC.dayOff(i-6));
  panel('Daily check-in',`<div class="card2"><h4>How are you feeling?</h4><div class="moods row">${moods.map(([v,e])=>`<button data-m="${v}" class="${c.mood==v?'on':''}">${e}</button>`).join('')}</div></div>
  <div class="card2"><h4>Energy</h4><input id="ce" type="range" min="1" max="5" value="${c.energy||3}" style="width:100%"><div class="row small" style="justify-content:space-between"><span>low</span><span>high</span></div></div>
  <div class="card2"><h4>Sleep</h4><div class="row"><input id="cs" type="number" min="0" max="14" step=".5" value="${c.sleep||''}" placeholder="hours" style="width:110px"> hours</div></div>
  <div class="card2"><h4>A note (optional)</h4><textarea id="cn" placeholder="Anything on your mind?">${esc(c.note||'')}</textarea></div>
  <button class="main" id="csave" style="width:100%">Save today's check-in</button>
  <div class="card2"><h4>This week</h4><div class="row" style="justify-content:space-between">${last.map(k=>{const x=d.checkins[k];return`<div style="text-align:center;font-size:19px">${x?moods[(x.mood||3)-1][1]:'·'}<br>${new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'short'})}${x&&x.sleep?'<br>'+x.sleep+'h':''}</div>`}).join('')}</div></div>`,r=>{let mood=c.mood||0;r.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mood=+b.dataset.m;r.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b))});r.querySelector('#csave').onclick=()=>{d.checkins[today()]={mood:mood||3,energy:+val(r,'ce'),sleep:val(r,'cs')?+val(r,'cs'):'',note:val(r,'cn')};sv();ROOM.moodLamp();LC.toast('Check-in saved. The lamp shows your mood 💡');openHot('checkin')}});return}
 if(id==='recipes'){panel('Recipe book',`<details class="card2"><summary style="font-weight:800;color:var(--deep);cursor:pointer">➕ Add a recipe</summary><input id="rn" placeholder="Recipe name" style="width:100%;margin:6px 0"><div class="row"><input id="rp" type="number" placeholder="protein (g) per serving" style="flex:1"><input id="rtg" placeholder="tags (breakfast, quick…)" style="flex:1"></div><textarea id="ri" placeholder="Ingredients, one per line" style="margin-top:6px"></textarea><textarea id="rs" placeholder="Steps"></textarea><button class="main" id="rsave" style="width:100%;margin-top:6px">Add to my recipe book</button></details>
  ${d.recipes.length?d.recipes.map(x=>`<details class="card2"><summary style="cursor:pointer"><b style="color:var(--deep)">${esc(x.n)}</b> ${x.p?`<span class="tag">${x.p} g protein</span>`:''} ${x.tg?`<span class="small">${esc(x.tg)}</span>`:''}</summary><h4 style="margin-top:8px">Ingredients</h4><div style="white-space:pre-wrap">${esc(x.i)}</div><h4 style="margin-top:8px">Steps</h4><div style="white-space:pre-wrap">${esc(x.s)}</div><button data-del="${x.id}" style="margin-top:8px;font-size:19px">Remove</button></details>`).join(''):'<div class="empty">Your recipe book is empty. Add your first recipe above.</div>'}`,r=>{r.querySelector('#rsave').onclick=()=>{const n=val(r,'rn');if(!n)return;d.recipes.unshift({id:uid(),n,p:val(r,'rp'),tg:val(r,'rtg'),i:val(r,'ri'),s:val(r,'rs')});sv();openHot('recipes');LC.toast('Recipe added 🍲')};r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.recipes=d.recipes.filter(x=>x.id!==b.dataset.del);sv();openHot('recipes')})});return}
 if(id==='ticket'){panel('Ticket booth',`<div class="card2"><h4>Log a film</h4><input id="fn" placeholder="Film title" style="width:100%"><div class="row" style="margin-top:6px"><input id="fd" type="date" value="${today()}"><span>${starPicker('fs',0)}</span></div><input id="fw" placeholder="Watched with (friends, family, solo…)" style="width:100%;margin-top:6px"><input id="fp" placeholder="Where (home, cinema…)" style="width:100%;margin-top:6px"><textarea id="fx" placeholder="What did you think?" style="margin-top:6px"></textarea><button class="main" id="fsave" style="width:100%;margin-top:6px">🎟 Print my ticket stub</button></div><div class="small">All your stubs are on the big screen.</div>`,r=>{bindStars(r);r.querySelector('#fsave').onclick=()=>{const n=val(r,'fn');if(!n)return;d.films.unshift({id:uid(),n,d:val(r,'fd')||today(),s:+r.querySelector('.starpick').dataset.val||0,x:val(r,'fx'),w:val(r,'fw'),pl:val(r,'fp')});d.watchlist=d.watchlist.filter(w=>w.n.toLowerCase()!==n.toLowerCase());sv();LC.toast('Ticket stub saved 🎟');openHot('filmwall')}});return}
 if(id==='filmwall'){const avg=d.films.length?(d.films.reduce((a,f)=>a+f.s,0)/d.films.length).toFixed(1):'–';panel('Your films',`<div class="row small" style="margin-bottom:6px"><b>${d.films.length}</b> films · average <span class="stars">★</span> ${avg}</div>${d.films.length?d.films.map(f=>`<div class="stub"><span class="tx"><b>${esc(f.n)}</b><br><span class="small">${fmtD(f.d)}${f.w?' · with '+esc(f.w):''}${f.pl?' · '+esc(f.pl):''}</span>${f.x?`<br><span style="font-size:19px">${esc(f.x)}</span>`:''}</span><span class="stars">${starsTxt(f.s)}</span><button class="x" data-del="${f.id}" style="background:none;box-shadow:none;color:#a89cc8">✕</button></div>`).join(''):'<div class="empty">No films yet. Visit the ticket booth to log one.</div>'}`,r=>r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.films=d.films.filter(x=>x.id!==b.dataset.del);sv();openHot('filmwall')}));return}
 if(id==='watch'){panel('Films to watch',`<div class="row"><input id="wn" placeholder="A film you want to see" style="flex:1"><button class="main" id="wadd">Add</button></div>${d.watchlist.map(w=>`<div class="stub"><span class="tx">🍿 ${esc(w.n)}</span><button class="x" data-del="${w.id}" style="background:none;box-shadow:none;color:#a89cc8">✕</button></div>`).join('')||'<div class="empty" style="margin-top:8px">Nothing on your watchlist yet.</div>'}`,r=>{r.querySelector('#wadd').onclick=()=>{const n=val(r,'wn');if(!n)return;d.watchlist.push({id:uid(),n});sv();openHot('watch')};r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.watchlist=d.watchlist.filter(x=>x.id!==b.dataset.del);sv();openHot('watch')})});return}
 if(id==='books'){const S={want:'want to read',reading:'reading',done:'finished'};panel('My books',`<div class="card2"><div class="row"><input id="bn" placeholder="Title" style="flex:2"><input id="ba" placeholder="Author" style="flex:1"></div><div class="row" style="margin-top:6px"><select id="bs">${Object.keys(S).map(k=>`<option value="${k}">${S[k]}</option>`).join('')}</select><button class="main" id="badd">Add to shelf</button></div></div>
  ${Object.keys(S).map(k=>`<h4 style="color:var(--deep);margin:12px 0 4px">${S[k]}</h4>${d.books.filter(b=>b.s===k).map(b=>`<div class="stub" style="border-left-color:#5fb3c4;background:linear-gradient(90deg,#e3f3f7,#fff6e0)"><span class="tx"><b>${esc(b.n)}</b>${b.a?` <span class="small">by ${esc(b.a)}</span>`:''}${k==='done'&&b.fin?`<br><span class="small">finished ${fmtD(b.fin)}</span>`:''}</span><select data-mv="${b.id}">${Object.keys(S).map(x=>`<option value="${x}" ${x===k?'selected':''}>${S[x]}</option>`).join('')}</select><button class="x" data-del="${b.id}" style="background:none;box-shadow:none;color:#a89cc8">✕</button></div>`).join('')||'<div class="empty">Nothing here yet.</div>'}`).join('')}`,r=>{r.querySelector('#badd').onclick=()=>{const n=val(r,'bn');if(!n)return;d.books.unshift({id:uid(),n,a:val(r,'ba'),s:val(r,'bs')});sv();openHot('books')};r.querySelectorAll('[data-mv]').forEach(s=>s.onchange=()=>{const b=d.books.find(x=>x.id===s.dataset.mv);b.s=s.value;if(s.value==='done'){b.fin=today();LC.toast('Finished a book! 📚')}sv();openHot('books')});r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.books=d.books.filter(x=>x.id!==b.dataset.del);sv();openHot('books')})});return}
 if(id==='learn'){panel('Learning notes',`<div class="card2"><input id="ln" placeholder="Topic (a course, a skill, a paper…)" style="width:100%"><textarea id="lx" placeholder="What I learned" style="margin-top:6px"></textarea><button class="main" id="ladd" style="width:100%;margin-top:6px">Save note</button></div>${d.learn.map(l=>`<div class="card2"><h4>${esc(l.n)} <span class="small">${fmtD(l.d)}</span></h4><div style="white-space:pre-wrap">${esc(l.x)}</div><button data-del="${l.id}" style="margin-top:6px;font-size:19px">Remove</button></div>`).join('')}`,r=>{r.querySelector('#ladd').onclick=()=>{const n=val(r,'ln');if(!n)return;d.learn.unshift({id:uid(),n,x:val(r,'lx'),d:today()});sv();openHot('learn')};r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.learn=d.learn.filter(x=>x.id!==b.dataset.del);sv();openHot('learn')})});return}
 if(id==='quote'){d.quotes=d.quotes||[];panel('Favourite quotes',`<textarea id="qx" placeholder="A line you loved"></textarea><input id="qs" placeholder="From (book, film, person)" style="width:100%;margin-top:6px"><button class="main" id="qadd" style="width:100%;margin-top:6px">Keep it</button>${d.quotes.map(q=>`<div class="card2"><div style="font-style:italic">“${esc(q.x)}”</div><div class="small">${esc(q.s)}</div></div>`).join('')}`,r=>{r.querySelector('#qadd').onclick=()=>{const x=val(r,'qx');if(!x)return;d.quotes.unshift({id:uid(),x,s:val(r,'qs')});sv();openHot('quote')}});return}
 if(id==='recovery'){const rc=d.recovery;panel('Recovery trail',`<div class="card2"><h4>Stage 1 · Recovery</h4><div class="small">A gentle start before training builds up. Add the steps that feel right for you, and tick them off as you go.</div></div>
  ${rc.steps.map(s=>`<div class="it ${s.done?'done':''}" style="display:flex;gap:8px;align-items:center;padding:6px 0"><button class="chk ${s.done?'on':''}" data-t="${s.id}">${s.done?'✓':''}</button><span class="tx" style="flex:1">${esc(s.t)}</span><button class="x" data-del="${s.id}" style="background:none;box-shadow:none;color:#a89cc8">✕</button></div>`).join('')||'<div class="empty">No steps yet.</div>'}
  <div class="row" style="margin-top:8px"><input id="rsn" placeholder="Add a gentle step (e.g. a 10-minute walk)" style="flex:1"><button class="main" id="rsadd">Add</button></div>
  <div class="card2" style="margin-top:12px"><h4>Notes</h4><textarea id="rcn" placeholder="How is your body feeling?">${esc(rc.note)}</textarea><button id="rcsave" style="margin-top:6px">Save notes</button></div>
  <div class="small">Later stages unlock as you finish this one: lifting, jiu-jitsu, then rock climbing and calisthenics.</div>`,r=>{r.querySelector('#rsadd').onclick=()=>{const t=val(r,'rsn');if(!t)return;rc.steps.push({id:uid(),t,done:false});sv();openHot('recovery')};r.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const s=rc.steps.find(x=>x.id===b.dataset.t);s.done=!s.done;sv();if(s.done)LC.toast('A step along the recovery trail 🌱');openHot('recovery')});r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{rc.steps=rc.steps.filter(x=>x.id!==b.dataset.del);sv();openHot('recovery')});r.querySelector('#rcsave').onclick=()=>{rc.note=val(r,'rcn');sv();LC.toast('Notes saved')}});return}
 if(id==='workout'){const T=['Lifting','Jiu-jitsu','Rock climbing','Calisthenics','Walk','Stretch / mobility','Other'];panel('Training log',`<div class="card2"><div class="row"><select id="wt">${T.map(x=>`<option>${x}</option>`).join('')}</select><input id="wm" type="number" placeholder="minutes" style="width:100px"><input id="wd" type="date" value="${today()}"></div><div class="row" style="margin-top:6px"><span class="small">How hard did it feel?</span>${starPicker('wf',3)}</div><textarea id="wx" placeholder="What you did (sets, reps, techniques…)" style="margin-top:6px"></textarea><button class="main" id="wadd" style="width:100%;margin-top:6px">Log session</button></div>
  ${d.workouts.slice(0,30).map(w=>`<div class="stub" style="border-left-color:#8fc79a;background:linear-gradient(90deg,#e6f6ea,#fff6e0)"><span class="tx"><b>${esc(w.t)}</b> ${w.m?`· ${w.m} min`:''}<br><span class="small">${fmtD(w.d)} · effort ${'●'.repeat(w.f||0)}</span>${w.x?`<br><span style="font-size:19px;white-space:pre-wrap">${esc(w.x)}</span>`:''}</span><button class="x" data-del="${w.id}" style="background:none;box-shadow:none;color:#a89cc8">✕</button></div>`).join('')}`,r=>{bindStars(r);r.querySelector('#wadd').onclick=()=>{d.workouts.unshift({id:uid(),t:val(r,'wt'),m:+val(r,'wm')||0,d:val(r,'wd')||today(),f:+r.querySelector('.starpick').dataset.val||0,x:val(r,'wx')});sv();LC.toast('Session logged 💪');openHot('workout')};r.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{d.workouts=d.workouts.filter(x=>x.id!==b.dataset.del);sv();openHot('workout')})});return}
 if(id==='food'){const g=d.protein[today()]||0;const last=[...Array(7)].map((_,i)=>LC.dayOff(i-6));panel('Food + protein',`<div class="card2"><h4>Today's protein</h4><div style="height:18px;border-radius:9px;background:#f1e2ea;overflow:hidden"><div style="height:100%;width:${Math.min(100,g/d.proteinGoal*100)}%;background:linear-gradient(90deg,#8fd3a6,#5fb3c4)"></div></div><div class="row" style="justify-content:space-between;margin-top:4px"><b>${g} g</b><span class="small">goal ${d.proteinGoal} g</span></div>
  <div class="row" style="margin-top:8px">${[10,20,30].map(n=>`<button data-add="${n}">+${n} g</button>`).join('')}<input id="pg" type="number" placeholder="g" style="width:70px"><button class="main" id="padd">Add</button></div>
  <div class="row" style="margin-top:8px"><span class="small">Daily goal</span><input id="pgoal" type="number" value="${d.proteinGoal}" style="width:80px"><button id="psg" style="font-size:19px">Set</button></div></div>
  <div class="card2"><h4>This week</h4><div class="row" style="align-items:flex-end;gap:6px;height:90px">${last.map(k=>{const v=d.protein[k]||0;return`<div style="flex:1;text-align:center;font-size:18px"><div style="height:${Math.min(70,v/d.proteinGoal*60)}px;background:${v>=d.proteinGoal?'#8fd3a6':'#d8cdf0'};border-radius:6px 6px 0 0"></div>${new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'narrow'})}</div>`}).join('')}</div></div>
  <div class="small">Recipes with protein amounts are in the recipe book.</div>`,r=>{const addG=n=>{d.protein[today()]=(d.protein[today()]||0)+n;sv();openHot('food')};r.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addG(+b.dataset.add));r.querySelector('#padd').onclick=()=>{const n=+val(r,'pg');if(n)addG(n)};r.querySelector('#psg').onclick=()=>{const n=+val(r,'pgoal');if(n>0){d.proteinGoal=n;sv();openHot('food')}}});return}
 if(id==='body'){const pts=d.body.slice().sort((a,b)=>a.d<b.d?-1:1);const sm=pts.map((p,i)=>{const w=pts.slice(Math.max(0,i-4),i+1);return w.reduce((a,x)=>a+x.v,0)/w.length});let svg='';if(pts.length>1){const mn=Math.min(...sm)-1,mx=Math.max(...sm)+1;svg=`<svg viewBox="0 0 300 110" style="width:100%;height:120px"><path d="${sm.map((v,i)=>`${i?'L':'M'}${10+i/(sm.length-1)*280},${100-(v-mn)/(mx-mn)*90}`).join(' ')}" fill="none" stroke="#9f8ad6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
  panel('Body trend',`<div class="card2"><div class="small">A gentle, smoothed trend so single days don't matter. Use whatever you like to track: weight, waist, or something else.</div><div class="row" style="margin-top:8px"><input id="bv" type="number" step=".1" placeholder="value" style="width:110px"><input id="bd" type="date" value="${today()}"><button class="main" id="badd">Add</button></div></div><div class="card2"><h4>Your trend</h4>${svg||'<div class="empty">Add two or more entries to see the trend.</div>'}<div class="small">${pts.length} entries</div></div>`,r=>{r.querySelector('#badd').onclick=()=>{const v=+val(r,'bv');if(!v)return;d.body.push({d:val(r,'bd')||today(),v});sv();openHot('body')}});return}
 if(id==='climbs'){LC.openSat('goals');return}
 if(id==='maptable'){panel('Map table',`<div class="card2"><h4>Your world map</h4><div>The world map of real places is coming in the next pieces. Until then, every goal you add in the satchel rises as a real mountain east of Basecamp.</div></div>`);return}
 if(id==='gear'){panel('Gear shelf',`<div class="card2"><h4>Trip prep</h4><div>Packing lists and training plans for each climb are coming with the world map piece.</div></div>`);return}
 if(id==='scope'){panel('Telescope',`<div class="card2"><h4>Tonight's sky</h4><div>Soon this will show the real sunset and sunrise times where you are, the moon phase, and dark-sky places to visit for stargazing and the northern lights.</div></div>`);return}
 if(id==='mind'){mindMap();return}
}

// ---------- star chart (mind map) ----------
function mindMap(){const d=D();const mm=d.mind;
 panel('Star chart',`<div class="small">Everything you're working on, as constellations. Drag stars around. Click a star, then pick another to link them.</div><div id="mindWrap"><canvas id="mindCv"></canvas></div>
 <div class="row"><input id="mn" placeholder="Add a star (an idea, goal, person…)" style="flex:1"><button class="main" id="madd">Add star</button></div><div id="msel" class="small" style="margin-top:8px"></div><div class="small" style="margin-top:8px">⭐ <span style="color:#d9a520">projects</span> · tasks · <span style="color:#4aa36a">habits</span> · <span style="color:#c9a020">wishes</span> · <span style="color:#7d63c2">ideas</span> · <span style="color:#4a8ac0">books</span> · <span style="color:#8a6ac0">your own stars</span></div>`,r=>{
 const nodes=[],idx={};const addN=(id,label,kind,r)=>{if(idx[id])return idx[id];const p=mm.pos[id]||{x:Math.random()*300-150,y:Math.random()*200-100};const n={id,label,kind,r,x:p.x,y:p.y,vx:0,vy:0};nodes.push(n);idx[id]=n;return n};const links=[];
 const COL={project:'#ffd27a',task:'#fff6e8',habit:'#8fd3a6',wish:'#ffe08a',idea:'#bba8e6',book:'#8fc7f0',star:'#c9a7f5'};
 D().projects.forEach(p=>addN('p:'+p,p,'project',9));
 D().tasks.filter(k=>k.st!=='done').slice(0,40).forEach(k=>{addN('t:'+k.id,k.t,'task',4);links.push(['t:'+k.id,'p:'+k.p])});
 D().habits.forEach(h=>addN('h:'+h.id,h.name,'habit',5));
 D().jars.wish.slice(0,12).forEach(w=>addN('w:'+w.id,w.t,'wish',5));D().jars.idea.slice(0,12).forEach(w=>addN('i:'+w.id,w.t,'idea',5));
 (d.books||[]).filter(b=>b.s!=='done').slice(0,10).forEach(b=>addN('b:'+b.id,b.n,'book',5));
 mm.stars.forEach(s=>addN('s:'+s.id,s.t,'star',7));
 mm.links.forEach(l=>links.push(l));
 const cv=r.querySelector('#mindCv');const W=cv.clientWidth,H=cv.clientHeight;cv.width=W*2;cv.height=H*2;const g=cv.getContext('2d');g.scale(2,2);
 let sel=null,drag=null,hover=null,raf;const bgStars=[...Array(90)].map(()=>[Math.random()*W,Math.random()*H,Math.random()*1.2]);
 function step(){for(const a of nodes){a.vx*=.85;a.vy*=.85;a.vx-=a.x*.004;a.vy-=a.y*.006}
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j];let dx=a.x-b.x,dy=a.y-b.y;const d2=dx*dx+dy*dy+.1;if(d2>40000)continue;const f=55/d2;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}
  for(const [p,q] of links){const a=idx[p],b=idx[q];if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y;const L=Math.hypot(dx,dy)||1;const f=(L-55)*.01;a.vx+=dx/L*f;a.vy+=dy/L*f;b.vx-=dx/L*f;b.vy-=dy/L*f}
  for(const a of nodes)if(a!==drag){a.x+=a.vx;a.y+=a.vy;a.x=Math.max(-W/2+10,Math.min(W/2-10,a.x));a.y=Math.max(-H/2+10,Math.min(H/2-10,a.y))}}
 function draw(t){g.clearRect(0,0,W,H);bgStars.forEach(([x,y,s])=>{g.fillStyle=`rgba(255,250,230,${.3+.3*Math.sin(t/700+x)})`;g.fillRect(x,y,s,s)});g.save();g.translate(W/2,H/2);
  g.strokeStyle='rgba(200,215,255,.35)';g.lineWidth=1;for(const [p,q] of links){const a=idx[p],b=idx[q];if(!a||!b)continue;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
  for(const n of nodes){const c=COL[n.kind];const gr=g.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*3);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(n.x,n.y,n.r*3,0,6.3);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(n.x,n.y,n.r*.45+(n===sel?2:0),0,6.3);g.fill();
   if(nodes.length<26||n.kind==='project'||n.kind==='star'||n===hover||n===sel){g.fillStyle='rgba(255,248,235,.95)';g.font=(n.kind==='project'?'bold 12px':'11px')+' system-ui';g.textAlign='center';g.fillText(n.label.length>28?n.label.slice(0,27)+'…':n.label,n.x,n.y-n.r*1.6-2)}}
  g.restore()}
 function loop(t){if(!document.body.contains(cv)||!$('roomPanel').classList.contains('on')){nodes.forEach(n=>mm.pos[n.id]={x:n.x,y:n.y});sv();return}step();draw(t);raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop);
 const at=e=>{const b=cv.getBoundingClientRect();const x=e.clientX-b.left-W/2,y=e.clientY-b.top-H/2;let best=null,bd=18;for(const n of nodes){const dd=Math.hypot(n.x-x,n.y-y);if(dd<bd){bd=dd;best=n}}return[best,x,y]};
 const info=()=>{r.querySelector('#msel').innerHTML=sel?`Selected: <b>${esc(sel.label)}</b> (${sel.kind}). Click another star to link it, or click empty sky to deselect.${sel.kind==='star'?' <button id="mdel" style="font-size:19px;padding:4px 10px">Remove star</button>':''}`:'';const md=r.querySelector('#mdel');if(md)md.onclick=()=>{const id=sel.id.slice(2);mm.stars=mm.stars.filter(s=>s.id!==id);mm.links=mm.links.filter(l=>l[0]!==sel.id&&l[1]!==sel.id);sv();mindMap()}};
 let moved=false;cv.onpointerdown=e=>{const [n]=at(e);moved=false;if(n){drag=n;cv.setPointerCapture(e.pointerId)}};
 cv.onpointermove=e=>{const [n,x,y]=at(e);hover=n;if(drag){drag.x=x;drag.y=y;drag.vx=drag.vy=0;moved=true}};
 cv.onpointerup=e=>{const [n]=at(e);if(drag&&moved){drag=null;return}drag=null;if(!n){sel=null;info();return}if(sel&&sel!==n){const L=[sel.id,n.id];if(!mm.links.some(l=>(l[0]===L[0]&&l[1]===L[1])||(l[0]===L[1]&&l[1]===L[0]))){mm.links.push(L);links.push(L);sv();LC.toast('Linked ✨')}sel=null}else sel=n;info()};
 r.querySelector('#madd').onclick=()=>{const t=val(r,'mn');if(!t)return;nodes.forEach(n=>mm.pos[n.id]={x:n.x,y:n.y});mm.stars.push({id:uid(),t});sv();mindMap()}});}
})();
