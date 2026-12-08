{
THREE.ColorManagement.legacyMode=false;
const R=new THREE.WebGLRenderer({antialias:true});window.RENDERER=R;const PRMAX=Math.min(devicePixelRatio,1.5);let PRX=Math.min(PRMAX,1.25);R.setPixelRatio(PRX);R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.outputEncoding=THREE.sRGBEncoding;
document.getElementById('world').appendChild(R.domElement);
const BF=[],PET=[];
const S=new THREE.Scene();
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// sky
const sc=document.createElement('canvas');sc.width=4;sc.height=512;const g=sc.getContext('2d');const gr=g.createLinearGradient(0,0,0,512);
gr.addColorStop(0,'#5a6fc8');gr.addColorStop(.4,'#a9b8ee');gr.addColorStop(.7,'#f6cfe0');gr.addColorStop(1,'#ffcf9e');g.fillStyle=gr;g.fillRect(0,0,4,512);
const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;S.background=st;window.SKYC=sc;window.SKYT=st;
S.fog=new THREE.Fog(0xf3d2dc,110,420);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,metalness:0,flatShading:false},o));
const add=(geo,mat,x=0,y=0,z=0,parent=S)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
// lights
const hemi=new THREE.HemisphereLight(0xe8d6ff,0x4a6f5a,.5);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffd29a,2.6);sun.position.set(70,45,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:250});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;S.add(sun);S.add(sun.target);
// ground (big world)
const PATHS={
 west:[[-3,22],[-30,18],[-60,10],[-95,6],[-125,4],[-150,6],[-166,9]],
 east:[[6,12],[30,4],[60,-10],[95,-28],[120,-40],[140,-34],[158,-52],[170,-74],[184,-66],[190,-72]],
 north:[[-8,-50],[-20,-70],[-40,-88],[-58,-90],[-60,-118],[-45,-140],[-30,-160]],
 se:[[6,30],[30,45],[55,62],[80,76],[92,84]],
 sw:[[-6,32],[-25,50],[-48,72],[-70,88]],
 garden:[[-8,-50],[-22,-47],[-37,-44]],
 fit:[[30,4],[44,12],[54,19]],
 mindg:[[-30,18],[-38,26],[-42,31]],
 friends:[[30,45],[26,58],[23,66]],
 lookout:[[-95,6],[-104,-14],[-112,-34],[-118,-50],[-121,-58]]};
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az;const t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(px-ax-dx*t,pz-az-dz*t)};
const pathDist=(x,z)=>{let m=1e9;for(const k in PATHS){const p=PATHS[k];for(let i=0;i<p.length-1;i++)m=Math.min(m,segD(x,z,p[i][0],p[i][1],p[i+1][0],p[i+1][1]))}return m};
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const GLADE=[272,262],GLADE_R=22;window.GLADE=GLADE;const SUMMIT=[190,-72],POND=[-62,-108],LIGHT=[-172,10],GARDEN=[-50,-44],FIT=[60,22],MINDG=[-46,36],FRIENDS=[22,74];
const GOAL_SLOTS=[[150,-128],[100,-163],[168,-16],[142,40],[55,-186],[122,-98],[175,-98]];
function computePeaks(){const L=window.LC;if(!L)return[];const d=L.D;d.goals=d.goals||[];let dirty=false;const used=new Set(d.goals.filter(g=>g.slot!=null).map(g=>g.slot));
 d.goals.forEach(g=>{if(g.slot==null){for(let i=0;i<GOAL_SLOTS.length;i++)if(!used.has(i)){g.slot=i;used.add(i);dirty=true;break}}});if(dirty)L.save();
 return d.goals.filter(g=>g.slot!=null&&g.slot<GOAL_SLOTS.length).map(g=>{const [x,z]=GOAL_SLOTS[g.slot];const trek=g.kind==='trek';return{g,x,z,h:trek?30:52+(g.slot%3)*7,s:trek?18:15}})}
window.GOAL_PEAKS=computePeaks();window.TERRAIN_PEAKS=GOAL_PEAKS.slice();
function terrain(x,z){
 let y=Math.sin(x*.07)*1.2+Math.cos(z*.06)*1.1+Math.sin((x+z)*.03)*1.5;
 const nearPath=Math.abs(x-Math.sin(z*.08)*4)<6&&z>-30&&z<40;if(nearPath)y*=.15;
 if(Math.hypot(x,z+32)<14)y=Math.min(y,.3);
 const far=sstep(55,110,Math.hypot(x,z+10));
 y+=far*(5+Math.sin(x*.016)*4+Math.cos(z*.019)*3.5+Math.sin((x-z)*.011)*3);
 const pd=pathDist(x,z);if(far>0&&pd<7)y*=1-far*(1-pd/7)*.75;
 y+=50*Math.exp(-((x-SUMMIT[0])**2+(z-SUMMIT[1])**2)/(2*48*48));
 y+=18*Math.exp(-((x-120)**2+(z+150)**2)/(2*35*35));
 y+=9*Math.exp(-((x+118)**2+(z+60)**2)/(2*13*13));
 if(x<-132)y-=(-132-x)*.2;
 for(const P of TERRAIN_PEAKS){const d2=(x-P.x)**2+(z-P.z)**2;if(d2<(P.s*4)**2)y+=P.h*Math.exp(-d2/(2*P.s*P.s))}
 y+=6*Math.exp(-((x-FIT[0])**2+(z-FIT[1])**2)/(2*13*13));
 y+=7*Math.exp(-((x-LIGHT[0])**2+(z-LIGHT[1])**2)/(2*11*11));
 const pd2=Math.hypot(x-POND[0],z-POND[1]);if(pd2<28)y-=(28-pd2)*.28;
 {const gd=Math.hypot(x-GLADE[0],z-GLADE[1]);if(gd<46){const k=sstep(46,32,gd);const bowl=gd<23?0:Math.pow((gd-23)/14,1.5)*16;const pq=Math.hypot(x-GLADE[0]-7,z-GLADE[1]+5);const py=pq<6.5?-(6.5-pq)*.4:0;y=y*(1-k)+(3+bowl+py+Math.sin(x*.4)*Math.cos(z*.35)*.15)*k}}
 return y-1;
}
const GS=640,GN=220,GSTEP=GS/GN;const HG=new Float32Array((GN+1)*(GN+1));
const gg=new THREE.PlaneGeometry(GS,GS,GN,GN);gg.rotateX(-Math.PI/2);
const pos=gg.attributes.position;const gcol=[];const cA=new THREE.Color(0x7cbf62),cB=new THREE.Color(0x96cc6a),cSand=new THREE.Color(0xf1dcae),cRock=new THREE.Color(0xa7a3b8),cSnow=new THREE.Color(0xffffff),cDeep=new THREE.Color(0x5e9f5a),cc=new THREE.Color();
function paintGround(){gcol.length=0;for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);const y=terrain(x,z);pos.setY(i,y);const ix=Math.round((x+GS/2)/GSTEP),iz=Math.round((z+GS/2)/GSTEP);HG[iz*(GN+1)+ix]=y;
 cc.copy(cA).lerp(cB,.5+.5*Math.sin(x*.05+z*.04));
 if(x<-126&&y<1.5)cc.lerp(cSand,sstep(-126,-138,x));
 if(Math.hypot(x-POND[0],z-POND[1])<30&&y<-1.6)cc.copy(cSand);
 if(y>10)cc.lerp(cDeep,sstep(10,24,y));if(y>38)cc.lerp(cRock,sstep(38,50,y));if(y>56)cc.lerp(cSnow,sstep(56,60,y));
 if(pathDist(x,z)<3.2&&Math.hypot(x,z+10)>45)cc.lerp(new THREE.Color(0xe2c99a),.75);
 {const gd=Math.hypot(x-GLADE[0],z-GLADE[1]);if(gd<40){cc.lerp(new THREE.Color(.5+.5*Math.sin(x*1.3+z)>.5?0x5d8f4e:0x6f9e58),sstep(40,30,gd)*.85);if(Math.hypot(x-GLADE[0]-7,z-GLADE[1]+5)<7.5)cc.lerp(new THREE.Color(0x8b7a5a),.5)}}
 gcol.push(cc.r,cc.g,cc.b)}
}paintGround();
gg.setAttribute('color',new THREE.Float32BufferAttribute(gcol,3));gg.computeVertexNormals();
window.REGROUND=()=>{paintGround();pos.needsUpdate=true;gg.attributes.color.array.set(gcol);gg.attributes.color.needsUpdate=true;gg.computeVertexNormals()};
window.GROUND=add(gg,M(0xffffff,{flatShading:false,vertexColors:true}));
const isWater=(x,z)=>(x<-128&&heightAt(x,z)<-2.4)||(Math.hypot(x-POND[0],z-POND[1])<26&&heightAt(x,z)<-2.2);window.isWater=isWater;
const heightAt=(x,z)=>{const fx=(x+GS/2)/GSTEP,fz=(z+GS/2)/GSTEP;const ix=Math.max(0,Math.min(GN-1,Math.floor(fx))),iz=Math.max(0,Math.min(GN-1,Math.floor(fz)));const tx=fx-ix,tz=fz-iz;const a=HG[iz*(GN+1)+ix],b=HG[iz*(GN+1)+ix+1],c=HG[(iz+1)*(GN+1)+ix],d=HG[(iz+1)*(GN+1)+ix+1];
 // triangle-aware interpolation
 return tx+tz<1?a+(b-a)*tx+(c-a)*tz:d+(c-d)*(1-tx)+(b-d)*(1-tz)};
window.heightAt=heightAt;
// cobblestone roads
const cobC=document.createElement('canvas');cobC.width=cobC.height=512;{const c=cobC.getContext('2d');c.fillStyle='#b8a48c';c.fillRect(0,0,512,512);const cols=['#e9dcc6','#e2cfb2','#d8c3a5','#efe3cf','#dccbb8','#e6d2bd','#cdb9a4'];
 for(let row=0;row<12;row++){let x=-20+(row%2)*20;const h=512/12;while(x<530){const w=34+Math.random()*24;c.fillStyle=cols[(Math.random()*cols.length)|0];c.beginPath();if(c.roundRect)c.roundRect(x+3,row*h+3,w-6,h-6,12);else c.rect(x+3,row*h+3,w-6,h-6);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x+w*.4,row*h+h*.35,w*.22,h*.15,0,0,6.28);c.fill();x+=w}}}
const cobT=new THREE.CanvasTexture(cobC);cobT.encoding=THREE.sRGBEncoding;cobT.wrapS=cobT.wrapT=THREE.RepeatWrapping;cobT.anisotropy=4;
const roadM=new THREE.MeshStandardMaterial({map:cobT,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const EDGE=[];
function road(pts2,w){const curve=new THREE.CatmullRomCurve3(pts2.map(([x,z])=>new THREE.Vector3(x,0,z)));const L=curve.getLength();const n=Math.max(2,Math.ceil(L/1.2));const pos=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){const t=i/n;const p=curve.getPointAt(t),tg=curve.getTangentAt(t);const nx=-tg.z,nz=tg.x;const l=Math.hypot(nx,nz)||1;
  for(const s of [-1,1]){const x=p.x+nx/l*s*w/2,z=p.z+nz/l*s*w/2;pos.push(x,heightAt(x,z)+.07,z);uv.push(s<0?0:w/4,t*L/4)}
  if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  if(i%1===0)for(const s of [-1,1]){const x=p.x+nx/l*s*(w/2+.15),z=p.z+nz/l*s*(w/2+.15);EDGE.push([x,z])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,roadM);m.receiveShadow=true;m.userData.nocol=1;S.add(m);return m}
const SPINE_PTS=[];for(let z=40;z>=-12;z-=4)SPINE_PTS.push([Math.sin(z*.08)*4,z]);SPINE_PTS.push([1,-16]);
road(SPINE_PTS,4.6);
road([[1,-16],[-8,-20],[-14,-30],[-13,-42],[-8,-50]],3.6);
// plaza by the tree + fountain
{const pg=new THREE.CircleGeometry(9.5,64);pg.rotateX(-Math.PI/2);const pp=pg.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i)+2,z=pp.getZ(i)-16;pp.setY(i,heightAt(x,z)+.08)}const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*4.5,uv.getY(i)*4.5);pg.computeVertexNormals();const pm=new THREE.Mesh(pg,roadM);pm.position.set(2,0,-16);pm.receiveShadow=true;pm.userData.nocol=1;S.add(pm);
 for(let i=0;i<64;i++){const a=i/64*6.283;EDGE.push([2+Math.cos(a)*9.7,-16+Math.sin(a)*9.7])}}
const FTN=new THREE.Group();FTN.position.set(8,heightAt(8,-18),-18);S.add(FTN);window.FTN=FTN;
add(new THREE.CylinderGeometry(2.6,2.8,.9,40),M(0xeadfce),0,.45,0,FTN);add(new THREE.TorusGeometry(2.6,.16,10,48),M(0xf6efe4),0,.9,0,FTN).rotation.x=Math.PI/2;
const fw=add(new THREE.CircleGeometry(2.45,40),new THREE.MeshStandardMaterial({color:0x8fd3ea,roughness:.1,metalness:.2,transparent:true,opacity:.9}),0,.78,0,FTN);fw.rotation.x=-Math.PI/2;fw.userData.nocol=1;
add(new THREE.CylinderGeometry(.28,.38,2.2,16),M(0xeadfce),0,1.6,0,FTN);add(new THREE.CylinderGeometry(1.05,.45,.4,28),M(0xf6efe4),0,2.7,0,FTN);add(new THREE.SphereGeometry(.3,14,10),M(0xffd27a,{emissive:0xffb347,emissiveIntensity:1.2}),0,3.2,0,FTN);
const DROPS=[];for(let i=0;i<60;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.07,6,5),new THREE.MeshBasicMaterial({color:0xd8f4ff,transparent:true,opacity:.85}));d.userData.ph=i/60;d.userData.a=rnd()*6.28;FTN.add(d);DROPS.push(d)}
for(let i=0;i<18;i++){const a=i/18*6.283;add(new THREE.SphereGeometry(.22,8,6),M([0xf26b8a,0xffd04a,0xffffff,0xa98be0][i%4]),Math.cos(a)*3.05,.25,Math.sin(a)*3.05,FTN).castShadow=false}
// rounded pebble edging
{const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.3,10,8),M(0xffffff),EDGE.length);const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(),cc=new THREE.Color();const PC=[0xd9cfc4,0xcfc6d6,0xe8dccb,0xc9bfb3];
 EDGE.forEach(([x,z],i)=>{const s=.8+rnd()*.5;m.compose(v.set(x,heightAt(x,z)+.05,z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*3),sc.set(s*1.2,s*.55,s));im.setMatrixAt(i,m);im.setColorAt(i,cc.setHex(PC[i%4]))});im.receiveShadow=true;im.castShadow=true;S.add(im)}

// path stones
const pc=[];for(let z=38;z>-22;z-=1.6){pc.push([Math.sin(z*.08)*4,z])}

// tree
const T=new THREE.Group();T.position.set(0,-1,-34);S.add(T);
const trunkG=new THREE.CylinderGeometry(5.2,8.5,36,18,10);const tp=trunkG.attributes.position;for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i);const a=Math.atan2(z,x)+y*.035;const r=Math.hypot(x,z)*(1+Math.sin(a*5+y*.2)*.05);tp.setX(i,Math.cos(a)*r);tp.setZ(i,Math.sin(a)*r)}
trunkG.computeVertexNormals();add(trunkG,M(0x8a5a3c),0,18,0,T);
const bark=M(0x7a4d33);
for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;const c=new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a)*6,6,Math.sin(a)*6),new THREE.Vector3(Math.cos(a)*10,2,Math.sin(a)*10),new THREE.Vector3(Math.cos(a)*15,-.5,Math.sin(a)*15)]);add(new THREE.TubeGeometry(c,12,1.5-i*.05,7),bark,0,0,0,T)}
for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const c=new THREE.CatmullRomCurve3([new THREE.Vector3(0,30,0),new THREE.Vector3(Math.cos(a)*7,36,Math.sin(a)*7),new THREE.Vector3(Math.cos(a)*15,40+rnd()*4,Math.sin(a)*15)]);add(new THREE.TubeGeometry(c,12,1.4,7),bark,0,0,0,T)}
const greens=[0x5f9f4f,0x6fb257,0x4f8f47,0x7fc061,0x5a9a5a];
for(let i=0;i<34;i++){const a=rnd()*Math.PI*2,rr=rnd()*17;const s=5+rnd()*5;const b=add(new THREE.IcosahedronGeometry(s,3),M(greens[i%5],{flatShading:false}),Math.cos(a)*rr,40+rnd()*9-rr*.25,Math.sin(a)*rr,T);b.scale.y=.75}
// trunk house
const rAt=y=>8.5-(y/36)*3.3;
const glow=M(0xffb347,{emissive:0xffa030,emissiveIntensity:3,flatShading:false});
const frame=M(0x5b3a28);
[[4,-.5],[4,.6],[12,-.2],[12,.75],[19,.25],[19,-.75],[26,0],[8,1.1],[23,-1.1]].forEach(([y,a])=>{const r=rAt(y)+.1;const w=new THREE.Group();w.position.set(Math.sin(a)*r,y,Math.cos(a)*r);w.rotation.y=a;T.add(w);add(new THREE.CircleGeometry(1.05,20),glow,0,0,.05,w);add(new THREE.TorusGeometry(1.1,.18,6,20),frame,0,0,.05,w);add(new THREE.BoxGeometry(2.1,.12,.1),frame,0,0,.1,w)});
const door=new THREE.Group();door.position.set(0,0,rAt(1)+.2);T.add(door);add(new THREE.BoxGeometry(2.6,3.2,.4),M(0x6b4a3a),0,1.6,0,door);const arch=add(new THREE.CylinderGeometry(1.3,1.3,.4,16,1,false,0,Math.PI),M(0x6b4a3a),0,3.2,0,door);arch.rotation.x=Math.PI/2;arch.rotation.z=Math.PI/2;
add(new THREE.SphereGeometry(.15,8,8),M(0xf4c542,{metalness:.6}),.8,1.6,.25,door);
[9,16,23].forEach(y=>{const r=rAt(y);add(new THREE.CylinderGeometry(r+2,r+2,.35,28,1,false,-Math.PI/2.2,Math.PI/1.1*1),M(0xb7835a),0,y-1.4,0,T);})
for(let i=0;i<70;i++){const y=i*.42,a=i*.32-1.8;const r=rAt(y)+.9;const s=add(new THREE.BoxGeometry(1.6,.18,.7),M(0xc69466),Math.sin(a)*r,y,Math.cos(a)*r,T);s.rotation.y=a+Math.PI/2}
// stargazing dome
const O=new THREE.Group();O.position.set(2,62,-2);T.add(O);
add(new THREE.CylinderGeometry(4.6,4.6,.6,24),M(0xb7835a),0,-.3,0,O);
add(new THREE.CylinderGeometry(3.4,3.6,3,20),M(0xf3ece0),0,1.5,0,O);
add(new THREE.SphereGeometry(3.4,24,12,0,Math.PI*2,0,Math.PI/2),M(0x5fb3c4,{flatShading:false,roughness:.5,metalness:.2}),0,3,0,O);
add(new THREE.BoxGeometry(1,3.6,3.5),M(0x2a3550),0,4.4,.8,O).rotation.x=-.5;
const tel=add(new THREE.CylinderGeometry(.45,.6,5,12),M(0xd9a441,{metalness:.7,roughness:.3}),.3,5.6,2.4,O);tel.rotation.x=-.9;
add(new THREE.SphereGeometry(.5,8,8),glow,0,1.5,3.45,O);
for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(new THREE.CylinderGeometry(.08,.08,1.2,4),M(0x5b3a28),Math.cos(a)*4.4,.4,Math.sin(a)*4.4,O)}
// lanterns
const lanM=M(0xff9a3c,{emissive:0xff8a2a,emissiveIntensity:3.2});
for(let i=0;i<34;i++){const a=rnd()*Math.PI*2,r=9+rnd()*10,y=27+rnd()*8;const x=Math.cos(a)*r,z=Math.sin(a)*r;add(new THREE.BoxGeometry(.7,1,.7),lanM,x,y,z,T);add(new THREE.CylinderGeometry(.03,.03,4,3),M(0x3a2a20),x,y+2.5,z,T)}
[[-6,28,8],[7,30,7],[0,25,10]].forEach(([x,y,z])=>{const l=new THREE.PointLight(0xffb35c,1.3,30);l.position.set(x,y,z);T.add(l)});
const dl=new THREE.PointLight(0xffc06a,1.5,25);dl.position.set(0,6,12);T.add(dl);
// pennant strings
const pen=[0xf28fb0,0xffd56b,0x5fb3c4,0xc9a7f5,0xf2a65a];
function bunting(a,b,sag,n){const pts=[];for(let i=0;i<=n;i++){const t=i/n;const p=new THREE.Vector3().lerpVectors(a,b,t);p.y-=Math.sin(t*Math.PI)*sag;pts.push(p)}
 const lg=new THREE.BufferGeometry().setFromPoints(pts);S.add(new THREE.Line(lg,new THREE.LineBasicMaterial({color:0x5b3a28})));
 for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1];const tg=new THREE.BufferGeometry();const mid=p.clone().add(q).multiplyScalar(.5);mid.y-=1.4;tg.setAttribute('position',new THREE.Float32BufferAttribute([p.x,p.y,p.z,q.x,q.y,q.z,mid.x,mid.y,mid.z],3));tg.computeVertexNormals();const m=new THREE.Mesh(tg,M(pen[i%5],{side:THREE.DoubleSide,flatShading:false}));m.userData.nocol=1;S.add(m)}}
bunting(new THREE.Vector3(-14,31,-24),new THREE.Vector3(14,33,-22),5,16);
bunting(new THREE.Vector3(-18,24,-20),new THREE.Vector3(-4,26,-25),3,9);
bunting(new THREE.Vector3(5,27,-25),new THREE.Vector3(19,22,-18),3,9);
// paper clouds on strings
const cm=M(0xfffaf0,{roughness:1});
[[-38,46,-50],[30,52,-60],[-14,58,-80],[44,40,-30],[-48,34,-20],[18,64,-40]].forEach(([x,y,z])=>{const c=new THREE.Group();c.position.set(x,y,z);S.add(c);[[0,0,0,4],[3.6,.6,0,3.2],[-3.4,.3,0,3],[1.4,2,0,2.8],[-1.2,1.6,.5,2.6]].forEach(([a,b,d,r])=>add(new THREE.IcosahedronGeometry(r,3),cm,a,b,d,c));add(new THREE.CylinderGeometry(.05,.05,60,3),M(0xffffff),0,32,0,c)});
// storybook cottages
const roofs=[0xf28fb0,0x5fb3c4,0xf2a65a,0xc9a7f5,0xffd56b,0x7fc0a8];
const COT_LAMPS=[],SMOKE=[];
const WALLC=[0xfff1dc,0xffd9c2,0xd8f0dc,0xe9dcf5,0xfff0b8,0xffd6de],ROOFC=[0xd9775a,0x4f9fb0,0x9b6bb0,0x7aa65a,0xe0a040,0xc95a6a],DOORC=[0x4f9fb0,0xe07a6a,0xe0a040,0x7aa65a,0x9b6bb0,0xd9775a];
const beamM=M(0x7a5236),stoneM=M(0xd9cfc4),winGlow=M(0xffe0a8,{emissive:0xffb85a,emissiveIntensity:1.5}),frameM=M(0xfff8ee),leafM=M(0x5f9f4f);
function roofGeo(w,h,d){const s=new THREE.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.18,h*.36,0,h);s.quadraticCurveTo(w*.18,h*.36,w/2,0);s.lineTo(w/2-.35,0);s.quadraticCurveTo(w*.15,h*.3,0,h-.4);s.quadraticCurveTo(-w*.15,h*.3,-w/2+.35,0);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2,curveSegments:10});g.translate(0,0,-d/2);return g}
function gableFill(w,h,d){const s=new THREE.Shape();s.moveTo(-w/2+.3,0);s.quadraticCurveTo(-w*.15,h*.3,0,h-.45);s.quadraticCurveTo(w*.15,h*.3,w/2-.3,0);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10});g.translate(0,0,-d/2);return g}
function windowAt(G,x,y,z,ry,shut){const W=new THREE.Group();W.position.set(x,y,z);W.rotation.y=ry;G.add(W);
 add(new THREE.BoxGeometry(1.05,1.25,.14),frameM,0,0,0,W);add(new THREE.BoxGeometry(.8,1,.1),winGlow,0,0,.05,W);add(new THREE.BoxGeometry(.06,1,.14),frameM,0,0,.07,W);add(new THREE.BoxGeometry(.8,.06,.14),frameM,0,0,.07,W);
 [-1,1].forEach(s=>add(new THREE.BoxGeometry(.42,1.2,.06),M(shut),s*.78,0,.06,W));
 add(new THREE.BoxGeometry(1.1,.26,.34),M(0x8a5a3c),0,-.75,.16,W);for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.11,10,8),M([0xf26b8a,0xffd04a,0xffffff,0xa98be0][i%4]),-.42+i*.17,-.55,.2+((i%2)*.08),W);
 for(let i=0;i<3;i++){const l=add(new THREE.SphereGeometry(.09,8,6),leafM,-.4+i*.4,-.62,.3,W);l.scale.set(1.5,.6,1)}}
function cottage(x,z,i){const G=new THREE.Group();G.userData.cottage=1;const gy=heightAt(x,z);G.position.set(x,gy-.25,z);G.rotation.y=Math.atan2(-x,-z)+Math.PI;S.add(G);G.updateMatrixWorld(true);{const p=G.localToWorld(new THREE.Vector3(0,0,4.4/2+4.8));COT_DOOR[i]=[p.x,p.z]}
 const two=i%3===0,w=5.2,d=4.4,h=3.4;
 add(new THREE.BoxGeometry(w+.5,.8,d+.5),stoneM,0,.2,0,G);
 add(new THREE.BoxGeometry(w,h,d),M(WALLC[i%6]),0,.6+h/2,0,G);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(new THREE.BoxGeometry(.26,h,.26),beamM,a*w/2,.6+h/2,b*d/2,G));
 add(new THREE.BoxGeometry(w+.1,.24,d+.1),beamM,0,.6+h,0,G);
 let top=.6+h;
 if(two){add(new THREE.BoxGeometry(w-.4,2.4,d-.2),M(WALLC[(i+2)%6]),0,top+1.2,0,G);add(new THREE.BoxGeometry(w-.2,.2,d),beamM,0,top+2.4,0,G);[-1,1].forEach(s=>{const b=add(new THREE.BoxGeometry(.2,2.6,.2),beamM,s*.9,top+1.2,d/2-.08,G);b.rotation.z=s*.6});windowAt(G,0,top+1.2,d/2-.05,0,ROOFC[(i+3)%6]);top+=2.4}
 const rw=w+1.2,rh=3.1,rd=d+1.1;const roof=add(roofGeo(rw,rh,rd),M(ROOFC[i%6]),0,top,0,G);roof.rotation.y=Math.PI/2;
 const gf=add(gableFill(rw-.2,rh,d-.1),M(WALLC[i%6]),0,top,0,G);gf.rotation.y=Math.PI/2;gf.scale.z=1;
 // gable round windows (front/back of gable faces are on +/-x after rotation) -> put round window on front face (+z) instead: small dormer
 const dm=new THREE.Group();dm.position.set(0,top+.9,d/2+.25);G.add(dm);add(new THREE.CylinderGeometry(.42,.42,.2,20),frameM,0,0,0,dm).rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(.32,.32,.22,20),winGlow,0,0,.02,dm).rotation.x=Math.PI/2;add(new THREE.ConeGeometry(.8,.7,4),M(ROOFC[i%6]),0,.75,-.2,dm).rotation.y=Math.PI/4;
 add(new THREE.CylinderGeometry(.12,.12,rd+.3,10),M(0x8a4a3a),0,top+rh-.05,0,G).rotation.x=Math.PI/2;
 // chimney + smoke
 const cx=(i%2?1:-1)*1.4;add(new THREE.BoxGeometry(.75,2.6,.75),M(0xc98a6a),cx,top+1.6,-.6,G);add(new THREE.BoxGeometry(.95,.25,.95),M(0x9a6a5a),cx,top+2.95,-.6,G);
 const sm=new THREE.Group();sm.position.set(cx,top+3.2,-.6);G.add(sm);for(let k=0;k<5;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.4,depthWrite:false}));p.userData.ph=k/5;sm.add(p)}SMOKE.push(sm);
 // windows
 windowAt(G,-1.45,.6+1.9,d/2+.02,0,DOORC[(i+1)%6]);windowAt(G,1.45,.6+1.9,d/2+.02,0,DOORC[(i+1)%6]);windowAt(G,w/2+.02,.6+1.9,0,Math.PI/2,DOORC[(i+1)%6]);windowAt(G,-w/2-.02,.6+1.9,0,-Math.PI/2,DOORC[(i+1)%6]);
 // door
 const D=new THREE.Group();D.position.set(0,.6,d/2+.04);G.add(D);add(new THREE.BoxGeometry(1.5,2.1,.12),frameM,0,1.05,0,D);add(new THREE.BoxGeometry(1.2,1.6,.14),M(DOORC[i%6]),0,.8,.02,D);const arch=add(new THREE.CylinderGeometry(.6,.6,.14,20,1,false,0,Math.PI),M(DOORC[i%6]),0,1.6,.02,D);arch.rotation.set(Math.PI/2,0,-Math.PI/2);arch.rotation.order='ZXY';arch.rotation.set(Math.PI/2,Math.PI/2,0);
 add(new THREE.SphereGeometry(.08,10,8),M(0xf2c14e,{metalness:.6,roughness:.3}),.38,.85,.12,D);add(new THREE.BoxGeometry(1.8,.2,.9),stoneM,0,-.45,.4,D);
 add(new THREE.BoxGeometry(.08,.5,.08),M(0x3a2a20),.95,1.9,.12,D);const ln2=add(new THREE.BoxGeometry(.32,.42,.32),lanM,.95,1.55,.25,D);ln2.castShadow=false;COT_LAMPS.push(ln2);
 // hydrangeas + pots
 [-1,1].forEach(s=>{const c=[0x8fb8f0,0xf2a6c8,0xc9a7f5][(i+s+3)%3];const b=new THREE.Group();b.position.set(s*1.9,.5,d/2+.7);G.add(b);add(new THREE.SphereGeometry(.55,14,10),leafM,0,.35,0,b);for(let k=0;k<7;k++){const a=k/7*6.28;add(new THREE.SphereGeometry(.24,10,8),M(c),Math.cos(a)*.38,.6+Math.sin(k*2)*.12,Math.sin(a)*.38,b)}});
 // climbing vine on a corner
 const vx=(i%2?-1:1)*w/2;for(let k=0;k<16;k++){const y=.8+k*.22;add(new THREE.SphereGeometry(.17,8,6),leafM,vx+Math.sin(k*1.3)*.18,y,d/2+.05+Math.cos(k)*.1,G);if(k%3==1)add(new THREE.SphereGeometry(.1,8,6),M(0xf7a8c4),vx+Math.sin(k*1.3)*.18+.1,y+.05,d/2+.22,G)}
}
const COT_DOOR=[];[[-22,-22],[-28,-6],[-18,4],[22,-26],[28,-10],[-34,-30],[34,-34],[-12,-8]].forEach(([x,z],i)=>cottage(x,z,i));
// mushroom cinema
const C=new THREE.Group();C.position.set(15,-.8,-8);S.add(C);
add(new THREE.CylinderGeometry(2.6,3.2,6,16),M(0xf6efe4),0,3,0,C);const cap=add(new THREE.SphereGeometry(5.5,24,12,0,Math.PI*2,0,Math.PI/2),M(0xe2574c,{flatShading:false}),0,5.6,0,C);cap.scale.y=.7;
for(let i=0;i<9;i++){const a=rnd()*Math.PI*2,e=rnd()*.9+.2;add(new THREE.SphereGeometry(.55,10,8),M(0xffffff),Math.cos(a)*5.3*Math.cos(e),5.6+Math.sin(e)*3.6,Math.sin(a)*5.3*Math.cos(e),C)}
add(new THREE.BoxGeometry(3.6,1,.3),glow,0,4.3,3,C);add(new THREE.BoxGeometry(1.6,2.6,.3),M(0x6b4a3a),0,1.3,3.1,C);C.rotation.y=-.8;
// bushes and small trees
for(let i=0;i<40;i++){const a=rnd()*Math.PI*2,r=12+rnd()*55;const x=Math.cos(a)*r,z=Math.sin(a)*r-20;if(Math.abs(x-Math.sin(z*.08)*4)<5&&z>-30)continue;if(Math.hypot(x-GARDEN[0],z-GARDEN[1])<19)continue;const bu=add(new THREE.IcosahedronGeometry(1+rnd()*1.6,3),M(greens[i%5]),x,0,z);bu.scale.y=.75}
// flowers
const fcol=[0xf7a8c4,0xffe08a,0xffffff,0xc9a7f5,0xf28f6b];
// real flowers (merged instanced geometries)
function mergeParts(parts){const pos=[],nor=[],col=[];parts.forEach(([g,c,m])=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;const cc=new THREE.Color(c);for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);nor.push(n[i],n[i+1],n[i+2]);col.push(cc.r,cc.g,cc.b)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}
const MT=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const STEM=0x4f8f47;
function flowerGeo(type,c,c2){const P=[[new THREE.CylinderGeometry(.025,.035,.9,4,1,true),STEM,MT(0,.45,0)],[new THREE.SphereGeometry(.12,5,3),STEM,MT(.1,.25,0,0,0,-.6,1.6,.35,.7)]];
 if(type==='daisy'){for(let k=0;k<9;k++){const a=k/9*6.283;P.push([new THREE.SphereGeometry(.1,6,3),c,MT(Math.cos(a)*.15,.92,Math.sin(a)*.15,0,-a,0,1.7,.32,.65)])}P.push([new THREE.SphereGeometry(.08,6,4),c2,MT(0,.94,0,0,0,0,1,.7,1)])}
 if(type==='tulip'){for(let k=0;k<3;k++){const a=k/3*6.283;P.push([new THREE.SphereGeometry(.12,7,4),c,MT(Math.cos(a)*.05,.98,Math.sin(a)*.05,Math.sin(a)*.25,0,-Math.cos(a)*.25,.75,1.4,.75)])}P.push([new THREE.SphereGeometry(.13,8,6),STEM,MT(-.08,.35,.05,0,0,.5,.5,2.2,.3)])}
 if(type==='lav'){for(let k=0;k<8;k++)P.push([new THREE.SphereGeometry(.055,5,3),c,MT(Math.sin(k*2)*.02,.6+k*.06,Math.cos(k*2)*.02)]);P.push([new THREE.CylinderGeometry(.02,.02,.7,4),STEM,MT(.15,.35,.05,0,0,-.2)]);for(let k=0;k<6;k++)P.push([new THREE.SphereGeometry(.045,5,3),c,MT(.22+Math.sin(k)*.02,.55+k*.06,.05)])}
 if(type==='cosmos'){for(let k=0;k<6;k++){const a=k/6*6.283;P.push([new THREE.SphereGeometry(.13,6,3),c,MT(Math.cos(a)*.17,.9,Math.sin(a)*.17,0,-a,.15,1.5,.28,1)])}P.push([new THREE.SphereGeometry(.07,6,4),c2,MT(0,.93,0)])}
 return mergeParts(P)}
