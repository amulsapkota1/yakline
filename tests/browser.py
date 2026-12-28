"""Rendered Chromium regression. Run from project root with Python and Playwright."""
import json, os, statistics as st, sys, time, math
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(os.environ.get('CAPTURES','captures'))
folder.mkdir(exist_ok=True, parents=True)
game=Path('dist/index.html').resolve()
def start(p):
 return p.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'] if os.getenv('SOFTWARE') else [])
def ready(t):
 t.goto(game.as_uri());t.wait_for_function('!!window.yakline && document.querySelector("#loading").hidden')
 t.wait_for_function('yakline.clock > 0.5')
def snapshot(t,name):
 t.screenshot(path=folder/(name+'.jpg'),type='jpeg',quality=92)
def smoke(t):
 ready(t);snapshot(t,'Portrait')
 t.tap('#style');assert t.evaluate("yakline.moon")
 t.tap('#guide');assert t.inner_text('#result')=='How to play'
 t.tap('#action');t.touchscreen.tap(43,435)
 t.wait_for_function('yakline.row >= 1')
 t.tap('#pause');assert t.evaluate("yakline.state==='pause'")
 d=t.evaluate('yakline.distance');t.wait_for_timeout(400);assert d==t.evaluate('yakline.distance')
 t.set_viewport_size({'width':844,'height':390})
 t.wait_for_function('game.width>game.height');snapshot(t,'Paused')
 t.keyboard.press('p');t.wait_for_function('yakline.menu==="lost"')
 assert t.evaluate("yakline.row===4 && yakline.lane===0");snapshot(t,'Missed')
 print('PASS touch steering, saddle, how-to, portrait, rotated layout, pause, resume, row 4 loss',flush=True)
 t.set_viewport_size({'width':390,'height':844})
 t.tap('#action');t.tap('#right');t.wait_for_function('yakline.row>=3')
 assert t.evaluate('yakline.bells===1')
 snapshot(t,'Mobile-ride')
 t.wait_for_function('yakline.row>=6')
 assert t.evaluate('yakline.repairs===1 && yakline.bells===0')
 t.wait_for_function('yakline.menu==="lost"')
 assert t.evaluate("yakline.row===7"), t.evaluate("yakline.row")
 t.click('#back');t.click('#credits');assert t.inner_text('#result')=='Credits'
 t.click('#action')
 ready(t);assert t.evaluate("yakline.moon")
 t.keyboard.press("Space");t.keyboard.press("a");t.keyboard.press("d")
 t.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}""")
 assert t.evaluate("yakline.state==='pause' && yakline.lane===1")
 print('PASS restart, right button, row 3 pickup, row 6 repair, row 7 loss, credits, persisted saddle, A/D, simulated hidden event',flush=True)
def ride(t,mode):
 ready(t)
 if mode=='capture':snapshot(t,'Departure')
 # The game renders every frame in real time. Replay uses real DOM input handlers.
 t.evaluate("""mode=>{
 const path=(mode==='ordinary'?'222':'333')+'232123232322322123232322212123232321222323221'
 window.checkpoints=[];
 function drive(){
   const r=window.yakline;
   if(r.state!=='run')return;
   if(!window.checkpoints[r.row])window.checkpoints[r.row]=[r.row,r.bells,r.repairs,r.calls,r.triangles];
   const target=+path[r.row]-1;
   if(r.lane!==target){
    if(mode==='ordinary')document.querySelector(target>r.lane?'#right':'#left').click();
    else window.dispatchEvent(new KeyboardEvent('keydown',{code:r.lane<target?'ArrowRight':'ArrowLeft'}))
   }
   requestAnimationFrame(drive)
 }
 document.querySelector('#start').click();drive()
 }""",mode)
 if mode=='capture':
  for row,name in [(6,'Approach'),(19,'Gorge'),(33,'Pines'),(43,'Village')]:
   t.wait_for_function(f'yakline.row>={row} || yakline.state==="lost"',timeout=80000)
   snapshot(t,name);print(name,t.evaluate('yakline.row'),flush=True)
 t.wait_for_function('yakline.menu==="market" || yakline.menu==="lost"',timeout=180000)
 y=t.evaluate('yakline');times=y.pop('intervals')
 y.update(mode=mode,elapsed=round(sum(times)/1000,2),meanFPS=round(len(times)*1000/sum(times),2),medianFPS=round(1000/st.median(times),2),p95ms=round(sorted(times)[math.ceil(.95*len(times))-1],2),worstMS=round(max(times),2),bytes=game.stat().st_size,viewport=t.viewport_size)
 print(json.dumps(y),flush=True)
 assert y['state']=='won' and y['row']==48 and y['bells']==(11 if mode=='ordinary' else 12) and y['repairs']==0
 assert t.inner_text('#result')=="At the market"
 if mode=='capture':snapshot(t,'Dhunche')
 (folder/(mode+'.json')).write_text(json.dumps(dict(summary=y,frame_intervals_ms=times,rows=t.evaluate('checkpoints')),indent=2))
 if mode=='capture':
  ready(t);assert t.evaluate('yakline.best===12')
  print('PASS persisted high score',flush=True)
if __name__=='__main__':
 with sync_playwright() as p:
  b=start(p);print(b.version,flush=True)
  for mode in sys.argv[1:] or ['smoke','capture','ordinary','perfect']:
   touch=mode=='smoke';errors=[];remote=[];t=b.new_page(viewport={'width':390,'height':844} if touch else {'width':1440,'height':900},has_touch=touch)
   t.on('pageerror',lambda e:errors.append(str(e)))
   t.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
   t.on('requestfailed',lambda e:errors.append(e.url[:90]))
   t.on('request',lambda e:remote.append(e.url[:90]) if e.url.startswith('http') else None)
   if touch:smoke(t)
   else:ride(t,mode)
   print('Errors',errors,'External requests',remote,flush=True)
   assert not errors and not remote;t.close()
  b.close()
