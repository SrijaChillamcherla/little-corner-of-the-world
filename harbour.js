// Lighthouse Cove as a 3D tabletop diorama (Work mode). Original design, built from simple shapes.
// Falls back to the flat picture if WebGL isn't available or "Flat view" is chosen.
(function(){
if(!window.THREE)return;
let R=null,S,cam,base,wrap,lay,ok=null,running=false,raf=0,st=null,hoverGo=null;
const T=THREE,picks=[],LBL={},dyn={};
const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
function test(){if(ok!==null)return ok;try{const c=document.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){ok=false}return ok}

function add(g,m,x=0,y=0,z=0,p=S,sh=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o}
function tag(o,go){o.userData.go=go;picks.push(o);return o}

function build(){
 R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.85;
 S=new T.Scene();S.background=new T.Color(0xd9d3e6);S.fog=new T.Fog(0xd9d3e6,110,210);
 cam=new T.PerspectiveCamera(30,1,.1,600);
 const hemi=new T.HemisphereLight(0xfff4e6,0x5a4f88,.5);S.add(hemi);dyn.hemi=hemi;
 const sun=new T.DirectionalLight(0xffe2b8,1.15);sun.position.set(-30,50,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40});S.add(sun);dyn.sun=sun;
 // table + plank lines
 add(new T.BoxGeometry(220,3,150),M(0xb98052),0,-5.5,0,S,false);for(let i=-10;i<11;i++)add(new T.BoxGeometry(220,.05,.15),M(0x9f6c45),0,-3.98,i*7,S,false);
 // layered earth base
 const BR=30;[[BR,-4,1.4,0x8a6a50],[BR-.2,-2.6,1.2,0xa98a6a],[BR-.4,-1.4,1.2,0xc9b08a]].forEach(([r,y,h,c])=>add(new T.CylinderGeometry(r,r+.3,h,72),M(c),0,y+h/2,0));
 add(new T.CylinderGeometry(BR-.6,BR-.6,.6,72),M(0x5f9fb8,{roughness:.35}),0,-.2,0);
 // living water
 const wg=new T.CircleGeometry(BR-.8,110,0);wg.rotateX(-Math.PI/2);dyn.wg=wg;dyn.w0=Float32Array.from(wg.attributes.position.array);
 dyn.waterM=M(0x6fb5cc,{roughness:.28,metalness:.05});const water=new T.Mesh(wg,dyn.waterM);water.position.y=.15;water.receiveShadow=true;S.add(water);
 // land
 function land(pts,h,c,y=0){const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.8,bevelThickness:.6,bevelSegments:3,curveSegments:24});g.rotateX(-Math.PI/2);return add(g,M(c),0,y,0)}
 const circ=(a0,a1,r,n)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return[Math.cos(a)*r,Math.sin(a)*r]});
 land([...circ(Math.PI*.55,Math.PI*1.45,BR-1,30),[-6,-12],[-8,2],[-16,10]],1.4,0xeccf96,-.2);
 land([...circ(-Math.PI*.42,Math.PI*.08,BR-1,24),[18,6],[14,-6],[20,-14]],6,0xcfa77a,-.2);
 land([...circ(Math.PI*1.05,Math.PI*1.45,BR-2,16),[-4,-14],[-14,-8]],1.9,0x8cc06e,-.2);
 // grass tufts + little flowers on the town hill and cliff
 const tuft=new T.ConeGeometry(.18,.6,5);const tm=M(0x86ad73);for(let i=0;i<140;i++){const a=Math.PI*(1.07+Math.random()*.36),r=14+Math.random()*13;const x=Math.cos(a)*r,z=Math.sin(a)*r;add(tuft,tm,x,2.05,z,S,false)}
 const fl=new T.SphereGeometry(.16,6,5);[0xf6d6e0,0xfff3c4,0xc9bdf0,0xffffff].forEach(c=>{const m=M(c);for(let i=0;i<14;i++){const a=Math.PI*(1.08+Math.random()*.34),r=15+Math.random()*12;add(fl,m,Math.cos(a)*r,2.2,Math.sin(a)*r,S,false)}});
 for(let i=0;i<40;i++){const a=-Math.PI*(.4-Math.random()*.42),r=19+Math.random()*9;add(tuft,M(0x9db48a),Math.cos(a)*r,6.55,Math.sin(a)*r,S,false)}
 // islet under the lantern room
 add(new T.CylinderGeometry(3.4,3.9,1.4,28),M(0xeccf96),3,.3,-16);
 // town (14 windows that light up as tasks get done)
 const roofs=[0x8a7ab8,0x9f8ad6,0x6f5fa3,0xb39cd9];dyn.wins=[];
 function house(x,z,w,h,c,rc,ry=0,y=1.2,nw=2){const G=new T.Group();G.position.set(x,y,z);G.rotation.y=ry;S.add(G);add(new T.BoxGeometry(w,h,w*.8),M(c),0,h/2,0,G);const r=add(new T.ConeGeometry(w*.78,h*.7,4),M(rc),0,h+h*.35,0,G);r.rotation.y=Math.PI/4;add(new T.BoxGeometry(w*.2,h*.42,.1),M(0x7a5a48),0,h*.21,w*.4+.05,G);
  const ws=[];for(let i=0;i<nw;i++){const m=M(0x8f97ad,{emissive:0xffb040,emissiveIntensity:0});const wx=(i-(nw-1)/2)*w*.44;add(new T.BoxGeometry(w*.22,w*.22,.1),m,wx,h*.68,w*.4+.06,G,false);ws.push(m)}
  const ch=add(new T.BoxGeometry(.5,1.1,.5),M(0x9a8a7a),w*.25,h*1.25,-w*.1,G);return {G,ws}}
 [[-20,-14,4,4,0xe9e1f5,0,.3],[-14,-19,4.2,5,0xf3e6cf,1,.1],[-7,-22,3.6,4,0xdfe8ee,2,-.1],[-24,-6,3.4,3.6,0xefe1e8,3,.5],[-25,-14,3,3.4,0xf6e9da,2,.7],[-18,-22,3.2,3.6,0xe6eef0,3,.2],[-11,-14,3,3.2,0xf3e1e9,0,0]].forEach(([x,z,w,h,c,r,ry])=>{const hh=house(x,z,w,h,c,roofs[r],ry,1.6);dyn.wins.push(...hh.ws)});
 // harbourmaster's office on the pier
 const off=house(-6,-6,6.5,5,0xf6efe2,0x6f5fa3,0,1.2,2);dyn.offW=off.ws;off.G.traverse(o=>{if(o.isMesh)tag(o,'office')});
 add(new T.BoxGeometry(3,.4,10),M(0x8a6a50),-6,1.3,2.5);[-1,1].forEach(s=>[0,3,6].forEach(z=>add(new T.CylinderGeometry(.22,.22,2.4),M(0x6b4a3a),-6+s*1.3,.4,z)));
 [-1,1].forEach(s=>{const p=add(new T.CylinderGeometry(.06,.06,1.6),M(0x6b4a3a),-6+s*1.3,2.3,7);const l=add(new T.SphereGeometry(.2,10,8),M(0xffd98a,{emissive:0xffb040,emissiveIntensity:.8}),-6+s*1.3,3.2,7)});
 // lantern room (ideas)
 const lr=house(3,-16,3.6,3.4,0xefe6d6,0x9f8ad6,0,1);lr.ws.forEach(m=>{m.emissiveIntensity=1;m.color.set(0xffd98a)});lr.G.traverse(o=>{if(o.isMesh)tag(o,'ideas')});
 dyn.lanterns=[];for(let i=0;i<4;i++){const m=add(new T.SphereGeometry(.35,12,10),M(0xffd98a,{emissive:0xffb040,emissiveIntensity:1.2}),1+i*1.3,6+i*.6,-15.5+(i%2),S,false);dyn.lanterns.push(m);tag(m,'ideas')}
 const pl=new T.PointLight(0xffc060,1,12);pl.position.set(3,5,-13);S.add(pl);
 // chart room dome
 const cg=new T.Group();S.add(cg);add(new T.CylinderGeometry(2.4,2.4,2.6,24),M(0xefe6d6),14,7.1,-10,cg);add(new T.SphereGeometry(2.6,24,12,0,Math.PI*2,0,Math.PI/2),M(0x4a3d78),14,8.4,-10,cg);
 for(let i=0;i<7;i++){const a=i*.9;add(new T.SphereGeometry(.12,6,5),M(0xffd98a,{emissive:0xffd060,emissiveIntensity:1}),14+Math.cos(a)*1.7,9.6+Math.sin(i*1.7)*.5,-10+Math.sin(a)*1.7,cg,false)}
 const tel=add(new T.CylinderGeometry(.25,.35,2.4,10),M(0x9a8a7a),15.2,10.2,-10.6,cg);tel.rotation.z=-.8;cg.traverse(o=>{if(o.isMesh)tag(o,'chart')});
 // lighthouse
 const LH=new T.Group();LH.position.set(20,5.8,2);S.add(LH);for(let i=0;i<6;i++)add(new T.CylinderGeometry(1.9-i*.15,2.05-i*.15,2,24),M(i%2?0x9f8ad6:0xfbf6ea),0,1+i*2,0,LH);
 add(new T.CylinderGeometry(1.75,1.75,.3,20),M(0x4a3d78),0,12,0,LH);
 dyn.lampM=M(0xffe7a0,{emissive:0xffd060,emissiveIntensity:.25,transparent:true,opacity:.92});add(new T.CylinderGeometry(1.4,1.4,2,16),dyn.lampM,0,13.1,0,LH,false);add(new T.ConeGeometry(1.9,2,16),M(0x4a3d78),0,15.1,0,LH);add(new T.SphereGeometry(.25,8,6),M(0xffd98a),0,16.3,0,LH);
 LH.traverse(o=>{if(o.isMesh)tag(o,'light')});
 dyn.lampL=new T.PointLight(0xfff0c0,0,40);dyn.lampL.position.set(20,19,2);S.add(dyn.lampL);
 const bg=new T.ConeGeometry(4,30,24,1,true);bg.translate(0,-15,0);bg.rotateZ(Math.PI/2);
 dyn.beam=new T.Group();dyn.beam.position.set(20,18.9,2);S.add(dyn.beam);[0,Math.PI].forEach(r=>{const b=new T.Mesh(bg,new T.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));b.rotation.y=r;dyn.beam.add(b)});dyn.beam.visible=false;
 // reference shed (books on a cliff)
 const sh=house(25.5,-6,3.4,3,0xe2d6c2,0x5f8fb0,-.9,5.6,1);sh.ws[0].color.set(0xe9b949);[0,1,2,3].forEach(i=>add(new T.BoxGeometry(.35,1,.7),M([0x9f8ad6,0xe9b949,0x9cc7c0,0xe6a39a][i]),22.6+i*.1,6.3,-3.6+i*.42,S));sh.G.traverse(o=>{if(o.isMesh)tag(o,'library')});
 // beach basket
 const bk=new T.Group();bk.position.set(-19,1.4,6);S.add(bk);add(new T.CylinderGeometry(1.4,1.1,1.2,16),M(0xc9a77a),0,0,0,bk);const hb=new T.Mesh(new T.TorusGeometry(1.1,.12,8,24,Math.PI),M(0xa9875e));hb.position.y=.6;bk.add(hb);
 [[0xa9d3c9,-.5],[0xc9bdf0,0],[0xf2d38a,.5]].forEach(([c,o])=>add(new T.CylinderGeometry(.22,.22,.9,10),M(c),o,.9,0,bk));add(new T.SphereGeometry(.3,10,8),M(0xe9b949),.6,.9,.5,bk);
 add(new T.CylinderGeometry(.05,.05,3.4),M(0x8a6a50),-2.2,1.2,-1,bk);const um=add(new T.ConeGeometry(2.2,1,16,1,true),M(0xe6a39a,{side:T.DoubleSide}),-2.2,3,-1,bk);
 bk.traverse(o=>{if(o.isMesh)tag(o,'basket')});
 // shells + starfish on the beach
 for(let i=0;i<10;i++)add(new T.SphereGeometry(.22,8,6,0,Math.PI*2,0,Math.PI/2),M([0xfbe3d6,0xf6efe2,0xe6a39a][i%3]),-26+Math.random()*12,1.25,-2+Math.random()*16,S,false);
 // explorer (lantern keeper) + Cooper on the pier
 const P=new T.Group();P.position.set(-6.2,1.5,5.6);P.rotation.y=.5;S.add(P);dyn.P=P;
 add(new T.ConeGeometry(.8,2,20),M(0x2f8a8a),0,1,0,P);for(let i=0;i<5;i++)add(new T.SphereGeometry(.07,6,5),M(0xfff3c4,{emissive:0xffe7a0,emissiveIntensity:.8}),Math.cos(i*1.3)*.55,.6+i*.22,Math.sin(i*1.3)*.55+.2,P,false);
 add(new T.SphereGeometry(.58,20,16),M(0xf0c9a0),0,2.3,0,P);add(new T.SphereGeometry(.63,20,16,0,Math.PI*2,0,Math.PI*.56),M(0x1b1414),0,2.38,-.03,P);add(new T.SphereGeometry(.27,14,10),M(0x1b1414),0,3.05,-.05,P);
 [-1,1].forEach(s=>add(new T.SphereGeometry(.07,8,6),M(0x241b2e),s*.2,2.33,.53,P,false));[-1,1].forEach(s=>add(new T.SphereGeometry(.09,8,6),M(0xf2a4a4),s*.33,2.18,.45,P,false));
 add(new T.BoxGeometry(.9,1,.45),M(0xa9875e),0,1.4,-.62,P);
 add(new T.CylinderGeometry(.045,.045,2.6),M(0x6b4a3a),.85,1.3,.15,P);dyn.lan=add(new T.SphereGeometry(.24,12,10),M(0xffd98a,{emissive:0xffb040,emissiveIntensity:1.4}),.85,2.75,.15,P,false);
 const ll=new T.PointLight(0xffb060,.9,7);ll.position.set(-5.3,4.4,6);S.add(ll);
 const F=new T.Group();F.position.set(-4.9,1.5,6.6);F.rotation.y=-.5;S.add(F);dyn.F=F;const or=M(0xe0803a),wh=M(0xfbf3e6);
 add(new T.SphereGeometry(.5,16,12),or,0,.55,0,F).scale.set(1,.8,1.4);add(new T.SphereGeometry(.38,16,12),or,0,1,.6,F);add(new T.SphereGeometry(.18,10,8),wh,0,.92,.92,F);
 [-1,1].forEach(s=>add(new T.ConeGeometry(.13,.35,8),or,s*.18,1.4,.55,F));
 dyn.tail=new T.Group();dyn.tail.position.set(0,.7,-.6);F.add(dyn.tail);const tm2=M(0xffd98a,{emissive:0xffc060,emissiveIntensity:1.3});const tl=add(new T.SphereGeometry(.36,14,10),tm2,0,.15,-.45,dyn.tail,false);tl.scale.set(.8,.8,1.6);dyn.tailM=tm2;
 // boats + sailing-home boats are added in update()
 dyn.boats=new T.Group();S.add(dyn.boats);
 // wave rings
 dyn.rings=[];for(let k=0;k<12;k++){const r=6+k*1.6;const t=new T.Mesh(new T.TorusGeometry(r,.06,4,60,.5+Math.random()*.6),new T.MeshBasicMaterial({color:0xe8f4f8,transparent:true,opacity:.55}));t.rotation.x=-Math.PI/2;t.rotation.z=Math.random()*6;t.position.set(4,.45,8);S.add(t);dyn.rings.push(t)}
 // floating clouds + gulls
 dyn.clouds=[];[[-24,24,-30],[8,27,-34],[30,22,-20],[-36,20,10]].forEach(([x,y,z],i)=>{const G=new T.Group();G.position.set(x,y,z);S.add(G);[[0,0,0,2.2],[2,-.4,.3,1.6],[-2,-.5,.2,1.5],[.8,.9,0,1.5]].forEach(([a,b,c,r])=>add(new T.SphereGeometry(r,16,12),M(0xffffff,{roughness:1}),a,b,c,G,false));dyn.clouds.push(G)});
 dyn.gulls=[];const gm=new T.MeshBasicMaterial({color:0xfbf6ea,side:T.DoubleSide});for(let i=0;i<3;i++){const s=new T.Shape();s.moveTo(-.8,.2);s.quadraticCurveTo(-.4,.45,0,0);s.quadraticCurveTo(.4,.45,.8,.2);s.quadraticCurveTo(.4,.25,0,.08);s.quadraticCurveTo(-.4,.25,-.8,.2);const g=new T.Mesh(new T.ShapeGeometry(s),gm);g.rotation.x=-1.2;S.add(g);dyn.gulls.push(g)}
 // stars (night) + rain (focus)
 const sp=new Float32Array(600*3);for(let i=0;i<600;i++){const a=Math.random()*6.28,r=60+Math.random()*80;sp[i*3]=Math.cos(a)*r;sp[i*3+1]=20+Math.random()*60;sp[i*3+2]=-40-Math.random()*80}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));dyn.stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.6,transparent:true,opacity:.8}));S.add(dyn.stars);
 const NR=1400,rp=new Float32Array(NR*6);for(let i=0;i<NR;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*32,x=Math.cos(a)*r,z=Math.sin(a)*r,y=Math.random()*34;rp.set([x,y,z,x-.08,y-.9,z],i*6)}
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));dyn.rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xdfe7f2,transparent:true,opacity:.5}));dyn.rain.visible=false;S.add(dyn.rain);
 dyn.ray=new T.Raycaster();
}