const FLOWER_TYPES=[['daisy',0xffffff,0xffc83a],['daisy',0xffc2d8,0xffd04a],['tulip',0xf26b8a],['tulip',0xffd04a],['lav',0xa98be0],['cosmos',0xf2905a,0x5a3a2a],['cosmos',0xd7a8f0,0xffe08a],['tulip',0xffffff]];
const FLOWER_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:0x221810,emissiveIntensity:.2});
const FLOWER_GEOS=FLOWER_TYPES.map(([t,c,c2])=>flowerGeo(t,c,c2));
function plantFlowers(spots){const per=FLOWER_GEOS.map(()=>[]);spots.forEach(([x,z,k,s])=>per[k].push([x,z,s]));const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
 per.forEach((list,k)=>{if(!list.length)return;const im=new THREE.InstancedMesh(FLOWER_GEOS[k],FLOWER_MAT,list.length);im.userData.flower=1;list.forEach(([x,z,s],i)=>{m.compose(v.set(x,heightAt(x,z)-.05,z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*6.28),sc.set(s,s*(.85+rnd()*.3),s));im.setMatrixAt(i,m)});im.castShadow=false;im.receiveShadow=true;S.add(im)})}
function flowerPatches(n,sampler,ok){const spots=[];for(let i=0;i<n*4&&spots.length<n;i++){const [cx,cz]=sampler();const k=(rnd()*FLOWER_TYPES.length)|0;const cnt=5+(rnd()*10|0);for(let j=0;j<cnt;j++){const a=rnd()*6.28,r=Math.sqrt(rnd())*2.2;const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(ok(x,z))spots.push([x,z,k,1.1+rnd()*.8])}}return spots}

plantFlowers(flowerPatches(1900,()=>{const a=rnd()*6.28,r=8+Math.sqrt(rnd())*55;return [Math.cos(a)*r,Math.sin(a)*r-8]},(x,z)=>Math.abs(x-Math.sin(z*.08)*4)>3.4&&Math.hypot(x,z+34)>10&&Math.hypot(x-2,z+16)>10&&Math.hypot(x-GARDEN[0],z-GARDEN[1])>17));
{const bs=[];for(let z=38;z>-10;z-=1.3){if(Math.abs(z-4)<4)continue;[-1,1].forEach(s=>{const x=Math.sin(z*.08)*4+s*(3.0+rnd()*.4);bs.push([x,z,(rnd()*8)|0,1+rnd()*.5])})}plantFlowers(bs)}
// sparkles
const sp=new THREE.BufferGeometry();const sv=[];for(let i=0;i<220;i++)sv.push((rnd()-.5)*60,5+rnd()*45,-34+(rnd()-.5)*40);sp.setAttribute('position',new THREE.Float32BufferAttribute(sv,3));

// explorer: stylised cel-shaded adventurer
const gm=new THREE.DataTexture(new Uint8Array([90,170,255]),3,1,THREE.RedFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const TM=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o));
const OL=new THREE.MeshBasicMaterial({color:0x24162a,side:THREE.BackSide});
const tadd=(geo,mat,x,y,z,par,ol=1.07)=>{const m=add(geo,mat,x,y,z,par);if(false&&ol){const o=new THREE.Mesh(geo,OL);o.scale.setScalar(ol);m.add(o)}return m};
const P=new THREE.Group();P.position.set(.4,-.8,15);P.rotation.y=.55;S.add(P);
const sk=TM(0xc98c5a),hr=TM(0x1a1210),boot=TM(0x6b3a2a),pink=TM(0xf07fa6),white=TM(0xfff3e6),teal=TM(0x3fa7a0),gold=TM(0xf4c542,{emissive:0x553300}),coral=TM(0xe8894f);
[-.28,.28].forEach((x,n)=>{tadd(new THREE.CylinderGeometry(.13,.12,1.2,10),sk,x,1.25,0,P);tadd(new THREE.CylinderGeometry(.19,.17,1,10),boot,x,.5,0,P);const t=tadd(new THREE.SphereGeometry(.2,10,8),boot,x,.05,-.12,P);t.scale.set(1,.6,1.5);tadd(new THREE.TorusGeometry(.19,.04,5,14),gold,x,.98,0,P,0).rotation.x=Math.PI/2});
const pet=tadd(new THREE.ConeGeometry(1.05,1.25,22,1,true),white,0,2.05,0,P);pet.material=pet.material.clone();pet.material.side=THREE.DoubleSide;
const sk1=tadd(new THREE.ConeGeometry(1.0,1.35,22,1,true),TM(0xf07fa6,{side:THREE.DoubleSide}),0,2.25,0,P);
for(let q=0;q<8;q++){const a=q/8*Math.PI*2;tadd(new THREE.SphereGeometry(.09,8,6),white,Math.cos(a)*.82,1.66,Math.sin(a)*.82,P,0)}
tadd(new THREE.CylinderGeometry(.42,.5,.25,16),TM(0x6b3a2a),0,2.9,0,P);tadd(new THREE.BoxGeometry(.22,.2,.08),gold,0,2.9,-.5,P,0);
const pouch=tadd(new THREE.BoxGeometry(.38,.42,.28),TM(0x8a5a3c),.5,2.7,.3,P);
tadd(new THREE.CylinderGeometry(.34,.44,.85,14),pink,0,3.4,0,P);
tadd(new THREE.BoxGeometry(.9,.06,.06),TM(0x6b3a2a),0,3.4,.38,P,0).rotation.z=.7;
[-1,1].forEach(sd=>{tadd(new THREE.SphereGeometry(.24,12,10),white,sd*.5,3.72,0,P);const ar=tadd(new THREE.CylinderGeometry(.09,.08,1.05,8),sk,sd*.66,3.15,0,P);ar.rotation.z=sd*.28;tadd(new THREE.TorusGeometry(.1,.035,5,12),gold,sd*.8,2.7,0,P,0).rotation.x=Math.PI/2});
const cape=new THREE.PlaneGeometry(1.0,1.2,6,8);const cp=cape.attributes.position;for(let q=0;q<cp.count;q++){const x=cp.getX(q),y=cp.getY(q);cp.setZ(q,.25*Math.cos(x*2.2)+(.8-y)*.35)}cape.computeVertexNormals();const cm2=tadd(cape,TM(0x3fa7a0,{side:THREE.DoubleSide}),0,3.0,.45,P,0);
tadd(new THREE.TorusGeometry(.38,.1,8,18),teal,0,3.85,0,P).rotation.x=Math.PI/2;
tadd(new THREE.CylinderGeometry(.13,.15,.3,10),sk,0,4.0,0,P,0);
const head=tadd(new THREE.SphereGeometry(.78,22,18),sk,0,4.62,0,P);head.scale.set(1,1.05,1);
const BK=new THREE.MeshBasicMaterial({color:0x1b1414}),WH=new THREE.MeshBasicMaterial({color:0xffffff});
[[-.27,4.7,-.7],[.27,4.7,-.7]].forEach(([x,y,z])=>{const e=add(new THREE.SphereGeometry(.16,14,10),BK,x,y,z,P);e.scale.set(.85,1.25,.35);add(new THREE.SphereGeometry(.055,8,6),WH,x+.05,y+.08,z-.06,P);add(new THREE.SphereGeometry(.025,6,6),WH,x-.04,y-.06,z-.06,P);
const br=add(new THREE.TorusGeometry(.13,.022,4,10,Math.PI*.8),BK,x,y+.3,z+.04,P);br.rotation.z=Math.PI*.1+(x>0?-.12:.12)});
const sm=add(new THREE.TorusGeometry(.14,.03,5,14,Math.PI),new THREE.MeshBasicMaterial({color:0x7a2a2a}),0,4.4,-.72,P);sm.rotation.z=Math.PI;
[-1,1].forEach(sd=>{add(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xf08a80,transparent:true,opacity:.55}),sd*.46,4.47,-.6,P);tadd(new THREE.TorusGeometry(.14,.035,6,16),gold,sd*.8,4.3,-.05,P,0)});
for(let q=0;q<120;q++){const u=rnd()*2-1,a=rnd()*Math.PI*2;const y=u,x=Math.sqrt(1-u*u)*Math.cos(a),z=Math.sqrt(1-u*u)*Math.sin(a);if(z<-.25&&y<.55)continue;tadd(new THREE.SphereGeometry(.24+rnd()*.12,10,8),hr,x*.95,4.68+y*.95,z*.95,P,1.12)}
for(let c=0;c<7;c++){const a=-1.1+c*.37;for(let q=0;q<5;q++){tadd(new THREE.SphereGeometry(.22-q*.02,10,8),hr,Math.sin(a)*(.75+q*.04),4.3-q*.33,Math.cos(a)*(.6+q*.06),P,1.12)}}
const bw=new THREE.Group();bw.position.set(-.7,5.3,.35);P.add(bw);tadd(new THREE.ConeGeometry(.22,.42,4),TM(0xe0507a),-.2,0,0,bw).rotation.z=Math.PI/2;tadd(new THREE.ConeGeometry(.22,.42,4),TM(0xe0507a),.2,0,0,bw).rotation.z=-Math.PI/2;
tadd(new THREE.OctahedronGeometry(.24,0),TM(0xffd56b,{emissive:0x664400}),.62,5.35,.4,P);
for(let q=0;q<5;q++)tadd(new THREE.SphereGeometry(.09,8,6),TM([0xf7a8c4,0xffffff,0xc9a7f5,0x8fd3ff,0xffe08a][q]),.75-q*.12,4.95-q*.18,.72,P,0);
const fl=new THREE.Group();fl.position.set(.85,4.9,.1);P.add(fl);for(let q=0;q<5;q++){const a=q/5*Math.PI*2;tadd(new THREE.SphereGeometry(.1,8,6),TM(0xffffff),Math.cos(a)*.12,Math.sin(a)*.12,0,fl,0)}tadd(new THREE.SphereGeometry(.07,8,6),gold,0,0,.03,fl,0);
// Cooper
const F=new THREE.Group();F.position.set(2.6,-.8,15.6);F.rotation.y=-.4;S.add(F);const orange=TM(0xe07a3a);
const body=tadd(new THREE.SphereGeometry(.7,14,10),orange,0,.9,0,F);body.scale.set(1,.85,1.5);
tadd(new THREE.SphereGeometry(.5,14,10),orange,0,1.5,-.9,F);add(new THREE.ConeGeometry(.25,.55,8),orange,0,1.4,-1.45,F).rotation.x=-Math.PI/2;
add(new THREE.ConeGeometry(.18,.5,6),orange,-.25,2.05,-.85,F);add(new THREE.ConeGeometry(.18,.5,6),orange,.25,2.05,-.85,F);
[[-.3,-.6],[.3,-.6],[-.3,.6],[.3,.6]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.09,.08,.6,6),M(0x3a241c),x,.3,z,F));
const tc=new THREE.CatmullRomCurve3([new THREE.Vector3(0,1,1),new THREE.Vector3(.2,1.6,1.7),new THREE.Vector3(-.2,2.4,1.9)]);add(new THREE.TubeGeometry(tc,10,.3,8),orange,0,0,0,F);
add(new THREE.SphereGeometry(.38,12,10),M(0xffe08a,{emissive:0xffc24a,emissiveIntensity:2}),-.2,2.5,1.9,F);const tl=new THREE.PointLight(0xffc24a,1.2,6);tl.position.set(-.2,2.6,1.9);F.add(tl);


// ===== depth layers =====
const FAR=new THREE.Group(),NEAR=new THREE.Group();S.add(FAR);S.add(NEAR);
[[-260,-150,0x9fb0d6,55,90,10],[-300,-220,0xb3bddc,70,120,8],[-280,-300,0xc6c8e0,90,150,7]].forEach(([x0,z0,col,rMin,hMax,n],k)=>{for(let i=0;i<n;i++){const x=x0+i*(560/n)+(rnd()-.5)*30,h=hMax*(.6+rnd()*.4),r=rMin+rnd()*25;const m=add(new THREE.ConeGeometry(r,h,9),M(col),x,h/2-6,z0-rnd()*30,FAR);add(new THREE.ConeGeometry(r*.3,h*.3,9),M(0xffffff),x,h-6-h*.15+.4,m.position.z,FAR)}});
for(let i=0;i<5;i++){const I=new THREE.Group();I.position.set(-90+i*45+(rnd()-.5)*20,48+rnd()*30,-120-rnd()*60);FAR.add(I);const s2=4+rnd()*5;add(new THREE.ConeGeometry(s2,s2*1.8,7),M(0x9a7b62),0,-s2*.9,0,I).rotation.x=Math.PI;add(new THREE.CylinderGeometry(s2,s2*.95,1,9),M(0x7cbf62),0,.3,0,I);add(new THREE.IcosahedronGeometry(s2*.35,2),M(0x5f9f4f,{flatShading:false}),s2*.3,s2*.45,0,I);add(new THREE.CylinderGeometry(s2*.2,s2*.2,s2*.5,8),M(0xf3e6d3),-s2*.35,s2*.3,0,I);add(new THREE.SphereGeometry(s2*.24,10,6,0,Math.PI*2,0,Math.PI/2),M(roofs[i%6],{flatShading:false}),-s2*.35,s2*.55,0,I)}
for(let i=0;i<9;i++){const b=new THREE.Group();b.position.set(-40+rnd()*80,60+rnd()*25,-60-rnd()*40);FAR.add(b);const w=add(new THREE.BoxGeometry(2.2,.15,.4),M(0x3a3550),-.9,0,0,b);w.rotation.z=.35;const w2=add(new THREE.BoxGeometry(2.2,.15,.4),M(0x3a3550),.9,0,0,b);w2.rotation.z=-.35}
// stream and bridge (mid)
const sc2=new THREE.CatmullRomCurve3([new THREE.Vector3(-80,-.6,-6),new THREE.Vector3(-30,-.6,2),new THREE.Vector3(0,-.6,4),new THREE.Vector3(30,-.6,0),new THREE.Vector3(80,-.6,-10)]);
const sg=new THREE.TubeGeometry(sc2,80,2.6,8);const st2=add(sg,M(0x6fc3e0,{flatShading:false,roughness:.15,metalness:.1,emissive:0x2a7fa8,emissiveIntensity:.25}));st2.scale.y=.06;st2.position.y=-.75;st2.castShadow=false;
const br=new THREE.Group();br.position.set(Math.sin(4*.08)*4,-.6,4);br.rotation.y=Math.PI/2;S.add(br);const arch2=add(new THREE.TorusGeometry(3.4,.35,8,24,Math.PI),M(0xc69466),0,0,1.3,br);const arch3=add(new THREE.TorusGeometry(3.4,.35,8,24,Math.PI),M(0xc69466),0,0,-1.3,br);
for(let i=0;i<12;i++){const a=Math.PI*(i+.5)/12;add(new THREE.BoxGeometry(.55,.2,3),M(0xb07c52),-Math.cos(a)*3.4,Math.sin(a)*3.4,0,br).rotation.z=a-Math.PI/2}
// glow halos
const hc=document.createElement('canvas');hc.width=hc.height=64;const hg=hc.getContext('2d');const rg=hg.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(255,214,140,1)');rg.addColorStop(.35,'rgba(255,170,80,.45)');rg.addColorStop(1,'rgba(255,170,80,0)');hg.fillStyle=rg;hg.fillRect(0,0,64,64);
const htex=new THREE.CanvasTexture(hc);const hmat=new THREE.SpriteMaterial({map:htex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
const halo=(v,sz,par=S)=>{const sp=new THREE.Sprite(hmat);sp.position.copy(v);sp.scale.set(sz,sz,1);par.add(sp)};
T.children.forEach(c=>{if(c.material===lanM)halo(c.position,4,T)});
T.traverse(c=>{if(c.material===glow){const v=new THREE.Vector3();c.getWorldPosition(v);halo(v,5)}});
// ===== more detail =====
const smokeM=M(0xffffff,{flatShading:false,transparent:true,opacity:.75});

const fenceM=M(0xc69466);for(let z=34;z>-6;z-=2.2){[-1,1].forEach(sd=>{const x=Math.sin(z*.08)*4+sd*3.6;if(Math.abs(z-4)<4)return;add(new THREE.BoxGeometry(.25,1.4,.25),fenceM,x,-.1,z);if(z>-4)add(new THREE.BoxGeometry(.12,.15,2.2),fenceM,x,.25,z-1.1)})}
const sign=new THREE.Group();sign.position.set(-4.5,-1,10);S.add(sign);add(new THREE.CylinderGeometry(.15,.18,5,8),M(0x7a4d33),0,2.5,0,sign);[[0x5fb3c4,.3,4.4],[0xf28fb0,-.4,3.6],[0xffd56b,.5,2.8]].forEach(([c2,r2,y])=>{const b=add(new THREE.BoxGeometry(2.4,.55,.15),M(c2),.9,y,0,sign);b.rotation.y=r2;add(new THREE.ConeGeometry(.35,.6,3),M(c2),2.2,y,0,sign).rotation.z=-Math.PI/2});
const lp2=[[-5,-1,21],[5.5,-1,20]];lp2.forEach(([x,y,z])=>{add(new THREE.CylinderGeometry(.14,.18,11,8),M(0x3a2a20),x,y+5.5,z)});
(()=>{const a=new THREE.Vector3(-5,10,21),b=new THREE.Vector3(5.5,10,20);const pts=[];for(let q=0;q<=10;q++){const t=q/10;const v=new THREE.Vector3().lerpVectors(a,b,t);v.y-=Math.sin(t*Math.PI)*1.6;pts.push(v);if(q&&q<10){add(new THREE.SphereGeometry(.28,10,8),lanM,v.x,v.y-.4,v.z);halo(new THREE.Vector3(v.x,v.y-.4,v.z),2.6)}}S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x3a2a20})))})();
const sw=new THREE.Group();sw.position.set(-9,0,-24);S.add(sw);add(new THREE.CylinderGeometry(.03,.03,9,3),M(0x3a2a20),-.7,9.5,0,sw);add(new THREE.CylinderGeometry(.03,.03,9,3),M(0x3a2a20),.7,9.5,0,sw);add(new THREE.BoxGeometry(1.8,.2,.7),M(0xc69466),0,5,0,sw);
for(let q=0;q<22;q++){const a=rnd()*Math.PI*2,r=8+rnd()*8;const x=Math.cos(a)*r,z=-34+Math.sin(a)*r;if(z>-22&&Math.abs(x)<4)continue;const h2=.5+rnd()*1.2;add(new THREE.CylinderGeometry(.12*h2,.18*h2,h2,8),M(0xf6efe4),x,-.9+h2/2,z);const cap2=add(new THREE.SphereGeometry(.5*h2,12,8,0,Math.PI*2,0,Math.PI/2),M(q%3?0xe2574c:0xc9a7f5,{flatShading:false}),x,-.9+h2,z);}
const wm=new THREE.Group();wm.position.set(-40,2,-60);S.add(wm);add(new THREE.CylinderGeometry(1.4,2.2,9,8),M(0xf3e6d3),0,4.5,0,wm);add(new THREE.ConeGeometry(2,2.4,8),M(0xb0557a),0,10.2,0,wm);for(let q=0;q<4;q++){const bl=add(new THREE.BoxGeometry(.5,6,.15),M(0xfff8ee),0,8.5,1.6,wm);bl.rotation.z=q*Math.PI/2+.3;bl.position.x=Math.sin(bl.rotation.z)*-3*0;}
const bfc=[0xf7a8c4,0xffe08a,0x8fd3ff,0xc9a7f5];for(let q=0;q<12;q++){const b=new THREE.Group();BF.push(b);b.position.set((q%2?1:-1)*(5+rnd()*16),2+rnd()*12,-8-rnd()*25);S.add(b);[-1,1].forEach(sd=>{[[.32,.28,.0],[.22,.2,-.32]].forEach(([w,h,yy])=>{const wg=add(new THREE.CircleGeometry(1,16),M(bfc[q%4],{side:THREE.DoubleSide,flatShading:false,emissive:bfc[q%4],emissiveIntensity:.35}),sd*w*.9,yy,0,b);wg.scale.set(w,h,1);wg.rotation.y=sd*.5})});add(new THREE.CylinderGeometry(.04,.04,.6,4),M(0x3a2a20),0,-.1,0,b)}
const petM=M(0xf7b8d0,{side:THREE.DoubleSide,flatShading:false,emissive:0xf7a8c4,emissiveIntensity:.2});for(let q=0;q<120;q++){const pt=add(new THREE.CircleGeometry(.22,5),petM,(rnd()-.5)*50,1+rnd()*30,-30+rnd()*50);pt.rotation.set(rnd()*3,rnd()*3,rnd()*3);pt.scale.y=.55;pt.castShadow=false;PET.push(pt)}
for(let q=0;q<10;q++){const pt=add(new THREE.CircleGeometry(.6,5),petM,(q%2?1:-1)*(5+rnd()*5),3+rnd()*12,30+rnd()*6,NEAR);pt.rotation.set(rnd()*3,rnd()*3,rnd()*3);pt.scale.y=.55}
const sp2=new THREE.BufferGeometry();const sv2=[];for(let q=0;q<400;q++)sv2.push((rnd()-.5)*70,rnd()*55,-50+rnd()*70);sp2.setAttribute('position',new THREE.Float32BufferAttribute(sv2,3));S.add(new THREE.Points(sp2,new THREE.PointsMaterial({map:htex,color:0xfff6c8,size:.9,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})));


// foreground (near, blurred)
const nearFlower=(x,y,z,col,sz)=>{const g2=new THREE.Group();g2.position.set(x,y,z);NEAR.add(g2);add(new THREE.CylinderGeometry(.08*sz,.1*sz,4*sz,6),M(0x3f6b45),0,2*sz,0,g2);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;const pt=add(new THREE.SphereGeometry(.55*sz,12,8),M(col,{flatShading:false}),Math.cos(a)*.6*sz,4*sz,Math.sin(a)*.6*sz,g2);pt.scale.set(1,.35,1)}add(new THREE.SphereGeometry(.4*sz,12,8),M(0xf4c542,{flatShading:false}),0,4.1*sz,0,g2)};
[[-6.5,-1,30,0xf7a8c4,1.4],[-4.6,-1,31.5,0xffffff,1.1],[-8,-1,28.5,0xc9a7f5,1.7],[6,-1,30,0xffe08a,1.3],[8,-1,28.8,0xf7a8c4,1.7],[4.4,-1,32,0xf28f6b,1]].forEach(a=>nearFlower(...a));
for(let i=0;i<26;i++){const x=(i%2?1:-1)*(3.5+rnd()*6),z=28+rnd()*5;const bl=add(new THREE.ConeGeometry(.18,2.4+rnd()*1.8,4),M(0x4f8f47),x,0,z,NEAR);bl.rotation.z=(rnd()-.5)*.6}
const post=new THREE.Group();post.position.set(-4.4,-1,30);NEAR.add(post);add(new THREE.CylinderGeometry(.15,.2,7,8),M(0x3a2a20),0,3.5,0,post);add(new THREE.BoxGeometry(.9,1.2,.9),lanM,0,7.4,0,post);add(new THREE.ConeGeometry(.75,.6,4),M(0x3a2a20),0,8.3,0,post).rotation.y=Math.PI/4;halo(new THREE.Vector3(0,7.4,0),6,post);const pl=new THREE.PointLight(0xffb35c,1.2,18);pl.position.set(0,7.4,0);post.add(pl);
// assign layers
FAR.traverse(o=>o.layers.set(1));NEAR.traverse(o=>o.layers.set(2));
P.visible=false;
{
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0,flatShading:false},o));
const Ms=(c,o={})=>M(c,Object.assign({flatShading:false},o));
const glow=(c,i=1.8)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
const add=(geo,mat,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(par||S).add(m);return m};
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// ---------- HER: little lantern-keeper wanderer (faces -z) ----------
const P=new THREE.Group();P.position.set(.4,-.8,15);P.rotation.y=.55;P.scale.setScalar(1.8);S.add(P);
const skin=Ms(0xe2ab7f,{roughness:.6}),hairM=Ms(0x17100d,{roughness:.5}),cloak=M(0x2f7f86),lining=M(0xf08a7a),dress=M(0xfbe3b8),
 leg=M(0x6a5a8a),boot=M(0x7a4a30),wood=M(0x8a5a3c),scarf=M(0xf2b544),ink=new THREE.MeshBasicMaterial({color:0x1e1416});
