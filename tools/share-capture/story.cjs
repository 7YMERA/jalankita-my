const { chromium } = require('playwright'); const fs=require('fs');
const FPS=24; const CLIPS=[['aina',1,2.5],['hassan',1,2.5],['aina',0,1.5],['hassan',0,1.5]]; const CL=7.5, OUT=3;
const N=process.env.END?+process.env.END:Math.round((CLIPS.length*CL+OUT)*FPS);
(async()=>{
 fs.mkdirSync('/tmp/cap/s',{recursive:true}); const START=+(process.env.START||0);
 const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p = await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:5200/city3d.html?shot=1&mood=morning');
 await p.waitForFunction('window.CITY&&window.CITY.ready&&CITY.story',null,{timeout:180000});
 await p.evaluate(async()=>{const m=await import('/src/city3d/stories.js');for(const st of m.STORIES)for(const b of st.beats)if(b.scene==='island')b.cam={off:[[9,3.0,-7],[10,2.4,-2]]};});
 await p.addStyleTag({content:`#mini,.title,.dock,.jump,.hint,#stick,.photobar,#loading,#sm-prev,#sm-play,#sm-next,#sm-exit{display:none!important}
 #tl{position:fixed;inset:0;pointer-events:none;font-family:"Albert Sans",system-ui,sans-serif;color:#fff;z-index:99}
 #tl .bar{position:absolute;left:0;top:0;right:0;height:8px;display:flex}#tl .bar i{flex:1}
 #tl .fade{position:absolute;inset:0;background:#0b1d3d;opacity:0}
 #tl .card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;background:radial-gradient(ellipse 70% 45% at 50% 50%,rgba(6,22,60,.8),rgba(6,22,60,.4) 75%,rgba(6,22,60,0))}
 #tl .card h1{margin:0;font-size:84px;letter-spacing:-2px;font-weight:800;text-shadow:0 4px 30px rgba(5,20,60,.6)}
 #tl .card p{margin:12px 40px 0;font-size:32px;font-weight:600;max-width:900px}#tl .card p b{color:#FFC47A}
 #tl .card .u{margin-top:24px;font-size:28px;font-weight:700;background:#0E7C59;padding:10px 28px;border-radius:999px}
 #tl .end{background:rgba(6,22,60,.82)}`});
 await p.evaluate(()=>{const d=document.createElement('div');d.id='tl';d.innerHTML=`<div class="bar"><i style="background:#0047AB"></i><i style="background:#0E7C59"></i><i style="background:#FFB259"></i><i style="background:#D92332"></i></div>
 <div class="card" id="c0"><h1>Same street. Two futures.</h1><p>Follow <b>Aina</b>, 9, and <b>Pak Hassan</b>.<br>Today, then with KakiLima ideas.</p></div>
 <div class="card end" id="c1"><h1>Jalan Kita</h1><p><b>Lintas dengan selamat dan tak harapkan nasib</b></p><div class="u">Follow them in Kota Kita · kakilima-my.vercel.app</div></div>
 <div class="fade" id="fd"></div>`;document.body.appendChild(d);});
 const ramp=(t,a,b,f=0.6)=>Math.max(0,Math.min(1,Math.min((t-a)/f,(b-t)/f)));
 let cur=-1;
 for(let i=START;i<N;i++){
  const t=i/FPS; const ci=Math.min(CLIPS.length-1,Math.floor(t/CL)); const lt=t-ci*CL;
  if(ci!==cur){ cur=ci; const [id,bi,t0]=CLIPS[ci];
   await p.evaluate(async({id,bi,t0,lt})=>{const S=CITY.story;const st=S.state;const dur=(await S.seek(id,bi,0,'before'),st.story.beats[bi].dur);const tt=t0+lt;const fl=tt/dur>=0.5;if(fl)await S.seek(id,bi,tt/dur,'after');CITY.setMood('morning',true);st.auto=true;st.manual=false;st.flipped=fl;st.t=tt;},{id,bi,t0,lt}); }
  const fd=Math.max(1-Math.min(lt/0.3,1),(ci<CLIPS.length-1)?Math.max(0,(lt-(CL-0.3))/0.3):0);
  const c0=ci===0?ramp(t,0.2,3.2,0.6):0, c1=t>CLIPS.length*CL-0.2?Math.min(1,(t-(CLIPS.length*CL-0.2))/0.8):0;
  await p.evaluate(({fd,c0,c1})=>{document.getElementById('fd').style.opacity=fd;document.getElementById('c0').style.opacity=c0;document.getElementById('c1').style.opacity=c1;CITY.frame(1/24);},{fd:ci===0&&lt<0.3?0:fd,c0,c1});
  await p.screenshot({path:`/tmp/cap/s/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88});
  if(i%48==0)console.log('frame',i,N);
 }
 await b.close();
})();
