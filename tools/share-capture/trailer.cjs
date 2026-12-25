const { chromium } = require('playwright'); const fs=require('fs');
const FPS=24, DUR=40, N=process.env.N?+process.env.N:FPS*DUR;
const KEYS=[1,2,3,4,5,6,9,10,11,13];  // indices into the city's tour list
(async()=>{
 fs.mkdirSync('/tmp/cap/f',{recursive:true});
 const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p = await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:5199/city3d.html?shot=1&mood=morning');
 await p.waitForFunction('window.CITY&&window.CITY.ready',null,{timeout:180000});
 await p.addStyleTag({content:`.dock,.title,#mini,.jump,.hint,#stick,.photobar,#loading{display:none!important}
 #tl{position:fixed;inset:0;pointer-events:none;font-family:"Albert Sans",system-ui,sans-serif;color:#fff;z-index:50}
 #tl .bar{position:absolute;left:0;top:0;right:0;height:8px;display:flex}#tl .bar i{flex:1}
 #tl .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(5,15,40,.45) 100%)}
 #tl .grad{position:absolute;left:0;right:0;bottom:0;height:340px;background:linear-gradient(to top,rgba(6,20,52,.72),rgba(6,20,52,0))}
 #tl .big{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;background:radial-gradient(ellipse 60% 38% at 50% 50%,rgba(6,22,60,.72),rgba(6,22,60,.35) 70%,rgba(6,22,60,0))}
 #tl .big h1{margin:0;font-size:116px;letter-spacing:-3px;font-weight:800;text-shadow:0 4px 30px rgba(5,20,60,.6)}
 #tl .big p{margin:12px 0 0;font-size:34px;font-weight:600;text-shadow:0 2px 16px rgba(5,20,60,.7)}
 #tl .big p b{color:#FFC47A}
 #tl .low{position:absolute;left:64px;bottom:64px;opacity:0}
 #tl .low small{display:inline-block;background:#FFB259;color:#0b1d3d;font-weight:800;letter-spacing:2px;font-size:20px;padding:6px 14px;border-radius:999px;text-transform:uppercase}
 #tl .low h2{margin:12px 0 0;font-size:56px;line-height:1.05;font-weight:800;text-shadow:0 3px 22px rgba(5,20,60,.7);max-width:900px}
 #tl .end{position:absolute;inset:0;background:rgba(6,22,60,.78);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;text-align:center}
 #tl .end h1{margin:0;font-size:104px;letter-spacing:-3px;font-weight:800}
 #tl .end p{margin:10px 0;font-size:32px;font-weight:600}#tl .end .u{margin-top:26px;font-size:30px;font-weight:700;background:#0E7C59;padding:12px 30px;border-radius:999px}`});
 await p.evaluate(()=>{
  const d=document.createElement('div');d.id='tl';d.innerHTML=`<div class="vig"></div><div class="grad"></div><div class="bar"><i style="background:#0047AB"></i><i style="background:#0E7C59"></i><i style="background:#FFB259"></i><i style="background:#D92332"></i></div>
  <div class="big" id="t0"><h1>Jalan Kita</h1><p><b>Lintas dengan selamat dan tak harapkan nasib</b></p></div>
  <div class="low" id="t1"><small>Goal 1</small><h2>Own lanes for buses and motorbikes</h2></div>
  <div class="low" id="t2"><small>Goal 2</small><h2>A city around every station</h2></div>
  <div class="low" id="t3"><small>Goal 3</small><h2>Car parks turned into places for people</h2></div>
  <div class="low" id="t4"><small>2036</small><h2>Door to door. No car needed.</h2></div>
  <div class="end" id="t5"><h1>Kota Kita</h1><p>A continuous Malaysian city, 2026 → 2036</p><div class="u">Explore it in 3D · kakilima-my.vercel.app</div></div>`;
  document.body.appendChild(d); CITY.setMode('fly');
 });
 // pull the keyframes out of the page copy of TOUR: rebuilt here from main.js constants
 const TOUR=[[[140,100,470],[0,12,260]],[[40,26,340],[0,9,190]],[[6,12.5,230],[0,9,80]],[[34,8,150],[0,9,40]],[[-30,3.2,3],[-190,7,1]],[[-120,3.4,1.5],[-240,6,0]],[[-175,26,-60],[-140,6,-140]],[[-120,34,-170],[-30,40,-250]],[[-60,30,-300],[0,60,-240]],[[10,12,-220],[0,8,-80]],[[70,40,-120],[60,4,40]],[[88,11,104],[66,5,30]],[[130,7,240],[200,5,320]],[[-30,18,280],[-65,2,330]]];
 const sel=KEYS.map(i=>TOUR[i]);
 await p.evaluate(({sel})=>{
  const T=window.CITY.camera.position.constructor; // Vector3
  window.__sel=sel;
 },{sel});
 // alpha envelope helper, evaluated in node
 const env=(t,a,b,f=0.7)=>Math.max(0,Math.min(1,Math.min((t-a)/f,(b-t)/f)));
 const moods=[[0,'morning'],[14,'golden'],[27.5,'night']];
 let mi=0;
 for(let i=0;i<N;i++){
  const t=i/FPS;
  while(mi<moods.length&&t>=moods[mi][0]){ await p.evaluate(m=>CITY.setMood(m),moods[mi][1]); mi++; }
  const u=t/DUR;
  const a={t0:env(t,0.3,4.6,0.9),t1:env(t,5.5,10.5),t2:env(t,14.8,19.8),t3:env(t,21,26.5),t4:env(t,29.5,35),t5:env(t,36,40.5,1.0)};
  a.t5=Math.min(1,Math.max(0,(t-36)/1.0));
  await p.evaluate(({u,a})=>{
   if(!window.__c){const V=CITY.camera.position.constructor;window.__c={V,pos:null,look:null};}
   const {V}=window.__c; const sel=window.__sel;
   const mk=(j)=>{ // catmull
     const pts=sel.map(k=>new V(...k[j])); const n=pts.length;
     return (u)=>{const f=u*(n-1);const i=Math.min(n-2,Math.floor(f));const s=f-i;
       const P=(k)=>pts[Math.max(0,Math.min(n-1,k))];
       const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
       const s2=s*s,s3=s2*s;
       return new V().set(0,0,0).addScaledVector(p0,-0.5*s3+s2-0.5*s).addScaledVector(p1,1.5*s3-2.5*s2+1).addScaledVector(p2,-1.5*s3+2*s2+0.5*s).addScaledVector(p3,0.5*s3-0.5*s2);};
   };
   if(!window.__c.pos){window.__c.pos=mk(0);window.__c.look=mk(1);}
   const pp=window.__c.pos(u),ll=window.__c.look(u);
   const f=ll.clone().sub(pp).normalize();
   CITY.cam.pos.copy(pp);CITY.cam.yaw=Math.atan2(-f.x,-f.z);CITY.cam.pitch=Math.asin(f.y);
   for(const k of Object.keys(a)){document.getElementById(k).style.opacity=a[k];}
   CITY.frame(1/24);
  },{u,a});
  await p.screenshot({path:`/tmp/cap/f/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88});
  if(i%48==0)console.log('frame',i,new Date().toISOString());
 }
 await b.close();
})();