// boots + legs
const LEGS=[];[-1,1].forEach(s=>{const LG=new THREE.Group();LG.position.set(s*.15,.66,0);P.add(LG);LEGS.push(LG);add(new THREE.CylinderGeometry(.08,.08,.42,12),leg,-s*.01,.42-.66,0,LG);const b=add(new THREE.SphereGeometry(.14,14,10),boot,0,.12-.66,-.05,LG);b.scale.set(1,.85,1.3);add(new THREE.CylinderGeometry(.11,.12,.18,14),boot,0,.26-.66,0,LG);add(new THREE.TorusGeometry(.11,.025,8,16),M(0xfff4e6),0,.35-.66,0,LG).rotation.x=Math.PI/2});
// dress (bell)
const dp=[];for(let i=0;i<=12;i++){const t=i/12;dp.push(new THREE.Vector2(.26+Math.pow(t,1.6)*.38,1.48-t*.86))}
const DRESS=add(new THREE.LatheGeometry(dp,32),M(0xfbe3b8,{side:THREE.DoubleSide}),0,0,0,P);
// hem with little embroidered triangles
for(let i=0;i<14;i++){const a=i/14*6.28;const t=add(new THREE.ConeGeometry(.04,.07,3),M(0xf08a7a),Math.cos(a)*.6,.66,Math.sin(a)*.6,P);t.rotation.x=Math.PI}
// cloak: open-front cone, scalloped
const cg=new THREE.CylinderGeometry(.3,.78,1.15,18,4,true,Math.PI*1.2,Math.PI*1.6);const cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const y=cp.getY(i);if(y<-.5){const a=Math.atan2(cp.getZ(i),cp.getX(i));cp.setY(i,y+.06*Math.cos(a*9))}}cg.computeVertexNormals();
const ck=add(cg,cloak,0,1.15,0,P);ck.material=M(0x2f7f86,{side:THREE.FrontSide});
const ckl=add(cg,M(0xf08a7a,{side:THREE.BackSide}),0,1.15,0,P);ckl.rotation.copy(ck.rotation);ckl.scale.setScalar(.985);
// stars embroidered on cloak back
const starSh=(r)=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.28-Math.PI/2,rr=i%2?r*.45:r;i?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}return new THREE.ShapeGeometry(sh)};
[[0,1.0,.1],[.25,.75,.12],[-.3,.8,.15],[.1,.55,.2],[-.12,1.25,.06]].forEach(([x,y,r])=>{const st=add(starSh(r*.5),new THREE.MeshStandardMaterial({color:0xffe08a,emissive:0xffc94a,emissiveIntensity:.5,side:THREE.DoubleSide}),x,y,0,P);const ang=Math.atan2(x,1);const rad=.3+(1.72-y)*.42;st.position.set(Math.sin(ang)*rad*1.02,y,Math.cos(ang)*rad*1.02+.01)});
// chunky scarf
const sc=add(new THREE.TorusGeometry(.24,.1,8,16),scarf,0,1.72,0,P);sc.rotation.x=Math.PI/2;
const tail=add(new THREE.BoxGeometry(.16,.42,.07),scarf,.14,1.5,-.24,P);tail.rotation.set(.2,0,.25);
for(let k=0;k<3;k++)add(new THREE.BoxGeometry(.03,.08,.03),M(0xf08a7a),.08+k*.05+.05,1.27+k*.01,-.27,P);
// hood draped behind
const hd=add(new THREE.SphereGeometry(.42,12,8,0,6.28,0,1.7),cloak,0,1.78,.28,P);hd.scale.set(1,.55,.8);hd.rotation.x=-1.2;
add(new THREE.SphereGeometry(.09,8,6),M(0xf08a7a),0,1.6,.62,P);
// arms
const armL=new THREE.Group();armL.position.set(-.3,1.6,0);armL.rotation.set(-.9,0,-.45);P.add(armL);
add(new THREE.CylinderGeometry(.09,.08,.55,8),cloak,0,-.28,0,armL);add(new THREE.SphereGeometry(.08,10,8),skin,0,-.6,0,armL);
const armR=new THREE.Group();armR.position.set(.3,1.6,0);armR.rotation.z=.35;P.add(armR);
add(new THREE.CylinderGeometry(.09,.08,.55,8),cloak,0,-.28,0,armR);const hR=add(new THREE.SphereGeometry(.08,10,8),skin,0,-.6,0,armR);
// staff with lantern (held in right hand)
const ST=new THREE.Group();ST.position.set(-.62,1.2,-.3);P.add(ST);
add(new THREE.CylinderGeometry(.03,.035,2.3,6),wood,0,.1,0,ST);
const hook=add(new THREE.TorusGeometry(.18,.03,6,12,Math.PI*1.2),wood,-.12,1.25,0,ST);hook.rotation.z=-.2;
add(new THREE.CylinderGeometry(.005,.005,.2,4),M(0x333333),-.3,1.08,0,ST);
const ln=new THREE.Group();ln.position.set(-.3,.88,0);ST.add(ln);
add(new THREE.SphereGeometry(.15,10,8),glow(0xffb86b,2.2),0,0,0,ln).scale.set(1,1.25,1);
add(new THREE.CylinderGeometry(.07,.07,.04,8),wood,0,.19,0,ln);add(new THREE.CylinderGeometry(.06,.06,.04,8),wood,0,-.19,0,ln);
const LL=new THREE.PointLight(0xffb060,3,6);ln.add(LL);
// little leaf sprig tied on staff
for(let k=0;k<3;k++){const l=add(new THREE.SphereGeometry(.06,6,4),M(0x6fae7a),.05,.95-k*.08,0,ST);l.scale.set(1.6,.4,.8);l.rotation.z=.5-k*.4}
// backpack with bedroll + mug
const BP=new THREE.Group();BP.position.set(0,1.28,.34);P.add(BP);
const pk=add(new THREE.BoxGeometry(.5,.55,.26),M(0xb07a4c),0,0,0,BP);
add(new THREE.BoxGeometry(.52,.18,.28),M(0x9b6640),0,.22,0,BP);
add(new THREE.CylinderGeometry(.11,.11,.66,10),M(0xc9a6e8),0,.4,.02,BP).rotation.z=Math.PI/2;
[-.2,.2].forEach(x=>add(new THREE.TorusGeometry(.115,.015,4,10),M(0x6b3a2a),x,.4,.02,BP).rotation.y=Math.PI/2);
add(new THREE.CylinderGeometry(.06,.05,.1,8),M(0x88c0d0),.3,-.1,.05,BP);
const scroll=add(new THREE.CylinderGeometry(.04,.04,.4,8),M(0xfff0d0),-.3,-.05,.05,BP);scroll.rotation.x=.3;
// head
const HD=new THREE.Group();HD.position.set(0,2.32,0);HD.rotation.set(.12,-.12,.1);P.add(HD);
add(new THREE.CylinderGeometry(.08,.09,.16,8),skin,0,-.48,0,HD);
const head=add(new THREE.SphereGeometry(.56,32,24),skin,0,0,0,HD);head.scale.set(1.05,.95,1);
// face (simple figurine)
[-1,1].forEach(s=>{const e=add(new THREE.SphereGeometry(.075,16,12),ink,s*.2,-.02,-.52,HD);e.scale.set(.8,1.15,.5);add(new THREE.SphereGeometry(.024,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),s*.2+.025,.02,-.565,HD);
 const b=add(new THREE.CircleGeometry(.075,18),new THREE.MeshBasicMaterial({color:0xff8f8f,transparent:true,opacity:.5}),s*.31,-.15,-.47,HD);b.rotation.y=Math.PI+s*.55;
 const br=add(new THREE.TorusGeometry(.06,.012,4,10,Math.PI*.7),ink,s*.2,.14,-.53,HD);br.rotation.z=Math.PI*.15});
const mc=new THREE.CatmullRomCurve3([new THREE.Vector3(-.07,-.17,-.535),new THREE.Vector3(0,-.215,-.55),new THREE.Vector3(.07,-.17,-.535)]);add(new THREE.TubeGeometry(mc,12,.012,5),ink,0,0,0,HD);
// hair: short wavy bob with fringe + one little top-knot
const cap=add(new THREE.SphereGeometry(.6,24,18,0,6.28,0,1.75),hairM,0,.05,.05,HD);cap.scale.set(1.05,1,1.02);
for(let i=0;i<22;i++){const a=Math.PI*.5+(i/21-.5)*Math.PI*1.5;const x=Math.cos(a)*.6,z=Math.sin(a)*.58+.08;const w=add(new THREE.SphereGeometry(.12,12,10),hairM,x,-.2-((i%3)*.04),z,HD);w.scale.set(.9,1.3,.9)}
for(let i=0;i<6;i++){const x=-.36+i*.145;const f=add(new THREE.SphereGeometry(.13,12,10),hairM,x,.32-Math.abs(x)*.25,-.45+Math.abs(x)*.25,HD);f.scale.set(1,.7,.7);f.rotation.z=.4}
const knot=add(new THREE.SphereGeometry(.2,14,12),hairM,.05,.62,.08,HD);
const tie=add(new THREE.TorusGeometry(.1,.035,6,14),M(0xf08a7a),.05,.48,.08,HD);tie.rotation.x=Math.PI/2;
// wildflowers tucked in hair
[[.48,.25,-.2,0xffffff],[.55,.12,-.08,0xf7a6c4],[.5,.36,-.02,0xffd76a]].forEach(([x,y,z,c])=>{for(let k=0;k<5;k++){const b=k/5*6.28;add(new THREE.SphereGeometry(.035,6,4),M(c),x+.01,y+Math.cos(b)*.04,z+Math.sin(b)*.04,HD)}add(new THREE.SphereGeometry(.022,6,4),M(0xf4c542),x+.03,y,z,HD)});
halo(new THREE.Vector3(0,0,0),2.2,ln);
window.HER={P,armL,armR,HD,ST,ln,LEGS,DRESS,ck,ckl};
{const mk=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));const H={};
 {const g=new THREE.Group();g.position.set(0,.42,0);HD.add(g);const m=mk(0x8a9a6a);add(new THREE.CylinderGeometry(.5,.62,.34,20,1,true),m,0,.12,0,g).material.side=THREE.DoubleSide;add(new THREE.SphereGeometry(.5,20,10,0,6.283,0,1.4),m,0,.26,0,g).scale.y=.5;const b=add(new THREE.TorusGeometry(.66,.06,6,28),m,0,-.04,0,g);b.rotation.x=Math.PI/2;b.scale.z=.4;add(new THREE.TorusGeometry(.53,.035,6,24),mk(0xd07a48),0,.03,0,g).rotation.x=Math.PI/2;H.trail=g}
 {const g=new THREE.Group();g.position.set(0,.4,0);HD.add(g);const m=mk(0xe8c88a);const br=add(new THREE.CylinderGeometry(1.05,1.05,.04,28),m,0,0,0,g);add(new THREE.SphereGeometry(.5,20,10,0,6.283,0,1.5),m,0,.02,0,g).scale.y=.7;add(new THREE.TorusGeometry(.5,.05,6,24),mk(0xf07a5a),0,.08,0,g).rotation.x=Math.PI/2;g.rotation.x=-.12;H.beach=g}
 [['stargazer',0x5b4a8b,0xe9b949],['snow',0xfff6e6,0xb04a5a]].forEach(([n,c,pc])=>{const g=new THREE.Group();g.position.set(0,.3,0);HD.add(g);add(new THREE.SphereGeometry(.6,20,12,0,6.283,0,1.45),mk(c),0,0,0,g);const r=add(new THREE.TorusGeometry(.56,.08,8,24),mk(pc),0,.06,0,g);r.rotation.x=Math.PI/2;add(new THREE.SphereGeometry(.17,10,8),mk(pc),0,.62,0,g);H[n]=g});
 Object.values(H).forEach(g=>{g.visible=false;g.traverse(o=>{if(o.isMesh)o.userData.nocol=1})});
 const OUT={keeper:['Lantern keeper',0x2f7f86,0xfbe3b8,0xf2b544,null],trail:['Trail explorer',0x6f8f5a,0xe8d6b0,0xd07a48,'trail'],beach:['Beach day',0x9fd3e0,0xfff6e6,0xf07a5a,'beach'],stargazer:['Stargazer',0x2b2d5a,0xc9bdf0,0xe9b949,'stargazer'],snow:['Snow day',0x8a3a4a,0xfff1dc,0xffffff,'snow'],cosy:['Cosy lavender',0x8f7cc8,0xfbe3b8,0xe9b949,null]};
 window.OUTFIT={list:OUT,cur:'keeper',set(n){const o=OUT[n]||OUT.keeper;this.cur=n;cloak.color.setHex(o[1]);ck.material.color.setHex(o[1]);DRESS.material.color.setHex(o[2]);scarf.color.setHex(o[3]);Object.entries(H).forEach(([k,g])=>g.visible=k===o[4]);}};
 setTimeout(()=>{try{OUTFIT.set((window.LC&&LC.D.outfit)||'keeper')}catch(e){}},0)}
}
S.traverse(o=>{if(o.isLight)o.layers.enableAll()});

// ===== BIG WORLD EXPANSION =====
FAR.position.z=-140;FAR.scale.setScalar(1.25);
const H0=(x,z)=>heightAt(x,z);
const ANIM=[];const SIGNS=[];
const PLACES=[
 {id:'home',name:'The Lantern Tree',sub:'your home',x:0,z:-30,r:22},
 {id:'basecamp',name:'Basecamp',sub:'your climbing board',x:116,z:-16,r:7},
 {id:'garden',name:'Bloom Garden',sub:'finished tasks bloom here',x:GARDEN[0],z:GARDEN[1],r:16},
 {id:'library',name:'Story Library',sub:'reading + learning',x:-28,z:-6,r:7},
 {id:'studio',name:'Strength Studio',sub:'your gym · fitness + food',x:28,z:-10,r:7},
 {id:'cinema',name:'Mushroom Movie Theatre',sub:'film log + ratings',x:15,z:-8,r:9},
 {id:'cove',name:'Lighthouse Cove',sub:'Work mode',x:-165,z:5,r:30},
 {id:'summit',name:'Summits',sub:'every goal is a real summit',x:180,z:-66,r:40},
 {id:'pond',name:'Lily Pond',sub:'ducks + quiet',x:POND[0],z:POND[1],r:30},
 {id:'meadow',name:'Wildbloom Meadow',sub:'sheep + deer',x:-30,z:-165,r:35},
 {id:'doors',name:'Anywhere Door',sub:'go anywhere in the world',x:95,z:86,r:18},
 {id:'balloon',name:'Balloon Field',sub:'unlocks after first summit',x:-74,z:92,r:16},
 {id:'fithill',name:'Fitness Hill',sub:'skills · PT · rest days',x:FIT[0],z:FIT[1],r:15},{id:'mindgarden',name:'Mind Garden',sub:'a quiet place for your mind',x:MINDG[0],z:MINDG[1],r:15},{id:'friends',name:'Friendship Lane',sub:'a cottage for each friend',x:FRIENDS[0],z:FRIENDS[1],r:19},{id:'lookout',name:'Sunset Lookout',sub:'ocean view',x:-121,z:-60,r:14},{id:'stream',name:'Habit stream',sub:'grows with your habit streaks',x:-92,z:-64,r:10}];
// --- signboards with painted text
function signBoard(lines,x,z,ry,col='#fff6e6'){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#8a5a3c';c.fillRect(0,0,512,256);c.fillStyle=col;c.fillRect(14,14,484,228);c.fillStyle='#5b3a50';c.textAlign='center';c.font='italic bold 54px Georgia';c.fillText(lines[0],256,100);c.font='italic 34px Georgia';if(lines[1])c.fillText(lines[1],256,160);if(lines[2])c.fillText(lines[2],256,206);
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;const g=new THREE.Group();g.position.set(x,H0(x,z),z);g.rotation.y=ry;S.add(g);
 add(new THREE.CylinderGeometry(.2,.25,4,6),M(0x6b4a3a),-2.2,2,0,g);add(new THREE.CylinderGeometry(.2,.25,4,6),M(0x6b4a3a),2.2,2,0,g);
 const b=new THREE.Mesh(new THREE.BoxGeometry(5.2,2.6,.25),[M(0x8a5a3c),M(0x8a5a3c),M(0x8a5a3c),M(0x8a5a3c),new THREE.MeshStandardMaterial({map:t,roughness:.8}),new THREE.MeshStandardMaterial({map:t,roughness:.8})]);b.position.set(0,3.6,0);b.castShadow=true;g.add(b);return g}
// --- paths: stones + lantern posts
const stoneIM=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1.1,.3,7),M(0xead6ad),2600);let sN=0;const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),v4=new THREE.Vector3(),s4=new THREE.Vector3();
const postM=M(0x3a2a20);
for(const k in PATHS){const p=PATHS[k];let acc=0;for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],[bx,bz]=p[i+1];const L=Math.hypot(bx-ax,bz-az);for(let d=0;d<L;d+=1.7){const t=d/L;const x=ax+(bx-ax)*t+(rnd()-.5)*1.8,z=az+(bz-az)*t+(rnd()-.5)*1.8;if(Math.hypot(x,z+10)<46)continue;
 if(sN<2600){q4.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*3);const sc=.8+rnd()*.6;m4.compose(v4.set(x,H0(x,z)+.02,z),q4,s4.set(sc,1,sc));stoneIM.setMatrixAt(sN++,m4)}
 acc+=1.7;if(acc>20){acc=0;const nx=-(bz-az)/L,nz=(bx-ax)/L;const lx=x+nx*3.2,lz=z+nz*3.2;const y=H0(lx,lz);add(new THREE.CylinderGeometry(.12,.16,5,6),postM,lx,y+2.5,lz);add(new THREE.BoxGeometry(.7,.9,.7),lanM,lx,y+5.3,lz).castShadow=false;add(new THREE.ConeGeometry(.6,.5,4),postM,lx,y+6,lz).rotation.y=Math.PI/4;halo(new THREE.Vector3(lx,y+5.3,lz),3.5)}}}}
stoneIM.count=sN;stoneIM.receiveShadow=true;
for(const k in PATHS)road(PATHS[k],3.4);

// --- instanced forest
const PL_AV=PLACES.map(p=>[p.x,p.z,p.r*.8]);
const treePos=[],pinePos=[];
for(let i=0;i<2200&&treePos.length+pinePos.length<520;i++){const a=rnd()*6.283,r=40+Math.sqrt(rnd())*200;const x=Math.cos(a)*r,z=Math.sin(a)*r-10;
 if(Math.hypot(x,z+10)>222)continue;if(pathDist(x,z)<7)continue;const y=H0(x,z);if(isWater(x,z)||x<-128||Math.hypot(x-POND[0],z-POND[1])<30)continue;if(PL_AV.some(([px,pz,pr])=>Math.hypot(x-px,z-pz)<pr))continue;if(Math.hypot(x-GARDEN[0],z-GARDEN[1])<21)continue;if(Math.hypot(x,z+10)<48)continue;if(y>36)continue;
 (y>12||x>150||(z<-170))?pinePos.push([x,y,z]):treePos.push([x,y,z])}
// village trees join the forest
for(let i=0;i<40&&i>=0;i++){const x=(rnd()>.5?1:-1)*(16+rnd()*40),z=-60+rnd()*90;if(pathDist(x,z)<5||Math.hypot(x-2,z+16)<12||Math.hypot(x,z+34)<12||Math.hypot(x-GARDEN[0],z-GARDEN[1])<19)continue;if(treePos.length>560)break;treePos.push([x,H0(x,z),z])}
function lumpy(r,seed){const g=new THREE.IcosahedronGeometry(r,r>=1.5?2:1);const p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const L=Math.hypot(x,y,z)||1;nn.setXYZ(i,x/L,y/L*1.1+.15,z/L);const n=Math.sin(x*3.1+seed)*Math.cos(z*2.7+seed*1.3)*.5+Math.sin(y*4.3+x*1.7+seed*2.1)*.5;const k=1+n*.14;p.setXYZ(i,x*k,y*k*.85,z*k)}nn.needsUpdate=true;return g}
function shadeY(g,lo,hi,dark){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(p.getY(i)-lo)/(hi-lo)));const h=Math.sin(p.getX(i)*12.9898+p.getY(i)*78.233+p.getZ(i)*37.719)*43758.5453;const d=.86+.22*(h-Math.floor(h));const f=(dark+(1-dark)*t)*d;c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)}return g}
function MTR(x,y,z,rx,ry,rz,s){const m=new THREE.Matrix4();m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(s||1,s||1,s||1));return m}
function broadleaf(bark,leaf,leaf2,slim){const P=[];const tg=new THREE.CylinderGeometry(.28,.6,5.2,8,3);{const q=tg.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setX(i,q.getX(i)+Math.sin(y*.9)*.12)}}P.push([tg,bark,MTR(0,2.6,0)]);
 [[.9,0,.7],[-.8,2.1,.6],[.2,4,.75]].forEach(([rz,ry,s])=>P.push([new THREE.CylinderGeometry(.08,.2,2.6,5),bark,MTR(Math.sin(ry)*.7,4.4,Math.cos(ry)*.7,0,ry,rz)]));
 const cl=slim?[[0,7.4,0,1.9],[.9,5.9,.5,1.6],[-.8,6.2,-.5,1.5],[.3,8.6,-.2,1.3],[-.4,5.2,.8,1.2]]:[[0,6.8,0,2.2],[1.9,5.8,.6,1.6],[-1.8,6,-.5,1.7],[.5,5.4,-1.9,1.6],[-.6,5.5,1.8,1.6],[.6,8.3,.3,1.7],[-1.1,7.7,-.9,1.4],[1.5,7.5,-1,1.3],[1.2,6.6,1.6,1.3],[-1.6,7.1,1,1.3],[-.3,9.2,-.4,1.1],[2.4,6.6,-.3,1.1],[-2.3,5.4,-1.4,1.1]];
 cl.forEach(([x,y,z,r],i)=>P.push([lumpy(r,i*1.7+x),i%3===1?leaf2:leaf,MTR(x,y,z,0,i,0)]));
 return shadeY(mergeParts(P),4,9.5,.55)}
function pineTree(){const P=[[new THREE.CylinderGeometry(.18,.45,9,7),0x6e4a35,MTR(0,4.5,0)]];
 for(let k=0;k<5;k++){const r=2.9-k*.5,h=2.6-k*.2,y=2.6+k*1.5;const g=new THREE.ConeGeometry(r,h,11,2,true);const q=g.attributes.position;for(let i=0;i<q.count;i++){const yy=q.getY(i);if(yy<-h/2+.01){const x=q.getX(i),z=q.getZ(i);q.setY(i,yy-.35-.25*Math.sin(Math.atan2(z,x)*5));q.setX(i,x*(1+.08*Math.sin(Math.atan2(z,x)*7)));}}g.computeVertexNormals();P.push([g,k%2?0x3d7350:0x356a48,MTR(0,y,0,0,k*.7,0)])}
 return shadeY(mergeParts(P),1,10,.5)}
const leafMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
const GEO_T=[broadleaf(0x5e4433,0x5c9a4a,0x79b45a),broadleaf(0xe8e2d6,0x8cc46a,0xa7d47c,true),broadleaf(0x6e4a35,0xf2b3c4,0xf7cfd8),broadleaf(0x5a4232,0x4f8a45,0x6aa24f)];
const IMS=GEO_T.map(g=>{const m=new THREE.InstancedMesh(g,leafMat.clone(),treePos.length);m.count=0;m.userData.tree=1;return m});
const pineIM=new THREE.InstancedMesh(pineTree(),leafMat.clone(),pinePos.length);pineIM.userData.tree=1;
const TREE_INST=[];const ccol=new THREE.Color();const W4=[.42,.16,.1,.32];
treePos.forEach(([x,y,z])=>{let r=rnd(),k=0;while(k<3&&r>W4[k]){r-=W4[k];k++}const im=IMS[k];const s=.75+rnd()*.6;m4.compose(v4.set(x,y-.2,z),q4.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*6.28),s4.set(s,s*(.85+rnd()*.3),s));TREE_INST.push([im,im.count,x,z]);im.setMatrixAt(im.count,m4);im.setColorAt(im.count,ccol.setHSL(0,0,.88+rnd()*.12));im.count++});
pinePos.forEach(([x,y,z],i)=>{const s=.75+rnd()*.7;m4.compose(v4.set(x,y-.3,z),q4.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*6.28),s4.set(s,s*(.9+rnd()*.35),s));TREE_INST.push([pineIM,i,x,z]);pineIM.setMatrixAt(i,m4);pineIM.setColorAt(i,ccol.setHSL(0,0,.85+rnd()*.15))});
IMS.concat([pineIM]).forEach(m=>{m.castShadow=true;m.receiveShadow=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;S.add(m)});
window.TREES=treePos.concat(pinePos);
// ===== REWARDS: Bloom Garden, lanterns, habit stream =====
window.TICKS=[];
{const [gx,gz]=GARDEN;const gy=H0(gx,gz);
 const HS=11;{const sg=new THREE.PlaneGeometry(HS*2,HS*2,22,22);sg.rotateX(-Math.PI/2);const sp=sg.attributes.position;for(let i=0;i<sp.count;i++){sp.setY(i,H0(gx+sp.getX(i),gz+sp.getZ(i))+.08)}sg.computeVertexNormals();
  const tc=document.createElement('canvas');tc.width=tc.height=256;const t2=tc.getContext('2d');t2.fillStyle='#7a5238';t2.fillRect(0,0,256,256);for(let r=0;r<11;r++){t2.fillStyle=r%2?'#6b4630':'#8a5f44';t2.fillRect(0,r*23.3,256,14)}for(let i=0;i<400;i++){t2.fillStyle=`rgba(${60+Math.random()*40},${35+Math.random()*25},20,.5)`;t2.fillRect(Math.random()*256,Math.random()*256,2,2)}
  const soil=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(tc),roughness:1}));soil.receiveShadow=true;soil.userData.nocol=true;soil.position.set(gx,0,gz);S.add(soil)}
 {const postM=M(0xf3e6cf),railM=M(0xe8d8bc);const side=(x0,z0,x1,z1,gap)=>{const L=Math.hypot(x1-x0,z1-z0);{const segs=gap?[[0,.38],[.62,1]]:[[0,1]];window.FENCES=window.FENCES||[];segs.forEach(([a,b])=>{const ax=x0+(x1-x0)*a,az=z0+(z1-z0)*a,bx=x0+(x1-x0)*b,bz=z0+(z1-z0)*b;const y=H0((ax+bx)/2,(az+bz)/2);FENCES.push([Math.min(ax,bx)-.2,y-1,Math.min(az,bz)-.2,Math.max(ax,bx)+.2,y+1.5,Math.max(az,bz)+.2])})}const n=Math.round(L/1.6);for(let i=0;i<=n;i++){const t=i/n;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(gap&&Math.abs(t-.5)<.12)continue;const p=add(new THREE.BoxGeometry(.28,1.3,.28),postM,x,H0(x,z)+.65,z);p.userData.nocol=true;const tip=add(new THREE.ConeGeometry(.2,.3,4),postM,x,H0(x,z)+1.45,z);tip.userData.nocol=true}
   for(let i=0;i<n;i++){const t=(i+.5)/n;if(gap&&Math.abs(t-.5)<.15)continue;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;const r=add(new THREE.BoxGeometry(L/n,.12,.1),railM,x,H0(x,z)+.9,z);r.rotation.y=-Math.atan2(z1-z0,x1-x0);r.userData.nocol=true}};
  const E=HS+.4;side(gx-E,gz-E,gx+E,gz-E);side(gx-E,gz+E,gx+E,gz+E);side(gx-E,gz-E,gx-E,gz+E);side(gx+E,gz-E,gx+E,gz+E,true);
  const arch=new THREE.Group();arch.position.set(gx+E,H0(gx+E,gz),gz);S.add(arch);[-1.6,1.6].forEach(o=>add(new THREE.BoxGeometry(.3,3.4,.3),postM,0,1.7,o,arch));const top=add(new THREE.TorusGeometry(1.6,.15,6,20,Math.PI),M(0xf2a6b8),0,3.4,0,arch);top.rotation.y=Math.PI/2;
  for(let k=0;k<12;k++){const a=k/11*Math.PI;add(new THREE.SphereGeometry(.18,8,6),M([0xf7a8c4,0xffffff,0xffd27a][k%3]),0,3.4+Math.sin(a)*1.6,Math.cos(a)*1.6,arch).userData.nocol=true}}
 signBoard(['Bloom Garden','every finished task blooms here'],gx+HS+3,gz-4,Math.PI/2);
 const CAP=420;const ims=FLOWER_GEOS.map(g=>{const im=new THREE.InstancedMesh(g,FLOWER_MAT,CAP);im.count=0;im.userData.flower=1;im.frustumCulled=false;S.add(im);return im});
 const grow=[];const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();let planted=0;
 function spot(i){const f=x=>x-Math.floor(x);const grow=Math.min(1,Math.sqrt((i+6)/140));const u=(f(i*.6180339)-.5)*2*(HS-1)*grow,w=(f(i*.4142136+.3)-.5)*2*(HS-1)*grow;return [gx+u,gz+w]}
 function plantOne(i,anim){const [cx,cz]=spot(i);const k=(i*5+3)%FLOWER_GEOS.length;const im=ims[k];for(let j=0;j<6;j++){if(im.count>=CAP)return;const a=j*1.05+i,r=.25+((j*37+i*11)%10)/10*.7;const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;const idx=im.count++;const s=1.2+((i+j)%4)*.15;const e={im,idx,x,y:H0(x,z)+.05,z,s,rot:a,t:anim?0:1};grow.push(e);set(e)}im.instanceMatrix.needsUpdate=true}
 function set(e){const k=e.t<1?(1-Math.pow(1-e.t,3))*(1+Math.sin(e.t*9)*.15*(1-e.t)):1;m.compose(v.set(e.x,e.y,e.z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),e.rot),sc.set(e.s*k+.001,e.s*k+.001,e.s*k+.001));e.im.setMatrixAt(e.idx,m);e.im.instanceMatrix.needsUpdate=true}
 // sparkles
 const spk=[];const stex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,250,210,1)');gr.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
 function burst(x,y,z,n,col){for(let i=0;i<n;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:stex,color:col||0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.set(x,y,z);sp.scale.setScalar(.8);sp.userData={vx:(Math.random()-.5)*4,vy:2+Math.random()*4,vz:(Math.random()-.5)*4,life:1.2};S.add(sp);spk.push(sp)}}
 // lanterns above the tree
 const LT=[0,-34];const lanterns=[];const lgeo=mergeParts([[new THREE.CylinderGeometry(.55,.42,1.1,10),0xffb86b,null],[new THREE.CylinderGeometry(.25,.25,.15,8),0x8a5a3c,MT(0,-.62,0)]]);
 const lmat=new THREE.MeshBasicMaterial({vertexColors:true});
 function addLantern(i,anim){const l=new THREE.Mesh(lgeo,lmat);l.userData.nocol=true;const a=i*2.4,r=6+(i%5)*2.2,h=24+(i%7)*2.4;const g=new THREE.Sprite(new THREE.SpriteMaterial({map:stex,color:0xffc070,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));g.scale.setScalar(4.5);l.add(g);l.userData.home=[LT[0]+Math.cos(a)*r,h+H0(LT[0],LT[1]),LT[1]+Math.sin(a)*r];l.userData.ph=i*1.7;if(anim){l.position.set(LT[0],H0(LT[0],LT[1])+6,LT[1]);l.userData.rise=0}else{l.position.set(...l.userData.home)}S.add(l);lanterns.push(l)}
 // habit stream: a glowing brook from the garden west to the sea
 const BROOK=[];{const sx=gx-HS-.5,sz=gz-3,ex=-142,ez=-88;for(let i=0;i<=10;i++){const t=i/10;BROOK.push([sx+(ex-sx)*t,sz+(ez-sz)*t+Math.sin(t*6)*5])}}
 const brookPts=[];for(let i=0;i<BROOK.length-1;i++)for(let t=0;t<1;t+=.125){const a=BROOK[i],b=BROOK[i+1];const x=a[0]+(b[0]-a[0])*t+Math.sin((i+t)*2.2)*1.2,z=a[1]+(b[1]-a[1])*t;brookPts.push([x,z])}
 {const near=(x,z)=>brookPts.some(([bx,bz])=>Math.abs(x-bx)<4&&Math.abs(z-bz)<4&&Math.hypot(x-bx,z-bz)<3.6);const z0=new THREE.Matrix4().makeScale(0,0,0);for(const [im,i,x,z] of TREE_INST)if(near(x,z)){im.setMatrixAt(i,z0);im.instanceMatrix.needsUpdate=true}for(let i=TREES.length-1;i>=0;i--)if(near(TREES[i][0],TREES[i][2]))TREES.splice(i,1)}
 const brookMat=new THREE.MeshStandardMaterial({color:0x8fd8ea,emissive:0x2a7f96,emissiveIntensity:.35,roughness:.15,metalness:.1,transparent:true,opacity:.85,side:THREE.DoubleSide});
 let brookMesh=null,brookLen=-1;
 function setBrook(n){n=Math.max(0,Math.min(brookPts.length-1,Math.round(n*brookPts.length/30)));if(n===brookLen)return;brookLen=n;if(brookMesh){S.remove(brookMesh);brookMesh.geometry.dispose();brookMesh=null}if(n<2)return;const pos=[],idx=[];for(let i=0;i<=n;i++){const [x,z]=brookPts[i];const [nx,nz]=brookPts[Math.min(i+1,brookPts.length-1)],[px,pz]=brookPts[Math.max(i-1,0)];let dx=nx-px,dz=nz-pz;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const w=(i===n?.3:1.8);const y=Math.max(H0(x-dz*w,z+dx*w),H0(x,z),H0(x+dz*w,z-dx*w))+.1;pos.push(x-dz*w,y,z+dx*w,x+dz*w,y,z-dx*w);if(i<n)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();brookMesh=new THREE.Mesh(g,brookMat);brookMesh.userData.nocol=true;S.add(brookMesh);mist.visible=n>=brookPts.length-1;if(mist.visible){const [ex,ez]=brookPts[brookPts.length-1];mist.position.set(ex,Math.max(H0(ex,ez),-2.4)+1.2,ez)}}
 const mist=new THREE.Sprite(new THREE.SpriteMaterial({map:stex,color:0xeaffff,transparent:true,opacity:.7,depthWrite:false}));mist.scale.setScalar(7);mist.visible=false;S.add(mist);
 TICKS.push((dt,t)=>{for(let i=grow.length-1;i>=0;i--){const e=grow[i];if(e.t<1){e.t=Math.min(1,e.t+dt*1.2);set(e)}else grow.splice(i,1)}
  for(let i=spk.length-1;i>=0;i--){const p=spk[i],u=p.userData;u.life-=dt;u.vy-=3*dt;p.position.x+=u.vx*dt;p.position.y+=u.vy*dt;p.position.z+=u.vz*dt;p.material.opacity=Math.max(0,u.life);if(u.life<=0){S.remove(p);p.material.dispose();spk.splice(i,1)}}
  lanterns.forEach(l=>{const h=l.userData.home;if(l.userData.rise!==undefined){l.userData.rise+=dt*.25;const k=Math.min(1,l.userData.rise);l.position.x+=(h[0]-l.position.x)*dt*.6;l.position.z+=(h[2]-l.position.z)*dt*.6;l.position.y+=(h[1]-l.position.y)*dt*.5;if(k>=1)delete l.userData.rise}else{l.position.y=h[1]+Math.sin(t*.8+l.userData.ph)*.6;l.position.x=h[0]+Math.sin(t*.3+l.userData.ph)*.4}l.rotation.y+=dt*.3});
  brookMat.emissiveIntensity=.3+Math.sin(t*2)*.08;if(mist.visible){mist.material.opacity=.45+Math.sin(t*3)*.2;mist.scale.setScalar(6+Math.sin(t*2.3)*1.2)}});
 window.REWARD={
  init(st){const f=Math.min(st.flowers||0,CAP*FLOWER_GEOS.length/6);for(let i=0;i<f;i++)plantOne(i,false);planted=f;for(let i=0;i<Math.min(st.lanterns||0,40);i++)addLantern(i,false);setBrook(st.streak||0)},
  bloom(){plantOne(planted,true);const [x,z]=spot(planted);burst(x,H0(x,z)+1,z,14,0xffe0f0);planted++},
  lantern(){const i=lanterns.length;addLantern(i,true);burst(LT[0],H0(LT[0],LT[1])+6,LT[1],24,0xffd08a)},
  stream(n){setBrook(n)},
  where:{garden:GARDEN,tree:LT}};
}
// ===== GOAL MOUNTAINS: each goal is a real peak with a trail, camps and a summit flag =====
{const GRP=new THREE.Group();S.add(GRP);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
 const tentDone=M(0xf2905a),tentTodo=M(0xd9d2c8),flagM=M(0xf28fb0,{side:THREE.DoubleSide}),poleM=M(0x6b4a35),stoneM2=M(0xb8b2c4);
 const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.35,'rgba(255,190,110,.6)');r.addColorStop(1,'rgba(255,160,90,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const FL=FLOWER_GEOS.map(g=>{const im=new THREE.InstancedMesh(g,FLOWER_MAT,500);im.count=0;im.userData.flower=1;im.frustumCulled=false;S.add(im);return im});
 const grow=[];const hidden=new Set();
 function trailPts(P){const a0=Math.atan2(-10-P.z,0-P.x);const R=P.s*2.5;const pts=[];for(let t=0;t<=1.0001;t+=.02){const ang=a0+t*Math.PI*1.7,r=R*Math.pow(1-t,.85)+1.2;pts.push([P.x+Math.cos(ang)*r,P.z+Math.sin(ang)*r])}return pts}
 function at(pts,t){const f=t*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),k=f-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}
 function hideTrees(){for(const [im,i,x,z] of TREE_INST){const key=im.uuid+i;if(hidden.has(key))continue;if(TERRAIN_PEAKS.some(P=>Math.hypot(x-P.x,z-P.z)<P.s*2.2)){im.setMatrixAt(i,m4.makeScale(0,0,0));im.instanceMatrix.needsUpdate=true;hidden.add(key)}}}
 function flowerAt(x,z,k,anim){const im=FL[k%FL.length];for(let j=0;j<5;j++){if(im.count>=500)return;const a=j*1.26+k,r=.3+((j*37+k*11)%10)/10*.8;const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;const e={im,idx:im.count++,x:px,y:heightAt(px,pz)+.05,z:pz,s:1.3+(j%3)*.15,rot:a,t:anim?0:1};setF(e);if(anim)grow.push(e)}}
 function setF(e){const k=e.t<1?(1-Math.pow(1-e.t,3)):1;m4.compose(v.set(e.x,e.y,e.z),q.setFromAxisAngle(new THREE.Vector3(0,1,0),e.rot),sc.set(e.s*k+.001,e.s*k+.001,e.s*k+.001));e.im.setMatrixAt(e.idx,m4);e.im.instanceMatrix.needsUpdate=true}
 const camps=[];
 function build(animGoal){while(GRP.children.length){const o=GRP.children.pop();o.traverse(c=>{if(c.geometry&&c.geometry!==FL[0].geometry)c.geometry.dispose()})}FL.forEach(im=>im.count=0);camps.length=0;
  for(const D2 of DEST.filter(d=>d.goal))DEST.splice(DEST.indexOf(D2),1);
  for(const P of GOAL_PEAKS){const g=P.g;const pts=trailPts(P);const rd=road(pts,2.4);S.remove(rd);GRP.add(rd);
   const steps=g.steps||[];const n=steps.length;const doneN=steps.filter(s=>s.done).length;
   // lanterns along the trail: lit up to your progress
   const prog=g.done?1:(n?doneN/(n+1):0);
   for(let k=1;k<12;k++){const t=k/12;const [x,z]=at(pts,t);const off=1.9;const y=heightAt(x,z);const post=add(new THREE.CylinderGeometry(.08,.1,2.2,6),poleM,x+off*.5,y+1.1,z,GRP);post.userData.nocol=1;const lit=t<=prog+.001;const lm=add(new THREE.BoxGeometry(.45,.55,.45),lit?M(0xffd27a,{emissive:0xffb347,emissiveIntensity:1.2}):M(0xe8e0d0),x+off*.5,y+2.4,z,GRP);lm.userData.nocol=1;if(lit){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.set(x+off*.5,y+2.4,z);sp.scale.setScalar(3.2);GRP.add(sp)}}
   // camps = steps
   steps.forEach((st,i)=>{const t=(i+1)/(n+1);const [x,z]=at(pts,t);const [x2,z2]=at(pts,Math.min(1,t+.01));const ang=Math.atan2(x2-x,z2-z);const cx=x+Math.cos(ang)*3.2,cz=z-Math.sin(ang)*3.2;const y=heightAt(cx,cz);const tg=new THREE.Group();tg.position.set(cx,y,cz);tg.rotation.y=ang;GRP.add(tg);
    const tent=add(new THREE.ConeGeometry(1.5,2,4),st.done?tentDone:tentTodo,0,1,0,tg);tent.rotation.y=Math.PI/4;tent.scale.z=1.4;tent.userData.nocol=1;
    if(st.done){add(new THREE.CylinderGeometry(.5,.6,.2,8),stoneM2,2,.1,0,tg).userData.nocol=1;const fire=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffa050}));fire.position.set(2,.7,0);fire.scale.setScalar(2.6);tg.add(fire);camps.push(fire)}
    const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c2=cv.getContext('2d');c2.fillStyle=st.done?'#fff3dc':'#f4f0ea';c2.fillRect(0,0,256,64);c2.fillStyle='#5b3a50';c2.font='bold 24px Georgia';c2.textAlign='center';c2.fillText((st.done?'✓ ':'')+'Camp '+(i+1),128,26);c2.font='italic 18px Georgia';c2.fillText(String(st.t).slice(0,26),128,52);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));sg.position.set(0,2.6,1.4);tg.add(sg)});
   // summit
   const [sx,sz]=pts[pts.length-1];const sy=heightAt(sx,sz);const cairn=add(new THREE.DodecahedronGeometry(.9,0),stoneM2,sx,sy+.5,sz,GRP);cairn.userData.nocol=1;
   const pole=add(new THREE.CylinderGeometry(.08,.08,4.5,6),poleM,sx,sy+2.4,sz,GRP);pole.userData.nocol=1;
   if(g.done){const fl=add(new THREE.PlaneGeometry(2,1.2,8,1),flagM,sx+1,sy+4,sz,GRP);fl.userData.flag=1;fl.userData.nocol=1;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffc0d8}));sp.position.set(sx,sy+4,sz);sp.scale.setScalar(9);GRP.add(sp);
    // landmark at the trailhead: a blossom tree
    const [bx,bz]=pts[0];const tr=new THREE.InstancedMesh(GEO_T[2],leafMat,1);tr.setMatrixAt(0,m4.compose(v.set(bx+4,heightAt(bx+4,bz),bz),q.identity(),sc.set(1.1,1.1,1.1)));GRP.add(tr)}
   // sign at trailhead
   {const [bx,bz]=pts[0];const cv=document.createElement('canvas');cv.width=512;cv.height=200;const c2=cv.getContext('2d');c2.fillStyle='#8a5a3c';c2.fillRect(0,0,512,200);c2.fillStyle='#fff6e6';c2.fillRect(10,10,492,180);c2.fillStyle='#5b3a50';c2.textAlign='center';c2.font='italic bold 44px Georgia';c2.fillText(String(g.peak||g.name).slice(0,22),256,74);c2.font='italic 28px Georgia';c2.fillText(String(g.name).slice(0,32),256,122);c2.fillText(g.done?'summited ✓':`${doneN} of ${n} camps`,256,166);
    const bd=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));const by=heightAt(bx,bz);bd.position.set(bx-2.5,by+2.6,bz);bd.lookAt(0,by+2.6,-10);GRP.add(bd);add(new THREE.CylinderGeometry(.1,.1,2,6),poleM,bx-2.5,by+1,bz,GRP).userData.nocol=1}
   // flowers from goal tasks, along the trail up to the next camp
   const nf=g.flowers||0;const maxT=Math.max(.12,(doneN+1)/(n+1));for(let k=0;k<nf;k++){const t=((k*.618)%1)*maxT;const [x,z]=at(pts,t);const side=(k%2?1:-1)*(2.2+(k%3)*.6);const [x2,z2]=at(pts,Math.min(1,t+.01));const ang=Math.atan2(x2-x,z2-z);flowerAt(x+Math.cos(ang)*side,z-Math.sin(ang)*side,k*3+P.g.slot,animGoal===g.id&&k===nf-1)}
   // map destination
   DEST.push({id:'goal_'+g.id,goal:g.id,name:(g.peak||g.name),sub:g.done?'summited ✓':(g.kind==='trek'?'trek':'summit')+` · ${doneN}/${n} camps`,x:P.x,z:P.z,r:P.s*1.5,sx:pts[0][0]-4,sz:pts[0][1]})}
  if(window.UI&&UI.resetLabels)UI.resetLabels()}
 TICKS.push((dt,t)=>{for(let i=grow.length-1;i>=0;i--){const e=grow[i];e.t=Math.min(1,e.t+dt*1.2);setF(e);if(e.t>=1)grow.splice(i,1)}camps.forEach((c,i)=>{c.material.opacity=.75+Math.sin(t*9+i)*.2;c.scale.setScalar(2.4+Math.sin(t*7+i*2)*.3)});GRP.children.forEach(o=>{if(o.userData.flag){o.rotation.y=Math.sin(t*2)*.25}})});
 window.GOALS3D={
  sync(animGoal){const fresh=computePeaks();let added=false;fresh.forEach(f=>{if(!TERRAIN_PEAKS.some(t=>t.g.id===f.g.id)){TERRAIN_PEAKS.push(f);added=true}});GOAL_PEAKS.length=0;fresh.forEach(p=>GOAL_PEAKS.push(p));if(added){REGROUND();hideTrees()}build(animGoal)},
  bloom(gid){const g=(LC.D.goals||[]).find(x=>x.id===gid);if(!g)return;g.flowers=(g.flowers||0)+1;LC.save();this.sync(gid)},
  travel(gid){if(window.GAME)GAME.travel('goal_'+gid)}};
 hideTrees();
 setTimeout(()=>build(),0);
}


// --- extra flowers everywhere + meadow
plantFlowers(flowerPatches(3800,()=>{if(rnd()<.35){const a=rnd()*6.28,r=Math.sqrt(rnd())*42;return [-30+Math.cos(a)*r,-165+Math.sin(a)*r]}if(rnd()<.5){const ks=Object.keys(PATHS);const p=PATHS[ks[(rnd()*ks.length)|0]];const j=(rnd()*(p.length-1))|0;const t=rnd();return [p[j][0]+(p[j+1][0]-p[j][0])*t+(rnd()-.5)*14,p[j][1]+(p[j+1][1]-p[j][1])*t+(rnd()-.5)*14]}return [(rnd()-.5)*400,(rnd()-.5)*400-10]},(x,z)=>!isWater(x,z)&&x>-128&&Math.hypot(x-GARDEN[0],z-GARDEN[1])>17&&pathDist(x,z)>2.6&&heightAt(x,z)<36&&Math.hypot(x,z+10)<224));
// rocks
for(let i=0;i<90;i++){const a=rnd()*6.28,r=50+rnd()*170;const x=Math.cos(a)*r,z=Math.sin(a)*r-10;if(pathDist(x,z)<5)continue;const y=H0(x,z);const s=.6+rnd()*2.2;const rk=add(new THREE.DodecahedronGeometry(s,0),M([0xb8b2c8,0xa7a3b8,0xcfc6d6][i%3],{flatShading:true}),x,y+s*.3,z);rk.rotation.set(rnd(),rnd()*3,rnd())}
// --- LIGHTHOUSE COVE (west)
const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900,100,100),new THREE.MeshStandardMaterial({color:0x5fb0d8,roughness:.12,metalness:.25,transparent:true,opacity:.93}));sea.rotation.x=-Math.PI/2;sea.position.set(-590,-2.6,0);sea.receiveShadow=true;S.add(sea);window.SEA=sea;
const LH=new THREE.Group();LH.position.set(LIGHT[0],H0(...LIGHT),LIGHT[1]);S.add(LH);
add(new THREE.CylinderGeometry(2.3,3.2,20,16),M(0xfffaf0,{flatShading:false}),0,10,0,LH);
[4,10,16].forEach(y=>add(new THREE.CylinderGeometry(2.95-y*.042,3.05-y*.042,2.2,16),M(0xe2574c,{flatShading:false}),0,y,0,LH));
add(new THREE.CylinderGeometry(3.2,3.2,.5,16),M(0x3a3a4a),0,20.3,0,LH);
const lamp=add(new THREE.CylinderGeometry(1.6,1.6,3,12),new THREE.MeshStandardMaterial({color:0xfff2c0,emissive:0xffd27a,emissiveIntensity:2.5}),0,22,0,LH);
add(new THREE.ConeGeometry(2.4,2.6,12),M(0xe2574c,{flatShading:false}),0,24.8,0,LH);halo(new THREE.Vector3(0,22,0),14,LH);
const beam=new THREE.Group();beam.position.y=22;LH.add(beam);[0,Math.PI].forEach(r=>{const c=new THREE.Mesh(new THREE.ConeGeometry(5,60,16,1,true),new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.rotation.z=Math.PI/2;c.position.x=30;const h=new THREE.Group();h.rotation.y=r;h.add(c);beam.add(h)});window.BEAM=beam;
const cot=new THREE.Group();cot.position.set(LIGHT[0]+9,H0(LIGHT[0]+9,LIGHT[1]+5),LIGHT[1]+5);S.add(cot);add(new THREE.BoxGeometry(6,4,5),M(0xf3e6d3),0,2,0,cot);add(new THREE.ConeGeometry(4.8,3,4),M(0x5fb3c4),0,5.5,0,cot).rotation.y=Math.PI/4;add(new THREE.BoxGeometry(1.2,2,.2),M(0x6b4a3a),0,1,2.6,cot);add(new THREE.CircleGeometry(.6,12),glow,1.8,2.6,2.52,cot);
// dock + boat + bench
for(let i=0;i<12;i++){const x=-150-i*1.6;add(new THREE.BoxGeometry(1.5,.25,4),M(0xc69466),x,-1.6,-26);if(i%3==0)[-2,2].forEach(o=>add(new THREE.CylinderGeometry(.2,.2,4,6),M(0x8a5a3c),x,-3,-26+o))}
const boat=new THREE.Group();boat.position.set(-170,-2.5,-20);S.add(boat);const hull=add(new THREE.SphereGeometry(2,12,8,0,6.28,Math.PI/2,Math.PI/2),M(0xf28fb0),0,.6,0,boat);hull.scale.set(1.8,.7,.8);add(new THREE.CylinderGeometry(.08,.08,4,5),M(0x8a5a3c),0,2.4,0,boat);const sail=add(new THREE.ConeGeometry(1.4,3,3),M(0xfffaf0),.6,2.6,0,boat);sail.scale.z=.1;window.BOAT=boat;
const bench=new THREE.Group();bench.position.set(-146,H0(-146,-10),-10);bench.rotation.y=Math.PI/2;S.add(bench);add(new THREE.BoxGeometry(4,.3,1.2),M(0xc69466),0,1.1,0,bench);add(new THREE.BoxGeometry(4,1.2,.25),M(0xc69466),0,1.9,.55,bench);[-1.7,1.7].forEach(x=>add(new THREE.BoxGeometry(.25,1.1,1),M(0x8a5a3c),x,.55,0,bench));
for(let i=0;i<14;i++){const x=-142-rnd()*30,z=-60+rnd()*110;const y=H0(x,z);const s=1+rnd()*2.5;add(new THREE.DodecahedronGeometry(s,0),M(0xb0a8b8),x,Math.max(y,-3)+s*.2,z).rotation.set(rnd(),rnd(),rnd())}
signBoard(['Lighthouse Cove','Work mode lives here','calm · quiet · focused'],-128,8,-Math.PI/2+.2);
// --- SUMMIT TRAILS (east)
const sy=H0(...SUMMIT);const cairn=new THREE.Group();cairn.position.set(SUMMIT[0],sy,SUMMIT[1]);S.add(cairn);
for(let i=0;i<5;i++)add(new THREE.DodecahedronGeometry(1.1-i*.18,0),M(0xcfc6d6),(rnd()-.5)*.3,.8+i*1.2,(rnd()-.5)*.3,cairn);
add(new THREE.CylinderGeometry(.1,.1,8,5),M(0x6b4a3a),1.5,4,0,cairn);const flag=add(new THREE.PlaneGeometry(2.6,1.6,6,1),new THREE.MeshStandardMaterial({color:0xf28fb0,side:THREE.DoubleSide}),2.8,7.2,0,cairn);window.FLAG=flag;halo(new THREE.Vector3(0,5,0),10,cairn);
signBoard(['Summits','every goal is a real summit'],112,-30,-1.2);
const HUT=new THREE.Group();{const hx=116,hz=-16;HUT.position.set(hx,heightAt(hx,hz)-.2,hz);HUT.rotation.y=Math.atan2(-hx,-10-hz);S.add(HUT);const logM=M(0x9a6a45),roofM2=M(0x5e7f9a);
 add(new THREE.BoxGeometry(6.4,.6,5.4),M(0xb8b2c4),0,.3,0,HUT);for(let k=0;k<7;k++){const l=add(new THREE.CylinderGeometry(.28,.28,6.2,8),k%2?logM:M(0x8a5e3c),0,.85+k*.5,2.4,HUT);l.rotation.z=Math.PI/2;const l2=add(new THREE.CylinderGeometry(.28,.28,6.2,8),k%2?logM:M(0x8a5e3c),0,.85+k*.5,-2.4,HUT);l2.rotation.z=Math.PI/2;[-2.9,2.9].forEach(xx=>{const l3=add(new THREE.CylinderGeometry(.28,.28,5,8),k%2?M(0x8a5e3c):logM,xx,.85+k*.5,0,HUT);l3.rotation.x=Math.PI/2})}
 const rf=add(new THREE.ConeGeometry(5.2,2.8,4),roofM2,0,5.6,0,HUT);rf.rotation.y=Math.PI/4;rf.scale.set(1.3,1,1.15);
 add(new THREE.BoxGeometry(1.5,2.3,.2),M(0x6b4a35),0,1.75,2.75,HUT);add(new THREE.BoxGeometry(.9,.7,.15),M(0xffe6a8,{emissive:0xffc46b,emissiveIntensity:.8}),1.9,2.4,2.72,HUT);add(new THREE.BoxGeometry(.9,.7,.15),M(0xffe6a8,{emissive:0xffc46b,emissiveIntensity:.8}),-1.9,2.4,2.72,HUT);
 const cv=document.createElement('canvas');cv.width=256;cv.height=80;const c2=cv.getContext('2d');c2.fillStyle='#5e7f9a';c2.fillRect(0,0,256,80);c2.fillStyle='#fff';c2.font='bold italic 40px Georgia';c2.textAlign='center';c2.fillText('Basecamp',128,54);const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));sg.position.set(0,3.6,2.8);HUT.add(sg);
 for(let k=0;k<9;k++){const f=add(new THREE.ConeGeometry(.22,.45,3),M([0xf28fb0,0xffd27a,0x8fd3a6,0x8fc7f0][k%4]),-2.8+k*.7,4.4-Math.sin(k/8*Math.PI)*.5,2.9,HUT);f.rotation.x=Math.PI;f.userData.nocol=1}}
[[290,-200,120],[310,-110,150],[300,-20,110],[280,70,95],[330,-280,130],[250,-260,100]].forEach(([x,z,h])=>{const r=h*.75;add(new THREE.ConeGeometry(r,h,8),M(0x9fb0d6),x,h/2-6,z);add(new THREE.ConeGeometry(r*.32,h*.32,8),M(0xffffff),x,h-6-h*.16+.5,z)});
// lookout bench
signBoard(['Sunset Lookout','watch the sun sink into the sea'],-112,-44,1.2);
{const sg=(lines,i,cx,cz)=>{const [dx,dz]=COT_DOOR[i];const ux=(dx-cx),uz=(dz-cz);const L=Math.hypot(ux,uz);signBoard(lines,dx-ux/L*1.5+uz/L*3.2,dz-uz/L*1.5-ux/L*3.2,Math.atan2(-cx,-cz)+Math.PI)};sg(['Story Library','reading + learning'],1,-28,-6);sg(['Strength Studio','your gym · fitness + food'],4,28,-10)}

const bench2=bench.clone();bench2.position.set(-124,H0(-124,-60),-60);bench2.rotation.y=Math.PI/2;S.add(bench2);
{const sc2=document.createElement('canvas');sc2.width=sc2.height=128;const g2=sc2.getContext('2d');const gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,250,225,1)');gr.addColorStop(.18,'rgba(255,214,140,1)');gr.addColorStop(.4,'rgba(255,150,110,.45)');gr.addColorStop(1,'rgba(255,120,120,0)');g2.fillStyle=gr;g2.fillRect(0,0,128,128);const sun2=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(sc2),fog:false,depthWrite:false,transparent:true}));sun2.scale.set(150,150,1);sun2.position.set(-560,28,-80);sun2.userData.nocol=true;S.add(sun2);window.SUN2=sun2;const glint=new THREE.Mesh(new THREE.PlaneGeometry(260,14),new THREE.MeshBasicMaterial({color:0xffd59a,transparent:true,opacity:.35,fog:false,depthWrite:false}));glint.rotation.x=-Math.PI/2;glint.position.set(-330,-2.1,-72);glint.userData.nocol=true;S.add(glint)}
// --- LILY POND (north)
const pond=new THREE.Mesh(new THREE.RingGeometry(.01,26,64,22),new THREE.MeshStandardMaterial({color:0x7cc8de,roughness:.1,metalness:.25,transparent:true,opacity:.9}));pond.rotation.x=-Math.PI/2;window.POND_M=pond;pond.position.set(POND[0],-2.3,POND[1]);S.add(pond);
for(let i=0;i<18;i++){const a=rnd()*6.28,r=4+rnd()*16;const lp=add(new THREE.CircleGeometry(1+rnd()*.6,12,0,5.6),M(0x5fa85a,{side:THREE.DoubleSide}),POND[0]+Math.cos(a)*r,-2.22,POND[1]+Math.sin(a)*r);lp.rotation.x=-Math.PI/2;lp.rotation.z=rnd()*6;if(i%3==0)add(new THREE.SphereGeometry(.35,8,6),M(0xf7a8c4,{emissive:0xf7a8c4,emissiveIntensity:.3}),lp.position.x,-1.95,lp.position.z)}
for(let i=0;i<50;i++){const a=rnd()*6.28,r=22+rnd()*5;const x=POND[0]+Math.cos(a)*r,z=POND[1]+Math.sin(a)*r;add(new THREE.CylinderGeometry(.06,.08,2.5+rnd()*2,4),M(0x5f8f47),x,H0(x,z)+1.2,z).rotation.z=(rnd()-.5)*.4}
signBoard(['Lily Pond','ducks · frogs · quiet'],-40,-90,.4);
// --- MAGIC DOORS (south-east)
const DG=new THREE.Group();DG.position.set(95,H0(95,86),86);S.add(DG);
const ring=add(new THREE.RingGeometry(3,4.2,40),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.6,side:THREE.DoubleSide}),0,.2,0,DG);ring.rotation.x=-Math.PI/2;window.RING=ring;
[0x9f8ad6].forEach((c,i)=>{const d=new THREE.Group();d.position.set(0,0,0);d.rotation.y=Math.atan2(95,96);d.scale.setScalar(1.35);DG.add(d);
 add(new THREE.BoxGeometry(3.4,5.6,.5),M(0xf3e6d3),0,2.8,0,d);add(new THREE.CylinderGeometry(1.7,1.7,.5,16,1,false,0,Math.PI),M(0xf3e6d3),0,5.6,0,d).rotation.set(Math.PI/2,0,Math.PI/2);
 add(new THREE.BoxGeometry(2.6,4.6,.3),M(c),0,2.6,-.2,d);add(new THREE.SphereGeometry(.18,8,6),M(0xf2c14e,{metalness:.6}),.9,2.6,-.4,d);halo(new THREE.Vector3(0,3,-.5),4.5,d)});
signBoard(['Anywhere Door','type any place, or spin the globe'],84,72,-.9);
{const GL=new THREE.Group();GL.position.set(101,H0(101,80),80);S.add(GL);add(new THREE.CylinderGeometry(.5,.8,2.4,12),M(0x8a5a3c),0,1.2,0,GL);const ring2=add(new THREE.TorusGeometry(2.05,.08,8,40),M(0xe9b949,{metalness:.6,roughness:.3}),0,4.6,0,GL);ring2.rotation.y=Math.PI/2;
 const gc=document.createElement('canvas');gc.width=1024;gc.height=512;const gx=gc.getContext('2d');gx.fillStyle='#bcd9ea';gx.fillRect(0,0,1024,512);const gtx=new THREE.CanvasTexture(gc);gtx.encoding=THREE.sRGBEncoding;
 const globe=add(new THREE.SphereGeometry(1.9,32,24),new THREE.MeshStandardMaterial({map:gtx,roughness:.6}),0,4.6,0,GL);globe.rotation.z=.41;window.GLOBE=globe;
 setTimeout(()=>{const W=window.ATLAS_SHAPES;if(!W)return;gx.save();gx.translate(0,(84/180)*512*0+0);gx.scale(1.024,1.024*142/400*512/512*400/142*512/400/1.024*1.024);gx.restore();
  gx.save();gx.scale(1.024,512/180*142/400);gx.translate(0,(90-84)/142*400);gx.fillStyle='#efe2c4';gx.strokeStyle='#7b6a8f';gx.lineWidth=1.5;const P2=new Path2D(W.world);gx.fill(P2);gx.stroke(P2);gx.restore();gtx.needsUpdate=true},50)}
// --- BALLOON FIELD (south-west)
const BL=new THREE.Group();BL.position.set(-74,H0(-74,92),92);S.add(BL);
const bcv=document.createElement('canvas');bcv.width=256;bcv.height=16;const bc=bcv.getContext('2d');['#f28fb0','#ffd56b','#5fb3c4','#c9a7f5','#f2a65a','#fff6e6'].forEach((c,i)=>{bc.fillStyle=c;bc.fillRect(i*256/6,0,256/6+1,16)});const btx=new THREE.CanvasTexture(bcv);btx.encoding=THREE.sRGBEncoding;btx.wrapS=THREE.RepeatWrapping;btx.repeat.x=2;
const bal=new THREE.Group();bal.position.y=14;BL.add(bal);window.BAL=bal;
const env=add(new THREE.SphereGeometry(6,24,18),new THREE.MeshStandardMaterial({map:btx,roughness:.7}),0,4,0,bal);env.scale.y=1.15;
add(new THREE.BoxGeometry(2.4,1.8,2.4),M(0xa0703c),0,-5.5,0,bal);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.04,.04,5,3),M(0x5b3a28),x*1.6,-2.6,z*1.6,bal));
add(new THREE.CylinderGeometry(.04,.04,14,3),M(0xfff6e6),0,1,0,BL);add(new THREE.CylinderGeometry(.3,.4,1.2,6),M(0x6b4a3a),0,.6,0,BL);
signBoard(['Balloon Field','unlocks after your first summit'],-60,80,.8);
// ===== ANIMALS =====
const animal=(type,g,home,r,speed,extra={})=>{g.position.set(home[0]+(rnd()-.5)*r,0,home[1]+(rnd()-.5)*r);S.add(g);const a={type,g,home,r,speed,tx:g.position.x,tz:g.position.z,wait:rnd()*3,ph:rnd()*6,...extra};ANIM.push(a);return a};
const mkRabbit=(c)=>{const g=new THREE.Group();const m=M(c,{flatShading:false});const b=add(new THREE.SphereGeometry(.5,10,8),m,0,.45,0,g);b.scale.set(.9,.8,1.2);add(new THREE.SphereGeometry(.32,10,8),m,0,.85,-.45,g);[-1,1].forEach(s=>{const e=add(new THREE.SphereGeometry(.1,6,6),m,s*.12,1.3,-.4,g);e.scale.set(.9,4,.6)});add(new THREE.SphereGeometry(.16,8,6),M(0xffffff,{flatShading:false}),0,.55,.6,g);[-1,1].forEach(s=>add(new THREE.SphereGeometry(.04,6,4),new THREE.MeshBasicMaterial({color:0x111111}),s*.15,.92,-.72,g));g.scale.setScalar(1.3);return g};
const mkDeer=()=>{const g=new THREE.Group();const m=M(0xc08050);const b=add(new THREE.SphereGeometry(1,10,8),m,0,2.3,0,g);b.scale.set(.7,.7,1.45);[[-.4,-.9],[.4,-.9],[-.4,.9],[.4,.9]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.12,.09,2,6),m,x,1,z,g));
 const nk=new THREE.Group();nk.position.set(0,2.7,-1.1);g.add(nk);add(new THREE.CylinderGeometry(.22,.3,1.4,6),m,0,.5,-.2,nk).rotation.x=-.4;const hd=add(new THREE.SphereGeometry(.4,10,8),m,0,1.25,-.55,nk);hd.scale.set(.8,.8,1.3);[-1,1].forEach(s=>{add(new THREE.ConeGeometry(.14,.45,5),m,s*.3,1.6,-.4,nk).rotation.z=s*-.6;const an=add(new THREE.CylinderGeometry(.04,.05,.9,4),M(0xe9d8c4),s*.18,1.95,-.4,nk);an.rotation.z=s*.35});
 add(new THREE.SphereGeometry(.07,6,4),new THREE.MeshBasicMaterial({color:0x111111}),0,1.25,-1.05,nk);add(new THREE.SphereGeometry(.22,8,6),M(0xffffff),0,2.5,1.4,g);
 for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.09,6,4),M(0xfff6e6),(rnd()-.5)*.9,2.75,(rnd()-.5)*1.6,g);g.userData.neck=nk;return g};