// ---------- boats (one per active project) ----------
const SLOTS=[[2,5],[10,14],[0,17],[12,4],[6,22],[-4,10],[7,9],[13,20],[2,11],[-2,23],[9,0],[4,16],[11,25],[-6,17],[15,10],[6,3]];
const SC=[0xb9a6e8,0xe9b949,0x9cc7c0,0xe6a39a,0xa9c0e8,0xc7b38f];
function boat(col,hold,flag){const G=new T.Group();add(new T.BoxGeometry(3,.7,1.2),M(0x7a5a48),0,0,0,G);add(new T.BoxGeometry(2.2,.3,1),M(0x8f6a52),0,.45,0,G);add(new T.CylinderGeometry(.07,.07,3.6),M(0x6b4a3a),0,2,0,G);
 const s=new T.Shape();s.moveTo(0,0);s.lineTo(1.5,0);s.lineTo(0,3);add(new T.ShapeGeometry(s),M(hold?0xc9c6d2:col,{side:T.DoubleSide}),.06,.5,0,G);
 const s2=new T.Shape();s2.moveTo(0,0);s2.lineTo(-1.1,0);s2.lineTo(0,2.5);add(new T.ShapeGeometry(s2),M(0xfbf6ea,{side:T.DoubleSide}),-.06,.5,0,G);
 if(flag){const f=new T.Shape();f.moveTo(0,0);f.lineTo(-.9,.25);f.lineTo(0,.5);add(new T.ShapeGeometry(f),M(0xe6a39a,{side:T.DoubleSide}),0,3.5,0,G)}return G}
