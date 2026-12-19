const { chromium } = require('playwright'); const fs=require('fs');
const FPS=24, TOT=28, N=process.env.END?+process.env.END:FPS*TOT, START=+(process.env.START||0);
// segments: [t0,t1,title,tag,mood,weekend,posA,lookA,posB,lookB]
const SEG=[
 [0,8,'Car-free Sunday','Weekend','morning',true,[16,3.6,285],[4,4,200],[16,3.2,70],[4,4,-10]],
 [8,14,'Friday prayer at the masjid','Golden hour','golden',false,[-92,3.6,-16],[-66,2.4,-38],[-50,3.0,-22],[-66,2.4,-38]],
 [14,19.5,"School's out",'Golden hour','golden',false,[-322,3.4,-198],[-306.5,1.8,-226],[-292,2.8,-205],[-306.5,1.8,-226]],
 [19.5,25,'Rain, and everyone has an umbrella','Rain','rain',false,[-258,1.8,-177],[-200,1.9,-173],[-196,1.8,-177],[-140,1.9,-173]],
];
(async()=>{
 fs.mkdirSync('/tmp/cap/r',{recursive:true});
 const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p = await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:5201/city3d.html?shot=1&mood=morning');
 await p.waitForFunction('window.CITY&&window.CITY.ready',null,{timeout:240000});
 await p.addStyleTag({content:`.dock,.title,#mini,.jump,.hint,#stick,.photobar,#loading{display:none!important}
 #tl{position:fixed;inset:0;pointer-events:none;font-family:"Albert Sans",system-ui,sans-serif;color:#fff;z-index:99}
 #tl .bar{position:absolute;left:0;top:0;right:0;height:8px;display:flex}#tl .bar i{flex:1}
 #tl .grad{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(to top,rgba(6,20,52,.72),rgba(6,20,52,0))}
 #tl .low{position:absolute;left:64px;bottom:60px;opacity:0}
 #tl .low small{display:inline-block;background:#FFB259;color:#0b1d3d;font-weight:800;letter-spacing:2px;font-size:20px;padding:6px 14px;border-radius:999px;text-transform:uppercase}
 #tl .low h2{margin:12px 0 0;font-size:58px;line-height:1.05;font-weight:800;text-shadow:0 3px 22px rgba(5,20,60,.7);max-width:1000px}
 #tl .fade{position:absolute;inset:0;background:#0b1d3d;opacity:0}
 #tl .end{position:absolute;inset:0;background:rgba(6,22,60,.8);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0}
 #tl .end h1{margin:0;font-size:100px;letter-spacing:-3px;font-weight:800}#tl .end p{margin:10px 0;font-size:32px;font-weight:600}
 #tl .end .u{margin-top:24px;font-size:28px;font-weight:700;background:#0E7C59;padding:12px 30px;border-radius:999px}`});
 await p.evaluate((SEG)=>{const d=document.createElement('div');d.id='tl';d.innerHTML=`<div class="grad"></div><div class="bar"><i style="background:#0047AB"></i><i style="background:#0E7C59"></i><i style="background:#FFB259"></i><i style="background:#D92332"></i></div>
 <div class="low" id="lo"><small id="lt"></small><h2 id="lh"></h2></div>
 <div class="end" id="en"><h1>Kota Kita</h1><p>Weekends, festivals and rain: a city made for people</p><div class="u">Explore it in 3D · jalankita-my.vercel.app</div></div><div class="fade" id="fd"></div>`;document.body.appendChild(d);CITY.setMode('fly');},SEG);
 const ease=u=>u*u*(3-2*u);
 let seg=-1, wk=false;
 for(let i=START;i<N;i++){
  const t=i/FPS; let si=SEG.findIndex(s=>t>=s[0]&&t<s[1]); const ended=si<0;
  if(!ended&&si!==seg){ seg=si; const s=SEG[si];
   if(s[5]!==wk){await p.evaluate(()=>document.getElementById('b-weekend').click());wk=s[5];}
   await p.evaluate(({m,h,tg})=>{CITY.setMood(m,true);document.getElementById('lh').textContent=h;document.getElementById('lt').textContent=tg;},{m:s[4],h:s[2],tg:s[3]});
   await p.evaluate(()=>{for(let k=0;k<20;k++)CITY.frame(1/24);}); }
  let u=0,pos=[0,0,0],look=[0,0,0],lo=0,fd=0,en=0;
  if(!ended){ const s=SEG[si]; u=(t-s[0])/(s[1]-s[0]); const e=ease(u); pos=s[6].map((v,k)=>v+(s[8][k]-v)*e); look=s[7].map((v,k)=>v+(s[9][k]-v)*e);
   lo=Math.max(0,Math.min(1,Math.min((t-s[0]-0.3)/0.5,(s[1]-t-0.2)/0.5))); fd=Math.max(1-(t-s[0])/0.3,((t-(s[1]-0.3))/0.3),0); if(si===SEG.length-1) fd=Math.max(1-(t-s[0])/0.3,0);}
  else { en=Math.min(1,(t-25)/0.8); const s=SEG[SEG.length-1]; pos=s[8];look=s[9]; }
  await p.evaluate(({pos,look,lo,fd,en})=>{const V=CITY.camera.position.constructor;const pp=new V(...pos),f=new V(...look).sub(pp).normalize();CITY.cam.pos.copy(pp);CITY.cam.yaw=Math.atan2(-f.x,-f.z);CITY.cam.pitch=Math.asin(f.y);
   document.getElementById('lo').style.opacity=lo;document.getElementById('fd').style.opacity=Math.min(1,Math.max(0,fd));document.getElementById('en').style.opacity=en;CITY.frame(1/24);},{pos,look,lo,fd,en});
  await p.screenshot({path:`/tmp/cap/r/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88});
  if(i%48==0)console.log('frame',i,N);
 }
 await b.close();
})();