const mkSheep=()=>{const g=new THREE.Group();const w=M(0xfffaf2);for(let i=0;i<9;i++)add(new THREE.IcosahedronGeometry(.6,2),w,(rnd()-.5)*.9,1.3+(rnd()-.5)*.4,(rnd()-.5)*1.4,g);const h=add(new THREE.SphereGeometry(.42,8,6),M(0x3a2e36),0,1.4,-1.1,g);h.scale.z=1.3;[[-.35,-.5],[.35,-.5],[-.35,.5],[.35,.5]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.1,.1,.8,5),M(0x3a2e36),x,.4,z,g));[-1,1].forEach(s=>add(new THREE.SphereGeometry(.15,6,4),M(0x3a2e36),s*.42,1.6,-1,g).scale.set(1.6,.6,.8));return g};
const mkDuck=(c)=>{const g=new THREE.Group();const b=add(new THREE.SphereGeometry(.6,10,8),M(c,{flatShading:false}),0,.3,0,g);b.scale.set(.8,.6,1.2);add(new THREE.SphereGeometry(.34,10,8),M(c===0xffffff?0xffffff:0x2f7f5a,{flatShading:false}),0,.85,-.55,g);add(new THREE.ConeGeometry(.12,.35,6),M(0xf2a63a),0,.8,-.95,g).rotation.x=-Math.PI/2;return g};
const mkFrog=()=>{const g=new THREE.Group();const m=M(0x7fc061,{flatShading:false});const b=add(new THREE.SphereGeometry(.45,10,8),m,0,.35,0,g);b.scale.set(1.1,.7,1);[-1,1].forEach(s=>{add(new THREE.SphereGeometry(.16,8,6),m,s*.22,.68,-.25,g);add(new THREE.SphereGeometry(.08,6,4),new THREE.MeshBasicMaterial({color:0x111111}),s*.22,.72,-.38,g)});return g};
for(let i=0;i<14;i++){const homes=[[-30,-160],[60,40],[-90,40],[40,-120],[-110,-40],[140,20]];animal('rabbit',mkRabbit([0xfff6ee,0xc9a27e,0xe8d8c8][i%3]),homes[i%6],30,5)}
for(let i=0;i<7;i++)animal('deer',mkDeer(),i<4?[-20,-170]:[120,-110],40,3.2);
for(let i=0;i<9;i++)animal('sheep',mkSheep(),[-45,-160],30,1.6);
for(let i=0;i<7;i++)animal('duck',mkDuck(i%3?0xc9a27e:0xffffff),POND,26,1.4,{water:true});
for(let i=0;i<5;i++)animal('frog',mkFrog(),[POND[0]+24,POND[1]+4],10,4);
for(let i=0;i<4;i++)animal('rabbit',mkRabbit(0xfff6ee),[-130,-30],25,5);
window.HEIGHT=heightAt;
window.BEACH_SIT=()=>{if(document.getElementById('beachSit'))return;const HID=['hud','actions','help','compass','prompt','satBtn','timerChip','calmBtn','bMap','soundBtn','workBtn','radioBtn','radio','gladeW'];HID.forEach(i=>{const e=document.getElementById(i);if(e){e.dataset.bs=e.style.display;e.style.display='none'}});
 window.CINE_SET&&CINE_SET('beach');if(window.UI)UI.paused=true;const o=document.createElement('div');o.id='beachSit';o.className='card';o.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:60;padding:12px 18px;text-align:center;max-width:min(560px,92vw)';
 o.innerHTML='<div style="font-family:\'WB Script\',cursive;font-size:30px;color:#4a3d78">🐚 Seashell Beach</div><div class="small" style="margin:4px 0 10px">You sit on the warm sand with Cooper and listen to the waves. Watch for dolphins, whales and turtles.</div><button class="main" id="bsUp">Get up (Esc)</button>';document.body.appendChild(o);
 const up=()=>{o.remove();if(window.ROOM)ROOM.outdoor=false;CINE_SET&&CINE_SET(null);if(window.UI)UI.paused=false;HID.forEach(i=>{const e=document.getElementById(i);if(e&&e.dataset.bs!==undefined){e.style.display=e.dataset.bs;delete e.dataset.bs}});removeEventListener('keydown',kk,true)};
 const kk=e=>{if(e.key==='Escape'){e.stopPropagation();up()}};addEventListener('keydown',kk,true);document.getElementById('bsUp').onclick=up};
// ===== MORE ANIMALS: meadow friends + ocean life + Seashell Beach =====
{const FN=[];const nocol=g=>{g.traverse(o=>{if(o.isMesh){o.userData.nocol=1;o.castShadow=false}});return g};
 const BLK=new THREE.MeshBasicMaterial({color:0x111111});const eye=(g,x,y,z,s=.06)=>add(new THREE.SphereGeometry(s,6,4),BLK,x,y,z,g);
 const night=()=>{const a=window.SKYINFO&&SKYINFO.alt;return a==null?0:Math.max(0,Math.min(1,(4-a)/10))};
 const MEAD=[-30,-165];
 // -- meadow --
 const mkHedgehog=()=>{const g=new THREE.Group();const b=add(new THREE.SphereGeometry(.55,12,10),M(0x7a5a44),0,.4,0,g);b.scale.set(1,.75,1.2);
  for(let i=0;i<34;i++){const a=rnd()*6.28,u=rnd()*1.2;const sp=add(new THREE.ConeGeometry(.07,.35,4),M(0x5a4030),Math.cos(a)*.42*Math.sin(u+.5),.45+Math.cos(u+.5)*.32,Math.sin(a)*.3+.15,g);sp.lookAt(sp.position.x*3,sp.position.y*3-.6,sp.position.z*3)}
  const f=add(new THREE.SphereGeometry(.3,10,8),M(0xe8cfa8),0,.36,-.55,g);f.scale.set(.8,.75,1.2);add(new THREE.SphereGeometry(.07,6,4),BLK,0,.36,-.92,g);[-1,1].forEach(s=>eye(g,s*.13,.48,-.75,.045));g.userData.base=.9;return g};
 const mkCow=(c)=>{const g=new THREE.Group();const m=M(c);const b=add(new THREE.SphereGeometry(1,12,10),m,0,1.7,0,g);b.scale.set(.85,.75,1.4);
  for(let i=0;i<14;i++)add(new THREE.IcosahedronGeometry(.42,1),m,(rnd()-.5)*1.3,1.6+(rnd()-.5)*.9,(rnd()-.5)*2.4,g);
  [[-.45,-.8],[.45,-.8],[-.45,.8],[.45,.8]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.16,.13,1.3,6),M(0x4a3428),x,.65,z,g));
  const nk=new THREE.Group();nk.position.set(0,1.9,-1.3);g.add(nk);const hd=add(new THREE.SphereGeometry(.55,10,8),m,0,0,-.35,nk);hd.scale.set(.9,.85,1.1);
  for(let i=0;i<6;i++)add(new THREE.IcosahedronGeometry(.22,1),m,(rnd()-.5)*.6,.35,-.55-rnd()*.2,nk);add(new THREE.SphereGeometry(.3,8,6),M(0xd9a88a),0,-.18,-.82,nk).scale.set(1.1,.7,.7);
  [-1,1].forEach(s=>{const h=add(new THREE.TorusGeometry(.35,.06,6,12,Math.PI*.8),M(0xf6ecd8),s*.42,.35,-.3,nk);h.rotation.set(Math.PI/2,0,s>0?-.3:Math.PI+.3);eye(nk,s*.22,.12,-.78,.05)});
  add(new THREE.CylinderGeometry(.05,.03,1,4),m,0,1.6,1.5,g).rotation.x=.4;g.userData.neck=nk;return g};
 const mkHorse=(c,mane)=>{const g=new THREE.Group();const m=M(c);const b=add(new THREE.SphereGeometry(1,12,10),m,0,2.4,0,g);b.scale.set(.7,.75,1.5);
  [[-.38,-.95],[.38,-.95],[-.38,.95],[.38,.95]].forEach(([x,z])=>{add(new THREE.CylinderGeometry(.13,.11,2.2,6),m,x,1.1,z,g);add(new THREE.CylinderGeometry(.15,.15,.22,6),M(0x3a2e2a),x,.1,z,g)});
  const nk=new THREE.Group();nk.position.set(0,2.8,-1.2);g.add(nk);const n=add(new THREE.CylinderGeometry(.28,.38,1.5,8),m,0,.6,-.25,nk);n.rotation.x=-.55;const hd=add(new THREE.BoxGeometry(.45,.5,1.05),m,0,1.25,-.85,nk);hd.rotation.x=.35;
  [-1,1].forEach(s=>{add(new THREE.ConeGeometry(.1,.3,5),m,s*.15,1.6,-.55,nk);eye(nk,s*.24,1.35,-.95,.05)});for(let i=0;i<7;i++)add(new THREE.BoxGeometry(.12,.35,.28),M(mane),0,1.45-i*.17,-.55+i*.12,nk);
  const tl=add(new THREE.ConeGeometry(.22,1.5,6),M(mane),0,2.1,1.6,g);tl.rotation.x=-2.7;g.userData.neck=nk;return g};
 const mkGoat=(c)=>{const g=new THREE.Group();const m=M(c);const b=add(new THREE.SphereGeometry(.7,10,8),m,0,1.25,0,g);b.scale.set(.75,.75,1.3);[[-.3,-.55],[.3,-.55],[-.3,.55],[.3,.55]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.08,.07,1,5),M(0x5a4a40),x,.5,z,g));
  const nk=new THREE.Group();nk.position.set(0,1.5,-.8);g.add(nk);add(new THREE.SphereGeometry(.32,10,8),m,0,.2,-.25,nk).scale.set(.8,.9,1.3);[-1,1].forEach(s=>{const h=add(new THREE.ConeGeometry(.06,.5,5),M(0x9a8a7a),s*.12,.55,-.1,nk);h.rotation.x=.6;eye(nk,s*.17,.3,-.48,.04)});add(new THREE.ConeGeometry(.07,.25,5),M(0xf0e6d8),0,-.1,-.55,nk).rotation.x=Math.PI;g.userData.neck=nk;return g};
 const mkAlpaca=(c)=>{const g=new THREE.Group();const m=M(c);for(let i=0;i<8;i++)add(new THREE.IcosahedronGeometry(.48,1),m,(rnd()-.5)*.6,1.5+(rnd()-.5)*.3,(rnd()-.5)*1.2,g);[[-.3,-.5],[.3,-.5],[-.3,.5],[.3,.5]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.1,.08,1.2,5),m,x,.6,z,g));
  const nk=new THREE.Group();nk.position.set(0,1.8,-.75);g.add(nk);for(let i=0;i<4;i++)add(new THREE.IcosahedronGeometry(.3,1),m,0,i*.32,-.05*i,nk);add(new THREE.SphereGeometry(.3,10,8),m,0,1.35,-.25,nk).scale.set(.9,1,1.3);add(new THREE.SphereGeometry(.13,8,6),M(0x5a4a40),0,1.25,-.6,nk);
  [-1,1].forEach(s=>{add(new THREE.ConeGeometry(.07,.3,5),m,s*.15,1.72,-.15,nk);eye(nk,s*.16,1.42,-.5,.045)});add(new THREE.IcosahedronGeometry(.22,1),m,0,1.62,-.2,nk);g.userData.neck=nk;return g};
 const mkSquirrel=()=>{const g=new THREE.Group();const m=M(0xc0612e);const b=add(new THREE.SphereGeometry(.3,10,8),m,0,.35,0,g);b.scale.set(.85,1,1.2);add(new THREE.SphereGeometry(.2,10,8),m,0,.62,-.25,g);[-1,1].forEach(s=>{add(new THREE.ConeGeometry(.06,.16,5),m,s*.1,.82,-.22,g);eye(g,s*.09,.66,-.42,.035)});add(new THREE.SphereGeometry(.12,8,6),M(0xf2e2c6),0,.3,-.28,g);
  const t=add(new THREE.SphereGeometry(.28,10,8),m,0,.75,.42,g);t.scale.set(.7,1.6,.7);t.rotation.x=-.4;g.userData.base=1.3;return g};
 for(let i=0;i<5;i++)animal('hedgehog',mkHedgehog(),[MEAD[0]+(rnd()-.5)*30,MEAD[1]+(rnd()-.5)*30],14,1.1);
 for(let i=0;i<4;i++)animal('cow',mkCow(i===3?0xf0e2c8:[0xc0743a,0xb8682e,0xa0582a][i%3]),[-8,-150],20,.9);
 [[0x8a4a2a,0x3a2a22],[0xf6f1ea,0xe6dccb],[0xa8a8b4,0x6a6a7a]].forEach(([c,m])=>animal('horse',mkHorse(c,m),[-58,-182],24,2.2));
 for(let i=0;i<4;i++)animal('goat',mkGoat(i%2?0xf2ece2:0x8a7060),[14,-188],16,1.6);
 for(let i=0;i<3;i++)animal('alpaca',mkAlpaca([0xfbf3e6,0xd9b48a,0x7a5a44][i]),[-62,-150],12,1.4);
 [[-70,-140],[18,-128],[-6,-198],[-88,-170],[40,-160],[-40,-125]].forEach(h=>animal('squirrel',mkSquirrel(),h,10,4.5));
 // beehive + bees
 {const hx=-12,hz=-180,hy=heightAt(hx,hz);const hv=new THREE.Group();hv.position.set(hx,hy,hz);S.add(hv);add(new THREE.CylinderGeometry(.12,.12,1.2,6),M(0x8a5a3c),0,.6,0,hv);add(new THREE.BoxGeometry(1.6,.15,1.6),M(0x9a6a4a),0,1.25,0,hv);
  for(let i=0;i<5;i++)add(new THREE.TorusGeometry(.75-i*.12,.17,8,18),M(0xe8b458),0,1.45+i*.26,0,hv).rotation.x=Math.PI/2;add(new THREE.SphereGeometry(.2,8,6),M(0xe8b458),0,2.65,0,hv);add(new THREE.CircleGeometry(.16,10),BLK,0,1.55,.9,hv);
  const BM=M(0xffd23a,{emissive:0x664400,emissiveIntensity:.3}),BS=M(0x2a2018);const bees=[];for(let i=0;i<14;i++){const b=new THREE.Group();add(new THREE.SphereGeometry(.13,8,6),BM,0,0,0,b).scale.set(1,1,1.4);add(new THREE.TorusGeometry(.1,.035,4,10),BS,0,0,0,b);
   const wm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide});const w=[-1,1].map(s=>{const q=add(new THREE.CircleGeometry(.12,8),wm,s*.12,.1,0,b);q.rotation.x=-Math.PI/2;return q});b.userData={w,cx:hx+(rnd()-.5)*14,cz:hz+(rnd()-.5)*14,r:1+rnd()*4,sp:.6+rnd()*.8,ph:rnd()*6};S.add(b);bees.push(b)}
  FN.push(t=>{bees.forEach((b,i)=>{const u=b.userData;const home=(Math.sin(t*.15+u.ph)>.6);const cx=home?hx:u.cx,cz=home?hz:u.cz;const a=t*u.sp*2+u.ph;const x=cx+Math.cos(a)*u.r+Math.sin(a*2.3)*.6,z=cz+Math.sin(a*1.3)*u.r;b.position.x+=(x-b.position.x)*.05;b.position.z+=(z-b.position.z)*.05;b.position.y=heightAt(b.position.x,b.position.z)+1.2+Math.sin(t*5+i)*.3+(home?1:0);b.rotation.y=-a;const f=Math.sin(t*40+i)*.6;u.w[0].rotation.y=f;u.w[1].rotation.y=-f})})}
 // moth-sprites (dusk + night)
 {const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,250,220,1)');gr.addColorStop(.25,'rgba(200,230,255,.8)');gr.addColorStop(1,'rgba(160,200,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
  const tx=new THREE.CanvasTexture(cv);const mm=new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});const ms=[];
  for(let i=0;i<36;i++){const s=new THREE.Sprite(mm);s.scale.setScalar(.9);s.userData={x:MEAD[0]+(rnd()-.5)*60,z:MEAD[1]+(rnd()-.5)*60,ph:rnd()*6};S.add(s);ms.push(s)}
  FN.push(t=>{const n=night();mm.opacity=n*.95;ms.forEach(s=>{s.visible=n>.02;if(!s.visible)return;const u=s.userData;const x=u.x+Math.sin(t*.4+u.ph)*3,z=u.z+Math.cos(t*.33+u.ph)*3;s.position.set(x,heightAt(x,z)+1.5+Math.sin(t*1.7+u.ph)*1.1,z)})})}
 // the white stag: only seen now and then
 {const st=mkDeer();st.traverse(o=>{if(o.isMesh&&o.material!==BLK&&o.material.color&&o.material.color.getHex()!==0x111111)o.material=M(0xfbf8f2)});st.traverse(o=>{if(o.isMesh&&o.geometry.type==='CylinderGeometry'&&o.parent===st.userData.neck&&o.position.y>1.8)o.material=M(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.4})});
  const a=animal('stag',st,[MEAD[0]+10,MEAD[1]-10],26,2.4);const hal=new THREE.PointLight(0xfff0c8,0,10);st.add(hal);hal.position.y=3.5;
  FN.push(t=>{const on=Math.floor(t/75)%4===1||window.FAUNA_FORCE==='stag';const k=st.userData.k=(st.userData.k||0)+((on?1:0)-(st.userData.k||0))*.03;st.visible=k>.02;st.userData.base=Math.max(.01,k)*1.05;hal.intensity=k*.8})}
 // -- ocean (sea surface y = -2.6) --
 const SEAY=-2.6;
 const mkWhale=(c,belly)=>{const g=new THREE.Group();const b=add(new THREE.SphereGeometry(3,18,14),M(c),0,0,0,g);b.scale.set(1,.8,3);add(new THREE.SphereGeometry(2.7,16,12),M(belly),0,-.7,-.6,g).scale.set(.95,.6,2.6);
  const tail=new THREE.Group();tail.position.z=8.2;g.add(tail);add(new THREE.ConeGeometry(1.2,3,10),M(c),0,0,0,tail).rotation.x=Math.PI/2;[-1,1].forEach(s=>{const f=add(new THREE.SphereGeometry(1.4,10,8),M(c),s*1.4,0,1.6,tail);f.scale.set(1.3,.15,.6);f.rotation.y=s*.5});
  [-1,1].forEach(s=>{const f=add(new THREE.SphereGeometry(1,10,8),M(c),s*2.8,-.9,-3,g);f.scale.set(1.6,.15,.6);f.rotation.y=s*.6;eye(g,s*2.1,.2,-6.6,.22)});g.userData.tail=tail;return nocol(g)};
 const spoutTx=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
 const whales=[[-265,-90,45,0x5a6f95,0xd8e2ee],[-300,70,55,0x4f6488,0xcfdbe8]].map(([cx,cz,r,c,bl],i)=>{const g=mkWhale(c,bl);S.add(g);const sp=[];for(let k=0;k<10;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:spoutTx,transparent:true,depthWrite:false,opacity:0}));S.add(s);sp.push(s)}return {g,cx,cz,r,ph:i*3,sp}});
 FN.push(t=>whales.forEach(w=>{const a=t*.03+w.ph;const x=w.cx+Math.cos(a)*w.r,z=w.cz+Math.sin(a)*w.r;const cyc=(t*.05+w.ph*.17)%1;const up=cyc<.3?Math.sin(cyc/.3*Math.PI):0;
  w.g.position.set(x,SEAY-4.5+up*3.4,z);w.g.rotation.y=-a+Math.PI;w.g.rotation.x=Math.cos(cyc/.3*Math.PI)*.12*(up>0?1:0);w.g.userData.tail.rotation.x=Math.sin(t*1.2+w.ph)*.35;
  w.sp.forEach((s,k)=>{const p=((t*1.6+k/10)%1);const on=up>.75;s.material.opacity=on?(1-p)*.45:Math.max(0,s.material.opacity-.02);s.position.set(x-5.5*Math.sin(a)+(k%3-1)*.4*p,SEAY+1+p*9,z+5.5*Math.cos(a));s.scale.setScalar(2+p*5)})}));
 // dolphins
 const mkDolphin=()=>{const g=new THREE.Group();const m=M(0x8aa6c8);const b=add(new THREE.SphereGeometry(.7,12,10),m,0,0,0,g);b.scale.set(.75,.75,2.6);add(new THREE.SphereGeometry(.6,10,8),M(0xe8eef6),0,-.25,-.3,g).scale.set(.65,.5,2.2);add(new THREE.ConeGeometry(.15,.7,6),m,0,0,-2.2,g).rotation.x=-Math.PI/2;
  const fin=add(new THREE.ConeGeometry(.35,.9,4),m,0,.7,.1,g);fin.rotation.x=-.4;fin.scale.z=.3;const tl=add(new THREE.SphereGeometry(.5,8,6),m,0,0,1.9,g);tl.scale.set(1.6,.12,.6);[-1,1].forEach(s=>eye(g,s*.32,.18,-1.35,.06));return nocol(g)};
 const dol=[0,1,2,3].map(i=>{const g=mkDolphin();S.add(g);return {g,i}});
 FN.push(t=>dol.forEach(d=>{const a=t*.22+d.i*.18;const R=26+d.i*2;const cx=-205,cz=-35;const x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R;const p=(t*.45+d.i*.23)%1;const L=.32;let y=SEAY-2,pitch=0;
  if(p<L){const u=p/L;y=SEAY-1+Math.sin(u*Math.PI)*4.2;pitch=(.5-u)*2.2}d.g.position.set(x,y,z);d.g.rotation.order='YXZ';d.g.rotation.y=-a+Math.PI;d.g.rotation.x=pitch;d.g.visible=y>SEAY-1.8}));
 // sea turtles near the surface
 const mkTurtle=()=>{const g=new THREE.Group();const sh=add(new THREE.SphereGeometry(1,14,10,0,6.28,0,Math.PI/2),M(0x6f8a4a),0,0,0,g);sh.scale.set(1,.45,1.25);for(let i=0;i<6;i++){const a=i/6*6.28;add(new THREE.CircleGeometry(.28,6),M(0x8aa35a),Math.cos(a)*.5,.36,Math.sin(a)*.6,g).rotation.x=-Math.PI/2+.3}
  add(new THREE.SphereGeometry(.32,10,8),M(0xb8c088),0,0,-1.45,g).scale.set(.9,.8,1.2);[-1,1].forEach(s=>eye(g,s*.17,.12,-1.7,.05));const fl=[];[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([s,f])=>{const q=add(new THREE.SphereGeometry(.4,8,6),M(0xb8c088),s*1.05,-.05,f*.6,g);q.scale.set(1.3,.15,.5);fl.push(q)});g.userData.fl=fl;return nocol(g)};
 const tur=[0,1,2,3].map(i=>{const g=mkTurtle();S.add(g);return {g,cx:-185+(i%2)*-18,cz:-55+i*24,r:8+i*2,ph:i*1.7}});
 FN.push(t=>tur.forEach(u=>{const a=t*.05+u.ph;u.g.position.set(u.cx+Math.cos(a)*u.r,SEAY-.25+Math.sin(t*.9+u.ph)*.06,u.cz+Math.sin(a)*u.r);u.g.rotation.y=-a+Math.PI;u.g.userData.fl.forEach((q,k)=>q.rotation.y=Math.sin(t*1.8+u.ph+(k<2?0:1.5))*.5*(k%2?-1:1))}));
 // glowing jellyfish (soft by day, bright at night)
 const JC=[0xf7a8d8,0xa8d8ff,0xc9b6ff,0xffd0a8];const jel=[];for(let i=0;i<16;i++){const g=new THREE.Group();const c=JC[i%4];const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3,transparent:true,opacity:.75,roughness:.3});
  const d=add(new THREE.SphereGeometry(.6,14,10,0,6.28,0,Math.PI/2),m,0,0,0,g);d.scale.y=.8;for(let k=0;k<5;k++){const a=k/5*6.28;add(new THREE.CylinderGeometry(.025,.01,1.4,4),m,Math.cos(a)*.3,-.7,Math.sin(a)*.3,g)}
  g.userData={m,x:-166-rnd()*26,z:-75+rnd()*90,ph:rnd()*6};S.add(g);jel.push(nocol(g))}
 FN.push(t=>{const n=night();jel.forEach(j=>{const u=j.userData;j.position.set(u.x+Math.sin(t*.1+u.ph)*2,SEAY-.35+Math.sin(t*.8+u.ph)*.2,u.z+Math.cos(t*.12+u.ph)*2);j.scale.y=1+Math.sin(t*2+u.ph)*.12;u.m.emissiveIntensity=.3+n*2.2})});
 // the lantern-whale: rises far out at sunset
 {const g=mkWhale(0x3f4f7a,0x9fb0d6);g.scale.setScalar(1.4);const LM=M(0xffd98a,{emissive:0xffb347,emissiveIntensity:2.2});for(let i=0;i<14;i++)add(new THREE.SphereGeometry(.28,8,6),LM,(i%2?1:-1)*(.8+rnd()*1.4),1.6+rnd()*.6,-5+i*.8,g).userData.nocol=1;
  for(let i=0;i<3;i++){const p=new THREE.Group();p.position.set(0,2.3,-3+i*3);g.add(p);add(new THREE.CylinderGeometry(.06,.06,1.6,5),M(0x6b4a3a),0,.8,0,p).userData.nocol=1;add(new THREE.BoxGeometry(.6,.75,.6),LM,0,1.9,0,p).userData.nocol=1}
  const pl=new THREE.PointLight(0xffc060,0,60);pl.position.y=6;g.add(pl);S.add(g);let k=0;
  FN.push(t=>{const a=window.SKYINFO&&SKYINFO.alt;const on=(a!=null&&a>-7&&a<9)||window.FAUNA_FORCE==='lanternwhale';k+=((on?1:0)-k)*.01;g.visible=k>.01;if(!g.visible)return;const ang=t*.02;
   g.position.set(-255+Math.cos(ang)*30,SEAY-6+k*5.2+Math.sin(t*.4)*.4,-70+Math.sin(ang)*30);g.rotation.y=-ang+Math.PI;g.userData.tail.rotation.x=Math.sin(t*.8)*.3;pl.intensity=k*2.5;LM.emissiveIntensity=1.8+Math.sin(t*2)*.5})}
 // -- Seashell Beach --
 const BX=-147,BZ=-40;
 // seals on rocks
 const mkSeal=()=>{const g=new THREE.Group();const m=M(0x8a8f9e);const b=add(new THREE.SphereGeometry(.8,12,10),m,0,.55,0,g);b.scale.set(.8,.65,1.8);const hd=new THREE.Group();hd.position.set(0,.9,-1.2);g.add(hd);add(new THREE.SphereGeometry(.45,10,8),m,0,0,0,hd);add(new THREE.SphereGeometry(.2,8,6),M(0xb8bcc8),0,-.12,-.36,hd);
  [-1,1].forEach(s=>{eye(hd,s*.17,.1,-.38,.06);add(new THREE.SphereGeometry(.3,8,6),m,s*.6,.3,-.5,g).scale.set(.6,.15,1)});const tl=add(new THREE.SphereGeometry(.35,8,6),m,0,.3,1.5,g);tl.scale.set(1.5,.2,.7);g.userData.hd=hd;return g};
 const seals=[[-167,-50,.3],[-172,-35,2.2],[-163,-27,-1]].map(([x,z,ry],i)=>{const s=1.8+i*.3;const rk=add(new THREE.DodecahedronGeometry(s,1),M(0xa7a3b8,{flatShading:true}),x,SEAY+s*.15,z);rk.scale.set(1.4,.6,1.2);const sl=mkSeal();sl.position.set(x,SEAY+s*.15+s*.55,z);sl.rotation.y=ry;S.add(sl);return nocol(sl)});
 FN.push(t=>seals.forEach((s,i)=>{const c=(t*.12+i*.37)%1;s.userData.hd.rotation.x=c<.2?-Math.sin(c/.2*Math.PI)*.6:0;s.position.y+=Math.sin(t*3+i)*.0008}));
 // otters floating on their backs
 const mkOtter=()=>{const g=new THREE.Group();const m=M(0x7a5236);const b=add(new THREE.SphereGeometry(.5,10,8),m,0,0,0,g);b.scale.set(.8,.5,1.6);add(new THREE.SphereGeometry(.38,10,8),M(0xd9c0a0),0,.12,-.1,g).scale.set(.9,.5,1.2);
  add(new THREE.SphereGeometry(.34,10,8),m,0,.15,-.85,g);add(new THREE.SphereGeometry(.2,8,6),M(0xe8d8c0),0,.18,-1.05,g);[-1,1].forEach(s=>{eye(g,s*.13,.36,-.98,.045);add(new THREE.SphereGeometry(.1,6,4),m,s*.18,.42,-.55,g)});add(new THREE.SphereGeometry(.15,8,6),M(0xf2e6d0),0,.4,-.45,g);return nocol(g)};
 const ott=[0,1].map(i=>{const g=mkOtter();S.add(g);return {g,ph:i*.9}});
 FN.push(t=>ott.forEach((o,i)=>{const x=-176+i*1.6+Math.sin(t*.07)*4,z=-12+i*.8+Math.cos(t*.06)*3;o.g.position.set(x,SEAY+.05+Math.sin(t*1.4+o.ph)*.08,z);o.g.rotation.y=t*.05+i*.4;o.g.rotation.z=Math.sin(t*1.1+o.ph)*.12}));
 // crabs scuttle sideways on the sand
 const mkCrab=(c)=>{const g=new THREE.Group();const m=M(c);const inner=new THREE.Group();inner.rotation.y=Math.PI/2;g.add(inner);const b=add(new THREE.SphereGeometry(.35,10,8),m,0,.25,0,inner);b.scale.set(1.3,.55,1);
  [-1,1].forEach(s=>{add(new THREE.SphereGeometry(.16,8,6),m,s*.5,.3,-.3,inner).scale.set(1,.7,1.3);const st=add(new THREE.CylinderGeometry(.03,.03,.22,4),m,s*.12,.45,-.22,inner);add(new THREE.SphereGeometry(.05,6,4),BLK,s*.12,.57,-.22,inner);for(let k=0;k<3;k++){const l=add(new THREE.CylinderGeometry(.025,.02,.4,4),m,s*.45,.15,-.05+k*.15,inner);l.rotation.z=s*1.1}});g.userData.base=1.2;return g};
 for(let i=0;i<7;i++)animal('crab',mkCrab([0xe0603a,0xf08a4a,0xd04a3a][i%3]),[BX+3,BZ],9,2.2);
 // rock pools with starfish + shells + beach things
 const mkStar=(c)=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*6.283-Math.PI/2,r=i%2?.18:.5;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:1});g.rotateX(-Math.PI/2);return new THREE.Mesh(g,M(c))};
 const poolM=new THREE.MeshStandardMaterial({color:0x7cc6d8,roughness:.1,metalness:.2,transparent:true,opacity:.85});
 [[-152,-47,2.2],[-150,-33,1.7],[-155,-41,1.4]].forEach(([x,z,r],i)=>{const y=Math.max(heightAt(x,z),SEAY+.15);const p=add(new THREE.CircleGeometry(r,20),poolM,x,y+.12,z);p.rotation.x=-Math.PI/2;p.userData.nocol=1;
  for(let k=0;k<9;k++){const a=k/9*6.28;const s=.3+rnd()*.35;add(new THREE.DodecahedronGeometry(s,0),M(0xb0a8b8,{flatShading:true}),x+Math.cos(a)*r,y+s*.3,z+Math.sin(a)*r).userData.nocol=1}
  const st=mkStar([0xf08a6a,0xb88ae0,0xf2b544][i]);st.position.set(x+.3,y+.16,z-.2);st.rotation.y=rnd()*6;st.userData.nocol=1;S.add(st)});
 for(let i=0;i<10;i++){const x=BX+2+rnd()*12,z=BZ-12+rnd()*24;const st=mkStar([0xf08a6a,0xf2b544,0xe86a8a][i%3]);st.scale.setScalar(.7);st.position.set(x,heightAt(x,z)+.08,z);st.rotation.y=rnd()*6;st.userData.nocol=1;S.add(st)}
 for(let i=0;i<24;i++){const x=BX+rnd()*16,z=BZ-14+rnd()*28;const sh=add(new THREE.ConeGeometry(.18,.3,8),M([0xfbe3d6,0xf6efe2,0xf2c6c0,0xe8d4f0][i%4]),x,heightAt(x,z)+.12,z);sh.rotation.set(Math.PI/2,0,rnd()*6);sh.scale.z=.5;sh.userData.nocol=1}
 {const U=new THREE.Group();const ux=BX+9,uz=BZ+4;U.position.set(ux,heightAt(ux,uz),uz);S.add(U);add(new THREE.CylinderGeometry(.08,.08,4,6),M(0xf6efe2),0,2,0,U);const um=add(new THREE.ConeGeometry(2.8,1.2,10,1,true),M(0xe86a6a,{side:THREE.DoubleSide}),0,4,0,U);
  const tw=add(new THREE.BoxGeometry(1.6,.05,3),M(0x9fd3e0),1.4,.05,.6,U);tw.rotation.y=.3;add(new THREE.BoxGeometry(1.6,.06,.5),M(0xfff6e6),1.4,.07,.6,U).rotation.y=.3;
  const cs=new THREE.Group();cs.position.set(-2.5,0,1.5);U.add(cs);add(new THREE.CylinderGeometry(.8,.95,.7,8),M(0xe9cf98),0,.35,0,cs);[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(([x,z])=>{add(new THREE.CylinderGeometry(.22,.26,.9,8),M(0xe9cf98),x,1,z,cs);add(new THREE.ConeGeometry(.26,.4,8),M(0xe9cf98),x,1.65,z,cs)});add(new THREE.CylinderGeometry(.3,.35,1.2,8),M(0xe9cf98),0,1.2,0,cs);add(new THREE.BoxGeometry(.3,.2,.02),M(0xe86a6a),0,2.35,0,cs);
  U.traverse(o=>{if(o.isMesh&&o!==um)o.userData.nocol=1})}
 signBoard(['Seashell Beach','crabs · seals · rock pools'],BX+16,BZ-7,-Math.PI/2+.3);
 PLACES.push({id:'beach',name:'Seashell Beach',sub:'crabs, seals + rock pools',x:BX+2,z:BZ,r:14});
 {const m=PLACES.find(p=>p.id==='meadow');if(m)m.sub='sheep, deer, cows, horses + bees'}
 window.BEACH_SPOT=[BX+8,BZ-2];
 TICKS.push((dt,t)=>{for(const f of FN)f(t)});
}

