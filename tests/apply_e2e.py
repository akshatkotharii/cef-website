import subprocess,time,json,os
from playwright.sync_api import sync_playwright
S=os.path.dirname(os.path.abspath(__file__));LOG=S+"/post.log"
try:os.remove(LOG)
except:pass
srv=subprocess.Popen(["python3","serve.py","dist-test","8843"],env=dict(os.environ,POSTLOG=LOG));time.sleep(1.2)
R=[]
def ok(c,m):R.append(c);print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1280,375):
        ctx=b.new_context(viewport={"width":w,"height":850});pg=ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto("http://localhost:8843/research/cool-roofs/");pg.wait_for_timeout(800)
        ok(pg.locator(".parts li").count()==3,f"{w} parts listed")
        pg.locator("[data-apply]").first.click();pg.wait_for_timeout(500)
        ok(pg.is_visible("#adlg"),f"{w} dialog opens")
        ok(pg.locator("#f-apply input[name=part]").count()==3,f"{w} part options in form")
        ok(not pg.is_visible('[data-f="mates"]'),f"{w} teammates hidden until team chosen")
        pg.click('#f-apply label.chip:has(input[value=team])');pg.wait_for_timeout(200)
        ok(pg.is_visible('[data-f="mates"]') and not pg.is_visible('[data-f="match"]'),f"{w} team fields appear")
        pg.click("#f-apply .fsubmit");pg.wait_for_timeout(300)
        ok(pg.locator("#f-apply .fld.bad").count()>=4,f"{w} errors shown")
        pg.click('#f-apply label.chip:has(input[value="1B"])')
        pg.fill("#apply-name","Ravi Kumar");pg.fill("#apply-email","ravi@x.in");pg.fill("#apply-background","B.Tech 2")
        pg.fill("#apply-mates","Riya, riya@x.in");pg.fill("#apply-skills","Python");pg.fill("#apply-why","Heat matters to me")
        pg.check("#apply-commit");pg.wait_for_timeout(2600);pg.click("#f-apply .fsubmit");pg.wait_for_timeout(900)
        ok(pg.is_visible("#adlg .jdone"),f"{w} success in dialog")
        last=json.loads(open(LOG).read().strip().split("\n")[-1])
        ok(last["kind"]=="apply" and last["project"].startswith("Cool roofs") and last["part"]=="1B" and last["team"]=="team" and "match" not in last,f"{w} payload {list(last)[:6]}")
        pg.click("#adlg [data-close]");pg.wait_for_timeout(500)
        ok(pg.locator("[data-apply]").first.is_disabled(),f"{w} button shows applied")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),f"{w} no sideways scroll")
        ok(not errs,f"{w} no JS errors {errs[:1]}")
        ctx.close()
    b.close()
srv.kill();print(sum(R),"/",len(R))
