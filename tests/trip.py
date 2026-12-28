"""Play both legs with real rendering and synthetic frame timestamps."""
from browser import start, ready, sync_playwright, snapshot

with sync_playwright() as p:
    b=start(p)
    t=b.new_page(viewport={'width':640,'height':400})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.add_init_script("""{
      const raf=window.requestAnimationFrame.bind(window);
      let stamp=performance.now(),previous=-1;
      window.requestAnimationFrame=fn=>raf(ms=>{
        if(previous!==ms){previous=ms;stamp+=250}
        fn(stamp)
      });
    }""")
    ready(t)
    def drive(button,back):
        t.evaluate("""([button,back])=>{
          const path='333232123232322322123232322212123232321222323221';
          document.getElementById(button).click();
          function steer(){
            const r=window.yakline;
            if(r.state!=='run')return;
            if(back && r.row===10 && !r.rested){
              document.getElementById('rest').click();
              if(window.yakline.menu!=='rest') throw Error('No rest dialog');
              document.getElementById('action').click();
            }
            const target=back?3-path[r.row]:path[r.row]-1;
            if(target!==r.lane)document.getElementById(target>r.lane?'right':'left').click();
            requestAnimationFrame(steer);
          }
          steer()
        }""",[button,back])
        t.wait_for_function("yakline.menu!==''",timeout=150000)
        print(t.inner_text('#result'),t.evaluate('yakline.ledger'),flush=True)
        assert t.evaluate("yakline.bells===12 && yakline.state==='won'")
    drive('start',False)
    assert t.evaluate("yakline.menu==='market'")
    assert t.evaluate("[silk,action].every(el=>el.getBoundingClientRect().bottom<=innerHeight-14)")
    snapshot(t,'Market')
    ready(t)
    t.click('#start')
    drive('silk',True)
    assert t.evaluate('yakline.rested')
    assert t.evaluate('yakline.ledger.coins===76 && yakline.ledger.trips===1')
    ready(t)
    assert t.evaluate("yakline.ledger.stage==='out' && yakline.ledger.coins===76")
    assert not errors,errors
    b.close()