// flying birds / seagulls
const BIRDS=[];const mkBird=(c)=>{const g=new THREE.Group();add(new THREE.SphereGeometry(.35,6,4),M(c),0,0,0,g).scale.set(.7,.6,1.6);const wings=[-1,1].map(s=>{const w=new THREE.Group();g.add(w);const p=add(new THREE.BoxGeometry(1.6,.06,.6),M(c),s*.8,0,0,w);return w});g.userData.w=wings;S.add(g);return g};
[[0,-20,45,40,7],[-160,0,25,30,6],[120,-80,60,50,6],[-60,-120,35,30,5]].forEach(([cx,cz,h,r,n],f)=>{for(let i=0;i<n;i++){BIRDS.push({g:mkBird(f==1?0xffffff:0x6b5a7a),cx,cz,h:h+(rnd()-.5)*6,r:r+(rnd()-.5)*10,sp:.25+rnd()*.15,ph:i*.5+f})}});
// more butterflies all over
const bfc2=[0xf7a8c4,0xffe08a,0x8fd3ff,0xc9a7f5,0xffffff];for(let q=0;q<40;q++){const b=new THREE.Group();const a=rnd()*6.28,r=40+rnd()*150;const x=Math.cos(a)*r,z=Math.sin(a)*r-10;b.position.set(x,H0(x,z)+2+rnd()*5,z);S.add(b);[-1,1].forEach(sd=>{[[.32,.28,0],[.22,.2,-.32]].forEach(([w,h,yy])=>{const wg=add(new THREE.CircleGeometry(1,16),M(bfc2[q%5],{side:THREE.DoubleSide,flatShading:false,emissive:bfc2[q%5],emissiveIntensity:.35}),sd*w*.9,yy,0,b);wg.scale.set(w,h,1);wg.castShadow=false})});b.scale.setScalar(1.6);BF.push(b)}

S.updateMatrixWorld(true);COT_LAMPS.forEach(l=>{const v=new THREE.Vector3();l.getWorldPosition(v);halo(v,2.8)});
// ===== FLOATING ISLANDS (reachable by flying) =====
const ISL=[{id:'isl1',name:'Cloudberry Isle',sub:'floating island',x:-46,z:-62,y:52,r:11},{id:'isl2',name:'Lantern Rock',sub:'floating island',x:62,z:-96,y:66,r:9},{id:'isl3',name:'Dreamdrift Isle',sub:'floating island · waterfall',x:-108,z:48,y:42,r:12},{id:'isl4',name:'Star Perch',sub:'floating island · highest',x:128,z:36,y:82,r:8},{id:'isl5',name:'Whalecloud Isle',sub:'floating island',x:22,z:112,y:58,r:11}];
ISL.forEach((I,k)=>{const g=new THREE.Group();g.position.set(I.x,I.y,I.z);S.add(g);
 add(new THREE.CylinderGeometry(I.r,I.r*.92,2,24),M(0x8fd06a),0,-1,0,g);
 add(new THREE.CylinderGeometry(I.r*.92,I.r*.8,2.2,24),M(0x9a7458),0,-3,0,g);
 add(new THREE.ConeGeometry(I.r*.8,I.r*1.7,18),M(0x8a6a50),0,-4.1-I.r*.85,0,g).rotation.x=Math.PI;
 for(let i=0;i<5;i++){const a=rnd()*6.28;add(new THREE.SphereGeometry(1.6+rnd()*1.5,16,12),cm,Math.cos(a)*I.r*.9,-5-rnd()*3,Math.sin(a)*I.r*.9,g)}
 for(let i=0;i<2+(k%2);i++){const a=rnd()*6.28,r=rnd()*I.r*.55;const t=new THREE.Group();t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.add(t);add(new THREE.CylinderGeometry(.35,.5,3,10),M(0x8a5a3c),0,1.5,0,t);add(new THREE.SphereGeometry(2+rnd(),20,16),M([0xf2a6b8,0x7fc061,0xf6c46a,0x6fb257][(k+i)%4]),0,4.2,0,t)}
 for(let i=0;i<40;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*I.r*.9;add(new THREE.SphereGeometry(.22,8,6),M(fcol[i%5],{emissive:fcol[i%5],emissiveIntensity:.2}),Math.cos(a)*r,.2,Math.sin(a)*r,g).castShadow=false}
 const lp=new THREE.Group();lp.position.set(I.r*.6,0,-I.r*.3);g.add(lp);add(new THREE.CylinderGeometry(.12,.16,4,8),postM,0,2,0,lp);add(new THREE.BoxGeometry(.7,.9,.7),lanM,0,4.3,0,lp);halo(new THREE.Vector3(0,4.3,0),4,lp);
 if(k===2){const cv=document.createElement('canvas');cv.width=64;cv.height=256;const c2=cv.getContext('2d');c2.fillStyle='rgba(180,230,255,.55)';c2.fillRect(0,0,64,256);for(let i=0;i<70;i++){c2.fillStyle=`rgba(255,255,255,${.25+Math.random()*.6})`;c2.fillRect(Math.random()*64,Math.random()*256,1+Math.random()*3,10+Math.random()*40)}const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(1,3);
 const wfm=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.92,side:THREE.DoubleSide,depthWrite:false,fog:false});
 const wg=new THREE.Group();g.add(wg);wg.position.set(0,0,I.r*.92);
 const fall=new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.8,18,16,1,true,-Math.PI/2.2,Math.PI/1.1),wfm);fall.position.set(0,-8.6,.6);wg.add(fall);const wfm2=wfm.clone();wfm2.opacity=.38;const fall2=new THREE.Mesh(new THREE.CylinderGeometry(2.8,3.8,9,16,1,true,-Math.PI/2.2,Math.PI/1.1),wfm2);fall2.position.set(0,-22,.6);wg.add(fall2);
 const lip=new THREE.Mesh(new THREE.CylinderGeometry(2,2,.4,16,1,false,-Math.PI/2.2,Math.PI/1.1),new THREE.MeshStandardMaterial({color:0x8fd8ea,emissive:0x2a7f96,emissiveIntensity:.3,roughness:.1}));lip.position.set(0,.25,-.2);wg.add(lip);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(3.4,28),new THREE.MeshStandardMaterial({color:0x8fd8ea,emissive:0x2a7f96,emissiveIntensity:.3,roughness:.08,metalness:.2}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.32,-3.6);wg.add(pool);
 const brook=new THREE.Mesh(new THREE.PlaneGeometry(2.2,3.6),new THREE.MeshStandardMaterial({color:0x8fd8ea,emissive:0x2a7f96,emissiveIntensity:.3,roughness:.08}));brook.rotation.x=-Math.PI/2;brook.position.set(0,.3,-1.6);wg.add(brook);
 const mc=document.createElement('canvas');mc.width=mc.height=64;const m2=mc.getContext('2d');const gr=m2.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');m2.fillStyle=gr;m2.fillRect(0,0,64,64);const mt=new THREE.CanvasTexture(mc);
 const MIST=[];for(let i=0;i<14;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:.5,fog:false}));sp.userData.ph=i/14;wg.add(sp);MIST.push(sp)}
 window.WATERFALL={fall,tx,MIST,wg};}
 if(k===3){add(new THREE.CylinderGeometry(1.4,1.6,3,14),M(0xf3e6d3),-1,1.5,1,g);add(new THREE.SphereGeometry(1.7,18,10,0,6.28,0,1.6),M(0x5fb3c4),-1,3,1,g);add(new THREE.CylinderGeometry(.25,.3,2.2,8),M(0x3a3a4a),-1,4.6,1,g).rotation.z=.6}
 if(k===0){const b=bench.clone();b.position.set(-2,0,2);b.rotation.y=.4;g.add(b)}
 I.top=I.y;});
