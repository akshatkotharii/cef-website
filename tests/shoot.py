"""Screenshots for review. Usage: python3 tests/shoot.py ROOT path [path...] ; writes shots/<name>-<d|m>.png"""
import subprocess,time,sys,os
from playwright.sync_api import sync_playwright
root=sys.argv[1];paths=sys.argv[2:];os.makedirs("shots",exist_ok=True)
srv=subprocess.Popen(["python3","serve.py",root,"8860"]);time.sleep(1.2)
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    for n,w in(("d",1280),("m",390)):
        pg=b.new_page(viewport={"width":w,"height":900});pg.on("pageerror",lambda e:errs.append(str(e)))
        for path in paths:
            pg.goto("http://localhost:8860"+path);pg.wait_for_timeout(700)
            H=pg.evaluate("document.body.scrollHeight")
            for y in range(0,H,450):pg.evaluate(f"scrollTo(0,{y})");pg.wait_for_timeout(60)
            pg.wait_for_timeout(1500);pg.evaluate("scrollTo(0,0)");pg.wait_for_timeout(5200)
            name=path.strip("/").replace("/","_") or "home"
            pg.screenshot(path=f"shots/{name}-{n}.png",full_page=True)
    print("errors",errs)
    b.close()
srv.kill()
