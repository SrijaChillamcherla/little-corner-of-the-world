// Credits: every outside source used in My Little Corner of the World.
(function(){
const C=[
 ['Art, characters and world','Everything you see (Wildbloom Hollow, the lantern keeper, Cooper, buildings, trees, flowers, rooms and trip scenes) is made from scratch in code for this site. Nothing is copied, traced or made to imitate any artist or studio.'],
 ['Sounds','Every sound (waves, rain, stream, fire, birds, crickets, wind, chimes) is generated live in your browser. No recordings are used.'],
 ['3D engine','three.js, © three.js authors, MIT License.','https://threejs.org'],
 ['Fonts','Dancing Script © The Dancing Script Project Authors, Patrick Hand © Patrick Wagesreiter, and Nunito (Work mode) © The Nunito Project Authors. All are under the SIL Open Font License 1.1 (licence files are in the fonts folder). Delivered via the Fontsource packages.','https://openfontlicense.org'],
 ['World map','Land and country shapes from Natural Earth (public domain), via the world-atlas package (ISC License).','https://www.naturalearthdata.com'],
 ['Mountain list','Named peaks from Natural Earth (public domain).','https://www.naturalearthdata.com'],
 ['City list','Cities from GeoNames (CC BY 4.0), via the all-the-cities package (MIT License).','https://www.geonames.org'],
 ['US state map','State shapes from the US Census Bureau cartographic boundary files (public domain), via the us-atlas package (ISC License).','https://www.census.gov/geographies/mapping-files.html'],
 ['Map conversion','topojson-client (ISC License), used once to turn the map data into drawings.','https://github.com/topojson/topojson-client'],
 ['Northern lights','The live Kp index comes from NOAA\'s Space Weather Prediction Center (US government, public domain).','https://www.swpc.noaa.gov'],
 ['Sun and moon','Sunrise, sunset and moon phase are calculated in the page with standard astronomy formulas (as published by NOAA).',''],
 ['Places','Real place names, mountain lists (Colorado 14ers, state highpoints) and rough locations are public facts. The whimsical twists are original to Wildbloom.',''],
 ['Inspiration','The look came from Srija\'s own ideas and her mood boards, used only as a general feel. No artist\'s or studio\'s style was copied.','']];
const el=document.createElement('div');el.id='credits';el.className='card';el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,94vw);max-height:86vh;overflow:auto;z-index:80;display:none;padding:16px 22px';
el.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:32px">Credits</h2><div style="font-family:'WB Script',cursive;font-size:24px;color:#4a3d78;margin:4px 0 8px">Created by Srija Chillamcherla 🏮</div><button class="x" id="crX">✕</button></div><div class="small">My Little Corner of the World is made with care, and with credit to everyone whose work it uses.</div>${C.map(c=>`<div class="sec" style="margin-top:10px"><h3 style="font-size:21px;margin:0 0 2px">${c[0]}</h3><div style="font-size:19px">${c[1]}${c[2]?` <a href="${c[2]}" target="_blank" rel="noopener" style="color:#5b4a8b">${c[2].replace(/^https?:\/\//,'')}</a>`:''}</div></div>`).join('')}`;
document.body.appendChild(el);document.getElementById('crX').onclick=()=>el.style.display='none';
window.CREDITS={open(){el.style.display='block'},close(){el.style.display='none'}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&el.style.display==='block')el.style.display='none'});
const h=document.getElementById('help');if(h){const a=document.createElement('div');a.innerHTML='<span style="text-decoration:underline;cursor:pointer">Credits</span>';a.style.marginTop='4px';a.firstChild.onclick=()=>CREDITS.open();h.appendChild(a)}
})();