let sig='';
function rebuildBoats(){const B=dyn.boats;while(B.children.length)B.remove(B.children[0]);for(let i=picks.length-1;i>=0;i--)if(picks[i].userData.boat)picks.splice(i,1);
 dyn.bl=[];st.projects.slice(0,SLOTS.length).forEach((p,i)=>{const [x,z]=SLOTS[i];const G=boat(SC[i%6],p.st==='hold',!!p.mile);G.position.set(x,.5,z);G.rotation.y=.4-i*.37;G.scale.setScalar(1.05);B.add(G);
  G.traverse(o=>{if(o.isMesh){o.userData.go='proj|'+p.id;o.userData.boat=1;picks.push(o)}});dyn.bl.push({G,p,x,z,i,moor:p.st==='notstarted'})});
 dyn.sail=[];st.sailing.forEach((p,i)=>{const G=boat(0xffd98a,false,false);G.position.set(4+i*2,.5,-2);G.rotation.y=Math.PI/2+.3;B.add(G);dyn.sail.push({G,t0:performance.now()+i*1500})});
 lay.querySelectorAll('.h3b').forEach(e=>e.remove());dyn.bl.forEach(b=>{const p=b.p;const d=document.createElement('div');d.className='h3l h3b whot';d.dataset.go='proj|'+p.id;d.title=p.n+(p.mile?' · next: '+p.mile:'');
  d.innerHTML=`<b>${({hold:'💤 ',waiting:'⏳ ',notstarted:'⚓ '}[p.st]||'')}${esc(p.n.length>24?p.n.slice(0,23)+'…':p.n)} · ${Math.round(p.pr*100)}%</b>${p.mile?`<i>🚩 ${esc(p.mile.length>26?p.mile.slice(0,25)+'…':p.mile)}</i>`:''}`;lay.appendChild(d);b.el=d});
 if(st.projects.length>SLOTS.length){const d=document.createElement('div');d.className='h3l h3b whot';d.dataset.go='office|projects';d.innerHTML=`<b>+${st.projects.length-SLOTS.length} more boats in the office</b>`;lay.appendChild(d);dyn.more=d}else dyn.more=null}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- place labels ----------
