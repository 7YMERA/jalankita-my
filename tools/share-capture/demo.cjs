const { chromium } = require('playwright'); const fs=require('fs');
const FPS=24, TOT=26, N=FPS*TOT;
const css=`.hint,#stick,#loading{display:none!important} *{transition:none!important}
#cur{position:fixed;z-index:9999;width:26px;height:26px;border-radius:50%;background:rgba(255,178,89,.9);border:3px solid #fff;box-shadow:0 2px 12px rgba(0,0,0,.4);pointer-events:none;transform:translate(-50%,-50%)}
#cur.dn{transform:translate(-50%,-50%) scale(.7)}
#tl{position:fixed;inset:0;pointer-events:none;font-family:"Albert Sans",system-ui,sans-serif;color:#fff;z-index:9990}
#tl .bar{position:absolute;left:0;top:0;right:0;height:8px;display:flex;z-index:2}#tl .bar i{flex:1}
#tl .tip{position:absolute;left:50%;top:26px;transform:translateX(-50%);background:rgba(6,22,60,.88);padding:10px 24px;border-radius:999px;font-size:26px;font-weight:700;opacity:0;white-space:nowrap}
#tl .end{position:absolute;inset:0;background:rgba(6,22,60,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0}
#tl .end h1{margin:0;font-size:84px;letter-spacing:-2px;font-weight:800}#tl .end p{margin:10px 40px;font-size:30px;font-weight:600}#tl .end .u{margin-top:22px;font-size:26px;font-weight:700;background:#0E7C59;padding:10px 28px;border-radius:999px}`;
// steps: [time, selector or null, tip text]
const STEPS=[[1.6,'#story-open','Open Story mode'],[3.4,'#sm-make-open','Make your own story'],[5.0,'.mk-who button[data-id="faiz"]','1. Pick a commuter'],[6.6,'#mk-none','2. Choose which ideas are on'],[7.8,'.mk-idea[data-k="lane"]',''],[8.9,'.mk-idea[data-k="island"]',''],[10.4,'#mk-go','Play my story']];
const SKIPS=[16.0,19.5]; const PLAY0=10.6, SCALE=1.5;
(async()=>{
 fs.mkdirSync('/tmp/cap/d',{recursive:true});
 const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p = await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:5200/city3d.html?shot=1&mood=golden');
 await p.waitForFunction('window.CITY&&window.CITY.ready&&CITY.story',null,{timeout:240000});
 await p.addStyleTag({content:css});
 await p.evaluate(()=>{const d=document.createElement('div');d.id='tl';d.innerHTML=`<div class="bar"><i style="background:#0047AB"></i><i style="background:#0E7C59"></i><i style="background:#FFB259"></i><i style="background:#D92332"></i></div><div class="tip" id="tip"></div><div class="end" id="en"><h1>Make your own story</h1><p>Pick a commuter. Switch ideas on and off. See the difference.</p><div class="u">Kota Kita · jalankita-my.vercel.app</div></div>`;document.body.appendChild(d);const c=document.createElement('div');c.id='cur';c.style.left='900px';c.style.top='600px';document.body.appendChild(c);
  CITY.setMode('fly');const V=CITY.camera.position.constructor;const pp=new V(22,5,270),f=new V(0,9,120).sub(pp).normalize();CITY.cam.pos.copy(pp);CITY.cam.yaw=Math.atan2(-f.x,-f.z);CITY.cam.pitch=Math.asin(f.y);for(let i=0;i<20;i++)CITY.frame(1/24);});
 let cur=[900,600], si=0, tip='', tipT=-9, skipI=0, playing=false;
 const ctr=async(sel)=>p.evaluate((s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},sel);
 for(let i=0;i<N;i++){
  const t=i/FPS; let down=false;
  // cursor motion toward next step target (arrive 0.6 s before click)
  if(si<STEPS.length){ const [ts,sel,text]=STEPS[si]; const tg=await ctr(sel);
   if(tg){ const k=Math.max(0,Math.min(1,1-(ts-0.15-t)/0.9)); const e=k*k*(3-2*k); const from=STEPS[si-1]?STEPS[si-1]._at||cur:cur; if(!STEPS[si]._from)STEPS[si]._from=cur.slice(); const f0=STEPS[si]._from; const pos=[f0[0]+(tg[0]-f0[0])*e,f0[1]+(tg[1]-f0[1])*e];
    await p.evaluate(({pos})=>{const c=document.getElementById('cur');c.style.left=pos[0]+'px';c.style.top=pos[1]+'px';},{pos});
    if(t>=ts-0.15&&t<ts){down=true;}
    if(t>=ts){ await p.evaluate((s)=>{document.querySelector(s).click();},sel); cur=tg; STEPS[si]._at=tg; if(text){tip=text;tipT=t;} si++; if(si===STEPS.length)playing=true; }
   } else if(t>=ts){ si++; } }
  if(playing){ if(skipI<SKIPS.length&&t>=SKIPS[skipI]){ await p.evaluate(()=>{const S=CITY.story.state;const b=S.story.beats[S.i];S.t=b.dur+4.45;}); skipI++; } }
  const tipO=Math.max(0,Math.min(1,Math.min((t-tipT)/0.2,(tipT+1.7-t)/0.3)));
  const en=Math.max(0,Math.min(1,(t-24.2)/0.7));
  await p.evaluate(({down,tip,tipO,en,playing})=>{document.getElementById('cur').classList.toggle('dn',down);const T=document.getElementById('tip');T.textContent=tip;T.style.opacity=tipO;document.getElementById('en').style.opacity=en;if(playing)document.getElementById('cur').style.display='none';CITY.frame(playing?1.5/24:1/24);},{down,tip,tipO,en,playing});
  await p.screenshot({path:`/tmp/cap/d/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88});
  if(i%48==0)console.log('frame',i,N);
 }
 await b.close();
})();
