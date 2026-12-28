import {Formation} from './formation.js';
import {COURSE} from './course.js';
import {inbound,loads,restore,arrive,barter} from './trade.js';
import {district} from './trail.js';
import * as T from 'three';
import {group,radial,sin,cos,vec,PI,max,min} from './shape.js';
import {Ride} from './rules.js';
import {caravan} from './rider.js';
import {valley,point,road,height,pitch,GAP,LANE,END} from './valley.js';
import {bridge} from './bridge.js';
const $=id=>document.getElementById(id);
async function init(){
 const canvas=$('game'), scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.064,480);
 const probe=document.createElement('canvas').getContext('webgl2'), deb=probe?.getExtension('WEBGL_debug_renderer_info');
 const useAA=!deb||!/swiftshader|llvmpipe|software/i.test(probe.getParameter(deb.UNMASKED_RENDERER_WEBGL));
 probe?.getExtension('WEBGL_lose_context')?.loseContext();
 const gpu=new T.WebGLRenderer({canvas,antialias:useAA,alpha:false,powerPreference:'high-performance'});
 const context=gpu.getContext(),ext=context.getExtension('WEBGL_debug_renderer_info');
 const hardware=ext?context.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2';
 const software=/swiftshader|llvmpipe|software/i.test(hardware);
 let density=1, portrait=false;
 function resize(){
  const w=innerWidth,h=innerHeight;cam.aspect=w/h;portrait=cam.aspect<=1.1;
  density=Math.min(devicePixelRatio,1.75,Math.sqrt((software?515000:2190000)/(w*h)));
  gpu.setPixelRatio(density);gpu.setSize(w,h,false);
 }
 resize();window.addEventListener('resize',resize);
 const soft=radial();
 scene.fog=new T.FogExp2(0xa5a5a8,.0138);
 scene.add(new T.HemisphereLight(0xfff2e2,0xc9b9cd,1.8));
 const sun=new T.DirectionalLight(0xffdb9c,2.6);sun.position.set(6,6,-3);scene.add(sun);
 const fill=new T.DirectionalLight(0xffecd5,1.28);fill.position.set(-5,4,5);scene.add(fill);
 const [yak,...pack]=await caravan(scene,soft);
 const formation=new Formation();
 let followers=[];
 const land=valley(scene);
 const key='yakline.ledger.v1';
 let ledger=restore(null),receipt='',saved=true;
 try{ledger=restore(localStorage.getItem(key))}catch{saved=false}
 function save(next){
  ledger=next;
  try{localStorage.setItem(key,JSON.stringify(next));saved=true}catch{saved=false}
 }
 const routes=new Map();
 let span;
 function selectRoute(){
  const returning=!!loads[ledger.stage];
  game.course=returning?inbound:COURSE;
  if(!routes.has(returning)){
   const root=group(scene);
   routes.set(returning,{root,span:bridge(root,soft,game.course,returning)});
  }
  for(const [id,route] of routes)route.root.visible=id===returning;
  span=routes.get(returning).span;
  sun.color.set(returning?0xffac78:0xffdb9c);
  scene.fog.density=returning?.017:.0138;
 }
 const game=new Ride(),keys=['KeyR','KeyA','KeyD','ArrowLeft','ArrowRight','Enter','Space','KeyP','Escape'];
 let menu='',time=0,started=0,last=0,opening=1,drift=0,bank=0,fall=0,notice=0,moon=false,best=-1,finishTime=0;
 try{best=Number(localStorage.getItem('yakline.high')??-1);moon=localStorage.getItem('yakline.saddle')==='moon'}catch{}
 function setStyle(){
  $('style').classList.toggle('moon',moon);$('look').textContent=moon?'Moon':'Ember';yak.style(moon);pack.forEach((animal,i)=>animal.style(i?moon:!moon));
  try{localStorage.setItem('yakline.saddle',moon?'moon':'ember')}catch{}
 }
 setStyle();selectRoute();
 function hud(){
  $('count').textContent=game.bells;$('numbers').textContent=game.row+' / 48';$('rest').hidden=!game.canRest;
  $('zone').textContent=game.calm?'Calm':district(game.row);
 }
 function show(dialog=''){
  if(dialog==='won'&&ledger.stage==='market')dialog='market';
  const load=loads[ledger.stage],market=ledger.stage==='market';
  const route=load?'Dhunche to Kathmandu':'Kathmandu to Dhunche';
  $('leg').textContent=(load?'02 · '+load.name:market?'Dhunche market':'01 · Rice & copper')+' · '+ledger.coins+' coins';
  $('stops').innerHTML=route.replace(' to ',' <span class="trail"></span> ');
  $('depart').textContent=market?'Trade goods':load?'Ride home':'Begin ride';
  $('silk').hidden=dialog!=='market';
  menu=dialog;document.body.dataset.state=game.state;
  $('home').hidden=!!dialog||game.state!=='ready';$('hud').hidden=game.state!=='run'||!!dialog;
  $('modal').hidden=!dialog;$('record').hidden=best<0;$('record').textContent='Best finish  ·  '+best+' / 12';
  if(!dialog){document.activeElement?.blur();return}
  const copy={
   guide:[route,'How to play','<p>Use <b>← →</b> or <b>A / D</b>. On a touchscreen, tap the left or right half to move one lane.</p><p>Ride over a bell to collect it. Each gap uses <b>one bell</b> for a repair. A gap without a bell ends the ride.</p><p>Cross all 48 rows. Keep <b>12 bells</b> for a perfect finish. Press P or Esc to pause.</p><p>Barter at Dhunche and bring your cargo home. Each leftover bell on either leg adds one coin.</p>','Begin ride'],
   rest:['Above the gorge','A quiet moment','<p>Dawa loosens the straps. The yaks lower their heads to drink as the wind drops.</p><p><b>Calm crossing</b> · The mist clears and the herd moves 20% slower through row 29. Your cargo and bells stay intact.</p>','Cross the gorge'],
   credits:['Himalaya Caravan','Credits','<p>Original game, scenery and rider created for Yakline. Domestic Yak and motion clips by <a href="https://mint.gg/free-3d-models/domestic-yak" target="_blank" rel="noopener">Mint</a> (CC0 1.0).</p><p>Three.js r180 · MIT<br>Cinzel and DM Sans · SIL OFL 1.1<br>Original ridge data from FastNoise Lite.</p>','Close'],
   pause:[route+' · '+(load?.name||'Rice & copper'),'Paused','Row '+game.row+' of 48 &nbsp; · &nbsp; '+game.bells+' bells remaining','Resume'],
   market:['Dhunche · '+ledger.bells+' bells banked','At the market',
    '<p>Dawa unloads the rice and copperware. A trader offers two loads for the ride home.</p><p class="ledger"><b>Silk · 52 coins</b><br>Each repair costs 9 coins in torn cloth.<br><b>Salt · 36 coins</b><br>Sealed sacks survive every repair.</p><p>On the way home, rest at the shrine for a slower crossing.</p>','Carry salt'],
   won:['Kathmandu · Trip '+ledger.trips,'Home again',receipt,'New journey'],
   lost:['Row '+game.row+' of 48','Off the trail','<p>You ran out of bells. Collect a bell to repair a missing section, or steer onto solid ground.</p><p><b>'+game.repairs+' repairs</b> &nbsp; · &nbsp; Best finish '+Math.max(0,best)+' / 12</p>','Retry ride']
  }[dialog];
  $('eyebrow').textContent=copy[0];$('result').textContent=copy[1];$('detail').innerHTML=copy[2]+(saved?'':'<p>Storage unavailable. Progress lasts until reload.</p>');$('action').textContent=copy[3];
  $('back').hidden=dialog==='credits';$('action').focus({preventScroll:true});
 }
 $('silk').onclick=()=>begin('silk');
 function begin(choice){
  if(menu==='market')save(barter(ledger,choice==='silk'?'silk':'salt'));
  else if(ledger.stage==='market'&&menu!=='credits'){show('market');return}
  if(game.state==='pause'){game.state='run';last=performance.now();show();return}
  if(menu==='credits'){show();return}
  if(game.state==='run'||(!menu&&['won','lost'].includes(game.state)))return;
  selectRoute();
  opening=game.state==='ready'?1:0;game.reset();formation.reset();drift=bank=fall=notice=0;span.reset();started=time;
  $('notice').hidden=true;last=performance.now();hud();show()
 }
 function home(){selectRoute();game.state='ready';game.row=game.distance=0;opening=1;span.reset();drift=fall=bank=0;show()}
 function pause(){if(game.state==='run'){game.state='pause';show('pause')}else if(game.state==='pause')begin()}
 $('rest').onclick=()=>{if(game.rest()){hud();show('rest')}};
 $('start').onclick=$('action').onclick=begin;$('pause').onclick=pause;$('back').onclick=home;
 $('guide').onclick=()=>show('guide');$('credits').onclick=()=>show('credits');$('style').onclick=()=>{moon=!moon;setStyle();$('style').blur()};
 for(const [id,dir] of [['left',-1],['right',1]])$(id).onclick=()=>game.steer(dir);
 canvas.onpointerdown=e=>{if(e.isPrimary && e.button===0)game.steer(e.clientX<innerWidth/2?-1:1)};
 addEventListener('keydown',e=>{
  if(!keys.includes(e.code)||e.repeat)return;
  if(['Enter','Space'].includes(e.code)&&e.target.matches('button,a'))return;
  e.preventDefault();
  if(e.code==='KeyR')$('rest').click();
  if(e.code==='Escape'&&game.state==='ready'){show();return}
  if(e.code==='Escape'||e.code==='KeyP')pause();
  if(e.code==='Enter'||e.code==='Space')begin();
  if(['ArrowLeft','KeyA'].includes(e.code))game.steer(-1);
  if(['ArrowRight','KeyD'].includes(e.code))game.steer(1)
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.state==='run')pause()});
 function reached(tile){
  hud();
  if(game.state==='won'||game.state==='lost'){
   finishTime=time;
   if(game.state==='won'){
    const next=arrive(ledger,game),cargo=loads[ledger.stage];
    if(cargo){
     const bonus=ledger.bells+game.bells,earned=next.coins-ledger.coins;
     receipt='<p>'+cargo.name+' sold for '+(earned-bonus)+' coins after '+game.repairs+' repairs.</p>'+
      '<p>Outbound bells +'+ledger.bells+' · Return bells +'+game.bells+'</p>'+
      '<p class="ledger"><b>Earned '+earned+' coins</b> · Purse '+next.coins+'</p>';
    }
    save(next);
    best=Math.max(best,game.bells);try{localStorage.setItem('yakline.high',best)}catch{}}
   show();return
  }
  if(tile==='X')span.repair(game.row,game.lane);
  if(tile!=='.'){
   $('notice').textContent=tile==='B'?'+1  Bell':'−1  •  Gap repaired';notice=time+.59;$('notice').hidden=false
  }
 }
 const stats=[];let collected=0,pausedWidth=-1,pausedHeight=-1;
 // A read-only snapshot allows browser tests to inspect real frames without skipping any draws.
 Object.defineProperty(window,'yakline',{get:()=>({...game,followers:followers.map(p=>({...p})),ledger:{...ledger},menu,best,moon,hardware,pixels:[canvas.width,canvas.height],
   calls:gpu.info.render.calls,triangles:gpu.info.render.triangles,draws:collected,intervals:stats.slice(),clock:time})});
 function render(ms){
  const delta=Math.max(0,(ms-last)/1000);last=ms;
  if(game.state==='pause'&&canvas.width===pausedWidth&&canvas.height===pausedHeight){requestAnimationFrame(render);return}
  pausedWidth=game.state==='pause'?canvas.width:-1;pausedHeight=canvas.height;
  const dt=game.state==='pause'?0:min(.25,delta);time+=dt;
  if(game.state==='run'){
   if(game.distance===0){stats.length=0;collected=0}
   if(delta>0)stats.push(delta*1e3);collected++;
   game.advance(dt,reached);
   $('bar').style.width=game.distance/48*100+'%';
   $('teaching').style.opacity=time-started<2.2?1:0;
   if(time>notice)$('notice').hidden=true
  }
  const won=game.state==='won',lost=game.state==='lost',ready=game.state==='ready';
  if((won||lost)&&!menu&&time-finishTime>(won?1.78:.83))show(game.state);
  const haze=game.calm?.008:game.course===inbound?.017:.0138;
  scene.fog.density+=(haze-scene.fog.density)*(1-Math.exp(-3*dt));
  const dist=game.distance*GAP;
  if(!ready)opening=max(0,opening-dt*1.45);
  const f=opening*opening*(3-2*opening),x=(game.lane-1)*LANE;
  drift+=(x-drift)*(1-Math.exp(-dt*17));bank+=((drift-x)*.164-bank)*(1-Math.exp(-dt*9));
  if(lost)fall=min(1.2,fall+dt*1.51);
  const dir=Math.atan((road(dist+1)-road(dist-1))/2);
  const base=point(dist,drift*(1-f)+f*(portrait?0:.86),.012-6*fall*fall);
  yak.root.position.copy(base);yak.root.rotation.order='YXZ';
  yak.root.rotation.set(-pitch(dist)+fall*.82,PI-dir+(1.94+sin(time*.38)*.064)*f+bank*.58,bank);
  yak.update(dt,time,!ready&&!won&&!lost,game.speed*GAP,bank);
  followers=formation.follow(dist,drift);
  followers.forEach(({d,x},i)=>{
   const animal=pack[i];
   animal.root.visible=!ready && f<.38;
   if(!animal.root.visible)return;
   animal.root.position.copy(point(d,x,.012));
   const yaw=Math.atan((road(d+1)-road(d-1))*.5);
   animal.root.rotation.set(-pitch(d),PI-yaw,0,'YXZ');
   animal.update(dt,time,!won&&!lost,game.speed*GAP,0);
  });
  const vertical=portrait?min(82,58/cam.aspect**.41):64;
  const targetFov=portrait?min(65,46/cam.aspect**.24):min(53,38*max(1,1.45/cam.aspect));
  const fov=vertical+(targetFov-vertical)*f;
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  const trail=point(dist-(portrait?10.7:12.45),drift*.59,(portrait?7.4:7.05)+.065*sin(time*.8));
  const gaze=point(dist+.25,drift*.33,portrait?.80:1.35);
  if(won){trail.y+=1.25*min(1,time-finishTime);gaze.y+=.44}
  const intro=vec(portrait?-.38:-1.02,portrait?1.16:1.32,portrait?max(4.8,2.43/cam.aspect):4.42);
  const look=vec(portrait?0:-.46,portrait?1.38:1.20,0);
  cam.position.copy(trail.lerp(intro,f));cam.lookAt(gaze.lerp(look,f));
  span.update(time,dist,game.row);land(cam,time);
  gpu.render(scene,cam);requestAnimationFrame(render)
 }
 hud();show();requestAnimationFrame(ms=>{last=ms;render(ms);$('loading').hidden=true})
}
init().catch(err=>{console.error(err);$('loadText').textContent='Could not start the ride. Enable WebGL 2 and reload.'});