const PL=[['light','Lighthouse','focus · shutdown',20,22.5,3],['office',"Harbourmaster's office",'tracker · tasks · today',-8,12,-5],['ideas','Lantern room','grow your ideas',2,7.6,-15],['chart','Chart room','star map of your work',12.5,10.8,-11],['library','Reference shed','papers · to learn',25.5,9.6,-5.5],['basket','Beach basket','notes · wins · habits',-19,6.5,6]];
function mkLabels(){PL.forEach(([go,t,s,x,y,z])=>{const d=document.createElement('div');d.className='h3l h3p whot';d.dataset.go=go;d.innerHTML=`<b>${t}</b><i>${s}</i>`;lay.appendChild(d);LBL[go]={el:d,v:new T.Vector3(x,y,z),sub:d.querySelector('i')}})}

// ---------- mount / update ----------
function css(){if(document.getElementById('h3css'))return;const c=document.createElement('style');c.id='h3css';c.textContent=`
#h3w{position:absolute;inset:0}#h3w canvas{display:block;width:100%;height:100%}#h3w.hov canvas{cursor:pointer}
#h3lay{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.h3l{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;background:rgba(251,246,234,.95);border:2px solid #c9bdf0;border-radius:14px;padding:4px 14px 5px;text-align:center;color:#4a3d78;white-space:nowrap;box-shadow:0 3px 10px rgba(74,61,120,.14);transition:background .15s,transform .05s;will-change:transform}
.h3l b{display:block;font-size:21px;font-weight:800;line-height:1.2}.h3l i{display:block;font-style:normal;font-size:15px;font-weight:700;color:#6a5f86}
.h3l.h3b{border-width:1.5px;border-radius:10px;padding:2px 9px;text-align:left;opacity:.94}.h3l.h3b b{font-size:16px;font-weight:700}.h3l.h3b i{font-size:14px}
.h3l:hover,.h3l.hi{background:#fff7dc;border-color:#9f8ad6}
#work.calm .h3l{transition:none}`;document.head.appendChild(c)}
function mount(box){if(!R){build();css()}if(!wrap){wrap=document.createElement('div');wrap.id='h3w';wrap.appendChild(R.domElement);lay=document.createElement('div');lay.id='h3lay';wrap.appendChild(lay);mkLabels();
  R.domElement.addEventListener('click',e=>{const g=pick(e);if(g&&window.WORKI)WORKI.openP(g)});
  R.domElement.addEventListener('mousemove',e=>{const g=pick(e);if(g!==hoverGo){hoverGo=g;wrap.classList.toggle('hov',!!g);lay.querySelectorAll('.hi').forEach(x=>x.classList.remove('hi'));if(g){const l=g.startsWith('proj|')?lay.querySelector(`[data-go="${g}"]`):LBL[g]&&LBL[g].el;if(l)l.classList.add('hi')}}});
  addEventListener('resize',size)}
 if(wrap.parentNode!==box){box.innerHTML='';box.appendChild(wrap)}size();if(!running){running=true;last=performance.now();loop()}}
