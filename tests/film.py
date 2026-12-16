"""Short screen recording of the new pages for review (webm -> mp4)."""
import subprocess,time,os,glob
from playwright.sync_api import sync_playwright
os.makedirs("film",exist_ok=True)
srv=subprocess.Popen(["python3","serve.py","dist","8872"]);time.sleep(1.2)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":1280,"height":760},record_video_dir="film",record_video_size={"width":1280,"height":760})
    pg=ctx.new_page()
    def scroll(to,steps=30,wait=25):
        y0=pg.evaluate("scrollY")
        for i in range(1,steps+1):pg.evaluate(f"scrollTo(0,{y0+(to-y0)*i/steps})");pg.wait_for_timeout(wait)
    pg.goto("http://localhost:8872/research/");pg.wait_for_timeout(800)
    y=pg.evaluate("document.querySelector('#s-problems').offsetTop-80");scroll(y,40);pg.wait_for_timeout(5000)
    scroll(y+700,30);pg.wait_for_timeout(1500)
    pg.goto("http://localhost:8872/research/cool-roofs/");pg.wait_for_timeout(9500)
    for sel in ["#problem","#how","#weeks","#rules","#apply"]:
        y=pg.evaluate(f"document.querySelector('{sel}').offsetTop-90");scroll(y,35);pg.wait_for_timeout(1800)
    pg.goto("http://localhost:8872/research/clean-air/");pg.wait_for_timeout(8500)
    y=pg.evaluate("document.querySelector('#problem').offsetTop-90");scroll(y,35);pg.wait_for_timeout(2500)
    ctx.close();b.close()
srv.kill()
v=sorted(glob.glob("film/*.webm"),key=os.path.getmtime)[-1];print(v)
