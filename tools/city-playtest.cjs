// Automated play-test for city3d.html: run 'npx vite --port 5173' then 'node tools/city-playtest.js' (needs playwright).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await b.newPage({viewport:{width:1200,height:700}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message)});
await p.goto('http://localhost:5173/city3d.html?shot=1');await p.waitForFunction('window.CITY&&window.CITY.ready',{timeout:240000});
await p.evaluate("localStorage.removeItem('kk-city-scores')");
const R=(n,ok,x)=>console.log(ok?'PASS':'FAIL',n,x??'');
// ---- bus: board at one stop, alight at another
await p.evaluate("document.getElementById('b-bus').click()");
let r=await p.evaluate(`(()=>{const d=CITY.drv,o=d.vehicle();const s=d.stops[0];o.position.set(s.x,0.2,s.z);d.v=0;const w=s.waiting;CITY.frame(0.1);return {w,pax:d.pax,left:s.waiting}})()`);
R('bus boards passengers',r.pax>0&&r.left<r.w,JSON.stringify(r));
r=await p.evaluate(`(()=>{const d=CITY.drv,o=d.vehicle();const s=d.stops[3];o.position.set(s.x,0.2,s.z);d.v=0;CITY.frame(0.1);return {fare:d.fare,pax:d.pax}})()`);
R('bus alights and earns fare',r.fare>0,JSON.stringify(r));
const hud=await p.evaluate("document.getElementById('hud').textContent");R('bus hud shows fare',/Fare RM \d+/.test(hud),hud);
// ---- driving moves the vehicle
r=await p.evaluate(`(()=>{const d=CITY.drv,o=d.vehicle();o.position.set(17.3,0.2,100);d.h=Math.PI;d.v=0;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));const z0=o.position.z;for(let i=0;i<20;i++)CITY.frame(0.1);window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));return {dz:z0-o.position.z}})()`);
R('throttle moves bus forward',r.dz>2,JSON.stringify(r));
// ---- courier: reach beacon, then time out, leaderboard saved
await p.evaluate("document.getElementById('b-courier').click()");
r=await p.evaluate(`(()=>{const d=CITY.drv,o=d.vehicle();const t=d.target;o.position.set(t.x,0.2,t.z);CITY.frame(0.1);return {score:d.score,fare:d.fare,t:d.gameT}})()`);
R('courier drop scores',r.score===1&&r.fare>0&&r.t>60,JSON.stringify(r));
r=await p.evaluate(`(()=>{const d=CITY.drv;d.gameT=0.05;CITY.frame(0.2);return {over:d.over,saved:JSON.parse(localStorage.getItem('kk-city-scores')).courier}})()`);
R('time up ends game and saves score',r.over&&r.saved.length===1,JSON.stringify(r));
await p.keyboard.press('KeyR');await p.evaluate("CITY.frame(0.1)");
r=await p.evaluate("({over:CITY.drv.over,t:CITY.drv.gameT})");R('R restarts game',!r.over&&r.t>50,JSON.stringify(r));
// leaving mode stops drive and saves bus fare
await p.evaluate("document.getElementById('b-bus').click();const d=CITY.drv;d.fare=30;document.getElementById('b-fly').click()");
r=await p.evaluate("JSON.parse(localStorage.getItem('kk-city-scores')).bus");R('bus best fare saved on exit',r.length===1&&r[0].v===30,JSON.stringify(r));
R('no page errors',errs.length===0,errs.join(';'));
await b.close()})();