function pick(e){const r=R.domElement.getBoundingClientRect();const v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);dyn.ray.setFromCamera(v,cam);const h=dyn.ray.intersectObjects(picks,false)[0];return h?h.object.userData.go:null}
function size(){if(!wrap||!wrap.parentNode)return;const w=wrap.clientWidth||innerWidth,h=wrap.clientHeight||innerHeight;R.setSize(w,h,false);cam.aspect=w/h;
 // fit the round table, and slide it right of the Today card on wide screens
 const side=w>900?Math.min(380,w*.28):0;const fitW=(w-side)/w;const vf=Math.tan(15*Math.PI/180);const need=Math.max(27/vf,(34/(vf*cam.aspect*fitW)));const d=need*1.02;S.fog.near=d*.85;S.fog.far=d*2;
 cam.position.set(0,d*.66,d*.75);cam.lookAt(1.5,0,1);if(side)cam.setViewOffset(w,h,-side/2,-h*.02,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
function update(state){st=state;if(!R)return;const s2=JSON.stringify([state.projects.map(p=>[p.id,p.n,p.st,Math.round(p.pr*100),p.mile]),state.sailing.map(p=>p.id)]);if(s2!==sig){sig=s2;rebuildBoats()}
 dyn.wins.forEach((m,i)=>{const on=i<state.lit;m.emissiveIntensity=on?1.1:0;m.color.set(on?0xffd98a:(state.night?0x2f3450:0x8f97ad))});
 dyn.offW.forEach((m,i)=>{const on=state.lit>i;m.emissiveIntensity=on?1.1:0;m.color.set(on?0xffd98a:0x9aa3b6)});
 LBL.light.sub.textContent=state.shut?'closed for today ✓':'focus · shutdown';LBL.basket.sub.textContent=state.nb+' notes · wins · habits';szOk=false;
 const nt=state.night,eve=state.eve;const bgc=nt?0x3f4466:eve?0xe8cbd0:0xd9d3e6;S.background.set(bgc);S.fog.color.set(bgc);
 dyn.hemi.intensity=nt?.22:.5;dyn.hemi.color.set(eve?0xffe0cc:0xfff4e6);dyn.sun.intensity=nt?.15:eve?.95:1.15;dyn.sun.color.set(nt?0x9aa6e0:eve?0xffc49a:0xffe2b8);dyn.stars.visible=nt;
 dyn.waterM.color.set(nt?0x4d5f7a:0x6fb5cc);dyn.lampM.emissiveIntensity=state.lamp?1.6:.25;dyn.lampL.intensity=state.lamp?.8:0;dyn.beam.visible=!!state.lamp}
let last=0;
function loop(){if(!running)return;raf=requestAnimationFrame(loop);if(!wrap||!wrap.isConnected||!(window.WORK&&WORK.isOn())){running=false;return}
 const now=performance.now(),t=now/1000;const calm=!!(window.WORKI&&WORKI.W().calm);const k=calm?0:1;const rain=!!(window.WORKI&&WORKI.focusOn&&WORKI.focusOn());
 // water
 const p=dyn.wg.attributes.position,o=dyn.w0;for(let i=0;i<p.count;i++){const x=o[i*3],z=o[i*3+2];p.array[i*3+1]=(Math.sin(x*.5+z*.3+t*1.1*k)*.12+Math.sin(z*.8-t*.8*k)*.08)}p.needsUpdate=true;if(!calm&&((now|0)%3===0))dyn.wg.computeVertexNormals();
 dyn.rings.forEach((r,i)=>{r.rotation.z+=.0008*k*(i%2?1:-1);r.material.opacity=.35+.25*Math.sin(t*.7+i)*k+(calm?.2:0)});
 (dyn.bl||[]).forEach(b=>{const m=b.moor?.3:1;b.G.position.y=.5+Math.sin(t*1.3+b.i)*.14*k*m;b.G.rotation.z=Math.sin(t*1.1+b.i*.7)*.05*k*m;b.G.rotation.x=Math.sin(t*.9+b.i)*.03*k*m});
 (dyn.sail||[]).forEach(s=>{const u=Math.max(0,Math.min(1,(now-s.t0)/14000));s.G.position.set(4+u*12,.5+Math.sin(t*2)*.1,-2-u*24);s.G.scale.setScalar(1.05-u*.5);s.G.visible=u<1});
 dyn.P.position.y=1.5+Math.abs(Math.sin(t*1.6))*.05*k;dyn.lan.material.emissiveIntensity=1.2+Math.sin(t*3)*.3;dyn.tail.rotation.y=Math.sin(t*4)*.45*k;dyn.tailM.emissiveIntensity=1.1+Math.sin(t*2.4)*.5;
 dyn.lanterns.forEach((l,i)=>{l.position.y=6+i*.6+Math.sin(t*.9+i)*.35*k});
 dyn.clouds.forEach((c,i)=>{c.position.x+=Math.sin(t*.1+i)*.004*k});
 dyn.gulls.forEach((g,i)=>{const a=t*.25*k+i*2.1;g.position.set(6+Math.cos(a)*(14+i*3),20+i*1.5+Math.sin(t+i)*.6,-4+Math.sin(a)*(10+i*2));g.rotation.z=-a;g.scale.y=1+Math.sin(t*6+i)*.25*k});
 if(dyn.beam.visible)dyn.beam.rotation.y+=calm?.003:.012;
 dyn.rain.visible=rain;if(rain){const rp=dyn.rain.geometry.attributes.position;const sp=calm?.25:.7;for(let i=0;i<rp.count;i+=2){let y=rp.array[i*3+1]-sp;if(y<0)y+=34;rp.array[i*3+1]=y;rp.array[i*3+4]=y-.9}rp.needsUpdate=true;
  S.background.lerp(new T.Color(0xaab3c6),.05);S.fog.color.copy(S.background)}else if(st){const bgc=st.night?0x3f4466:st.eve?0xe8cbd0:0xd9d3e6;S.background.lerp(new T.Color(bgc),.05);S.fog.color.copy(S.background)}
 dyn.sun.intensity+=((rain?.35:(st&&st.night?.15:st&&st.eve?.95:1.15))-dyn.sun.intensity)*.05;
 R.render(S,cam);place()}
const V=new THREE.Vector3();
let szOk=false,fr=0;if(document.fonts)document.fonts.ready.then(()=>szOk=false);
function place(){const w=R.domElement.clientWidth,h=R.domElement.clientHeight;const done=[];
 const sz=el=>{if(!szOk||!el._w){el._w=el.offsetWidth;el._h=el.offsetHeight}return [el._w,el._h]};if(++fr%40===0)szOk=false;
 const pos=(el,v,mode)=>{V.copy(v).project(cam);if(V.z>1){el.style.display='none';return}el.style.display='';const [ew,eh]=sz(el);
  let x=(V.x+1)/2*w-(mode==='b'?8:ew/2),y=(1-V.y)/2*h-eh;x=Math.max(6,Math.min(w-ew-6,x));
  const hitAt=(x,y)=>y<62||x<4||x+ew>w-4||done.some(r=>x<r[0]+r[2]+3&&x+ew+3>r[0]&&y<r[1]+r[3]+3&&y+eh+3>r[1]);
  const C=mode==='b'?[[0,0],[0,1],[0,-1],[0,2],[0,-2],[0,3],[-1,1],[0,4]]:[[0,0],[0,-1],[.6,0],[-.6,0],[0,1],[-1,0],[1,0],[-.6,1],[.6,1],[0,2],[-1,1]];
  for(const [cx,cy] of C){const nx=x+cx*(ew+6),ny=y+cy*(eh+4);if(!hitAt(nx,ny)){x=nx;y=ny;break}}
  done.push([x,y,ew,eh]);el.style.transform=`translate(${x|0}px,${y|0}px)`};
 Object.values(LBL).forEach(l=>pos(l.el,l.v,'p'));(dyn.bl||[]).forEach(b=>{if(!b.el)return;V.set(b.x+1.3,3.2+b.G.position.y,b.z);pos(b.el,V,'b')});if(dyn.more)pos(dyn.more,new T.Vector3(4,2,28),'b');szOk=true}
window.HARBOUR={ok:test,show(box,state){if(!test())return false;try{mount(box);update(state);return true}catch(e){console.warn('harbour 3D off',e);ok=false;return false}},stop(){running=false;cancelAnimationFrame(raf)}};
})();