// ===== WIND (grass, flowers, leaves sway) =====
const WIND={value:0};
function windify(mat,amp,whole){mat.onBeforeCompile=sh=>{sh.uniforms.uTime=WIND;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 ip=vec3(instanceMatrix[3]);
 #else
 vec3 ip=vec3(0.);
 #endif
 float hh=${whole?'1.0':'max(position.y,0.)'};
 transformed.x+=sin(uTime*1.9+ip.x*.13+ip.z*.09)*${amp}*hh;
 transformed.z+=cos(uTime*1.4+ip.z*.12+ip.x*.05)*${amp}*.6*hh;`)};mat.customProgramCacheKey=()=>'wind'+amp+(whole?1:0)}
S.traverse(o=>{if(o.isInstancedMesh&&o.userData.flower){if(!o.material.userData.w){o.material.userData.w=1;windify(o.material,.14,false)}return}if(o.isInstancedMesh&&o.userData.tree){windify(o.material,.035,false);return}if(o.isInstancedMesh){if(false);else if(o.geometry.type==='IcosahedronGeometry')windify(o.material,.12,true);else if(o.geometry.type==='ConeGeometry'&&o.geometry.parameters.height===7)windify(o.material,.03,false)}});
// grass blades
{const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([-.12,0,0, .12,0,0, 0,1,0, 0,0,-.12, 0,0,.12, 0,1,0],3));bg.setAttribute('color',new THREE.Float32BufferAttribute([.35,.6,.3, .35,.6,.3, .75,.9,.5, .35,.6,.3, .35,.6,.3, .75,.9,.5],3));bg.computeVertexNormals();
 const gm2=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9});windify(gm2,.35,false);
 const N=22000;const gim=new THREE.InstancedMesh(bg,gm2,N);let n=0;
 for(let i=0;i<120000&&n<N;i++){let x,z;const m=rnd();if(m<.45){const a=rnd()*6.28,r=Math.sqrt(rnd())*62;x=Math.cos(a)*r;z=Math.sin(a)*r-6}else if(m<.8){const ks=Object.keys(PATHS);const p=PATHS[ks[(rnd()*ks.length)|0]];const j=(rnd()*(p.length-1))|0;const t=rnd();x=p[j][0]+(p[j+1][0]-p[j][0])*t+(rnd()-.5)*22;z=p[j][1]+(p[j+1][1]-p[j][1])*t+(rnd()-.5)*22}else{x=(rnd()-.5)*420;z=(rnd()-.5)*420-10}
  if(Math.hypot(x,z+10)>225||isWater(x,z)||x<-126)continue;const y=heightAt(x,z);if(y>40)continue;if(Math.abs(x-Math.sin(z*.08)*4)<2.2&&z>-24&&z<40)continue;if(pathDist(x,z)<2)continue;if(Math.hypot(x,z+34)<9||Math.hypot(x-GARDEN[0],z-GARDEN[1])<16.5)continue;
  const sc=.32+rnd()*.3;m4.compose(v4.set(x,y-.05,z),q4.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*3),s4.set(sc*1.3,sc*(.6+rnd()*.6),sc*1.3));gim.setMatrixAt(n++,m4)}
 gim.count=n;gim.receiveShadow=true;S.add(gim)}
// ===== PIECE 6: Fitness Hill, Mind Garden, Friendship Lane =====
{const Mx=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const ad=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||S).add(o);return o};
 const wood=Mx(0x8a5a3c),metal=Mx(0x9aa3b5,{metalness:.5,roughness:.4}),face=(x,z)=>Math.atan2(-x,-(z+10));
 const glowM=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.6,roughness:.4});
 // --- Fitness Hill ---
 {const [fx,fz]=FIT;const G=new THREE.Group();G.position.set(fx,heightAt(fx,fz)-.1,fz);G.rotation.y=face(fx,fz);S.add(G);
  [-1.7,1.7].forEach(s=>ad(new THREE.CylinderGeometry(.14,.16,4.4,10),wood,s-5,2.2,-1,G));ad(new THREE.CylinderGeometry(.07,.07,3.8,10),metal,-5,4.2,-1,G).rotation.z=Math.PI/2;
  [-1.2,1.2].forEach(s=>{const r=ad(new THREE.TorusGeometry(.28,.05,8,20),Mx(0xe9b949),-5+s*.6,2.9,-1,G);ad(new THREE.CylinderGeometry(.015,.015,1.3,4),Mx(0x5b4a3a),-5+s*.6,3.55,-1,G)});
  [-.6,.6].forEach(o=>{[-1.2,1.2].forEach(s=>ad(new THREE.CylinderGeometry(.08,.08,1.6,8),wood,5+s,.8,2+o,G));ad(new THREE.CylinderGeometry(.06,.06,2.9,8),metal,5,1.6,2+o,G).rotation.z=Math.PI/2});
  const bl=ad(new THREE.DodecahedronGeometry(2.4,1),Mx(0xbdb3a6,{flatShading:true}),3,1.5,-6,G);bl.scale.set(1.35,1,1.1);
  for(let i=0;i<18;i++){const a=i*2.399,b=.35+((i*7)%10)/10*1.1;const d=new THREE.Vector3(Math.cos(a)*Math.sin(b)*1.35,Math.cos(b),Math.sin(a)*Math.sin(b)*1.1).multiplyScalar(2.45);ad(new THREE.SphereGeometry(.2,8,6),Mx([0xe9b949,0x9f8ad6,0x5fb3c4,0xf07a5a][i%4]),3+d.x,1.5+d.y,-6+d.z,G).userData.nocol=1}
  ad(new THREE.BoxGeometry(3.2,.08,1.9),Mx(0x9f8ad6),-1,.05,3.2,G).userData.nocol=1;
  [[-2,3],[-.2,3.4]].forEach(([x,z])=>{ad(new THREE.SphereGeometry(.32,12,10),Mx(0x3b3354,{metalness:.4,roughness:.5}),x,.38,z,G);ad(new THREE.TorusGeometry(.2,.06,8,16),Mx(0x3b3354),x,.72,z,G)});
  // the skill tree: a glowing fruit for every skill you earn
  ad(new THREE.CylinderGeometry(.45,.7,4,10),Mx(0x7a5236),-3,2,7,G);const fol=Mx(0x7fae6a);[[0,5.2,0,2.6],[-1.4,4.6,.6,1.8],[1.4,4.7,-.4,1.9],[.2,6.3,-.3,1.7]].forEach(([x,y,z,r])=>ad(new THREE.SphereGeometry(r,16,12),fol,-3+x,y,7+z,G));
  const FR=[];for(let i=0;i<14;i++){const a=i*2.4,y=4+((i*5)%9)/9*2.6;const r=2.1+((i*3)%4)*.12;const f=ad(new THREE.SphereGeometry(.22,10,8),glowM(0xffcf5a),-3+Math.cos(a)*r,y,7+Math.sin(a)*r,G);f.visible=false;f.userData.nocol=1;FR.push(f)}
  const pole=ad(new THREE.CylinderGeometry(.06,.06,5,6),wood,7,2.5,-5,G);const fl=ad(new THREE.PlaneGeometry(1.4,.8),new THREE.MeshStandardMaterial({color:0x9f8ad6,side:THREE.DoubleSide}),7.7,4.5,-5,G);fl.userData.nocol=1;
  window.FITNESS3D={sync(n){FR.forEach((f,i)=>f.visible=i<n)},flag:fl};
  const p=G.localToWorld(new THREE.Vector3(-7,0,7));signBoard(['Fitness Hill','skills · PT · rest days'],p.x,p.z,face(p.x,p.z))}
 // --- Mind Garden ---
 {const [mx,mz]=MINDG;const G=new THREE.Group();G.position.set(mx,heightAt(mx,mz)-.05,mz);S.add(G);
  const sand=ad(new THREE.CircleGeometry(7,40),Mx(0xefe3c8),0,.12,0,G);sand.rotation.x=-Math.PI/2;sand.userData.nocol=1;sand.castShadow=false;
  for(let k=1;k<=4;k++){const r=ad(new THREE.RingGeometry(k*1.5-.05,k*1.5+.05,48),Mx(0xd8c8a6),0,.14,0,G);r.rotation.x=-Math.PI/2;r.userData.nocol=1;r.castShadow=false}
  [[1.6,-1,1],[-2.2,1.6,.7],[3,2.6,.5]].forEach(([x,z,s])=>{const st=ad(new THREE.DodecahedronGeometry(s,0),Mx(0x8f8a9e,{flatShading:true}),x,s*.5,z,G);st.scale.y=.6});
  for(let i=0;i<14;i++){const a=i/14*6.283;ad(new THREE.SphereGeometry(.55,8,6),Mx(0x9c94a8,{flatShading:true}),Math.cos(a)*8,.2,Math.sin(a)*8,G).scale.y=.55}
  const bench=new THREE.Group();bench.position.set(0,0,-9.5);G.add(bench);ad(new THREE.BoxGeometry(3.4,.15,.9),wood,0,.75,0,bench);ad(new THREE.BoxGeometry(3.4,.8,.12),wood,0,1.25,-.42,bench);[-1.4,1.4].forEach(x=>ad(new THREE.BoxGeometry(.15,.75,.8),wood,x,.37,0,bench));
  const lav=Mx(0xa58fd6);for(let i=0;i<22;i++){const a=i/22*6.283+.1;const r=10.5+(i%3)*.7;const b=ad(new THREE.ConeGeometry(.28,1.1,6),lav,Math.cos(a)*r,.55,Math.sin(a)*r,G);b.userData.nocol=1}
  const GL=[];for(let i=0;i<20;i++){const a=i*2.4,r=3+((i*7)%9)/9*3.6;const f=ad(new THREE.SphereGeometry(.16,8,6),glowM([0xffe29a,0xc9bdf0,0xfff6d6][i%3]),Math.cos(a)*r,.45,Math.sin(a)*r,G);f.visible=false;f.userData.nocol=1;GL.push(f);const s=ad(new THREE.CylinderGeometry(.03,.03,.4,4),Mx(0x6f9a5a),Math.cos(a)*r,.22,Math.sin(a)*r,G);s.userData.nocol=1}
  [[-6,-6],[6,-6]].forEach(([x,z])=>{ad(new THREE.CylinderGeometry(.08,.1,2.2,6),wood,x,1.1,z,G);const l=ad(new THREE.SphereGeometry(.3,12,10),glowM(0xffd27a),x,2.35,z,G);l.userData.nocol=1});
  window.MIND3D={sync(n){GL.forEach((f,i)=>f.visible=i<n)}};
  signBoard(['Mind Garden','a quiet place for your mind'],mx+9,mz-6,face(mx+9,mz-6))}
 // --- Friendship Lane: a little cottage for each friend ---
 {const [cx,cz]=FRIENDS;let FG=null,MYBOX=[];const COLS=[0xf3d9a4,0xc9bdf0,0xb8dcc8,0xf5c6b0,0xd8e6f5,0xf0e0b8,0xe4d0f0,0xcde0b0];const ROOF=[0x9f8ad6,0xd07a5a,0x5f8fb0,0x7a9f5a,0xb0607a,0x8a6a4a,0x5b4a8b,0xc99a2e];
  const mail=new THREE.Group();mail.position.set(cx,heightAt(cx,cz),cz);S.add(mail);ad(new THREE.CylinderGeometry(.08,.08,1.2,6),wood,0,.6,0,mail);ad(new THREE.BoxGeometry(.5,.4,.8),Mx(0x9f8ad6),0,1.35,0,mail);
  const nameTag=(n)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=72;const c=cv.getContext('2d');c.fillStyle='#fbf6ea';c.fillRect(0,0,256,72);c.strokeStyle='#5b4a8b';c.lineWidth=4;c.strokeRect(3,3,250,66);c.fillStyle='#3b3354';c.font='italic bold 38px Georgia';c.textAlign='center';c.fillText(n.slice(0,12),128,48);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({map:t})};
  function remBoxes(){if(typeof GRID==='undefined')return;const set=new Set(MYBOX);for(const [k,arr] of GRID)GRID.set(k,arr.filter(b=>!set.has(b)));for(let i=BOX.length-1;i>=0;i--)if(set.has(BOX[i]))BOX.splice(i,1);MYBOX=[]}
  function sync(list){if(FG){S.remove(FG);remBoxes()}FG=new THREE.Group();S.add(FG);const L=(list||[]).slice(0,8);
   L.forEach((f,i)=>{const a=Math.PI*.15+i/Math.max(1,7)*Math.PI*1.7+Math.PI/2;const x=cx+Math.cos(a)*14,z=cz+Math.sin(a)*14;const H=new THREE.Group();H.position.set(x,heightAt(x,z)-.2,z);H.rotation.y=Math.atan2(cx-x,cz-z);FG.add(H);
    ad(new THREE.BoxGeometry(3.4,2.6,3),Mx(COLS[i%8]),0,1.3,0,H);const rf=ad(new THREE.ConeGeometry(2.8,1.8,4),Mx(ROOF[i%8]),0,3.5,0,H);rf.rotation.y=Math.PI/4;
    ad(new THREE.BoxGeometry(.9,1.5,.1),wood,0,.75,1.52,H);const w=ad(new THREE.BoxGeometry(.7,.6,.08),glowM(0xffd88a),-1.1,1.5,1.52,H);w.material.emissiveIntensity=.8;
    const tg=ad(new THREE.PlaneGeometry(1.7,.48),nameTag(f.n||'Friend'),0,2.2,1.56,H);tg.castShadow=false;tg.userData.nocol=1;
    const ago=f.last?(Date.now()-new Date(f.last))/864e5:999;if(ago<14){const sm=ad(new THREE.SphereGeometry(.25,8,6),glowM(0xfff2c0),.9,4.1,-.4,H);sm.userData.nocol=1}});
   if(typeof addBox==='function'&&typeof GRID!=='undefined'){FG.updateMatrixWorld(true);const bb=new THREE.Box3();const before=BOX.length;FG.traverse(o=>{if(o.isMesh&&!o.userData.nocol){bb.setFromObject(o);addBox(bb.min.x,bb.min.y,bb.min.z,bb.max.x,bb.max.y,bb.max.z)}});MYBOX=BOX.slice(before)}}
  window.FRIENDS3D={sync};setTimeout(()=>{try{sync((window.LC&&LC.D.friends)||[])}catch(e){console.warn(e)}},0);
  signBoard(['Friendship Lane','a cottage for each friend'],cx+3,cz-17,face(cx+3,cz-17))}
}
// ===== HUSH GLADE: a small hidden glade for calm days =====
{const [gx,gz]=GLADE;const G=new THREE.Group();S.add(G);window.GLADE_G=G;const gh=(x,z)=>heightAt(x,z);
 const bark=M(0x6b4a35),bark2=M(0x5a3d2c),leafA=M(0x4c8048,{flatShading:false}),leafB=M(0x63985a,{flatShading:false}),leafC=M(0x7aa866,{flatShading:false});
 // the old tree
 const tx=gx-4,tz=gz+6,ty=gh(tx,tz);
 add(new THREE.CylinderGeometry(2.1,3.4,13,14),bark,tx,ty+6.2,tz,G);
 for(let i=0;i<6;i++){const a=i/6*6.283+.4;const r=add(new THREE.CylinderGeometry(.5,1,5,8),bark2,tx+Math.cos(a)*3,ty+.6,tz+Math.sin(a)*3,G);r.rotation.set(Math.sin(a)*1.15,0,-Math.cos(a)*1.15);r.userData.nocol=1}
 for(let i=0;i<4;i++){const a=i*1.6+.3;const b=add(new THREE.CylinderGeometry(.45,.9,7,8),bark2,tx+Math.cos(a)*2.6,ty+13,tz+Math.sin(a)*2.6,G);b.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);b.userData.nocol=1}
 [[0,19,0,7.5,leafA],[-5,17,2,5.5,leafB],[5,17.5,-1,5.8,leafB],[1,17,5,5,leafC],[-2,16.5,-5,5.2,leafA],[4,21,3,4.5,leafC],[-4,21,-2,4.6,leafB]].forEach(([dx,dy,dz,r,m])=>{const c=add(new THREE.SphereGeometry(r,20,14),m,tx+dx,ty+dy,tz+dz,G);c.userData.nocol=1});
 // glowing moss lights hanging from the tree
 const gT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,246,200,1)');r.addColorStop(.3,'rgba(255,220,140,.6)');r.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 // still pond
 const px=gx+7,pz=gz-5,pyw=gh(px+6.4,pz)-.12;const wat=new THREE.Mesh(new THREE.CircleGeometry(6.6,48),new THREE.MeshStandardMaterial({color:0x6f9fb0,roughness:.08,metalness:.25,transparent:true,opacity:.9}));wat.rotation.x=-Math.PI/2;wat.position.set(px,pyw,pz);wat.userData.nocol=1;G.add(wat);window.GLADE_WATER=wat;
 [[2,1],[-2.5,2],[1,-3],[-1,-1.2],[3.5,-1.5]].forEach(([dx,dz],i)=>{const l=add(new THREE.CylinderGeometry(.6+i%2*.25,.6+i%2*.25,.05,14),M(0x5f9a58),px+dx,pyw+.04,pz+dz,G);l.userData.nocol=1;if(i%2===0){const f=add(new THREE.SphereGeometry(.22,8,6),M(0xf6d6e8),px+dx+.2,pyw+.2,pz+dz,G);f.userData.nocol=1}});
 // stones around the pond, a log to sit on
 for(let i=0;i<14;i++){const a=i/14*6.283;const s=add(new THREE.DodecahedronGeometry(.35+(i%3)*.15,0),M(0xa7a3b8),px+Math.cos(a)*7,gh(px+Math.cos(a)*7,pz+Math.sin(a)*7)+.15,pz+Math.sin(a)*7,G);s.userData.nocol=1}
 const lg=add(new THREE.CylinderGeometry(.55,.6,4.2,12),bark,gx-3,gh(gx-3,gz-7)+.5,gz-7,G);lg.rotation.z=Math.PI/2;lg.rotation.y=.4;
 // glowing mushrooms + ferns
 const mush=M(0xe9d8ff,{emissive:0xb9a0ff,emissiveIntensity:.6}),mcap=M(0xb79ae8,{emissive:0x8a6ad0,emissiveIntensity:.5}),fern=M(0x4f8a4a);
 for(let i=0;i<22;i++){const a=i*2.39,r=6+((i*37)%13);const x=gx+Math.cos(a)*r,z=gz+Math.sin(a)*r;if(Math.hypot(x-px,z-pz)<8||Math.hypot(x-tx,z-tz)<5)continue;const y=gh(x,z);
  if(i%2){const st=add(new THREE.CylinderGeometry(.08,.12,.5,6),mush,x,y+.25,z,G);st.userData.nocol=1;const cp=add(new THREE.SphereGeometry(.3,10,6,0,6.283,0,1.6),mcap,x,y+.5,z,G);cp.userData.nocol=1}
  else{for(let k=0;k<5;k++){const f=add(new THREE.ConeGeometry(.18,1.4,4),fern,x+Math.cos(k*1.25)*.35,y+.6,z+Math.sin(k*1.25)*.35,G);f.rotation.set(Math.cos(k*1.25)*.7,0,-Math.sin(k*1.25)*.7);f.userData.nocol=1}}}
 // ring of tall pines and rocks closes the glade in
 for(let i=0;i<46;i++){const a=i/46*6.283+(i%3)*.05,r=25+(i*13%9);const x=gx+Math.cos(a)*r,z=gz+Math.sin(a)*r,y=gh(x,z);const s=1.2+(i%4)*.25;
  add(new THREE.CylinderGeometry(.35*s,.5*s,4*s,7),bark2,x,y+2*s,z,G);const c1=add(new THREE.ConeGeometry(2.6*s,7*s,9),i%2?leafA:M(0x3f6f44),x,y+6.5*s,z,G);c1.userData.nocol=1;const c2=add(new THREE.ConeGeometry(1.9*s,5*s,9),i%2?M(0x3f6f44):leafA,x,y+9.5*s,z,G);c2.userData.nocol=1}
 // fireflies
 const FF=[];for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gT,color:i%3?0xfff0b0:0xd8ffb0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(.7);sp.userData={a:Math.random()*6.283,r:3+Math.random()*17,h:.8+Math.random()*5,ph:Math.random()*6.283,sp:.08+Math.random()*.15};G.add(sp);FF.push(sp)}
 for(let i=0;i<9;i++){const a=i*.7;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gT,color:0xffe6a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(1.4);sp.position.set(tx+Math.cos(a)*(5+i%3),ty+11.5-(i%3),tz+Math.sin(a)*(5+i%3));G.add(sp);FF.push(sp);sp.userData.hang=1}
 // rain (only when the glade weather is rain)
 const RN=1400,rp=new Float32Array(RN*6);for(let i=0;i<RN;i++){const x=(Math.random()-.5)*60,y=Math.random()*30,z=(Math.random()-.5)*60;rp.set([x,y,z,x+.05,y-.9,z],i*6)}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));const RAIN=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xd8e2f2,transparent:true,opacity:.45}));RAIN.visible=false;RAIN.frustumCulled=false;RAIN.userData.nocol=1;S.add(RAIN);
 const rings=[];for(let i=0;i<10;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.15,.25,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.userData={t:Math.random()};r.userData.nocol=1;G.add(r);rings.push(r)}
 window.GLADE_FX={tick(dt,t){if(!window.GLADE_ON){RAIN.visible=false;return}
   FF.forEach(f=>{const u=f.userData;if(u.hang){f.material.opacity=.6+Math.sin(t*1.5+f.position.x)*.3;return}u.a+=dt*u.sp*.4;f.position.set(gx+Math.cos(u.a)*u.r+Math.sin(t*.7+u.ph)*.8,gh(gx,gz)+u.h+Math.sin(t*.9+u.ph)*.6,gz+Math.sin(u.a)*u.r);f.material.opacity=.35+.65*Math.max(0,Math.sin(t*2.1+u.ph))});
   const rainy=window.GLADE_W==='rain';RAIN.visible=rainy;if(rainy){RAIN.position.set(PL.position.x,PL.position.y-4,PL.position.z);const a=rg.attributes.position.array;for(let i=0;i<RN;i++){let y=a[i*6+1]-dt*22;if(y<0)y+=30;a[i*6+1]=y;a[i*6+4]=y-.9}rg.attributes.position.needsUpdate=true}
   rings.forEach((r,i)=>{const u=r.userData;if(!rainy){r.material.opacity=0;return}u.t+=dt*.8;if(u.t>1){u.t=0;const a=Math.random()*6.283,d=Math.random()*5.5;r.position.set(px+Math.cos(a)*d,pyw+.03,pz+Math.sin(a)*d)}r.scale.setScalar(1+u.t*5);r.material.opacity=.5*(1-u.t)})},
  spawn:[gx+1,gz-12,Math.PI],nap:[px-4.5,pz+3.5,.9,gh(px-4.5,pz+3.5)+4]};
 // clear valley trees that wandered this far
 {const z0=new THREE.Matrix4().makeScale(0,0,0);for(const [im,i,x,z] of TREE_INST)if(Math.hypot(x-gx,z-gz)<48){im.setMatrixAt(i,z0);im.instanceMatrix.needsUpdate=true}for(let i=TREES.length-1;i>=0;i--)if(Math.hypot(TREES[i][0]-gx,TREES[i][2]-gz)<48)TREES.splice(i,1)}
}
// ===== COLLIDERS =====
const BOX=[];const CELL=8;const GRID=new Map();
const gkey=(i,j)=>i*100000+j;
function addBox(minX,minY,minZ,maxX,maxY,maxZ){const b={minX,minY,minZ,maxX,maxY,maxZ};BOX.push(b);for(let i=Math.floor(minX/CELL);i<=Math.floor(maxX/CELL);i++)for(let j=Math.floor(minZ/CELL);j<=Math.floor(maxZ/CELL);j++){const k=gkey(i,j);if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(b)}}
{const skip=new Set([GROUND,SEA,POND_M,F,HER.P,NEAR,FAR,BEAM,RING]);ANIM.forEach(a=>skip.add(a.g));BIRDS.forEach(b=>skip.add(b.g));BF.forEach(b=>skip.add(b));PET.forEach(p=>skip.add(p));if(window.WATERFALL){WATERFALL.wg.traverse(o=>skip.add(o))}
 const bb=new THREE.Box3();S.updateMatrixWorld(true);
 const walk=(o)=>{if(skip.has(o)||o.visible===false)return;if(o.isMesh&&!o.isInstancedMesh&&!o.userData.nocol){const mt=o.material;if(!(mt&&mt.transparent&&mt.opacity<.8)&&mt!==smokeM){bb.setFromObject(o);const dx=bb.max.x-bb.min.x,dz=bb.max.z-bb.min.z,dy=bb.max.y-bb.min.y;if(Math.min(dx,dz)>=.15&&Math.max(dx,dz)<60&&dy>.08)addBox(bb.min.x,bb.min.y,bb.min.z,bb.max.x,bb.max.y,bb.max.z)}}o.children.forEach(walk)};S.children.forEach(walk);
window.TREE_BOX=new Map();TREES.forEach(([x,y,z])=>{addBox(x-.8,y-1,z-.8,x+.8,y+4,z+.8);TREE_BOX.set(Math.round(x*10)+','+Math.round(z*10),BOX[BOX.length-1])});(window.FENCES||[]).forEach(b=>addBox(...b))}
// ===== CALM: step into Hush Glade =====
let gladeBack=null;
window.CALM_APPLY=(on)=>{on=!!on;window.CALM=on;window.GLADE_W=(window.LC&&LC.D.gladeW)||'rain';
 if(on===!!window.GLADE_ON){if(window.SKY)SKY.update();return}
 window.GLADE_ON=on;BIRDS.forEach(b=>{(b.g||b).visible=!on});BF.forEach(b=>{b.visible=!on});
 if(on){if(Math.hypot(PL.position.x-GLADE[0],PL.position.z-GLADE[1])>60)gladeBack=[PL.position.x,PL.position.z,yaw];const sp=GLADE_FX.spawn;PL.position.set(sp[0],heightAt(sp[0],sp[1]),sp[1]);yaw=sp[2];vy=0;flying=false;F.position.set(sp[0]+2,PL.position.y,sp[1]+2);camInit=false;if(window.UI&&UI.setTarget)try{clearDest()}catch(e){}}
 else{if(window.NAP===GLADE_FX.nap)window.NAP=null;const b=gladeBack||[2,-16,0];PL.position.set(b[0],heightAt(b[0],b[1]),b[1]);yaw=b[2];vy=0;flying=false;F.position.set(b[0]+2,PL.position.y,b[1]+2);camInit=false;gladeBack=null}
 if(window.SKY)SKY.update();if(window.GLADE_SOUND)GLADE_SOUND()};
window.GLADE_WEATHER=(w)=>{window.GLADE_W=w;if(window.LC){LC.D.gladeW=w;LC.save()}if(window.SKY)SKY.update();if(window.GLADE_SOUND)GLADE_SOUND()};
const nearBoxes=(x,z)=>{const i=Math.floor(x/CELL),j=Math.floor(z/CELL),fx=x/CELL-i,fz=z/CELL-j,e=1.1/CELL;const di=[0],dj=[0];if(fx<e)di.push(-1);if(fx>1-e)di.push(1);if(fz<e)dj.push(-1);if(fz>1-e)dj.push(1);if(di.length===1&&dj.length===1)return GRID.get(gkey(i,j))||[];let out=[];for(const a of di)for(const b of dj){const g=GRID.get(gkey(i+a,j+b));if(g)out=out.concat(g)}return out};
const PR=.7,PH=4.6,STEP=.8;
function supportY(x,z,y){let s=heightAt(x,z);for(const b of nearBoxes(x,z)){if(x>b.minX-PR*.5&&x<b.maxX+PR*.5&&z>b.minZ-PR*.5&&z<b.maxZ+PR*.5&&b.maxY<=y+STEP&&b.maxY>s)s=b.maxY}return s}
function hits(x,z,y){const gq=Math.hypot(x-GLADE[0],z-GLADE[1]);if(gq<60){if(gq>GLADE_R)return true;for(const b of nearBoxes(x,z)){if(x>b.minX-PR&&x<b.maxX+PR&&z>b.minZ-PR&&z<b.maxZ+PR&&b.maxY>y+STEP&&b.minY<y+PH)return true}return false}const rr=Math.hypot(x,z+10);if(rr>262||(rr>222&&y<heightAt(x,z)+40))return true;if(isWater(x,z)&&y<-1.5)return true;for(const b of nearBoxes(x,z)){if(x>b.minX-PR&&x<b.maxX+PR&&z>b.minZ-PR&&z<b.maxZ+PR&&b.maxY>y+STEP&&b.minY<y+PH)return true}for(const a of ANIM){if(a.type==='duck')continue;const r=a.type==='deer'?1.6:a.type==='sheep'?1.3:.8;if(Math.hypot(x-a.g.position.x,z-a.g.position.z)<r+PR&&Math.abs(a.g.position.y-y)<3)return true}return false}
// ===== CAMERA, INPUT =====
const cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.3,1200);cam.layers.enable(1);
NEAR.visible=false;
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
const HERO=window.HER,PL=HERO.P;
let yaw=0,vy=0,speed=0,flying=false,onGround=true,squash=0,dustT=0,walkT=0,auto=null;
PL.rotation.y=0;PL.position.set(Math.sin(32*.08)*4,heightAt(Math.sin(32*.08)*4,32),32);
{const at=new URLSearchParams(location.search).get('at');if(at){const [x,z,y,h]=at.split(',').map(Number);PL.position.set(x,h||heightAt(x,z),z);yaw=y||0}}
F.position.set(PL.position.x+2.4,PL.position.y,PL.position.z+1);F.rotation.y=0;
// Cooper's glowing tail
let tailTip=null,tailLight=null;F.children.forEach(c=>{if(c.isMesh&&c.material.emissive&&c.material.emissive.getHex()===0xffc24a)tailTip=c;if(c.isPointLight)tailLight=c});
if(tailTip){tailTip.material=tailTip.material.clone();tailTip.material.emissiveIntensity=3}
const tailHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:htex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,color:0xffd27a}));if(tailTip){tailHalo.position.copy(tailTip.position);F.add(tailHalo)}
if(tailLight){tailLight.intensity=2;tailLight.distance=9}
const ZZZ=(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#5b4a8b';c.font='bold italic 30px Georgia';c.fillText('z',18,80);c.font='bold italic 40px Georgia';c.fillText('z',48,56);c.font='bold italic 52px Georgia';c.fillText('Z',80,36);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(1.6,1.2,1);sp.visible=false;S.add(sp);return sp})();
// glider (lantern-paper wings)
const GL=new THREE.Group();GL.position.set(0,3.9,.1);GL.visible=false;PL.add(GL);
{const gg2=new THREE.CylinderGeometry(1.9,1.9,1.1,24,1,true,-Math.PI/2*1.0,Math.PI);gg2.rotateZ(Math.PI/2);gg2.rotateY(Math.PI/2);const gcv=document.createElement('canvas');gcv.width=256;gcv.height=8;const gc=gcv.getContext('2d');['#f28fb0','#fff6e6','#ffd56b','#fff6e6','#5fb3c4','#fff6e6','#c9a7f5'].forEach((c,i)=>{gc.fillStyle=c;gc.fillRect(i*256/7,0,256/7+1,8)});const gt=new THREE.CanvasTexture(gcv);gt.encoding=THREE.sRGBEncoding;
 const wing=new THREE.Mesh(gg2,new THREE.MeshStandardMaterial({map:gt,side:THREE.DoubleSide,roughness:.6,emissive:0xffe0b0,emissiveIntensity:.25}));wing.scale.set(1,.45,1);GL.add(wing);
 [[-1.7,0],[1.7,0],[-.8,0],[.8,0]].forEach(([x])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,2,3),new THREE.MeshBasicMaterial({color:0x8a6a5a}));l.position.set(x*.6,-.9,0);l.rotation.z=-x*.25;GL.add(l)});
 halo(new THREE.Vector3(0,.4,0),3,GL)}
const keys={};let jumpQ=false;
addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;if(window.UI&&UI.paused)return;const k=e.key.toLowerCase();if(!keys[k]&&k===' ')jumpQ=true;keys[k]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='m')UI.toggleMap();if(k==='e'||k==='enter')UI.act();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k))auto=null});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
const TOUCH=window.TOUCH;window.GAMEJUMP=()=>{jumpQ=true};
// dust puffs
const dc=document.createElement('canvas');dc.width=dc.height=64;{const x=dc.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,246,230,.9)');g.addColorStop(1,'rgba(255,246,230,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
const dtex=new THREE.CanvasTexture(dc);const DUST=[];for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dtex,transparent:true,depthWrite:false,opacity:0}));s.visible=false;S.add(s);DUST.push({s,life:0})}
let dI=0;const puff=(x,y,z,n=1,big=1)=>{for(let k=0;k<n;k++){const d=DUST[dI++%DUST.length];d.s.position.set(x+(rnd()-.5)*.8,y+.3,z+(rnd()-.5)*.8);d.life=1;d.big=big;d.vx=(rnd()-.5)*1.5;d.vz=(rnd()-.5)*1.5;d.s.visible=true}};
// flight sparkles trail
const TR=[];for(let i=0;i<30;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:htex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,color:0xffe6a8}));S.add(s);TR.push({s,life:0})}let tI=0;
// ===== PLACES, ROUTES =====
const DEST=PLACES.map(p=>({...p})).concat(ISL.filter(I=>I.id==='isl3').map(I=>({id:I.id,name:I.name,sub:I.sub,x:I.x,z:I.z,r:I.r,air:true,y:I.y})));
const SPAWN={fithill:[52,17],mindgarden:[-38,28],friends:[24,62],home:[2,-16],cinema:[9.5,-2],cove:[-150,6],beach:[-136,-40],summit:[184,-66],pond:[-58,-90],meadow:[-30,-158],doors:[80,74],balloon:[-64,84],lookout:[-110,-48],stream:[-84,-54],garden:[GARDEN[0]+15,GARDEN[1]],library:COT_DOOR[1],studio:COT_DOOR[4],basecamp:(()=>{HUT.updateMatrixWorld(true);const p=HUT.localToWorld(new THREE.Vector3(0,0,6.5));return[p.x,p.z]})()};
DEST.forEach(d=>{if(SPAWN[d.id]){d.sx=SPAWN[d.id][0];d.sz=SPAWN[d.id][1]}else{d.sx=d.x;d.sz=d.z}});
function clearSpot(x,z){const free=(px,pz)=>!TREES.some(([tx,,tz])=>Math.hypot(px-tx,pz-tz)<5)&&!isWater(px,pz)&&!hits(px,pz,heightAt(px,pz)+.05)&&!hits(px+1.5,pz,heightAt(px,pz)+.05)&&!hits(px-1.5,pz,heightAt(px,pz)+.05)&&!hits(px,pz+1.5,heightAt(px,pz)+.05)&&!hits(px,pz-1.5,heightAt(px,pz)+.05);if(free(x,z))return[x,z];for(let r=2;r<40;r+=1.5)for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(free(px,pz))return[px,pz]}return[x,z]}
DEST.forEach(d=>{if(!d.air){const [x,z]=clearSpot(d.sx,d.sz);d.sx=x;d.sz=z}});
// path graph
const NODES=[],EDGES=[];const node=(x,z)=>{for(let i=0;i<NODES.length;i++)if(Math.hypot(NODES[i][0]-x,NODES[i][1]-z)<.5)return i;NODES.push([x,z]);EDGES.push([]);return NODES.length-1};
const link=(a,b)=>{const d=Math.hypot(NODES[a][0]-NODES[b][0],NODES[a][1]-NODES[b][1]);EDGES[a].push([b,d]);EDGES[b].push([a,d])};
const chain=(pts)=>{let prev=-1;pts.forEach(([x,z])=>{const i=node(x,z);if(prev>=0)link(prev,i);prev=i})};
const SPINE=[[Math.sin(38*.08)*4,38],[Math.sin(32*.08)*4,32],[2,24],[3,14],[1,4],[0,-6],[1,-16],[-12,-22],[-15,-34],[-12,-46],[-8,-50]];chain(SPINE);
for(const k in PATHS){chain(PATHS[k]);const f=PATHS[k][0];let best=0,bd=1e9;SPINE.forEach(([x,z])=>{const d=Math.hypot(x-f[0],z-f[1]);if(d<bd){bd=d;best=node(x,z)}});link(best,node(f[0],f[1]))}
const nearestNode=(x,z)=>{let b=0,bd=1e9;NODES.forEach(([nx,nz],i)=>{const d=Math.hypot(nx-x,nz-z);if(d<bd){bd=d;b=i}});return b};
function findRoute(fx,fz,tx,tz){const s=nearestNode(fx,fz),t=nearestNode(tx,tz);const dist=NODES.map(()=>1e9),prev=NODES.map(()=>-1),done=NODES.map(()=>false);dist[s]=0;
 for(;;){let u=-1,ud=1e9;dist.forEach((d,i)=>{if(!done[i]&&d<ud){ud=d;u=i}});if(u<0||u===t)break;done[u]=true;EDGES[u].forEach(([v,w])=>{if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}})}
 const out=[];for(let v=t;v>=0;v=prev[v])out.unshift(NODES[v]);return [[fx,fz],...out,[tx,tz]]}
let ROUTE=null,routeMesh=null,target=null;
const routeMat=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false});
function setDest(d){target=d;if(routeMesh){S.remove(routeMesh);routeMesh.geometry.dispose();routeMesh=null}
 let pts;if(d.air){pts=[];for(let i=0;i<=30;i++){const t=i/30;const x=PL.position.x+(d.x-PL.position.x)*t,z=PL.position.z+(d.z-PL.position.z)*t;pts.push(new THREE.Vector3(x,PL.position.y+2+(d.y+1-PL.position.y)*t+Math.sin(t*Math.PI)*12,z))}ROUTE=[[d.x,d.z]]}
 else{ROUTE=findRoute(PL.position.x,PL.position.z,d.sx,d.sz);pts=[];for(let i=0;i<ROUTE.length-1;i++){const [ax,az]=ROUTE[i],[bx,bz]=ROUTE[i+1];const L=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L/3));for(let k=0;k<n;k++){const t=k/n;const x=ax+(bx-ax)*t,z=az+(bz-az)*t;pts.push(new THREE.Vector3(x,supportY(x,z,heightAt(x,z)+.5)+1,z))}}pts.push(new THREE.Vector3(d.sx,heightAt(d.sx,d.sz)+1,d.sz))}
 if(pts.length>1){routeMesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.min(1200,pts.length*4),.35,6),routeMat);S.add(routeMesh)}
 UI.setTarget(d)}
function clearDest(){target=null;auto=null;if(routeMesh){S.remove(routeMesh);routeMesh=null}UI.setTarget(null)}
window.GAME={DEST,
 select(id){const d=DEST.find(x=>x.id===id);setDest(d);return d},
 travel(id){const d=DEST.find(x=>x.id===id);if(window.GLADE_ON&&window.LC){LC.D.calm=false;LC.save();if(window.CALM_SYNC)CALM_SYNC()}UI.swirl(()=>{if(d.air){let bx=d.x,bz=d.z;outer:for(let r=0;r<d.r-1.5;r+=1)for(let a=0;a<6.28;a+=.5){const px=d.x+Math.cos(a)*r,pz=d.z+Math.sin(a)*r;if(!hits(px,pz,d.y+.3)&&!hits(px+1,pz,d.y+.3)&&!hits(px-1,pz,d.y+.3)&&!hits(px,pz+1,d.y+.3)&&!hits(px,pz-1,d.y+.3)){bx=px;bz=pz;break outer}}PL.position.set(bx,d.y+.3,bz)}else{PL.position.set(d.sx,heightAt(d.sx,d.sz),d.sz)}vy=0;flying=false;F.position.set(PL.position.x+2,PL.position.y,PL.position.z+2);camInit=false;clearDest();UI.closeMap()})},
 walk(id){const d=DEST.find(x=>x.id===id);setDest(d);if(!d.air){auto={i:1}}UI.closeMap()},
 clear:clearDest};
// ===== MAP MODE =====
let mapMode=true,mapT=1;const mapCam={pos:new THREE.Vector3(10,300,215),look:new THREE.Vector3(0,0,-25)};
window.CINE=null;window.CINE_SET=(n)=>{if(!n){window.CINE=null;window.NAP=null;camInit=false;return}
 const h=(x,z)=>heightAt(x,z);let C;
 if(n==='ocean')C={c:[-125,h(-125,-63),-63],a0:0,spin:0,r:0.01,h:5.5,l:[-300,-40,-85]};
  else if(n==='beach'){const b=window.BEACH_SPOT;C={c:[b[0]+4,h(b[0]+4,b[1])+.4,b[1]],a0:0,spin:0,r:.01,h:4.2,l:[-230,-3,b[1]-12]}}
 else if(n==='pond')C={c:[POND[0]+4,Math.max(h(POND[0]+4,POND[1]+30),h(POND[0]+4,POND[1]+24)),POND[1]+30],a0:0,spin:0,r:.01,h:7,l:[POND[0],h(POND[0],POND[1])+1,POND[1]-6]};
 else if(n==='waterfall'){const v=new THREE.Vector3();(window.WATERFALL?WATERFALL.wg:PL).getWorldPosition(v);C={c:[v.x,v.y,v.z],a0:1.2,spin:.01,r:30,h:4,lh:-6}}
 else if(n==='stars')C={c:[0,h(0,-34),-34],a0:2.2,spin:.008,r:46,h:4,lh:34};
 else C={c:[GARDEN[0],h(GARDEN[0],GARDEN[1]),GARDEN[1]],a0:.3,spin:.015,r:26,h:10,lh:0};
 window.CINE=C;camInit=false;
 if(n==='ocean'){const dx=C.l[0]-C.c[0],dz=C.l[2]-C.c[2],L=Math.hypot(dx,dz);window.NAP=[C.c[0]+dx/L*9+dz/L*3.5,C.c[2]+dz/L*9-dx/L*3.5,Math.atan2(-dx,-dz)+1.2,C.c[1]+4]}
 else window.NAP=[C.c[0]+1.5,C.c[2]+1.5,.8,C.c[1]+4]};
window.GAMEMAP=(on)=>{mapMode=on;if(!on)camInit=false};
const proj=new THREE.Vector3();
window.projectPlace=(x,y,z)=>{proj.set(x,y,z).project(cam);return [(proj.x+1)/2*innerWidth,(1-proj.y)/2*innerHeight,proj.z<1]};
// ===== LOOP =====
const clouds=S.children.filter(o=>o.isGroup&&o.children[0]&&o.children[0].material===cm);
BF.forEach(b=>{b.userData.base=b.position.clone();b.userData.s=b.scale.x||1});
const sparkPts=S.children.filter(o=>o.isPoints);
const clock=new THREE.Clock();let t=0;
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();let camInit=false;
const seaPos=SEA.geometry.attributes.position,seaBase=Float32Array.from(seaPos.array);const pondPos=POND_M.geometry.attributes.position;
let lastArea='';let frameN=0;let FPS=0,fpsT=0,fpsN=0;
function step(){requestAnimationFrame(step);try{stepIn()}catch(e){if(!window.__stepErr){window.__stepErr=1;console.warn('frame error',e)}}}
function stepIn(){
 if(window.WORK&&WORK.isOn()){clock.getDelta();return}
 const dt=Math.min(clock.getDelta(),.1);t+=dt;WIND.value+=dt*(window.CALM?.25:1);
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 if(!mapMode&&!UI.paused){
  let fwdIn=(keys['arrowup']||keys['w']||TOUCH.up?1:0)-(keys['arrowdown']||keys['s']||TOUCH.down?1:0);
  let turn=(keys['arrowleft']||keys['a']||TOUCH.left?1:0)-(keys['arrowright']||keys['d']||TOUCH.right?1:0);
  const run=keys['shift']||TOUCH.run;
  if(auto&&ROUTE){const wp=ROUTE[Math.min(auto.i,ROUTE.length-1)];const dx=wp[0]-PL.position.x,dz=wp[1]-PL.position.z;const d=Math.hypot(dx,dz);if(d<2.5){auto.i++;if(auto.i>=ROUTE.length){auto=null;UI.toast('You have arrived at '+target.name+'!');}}else{const want=Math.atan2(-dx,-dz);let df=want-yaw;df=Math.atan2(Math.sin(df),Math.cos(df));turn=Math.max(-1,Math.min(1,df*3));fwdIn=Math.abs(df)<1.2?1:.2}}
  yaw+=turn*(flying?1.6:2.4)*dt;
  const maxS=flying?(run?26:16):(run?15:8)*(fwdIn<0?.5:1);
  const wantS=fwdIn*maxS;speed+=(wantS-speed)*Math.min(1,dt*(fwdIn?4:7));
  const nfx=-Math.sin(yaw),nfz=-Math.cos(yaw);
  // jump / fly
  if(jumpQ){jumpQ=false;if(onGround){vy=11;onGround=false;squash=-.25;puff(PL.position.x,PL.position.y,PL.position.z,5)}else if(!flying&&!window.GLADE_ON){flying=true;vy=Math.max(vy,4);UI.toast('Gliding! Hold Space to climb, let go to drift down.')}else{flying=false}}
  const holdUp=keys[' ']||TOUCH.jump;
  if(flying){vy+=((holdUp?9:-2.4)-vy)*Math.min(1,dt*2.5)}else vy-=30*dt;
  let nx=PL.position.x+nfx*speed*dt,nz=PL.position.z+nfz*speed*dt,ny=PL.position.y+vy*dt;
  if(ny>150)ny=150;
  const stuckNow=hits(PL.position.x,PL.position.z,PL.position.y);if(stuckNow||!hits(nx,nz,PL.position.y)){PL.position.x=nx;PL.position.z=nz}else if(!hits(nx,PL.position.z,PL.position.y))PL.position.x=nx;else if(!hits(PL.position.x,nz,PL.position.y))PL.position.z=nz;else speed*=.5;
  const sup=supportY(PL.position.x,PL.position.z,PL.position.y);
  // ceiling
  if(vy>0){for(const b of nearBoxes(PL.position.x,PL.position.z)){if(PL.position.x>b.minX&&PL.position.x<b.maxX&&PL.position.z>b.minZ&&PL.position.z<b.maxZ&&b.minY>PL.position.y+PH-.5&&b.minY<ny+PH){ny=b.minY-PH;vy=0}}}
  if(ny<=sup){if(!onGround&&vy<-6){squash=Math.min(.35,-vy*.02);puff(PL.position.x,sup,PL.position.z,6)}ny=sup;vy=0;if(flying){flying=false}onGround=true}else{if(PL.position.y-sup>.6||vy>0)onGround=false;if(onGround&&ny>sup-.6&&vy<=0){ny=sup}}
  PL.position.y=ny;
  // animation
  const moving=Math.abs(speed)>.4;walkT+=dt*Math.abs(speed)*1.15;
  squash+=(0-squash)*Math.min(1,dt*9);
  const sy=1-squash*.6,sxz=1+squash*.35;PL.scale.set(1.8*sxz,1.8*sy,1.8*sxz);
  const bob=onGround&&moving?Math.abs(Math.sin(walkT))*.18*(Math.abs(speed)/8):0;
  PL.children.forEach(c=>{});
  PL.position.y+=bob;
  PL.rotation.y=yaw;PL.rotation.z=onGround&&moving?Math.sin(walkT)*.04:flying?-turn*.25:0;PL.rotation.x=flying?-.25:onGround?-Math.min(.12,Math.abs(speed)*.008):-.05;
  HERO.LEGS.forEach((L,i)=>{L.rotation.x=onGround&&moving?Math.sin(walkT+(i?Math.PI:0))*.7:flying?.35:(!onGround?(i?-.5:.4):0)});
  HERO.armR.rotation.x=onGround&&moving?-Math.sin(walkT)*.8:flying?-2.6:Math.sin(t*1.5)*.05;HERO.armR.rotation.z=flying?.2:.35;
  HERO.armL.rotation.x=flying?-2.6:-.9;HERO.armL.rotation.z=flying?-.2:-.45;
  HERO.HD.rotation.x=.12+Math.sin(t*2)*.03;HERO.HD.rotation.z=.1+(moving?Math.sin(walkT*.5)*.05:Math.sin(t*.8)*.04);
  HERO.ln.rotation.z=Math.sin(t*3+walkT)*(moving?.3:.08);HERO.ST.visible=!flying;
  HERO.ck.rotation.x=HERO.ckl.rotation.x=flying?.5:Math.min(.35,Math.abs(speed)*.03);
  GL.visible=flying;if(flying){GL.rotation.z=Math.sin(t*2)*.06;const s=TR[tI++%TR.length];s.s.position.set(PL.position.x+(rnd()-.5),PL.position.y+5+(rnd()-.5),PL.position.z+(rnd()-.5));s.life=1}
  if(onGround&&Math.abs(speed)>9){dustT-=dt;if(dustT<0){dustT=.09;puff(PL.position.x-nfx*.6,PL.position.y,PL.position.z-nfz*.6,1)}}
  // Cooper follows (or flies beside on his glowing tail)
  const rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const tx=PL.position.x+rx*2.8-nfx*1.6,tz=PL.position.z+rz*2.8-nfz*1.6;
  const dx=tx-F.position.x,dz=tz-F.position.z,d=Math.hypot(dx,dz);
  if(d>40){F.position.set(tx,PL.position.y,tz)}
  if(d>.15){const k=Math.min(1,dt*3.5);F.position.x+=dx*k;F.position.z+=dz*k;const want=Math.atan2(-dx,-dz);let df=want-F.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));F.rotation.y+=df*Math.min(1,dt*6)}
  const fg=supportY(F.position.x,F.position.z,F.position.y+1);
  const fTarget=flying||PL.position.y-fg>3?PL.position.y-.5:fg+(d>.5?Math.abs(Math.sin(t*12))*.4:0);F.position.y+=(fTarget-F.position.y)*Math.min(1,dt*(flying?3:12));
  // prompts + area
  let msg='';window.NEAR_DOOR=null;for(const d of DOORS)if(Math.hypot(PL.position.x-d.x,PL.position.z-d.z)<d.r&&PL.position.y<heightAt(d.x,d.z)+4){NEAR_DOOR=d.id;msg=(matchMedia('(pointer:coarse)').matches?'Tap Enter':'Press E')+(d.verb?' '+d.verb+' at '+d.name:' to go inside '+d.name);break}
  if(!msg)for(const s of SPOTS)if(Math.hypot(PL.position.x-s.x,PL.position.z-s.z)<s.r&&PL.position.y<heightAt(s.x,s.z)+12){msg=s.t;break}
  for(const I of ISL)if(Math.hypot(PL.position.x-I.x,PL.position.z-I.z)<I.r+1&&Math.abs(PL.position.y-I.y)<2){msg='You landed on '+I.name+'. Jump off and glide back down whenever you like.'}
  UI.prompt(window.ROOM&&ROOM.active?'':msg);
  let area='Wildbloom Hollow';let bd=1e9;DEST.forEach(p=>{const dd=Math.hypot(PL.position.x-p.x,PL.position.z-p.z);if(dd<p.r+8&&dd<bd&&(!p.air||Math.abs(PL.position.y-p.y)<6)){bd=dd;area=p.name}});if(area!==lastArea){lastArea=area;UI.area(area)}
  if(target){const dd=Math.hypot(target.x-PL.position.x,target.z-PL.position.z);const ang=Math.atan2(target.x-PL.position.x,target.z-PL.position.z);let rel=Math.atan2(-Math.sin(ang),-Math.cos(ang))-yaw;UI.compass(rel,dd);if(dd<(target.r||6)*.8&&(!target.air||Math.abs(PL.position.y-target.y)<3)){UI.toast('You reached '+target.name+'!');clearDest()}}
 }
 // living world
 const pulse=Math.sin(t*2.4);
 if(tailTip)tailTip.material.emissiveIntensity=3+pulse*1.2;tailHalo.scale.setScalar(3.4+pulse*.8);tailHalo.material.opacity=.75+pulse*.2;if(tailLight)tailLight.intensity=2+pulse*.8;
 if(window.COOPER){const C=COOPER,g=C.glow||1;F.scale.setScalar(C.scale||1);tailHalo.scale.multiplyScalar(g);if(tailTip)tailTip.material.emissiveIntensity*=g;
  if(C.trick){const e=(performance.now()-C.start)/1000,dur={spin:1.2,jump:.9,bow:1.6,sparkle:2,flip:1.1,dance:2.4}[C.trick]||1;let off=0;
   if(e<dur){if(C.trick==='spin')F.rotation.y+=dt*11;if(C.trick==='jump')off=Math.sin(Math.PI*e/dur)*2.6;if(C.trick==='bow')F.rotation.x=-Math.sin(Math.PI*e/dur)*.35;
    if(C.trick==='sparkle'){tailHalo.scale.multiplyScalar(1+Math.sin(Math.PI*e/dur)*2.5);if(tailTip)tailTip.material.emissiveIntensity*=1+Math.sin(Math.PI*e/dur)*2}
    if(C.trick==='flip'){off=Math.sin(Math.PI*e/dur)*3;F.rotation.x=-Math.PI*2*e/dur}
    if(C.trick==='dance'){off=Math.abs(Math.sin(e*9))*.9;F.rotation.y+=Math.sin(e*6)*dt*6}}
   else{F.rotation.x=0;C.trick=null}
   F.position.y+=off-(C.off||0);C.off=C.trick?off:0}}
 if(window.GLOBE)GLOBE.rotation.y+=dt*(window.GLOBE_SPIN||.25);
 if(tailTip){if(window.AURORA_K>.05){const h=.38+(Math.sin(t*.8)*.5+.5)*.42;tailTip.material.color.setHSL(h,.8,.6);tailTip.material.emissive.setHSL(h,.9,.55);tailHalo.material.color.setHSL(h,.9,.7)}else if(tailTip.userData.au!==0){tailTip.material.color.setHex(0xffc24a);tailTip.material.emissive.setHex(0xffc24a);tailHalo.material.color.setHex(0xffd27a)}tailTip.userData.au=window.AURORA_K>.05?1:0}
 if(window.NAP){const n=NAP;const gy=supportY(n[0],n[1],n[3]);F.position.set(n[0],gy+.02,n[1]);F.rotation.set(0,n[2],0);F.scale.set(F.scale.x,(window.COOPER?COOPER.scale:1)*.6,F.scale.z);ZZZ.visible=true;ZZZ.position.set(n[0]+.5,gy+2.1+Math.sin(t*1.3)*.25,n[1]);ZZZ.material.opacity=.55+Math.sin(t*1.3)*.35;if(tailTip)tailTip.material.emissiveIntensity*=.6}else if(ZZZ.visible){ZZZ.visible=false;F.scale.setScalar(window.COOPER?COOPER.scale:1)}
 lanM.emissiveIntensity=3.1+Math.sin(t*7)*.25+Math.sin(t*13.3)*.15;
 BF.forEach((b,i)=>{const B=b.userData.base;b.position.set(B.x+Math.sin(t*.4+i)*4,B.y+Math.sin(t*1.3+i*2)*1.2,B.z+Math.cos(t*.35+i)*4);b.scale.x=b.userData.s*(.25+.75*Math.abs(Math.sin(t*9+i)));b.rotation.y=Math.sin(t*.4+i)*1.2});
 PET.forEach((p,i)=>{p.position.y-=dt*(.8+(i%5)*.15);p.position.x+=Math.sin(t+i)*dt*.8;p.rotation.x+=dt*.8;p.rotation.y+=dt*.5;if(p.position.y<-1)p.position.y=28});
 sparkPts.forEach((p,i)=>{p.material.opacity=.65+Math.sin(t*1.7+i)*.3});
 DUST.forEach(d=>{if(d.life>0){d.life-=dt*1.6;d.s.position.x+=d.vx*dt;d.s.position.z+=d.vz*dt;d.s.position.y+=dt*.8;const sc=(1.2+(1-d.life)*2.2)*d.big;d.s.scale.set(sc,sc,1);d.s.material.opacity=Math.max(0,d.life*.7);if(d.life<=0)d.s.visible=false}});
 TR.forEach(s=>{if(s.life>0){s.life-=dt;s.s.material.opacity=s.life*.8;s.s.scale.setScalar(.8*s.life+.2);s.s.position.y-=dt*.5}});
 // water ripples
 if((frameN++&1)===0){for(let i=0;i<seaPos.count;i++){const x=seaBase[i*3],y=seaBase[i*3+1];seaPos.setZ(i,Math.sin(x*.12+t*1.6)*.25+Math.cos(y*.1+t*1.2)*.2)}seaPos.needsUpdate=true;SEA.geometry.computeVertexNormals();}
 for(let i=0;i<pondPos.count;i++){const x=pondPos.getX(i),y=pondPos.getY(i);const r=Math.hypot(x,y);pondPos.setZ(i,Math.sin(r*1.1-t*2.2)*.06*(1-r/27))}pondPos.needsUpdate=true;POND_M.geometry.computeVertexNormals();
 if(window.WATERFALL){WATERFALL.tx.offset.y=(t*1.6)%1;WATERFALL.MIST.forEach((m,i)=>{const p=(m.userData.ph+t*.25)%1;m.position.set(Math.sin(i*2.1)*3*p,-20-p*9,1+Math.cos(i*1.7)*2.5*p);m.scale.setScalar(4+p*9);m.material.opacity=.6*(1-p)})}
 // animals
 for(const f of TICKS)f(dt,t);
 for(const a of ANIM){const g=a.g;if(a.wait>0){a.wait-=dt;if(g.userData.neck)g.userData.neck.rotation.x=Math.min(1.1,g.userData.neck.rotation.x+dt*1.5)}
  else{const dx=a.tx-g.position.x,dz=a.tz-g.position.z,d=Math.hypot(dx,dz);if(g.userData.neck)g.userData.neck.rotation.x=Math.max(0,g.userData.neck.rotation.x-dt*2);
   if(d<.5){a.wait=1+rnd()*5;for(let k=0;k<8;k++){const tx=a.home[0]+(rnd()-.5)*2*a.r,tz=a.home[1]+(rnd()-.5)*2*a.r;if(a.water?(Math.hypot(tx-POND[0],tz-POND[1])<22):!isWater(tx,tz)){a.tx=tx;a.tz=tz;break}}}
   else{const st=Math.min(d,a.speed*dt);g.position.x+=dx/d*st;g.position.z+=dz/d*st;const want=Math.atan2(-dx,-dz);let df=want-g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));g.rotation.y+=df*Math.min(1,dt*5)}}
  const mv=a.wait<=0;const h=a.water?-2.35+Math.sin(t*2+a.ph)*.05:heightAt(g.position.x,g.position.z);
  const hop=(a.type==='rabbit'||a.type==='frog'||a.type==='squirrel')&&mv?Math.abs(Math.sin(t*9+a.ph)):0;
  g.position.y=h+hop*.8+(a.type==='sheep'&&mv?Math.abs(Math.sin(t*6+a.ph))*.15:0);
  const base=g.userData.base||(a.type==='rabbit'?1.3:1);if(a.type==='crab'&&mv)g.children[0].rotation.z=Math.sin(t*18+a.ph)*.12;g.scale.set(base*(1+(hop<.15&&mv?.15:0)),base*(1-(hop<.15&&mv?.15:0)+hop*.1),base);
  if(!['duck','sheep','cow','stag','alpaca'].includes(a.type)){const px=g.position.x-PL.position.x,pz=g.position.z-PL.position.z;const pd=Math.hypot(px,pz);if(pd<6&&a.wait>0){a.wait=0;a.tx=g.position.x+px/pd*9;a.tz=g.position.z+pz/pd*9}}}
 for(const b of BIRDS){const ang=t*b.sp+b.ph;b.g.position.set(b.cx+Math.cos(ang)*b.r,b.h+Math.sin(t*.7+b.ph)*2,b.cz+Math.sin(ang)*b.r);b.g.rotation.y=-ang;const f=Math.sin(t*8+b.ph)*.6;b.g.userData.w[0].rotation.z=f;b.g.userData.w[1].rotation.z=-f}
 BEAM.rotation.y=t*.6;BOAT.position.y=-2.4+Math.sin(t*1.3)*.2;BOAT.rotation.z=Math.sin(t*1.1)*.08;
 BAL.position.y=14+Math.sin(t*.8)*.8;BAL.rotation.y=t*.1;
 {const fp=FLAG.geometry.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,Math.sin(x*2.2-t*5)*.25*(x+1.3))}fp.needsUpdate=true}
 RING.material.opacity=.4+Math.sin(t*2)*.25;RING.rotation.z=t*.3;
 if(routeMesh)routeMat.opacity=.55+Math.sin(t*4)*.2;
 {const L=window.LIGHTDIR||[.84,.54,.12];sun.position.set(PL.position.x+L[0]*90,PL.position.y+L[1]*90,PL.position.z+L[2]*90);sun.target.position.copy(PL.position);if(window.SKYFOLLOW)SKYFOLLOW(PL.position)}

 SMOKE.forEach((g,j)=>g.children.forEach(p=>{const f=(t*.25+p.userData.ph+j*.13)%1;p.position.set(Math.sin(f*6+j)*.4*f,f*4.5,0);p.scale.setScalar(.4+f*1.3);p.material.opacity=.35*(1-f)}));
 DROPS.forEach(d=>{const f=(t*.9+d.userData.ph)%1;const r=.2+f*1.9;d.position.set(Math.cos(d.userData.a)*r,3.3+f*1.2-f*f*3.4,Math.sin(d.userData.a)*r)});
 // camera
 let want,look;
 if(window.CINE&&window.CINE.fn){const r=CINE.fn(t,dt);want=r[0];look=r[1];cam.fov+=((r[2]||55)-cam.fov)*Math.min(1,dt*2)}
 else if(window.CINE){const C=window.CINE;const a=C.a0+t*C.spin;want=new THREE.Vector3(C.c[0]+Math.cos(a)*C.r,C.c[1]+C.h,C.c[2]+Math.sin(a)*C.r);look=C.l?new THREE.Vector3(C.l[0],C.l[1],C.l[2]):new THREE.Vector3(C.c[0],C.c[1]+(C.lh||0),C.c[2]);if(C.spin)look.set(C.c[0],C.c[1]+(C.lh||0),C.c[2]);want.y=Math.max(want.y,heightAt(want.x,want.z)+3.5);{const f=.5,qx=(want.x+look.x)/2,qz=(want.z+look.z)/2,qy=(want.y+look.y)/2,g=heightAt(qx,qz)+2;if(g>qy)want.y+=(g-qy)*2}cam.fov+=(48-cam.fov)*Math.min(1,dt*2)}
 else if(mapMode){mapT=Math.min(1,mapT+dt*1.2);const orb=t*.03;want=new THREE.Vector3(mapCam.pos.x+Math.sin(orb)*30,mapCam.pos.y,mapCam.pos.z);look=mapCam.look.clone();cam.fov+=(50-cam.fov)*Math.min(1,dt*3)}
 else{const back=flying?18:12.5,up=flying?7:7.5;want=new THREE.Vector3(PL.position.x-fx*back,PL.position.y+up,PL.position.z-fz*back);want.y=Math.max(want.y,heightAt(want.x,want.z)+2.5);look=new THREE.Vector3(PL.position.x+fx*6,PL.position.y+(flying?3:5.5),PL.position.z+fz*6);cam.fov+=((Math.abs(speed)>12?62:55)-cam.fov)*Math.min(1,dt*3)}
 cam.updateProjectionMatrix();
 if(!camInit){camPos.copy(want);camLook.copy(look);camInit=true}
 const k=window.CINE?(window.CINE.fn?dt*6:dt*.8):mapMode?dt*2:dt*3.5;camPos.lerp(want,Math.min(1,k));camLook.lerp(look,Math.min(1,k*1.2));
 if(window.CINE&&!window.CINE.fn)camPos.y=Math.max(camPos.y,heightAt(camPos.x,camPos.z)+3.5);
 if(!window.CINE&&!mapMode&&!(window.ROOM&&ROOM.active)){camPos.y=Math.max(camPos.y,heightAt(camPos.x,camPos.z)+1.8);const tx=PL.position.x,ty=PL.position.y+2,tz=PL.position.z;for(const f of [.2,.4,.6,.8]){const qx=camPos.x+(tx-camPos.x)*f,qz=camPos.z+(tz-camPos.z)*f,qy=camPos.y+(ty-camPos.y)*f,g=heightAt(qx,qz)+.8;if(g>qy)camPos.y+=(g-qy)/(1-f)}}
 cam.position.copy(camPos);cam.lookAt(camLook);
 S.fog.far=mapMode?900:(window.GLADE_ON?(window.GLADE_W==='rain'?95:160):420);S.fog.near=window.GLADE_ON?(window.GLADE_W==='rain'?12:40):110;if(window.GLADE_ON){GLADE_FX.tick(dt,t);if(!window.CINE)window.NAP=GLADE_FX.nap}else GLADE_FX.tick(dt,t);
 if(window.ROOM&&ROOM.active){ROOM.frame(dt,t);R.render(ROOM.scene,ROOM.cam)}else R.render(S,cam);fpsN++;fpsT+=dt;if(fpsT>1){window.FPS=fpsN/fpsT;fpsN=0;fpsT=0;if(FPS<28&&PRX>.75){PRX=Math.max(.75,PRX-.25);R.setPixelRatio(PRX)}else if(FPS>55&&PRX<PRMAX){PRX=Math.min(PRMAX,PRX+.25);R.setPixelRatio(PRX)}}
 if(mapMode)UI.drawMapLabels(DEST,PL.position,F.position);
}
// spots

// ===== LIVING SKY: real sun, moon phase, stars, aurora, follows your local time =====
{const TZ=(Intl.DateTimeFormat().resolvedOptions().timeZone)||'';
 const LOC={'America/New_York':[40.7,-74],'America/Detroit':[42.3,-83],'America/Chicago':[41.9,-87.6],'America/Denver':[39.7,-105],'America/Phoenix':[33.4,-112],'America/Los_Angeles':[34.05,-118.2],'America/Anchorage':[61.2,-149.9],'Pacific/Honolulu':[21.3,-157.8],'America/Boise':[43.6,-116.2],'Europe/London':[51.5,-.1],'Asia/Kolkata':[28.6,77.2]};
 const saved=(window.LC&&LC.D.loc)||null;let [LAT,LON]=saved||LOC[TZ]||[39.7,-105];
 const rad=Math.PI/180;
 function sunPos(date){const d=date/864e5-10957.5;const g=(357.529+.98560028*d)*rad;const q=280.459+.98564736*d;const Lm=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad;const e=(23.439-3.6e-7*d)*rad;const RA=Math.atan2(Math.cos(e)*Math.sin(Lm),Math.cos(Lm));const dec=Math.asin(Math.sin(e)*Math.sin(Lm));const GMST=((18.697374558+24.06570982441908*d)%24+24)%24;const H=(GMST*15+LON)*rad-RA;const la=LAT*rad;
  const alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H));const az=Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(H));return{alt,az}}
 let goldC=null;function goldenDate(){const d=new Date();const k=d.toDateString();if(goldC&&goldC[0]===k)return new Date(goldC[1]);const d0=new Date();d0.setHours(0,0,0,0);let t=+d0+17*36e5,prev=sunPos(+d0).alt;for(let m=4;m<=1440;m+=4){const tt=+d0+m*6e4,a=sunPos(tt).alt;if(prev>=2.5*rad&&a<2.5*rad){t=tt;break}prev=a}goldC=[k,t];return new Date(t)}
 function nowDate(){if(window.GLADE_ON&&window.GLADE_W==='golden')return goldenDate();const h=new URLSearchParams(location.search).get('hour');if(h!=null){const d=new Date();d.setHours(Math.floor(+h),Math.round((+h%1)*60),0,0);return d}return new Date()}
 function sunTimes(){const d0=nowDate();d0.setHours(0,0,0,0);let rise=null,set=null,prev=sunPos(+d0).alt;for(let m=5;m<=1440;m+=5){const t=+d0+m*6e4;const a=sunPos(t).alt;if(prev<-.0145&&a>=-.0145&&!rise)rise=new Date(t);if(prev>=-.0145&&a<-.0145)set=new Date(t);prev=a}return{rise,set}}
 const moonAge=()=>(((nowDate()-Date.UTC(2000,0,6,18,14))/864e5)%29.530588+29.530588)%29.530588;
 const phaseName=a=>a<1.85?'new moon':a<5.54?'waxing crescent':a<9.23?'first quarter':a<12.92?'waxing gibbous':a<16.61?'full moon':a<20.3?'waning gibbous':a<23.99?'last quarter':a<27.68?'waning crescent':'new moon';
 // stars
 const sp=[],sc2=[];for(let i=0;i<1600;i++){const u=Math.random()*2-1,th=Math.random()*6.283;const r=Math.sqrt(1-u*u);const y=Math.abs(u);sp.push(Math.cos(th)*r*800,y*800+20,Math.sin(th)*r*800)}
 const stg=new THREE.BufferGeometry();stg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 const stc=document.createElement('canvas');stc.width=stc.height=32;{const x=stc.getContext('2d');const r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,250,230,.8)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32)}
 const STARS=new THREE.Points(stg,new THREE.PointsMaterial({map:new THREE.CanvasTexture(stc),size:5,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,opacity:0}));STARS.renderOrder=-1;S.add(STARS);
 // moon (real phase)
 const mc=document.createElement('canvas');mc.width=mc.height=256;function drawMoon(){const x=mc.getContext('2d');x.clearRect(0,0,256,256);const gl=x.createRadialGradient(128,128,40,128,128,128);gl.addColorStop(0,'rgba(255,248,220,.35)');gl.addColorStop(1,'rgba(255,248,220,0)');x.fillStyle=gl;x.fillRect(0,0,256,256);
  const a=moonAge()/29.53;x.save();x.beginPath();x.arc(128,128,48,0,6.283);x.clip();x.fillStyle='#3a3f66';x.fillRect(0,0,256,256);x.fillStyle='#fff6dc';const k=Math.cos(a*6.283);x.beginPath();if(a<.5){x.arc(128,128,48,-Math.PI/2,Math.PI/2);x.ellipse(128,128,Math.abs(k)*48,48,0,Math.PI/2,-Math.PI/2,k<0)}else{x.arc(128,128,48,Math.PI/2,-Math.PI/2);x.ellipse(128,128,Math.abs(k)*48,48,0,-Math.PI/2,Math.PI/2,k<0)}x.fill();x.fillStyle='rgba(200,190,170,.25)';[[110,112,8],[140,140,6],[124,150,5]].forEach(([u,v,r])=>{x.beginPath();x.arc(u,v,r,0,6.3);x.fill()});x.restore()}
 drawMoon();const MOON=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(mc),fog:false,transparent:true,depthWrite:false}));MOON.scale.setScalar(140);S.add(MOON);
 // aurora curtains to the north
 const auM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{t:{value:0},k:{value:0}},
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;uniform float t;uniform float k;void main(){float w=sin(vU.x*18.+t*.7)*.5+sin(vU.x*7.-t*.4)*.5;float band=smoothstep(0.,.25,vU.y)*smoothstep(1.,.35,vU.y+w*.08);float rays=.6+.4*sin(vU.x*140.+sin(t+vU.x*9.)*3.);vec3 c=mix(vec3(.2,1.,.55),vec3(.85,.35,.9),smoothstep(.45,1.,vU.y));gl_FragColor=vec4(c*band*rays*k,band*k*.9);}'});
 const AU=new THREE.Group();for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(900,200,64,1);const pa=g.attributes.position;for(let j=0;j<pa.count;j++){const x=pa.getX(j);pa.setZ(j,Math.sin(x*.006+i)*60)}const m=new THREE.Mesh(g,auM);m.position.set((i-1)*120,180+i*20,-520-i*40);AU.add(m)}S.add(AU);
 let KP=null;const forced=new URLSearchParams(location.search).get('aurora');
 (async()=>{try{const r=await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');const j=await r.json();KP=+j[j.length-1][1]}catch(e){KP=null}})();
 // sky colours
 const PAL={night:['#0b1030','#1b2350','#2c2f5e','#3a3a66'],blue:['#1f2b6a','#4a4f9a','#9a7fb8','#e8a0a8'],golden:['#4a5ec0','#9aa8e8','#f4b8c8','#ffb070'],day:['#5a6fc8','#a9b8ee','#f6cfe0','#ffcf9e']};
 const mix=(a,b,t)=>{const A=new THREE.Color(a),B=new THREE.Color(b);return '#'+A.lerp(B,t).getHexString()};
 function paint(alt){const d=alt/rad;let p,q,t;if(d<-12){p=q=PAL.night;t=0}else if(d<-4){p=PAL.night;q=PAL.blue;t=(d+12)/8}else if(d<6){p=PAL.blue;q=PAL.golden;t=(d+4)/10}else if(d<20){p=PAL.golden;q=PAL.day;t=(d-6)/14}else{p=q=PAL.day;t=0}
  const cols=p.map((c,i)=>mix(c,q[i],t));const x=SKYC.getContext('2d');const gr=x.createLinearGradient(0,0,0,512);[0,.4,.7,1].forEach((s,i)=>gr.addColorStop(s,cols[i]));x.fillStyle=gr;x.fillRect(0,0,4,512);SKYT.needsUpdate=true;return cols}
 const dayF=a=>Math.max(0,Math.min(1,(a/rad+6)/14));
 let info={};
 function update(){const now=nowDate();const P=sunPos(+now);const cols=paint(P.alt);const df=dayF(P.alt);const asleep=window.WORLD_SLEEPING?1:0;
  const sdir=[Math.sin(P.az)*Math.cos(P.alt),Math.sin(P.alt),-Math.cos(P.az)*Math.cos(P.alt)];
  // light comes from the sun by day, from the moon by night
  if(P.alt>-.05){window.LIGHTDIR=[sdir[0],Math.max(.18,sdir[1]),sdir[2]];sun.color.setHex(P.alt<.2?0xffa86a:0xffd29a);sun.intensity=.4+2.2*df}else{window.LIGHTDIR=[-.3,.7,.5];sun.color.setHex(0x9fb4ff);sun.intensity=.35}
  hemi.intensity=.18+.34*df;hemi.color.setHex(df>.5?0xe8d6ff:0x8a90d0);R.toneMappingExposure=.75+.3*df;
  S.fog.color.set(mix(cols[2],cols[3],.5));
  STARS.material.opacity=Math.max(0,1-df*2.6);MOON.material.opacity=Math.max(0,1-df*1.4);
  lanM.emissiveIntensity=(1.2+2.6*(1-df))*(asleep?.35:1);
  const kp=forced!=null?+forced:KP;AU.userData.k=(kp!=null&&kp>=(LAT>45?4:6)&&df<.3)||(forced!=null)?Math.min(1,.4+((kp||6)-4)*.2)*(1-df):0;
  if(window.GLADE_ON&&window.GLADE_W==='rain'){sun.intensity*=.4;hemi.intensity=Math.max(.32,hemi.intensity*.9);R.toneMappingExposure*=.92;S.fog.color.set('#9ea4ba');STARS.material.opacity=0;MOON.material.opacity=0}
  window.SUNDIR=sdir;const {rise,set}=sunTimes();const f=d=>d?d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'–';
  info={sunrise:f(rise),sunset:f(set),moon:phaseName(moonAge()),alt:P.alt/rad,kp,place:saved?'your town':(TZ||'').split('/').pop().replace(/_/g,' ')};window.SKYINFO=info}
 window.SKYFOLLOW=(p)=>{STARS.position.copy(p);AU.position.set(p.x,0,p.z);const sd=window.SUNDIR||[0,1,0];MOON.position.set(p.x-sd[0]*600+120,p.y+260,p.z-sd[2]*600-200);
  if(window.SUN2){const a=sd[1];SUN2.position.set(p.x+sd[0]*560,p.y+Math.max(-40,sd[1]*560),p.z+sd[2]*560);SUN2.material.opacity=a>-.08?1:0;SUN2.scale.setScalar(a<.3?170:110)}};
 TICKS.push((dt,t)=>{window.AURORA_K=AU.userData.k||0;auM.uniforms.t.value=t;auM.uniforms.k.value+=((AU.userData.k||0)-auM.uniforms.k.value)*Math.min(1,dt*.5)});
 window.SLEEP={set(on){window.WORLD_SLEEPING=on;FLOWER_MAT.color.setScalar(on?.5:1);FLOWER_MAT.emissiveIntensity=on?0:.2;update()}};if(window.LC&&LC.awayDays>=3)SLEEP.set(true);
 update();setInterval(update,30000);window.SKY={update,setLoc(lat,lon){LAT=lat;LON=lon;if(window.LC){LC.D.loc=[lat,lon];LC.save()}update()}};
}

C.updateMatrixWorld(true);const CDOOR=C.localToWorld(new THREE.Vector3(0,0,6.2));const DOORS=[{id:'anydoor',name:'the Anywhere Door',verb:'to open',x:95-95/134*5,z:86-96/134*5,r:6},{id:'balloonride',name:'the balloon',verb:'to ride the balloon or skydive',x:-74,z:92,r:10},{id:'fithill',name:'Fitness Hill',verb:'to train',x:FIT[0],z:FIT[1],r:9},{id:'mindgarden',name:'the Mind Garden',verb:'to sit on the bench',x:MINDG[0],z:MINDG[1]-8,r:6},{id:'friends',name:'Friendship Lane',verb:'to open the mailbox',x:FRIENDS[0],z:FRIENDS[1],r:6},{id:'home',name:'the Lantern Tree',x:0,z:-22,r:6},{id:'cinema',name:'the Mushroom Movie Theatre',x:CDOOR.x,z:CDOOR.z,r:5.5},{id:'library',name:'the Story Library',x:COT_DOOR[1][0],z:COT_DOOR[1][1],r:5.5},{id:'studio',name:'the Strength Studio',x:COT_DOOR[4][0],z:COT_DOOR[4][1],r:5.5},(()=>{HUT.updateMatrixWorld(true);const p=HUT.localToWorld(new THREE.Vector3(0,0,6.5));return{id:'basecamp',name:'Basecamp',x:p.x,z:p.z,r:5.5}})()];DOORS.push({id:'beachsit',name:'Seashell Beach',verb:'to sit on the sand',x:BEACH_SPOT[0],z:BEACH_SPOT[1],r:6});window.DOORS=DOORS;
const SPOTS=[
  {x:-4.5,z:10,r:4,t:'Signpost. Press M (or tap Map) for the whole valley.'},
 {x:-9,z:-24,r:4.5,t:'The swing. A rest-day spot for slow mornings.'},
 {x:0,z:4,r:3.5,t:'Wildflower Brook. Each habit you keep will add a little stream like this one.'},
 {x:-146,z:-10,r:5,t:'A bench by the sea. Sitting and relaxing comes in a later piece.'},
 {x:-165,z:8,r:16,t:'Lighthouse Cove. Work mode will live here: calm, quiet and focused.'},
 {x:190,z:-72,r:8,t:'You reached the summit flag! In the real app, each goal is a climb like this.'},
 {x:112,z:-30,r:7,t:'Summits start here. Follow the lanterns up the hill.'},
 {x:-62,z:-108,r:32,t:'Lily Pond. Ducks, frogs and lily pads.'},
 {x:-30,z:-165,r:34,t:'Wildbloom Meadow: sheep, deer, cows, horses, goats, alpacas and a beehive. Hedgehogs hide in the flowers, and sometimes a white stag appears.'},
 {x:-147,z:-40,r:16,t:'Seashell Beach. Crabs, rock pools and seals. Watch for dolphins, whales and turtles out at sea.'},
 {x:95,z:86,r:15,t:'The Anywhere Door. Walk up to it and press E to go anywhere in the world.'},
 {x:-74,z:92,r:12,t:'Balloon Field. Press E at the balloon for a ride or a skydive.'},
 {x:-121,z:-60,r:10,t:'Sunset Lookout. A cliff bench over the ocean, facing the sunset.'}];
window.DBG=()=>({x:PL.position.x.toFixed(1),y:PL.position.y.toFixed(1),z:PL.position.z.toFixed(1),flying,onGround,fps:(window.FPS||0).toFixed(1),map:mapMode});
step();
window.GAME_READY=true;UI.ready();

}
