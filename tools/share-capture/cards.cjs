// renders OG cards: node cards.cjs  (needs /tmp/cap/still-*.jpg)
const { chromium } = require('playwright'); const fs=require('fs');
const base=(c)=>`<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#F6F1E6;font-family:Inter,system-ui,sans-serif;color:#14202e;position:relative;overflow:hidden}
.bar{position:absolute;left:0;top:0;right:0;height:9px;display:flex}.bar i{flex:1}
.pill{position:absolute;left:34px;top:42px;background:#14202e;color:#FFB259;font:700 14px "DejaVu Sans Mono",monospace;letter-spacing:2px;padding:12px 22px;border-radius:999px;text-transform:uppercase}
h1{position:absolute;left:34px;top:92px;margin:0;font-size:${c.size||88}px;letter-spacing:-3px;font-weight:800;line-height:1;width:545px}
.sub{position:absolute;left:34px;top:${c.subTop||190}px;width:545px;font-size:25px;font-weight:700;color:#0047AB;line-height:1.25}.sub span{color:#5b6672;font-weight:500;font-size:21px}
ul{position:absolute;left:34px;top:${c.ulTop||262}px;width:544px;margin:0;padding:22px 26px;list-style:none;background:#FCFAF4;border:1px solid #DDD3BE;border-radius:22px;font-size:21px;line-height:1.35}
li{margin:11px 0;padding-left:26px;position:relative}li:before{content:"";position:absolute;left:0;top:9px;width:11px;height:11px;border-radius:50%;background:var(--c)}
.foot{position:absolute;left:34px;right:622px;bottom:28px;border-top:1px solid #D8CFBC;padding-top:18px;display:flex;justify-content:space-between;font:600 15px "DejaVu Sans Mono",monospace;color:#0047AB}.foot b{color:#5b6672;font-weight:600;letter-spacing:1px}
.img{position:absolute;left:603px;top:36px;width:567px;height:567px;border-radius:26px;background:url(${c.img}) center/cover;border:1px solid #D8CFBC;box-shadow:0 10px 30px rgba(20,32,46,.18);overflow:hidden}
.chip{position:absolute;left:20px;right:20px;bottom:18px;background:rgba(14,26,52,.92);color:#fff;border-radius:16px;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;font-size:19px;font-weight:700}.chip small{display:block;color:#FFB259;font:700 12px "DejaVu Sans Mono",monospace;letter-spacing:2px;margin-bottom:4px}
.chip em{font-style:normal;background:#0E7C59;border-radius:999px;padding:8px 16px;font:700 15px "DejaVu Sans Mono",monospace;white-space:nowrap;margin-left:14px}
</style><div class=bar><i style=background:#0047AB></i><i style=background:#0E7C59></i><i style=background:#FFB259></i><i style=background:#D92332></i></div>
<div class=pill>${c.pill}</div><h1>${c.title}</h1><div class=sub>${c.sub}</div>
<ul>${c.bul.map((b,i)=>`<li style="--c:${['#0047AB','#D92332','#0E7C59'][i%3]}">${b}</li>`).join('')}</ul>
<div class=foot><span>jalankita-my.vercel.app${c.path||''}</span><b>${c.foot}</b></div>
<div class=img><div class=chip><div><small>${c.chipSmall}</small>${c.chip}</div><em>${c.chipBadge}</em></div></div>`;
const CARDS=[
 {f:'og-card',img:'still-aerial.jpg',pill:'● Klang Valley · 2026 → 2036',title:'Jalan Kita',sub:'Selamat, bukan nasib <span>· Safe, not lucky</span>',bul:['<b>Own lanes</b> for buses &amp; motorbikes','<b>A city</b> around every station','<b>Car parks</b> turned into places for people'],foot:'EXPLORE IN 3D',chipSmall:'MY BUS TODAY: 40 MIN FOR 18 KM',chip:'With its own lane: about 22 min (a projection)',chipBadge:'Projection'},
 {f:'og-play',path:'/play.html',img:'still-viaduct.jpg',pill:'● Play · The congestion game',title:'Fix the<br>traffic jam',size:78,subTop:262,ulTop:330,sub:'Widen it, stack it, or build rail <span>· watch what happens</span>',bul:['<b>Five</b> ways to fix one street','<b>Live 3D</b> Malaysian traffic','<b>Spoiler:</b> a wider road fills up again'],foot:'PLAY IN 3D',chipSmall:'MY RAPIDKL BUS · 18 KM',chip:'Widen the road and see what really happens',chipBadge:'Try it'},
 {f:'og-city',path:'/city3d.html',img:'still-heritage.jpg',pill:'● Kota Kita · a continuous city',title:'Kota Kita',sub:'Walk, fly or ride the MRT <span>· one Malaysian city</span>',bul:['<b>Shophouses</b>, kaki lima and night markets','<b>Morning</b> to golden hour to night and rain','<b>Photo mode</b> to keep your favourite view'],foot:'WALK IT IN 3D',chipSmall:'KOTA KITA BOULEVARD',chip:'A whole street you can walk down',chipBadge:'Explore'},
 {f:'og-street-studio',img:'still-lane.jpg',pill:'● Street Studio · Build your street',title:'Build your<br>Malaysian street',size:70,subTop:262,ulTop:330,sub:'36 m of road, your choices <span>· scored live</span>',bul:['<b>Bus lane</b>, motorbike lane, bike track','<b>Hari Raya</b>, CNY and Deepavali dress-up','<b>Guided tour</b> from the bus stop to the tunnel'],foot:'BUILD IT IN 3D',chipSmall:'STREET SCORE',chip:'Charter grade: dry, shaded and safe',chipBadge:'Try it'},
];
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:630}});
 for(const c of CARDS){ c.img='file:///tmp/cap/'+c.img; fs.writeFileSync('/tmp/work/cards/'+c.f+'.html',base(c)); await p.goto('file:///tmp/work/cards/'+c.f+'.html'); await p.waitForTimeout(300); await p.screenshot({path:'/tmp/work/cards/'+c.f+'.png'}); }
 await b.close();
})();
