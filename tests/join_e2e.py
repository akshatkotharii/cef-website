"""Join page in a real browser: every path, prefill links, validation, failure fallback, keyboard, success."""
import subprocess,time,json,os
from playwright.sync_api import sync_playwright
S=os.path.dirname(os.path.abspath(__file__));LOG=S+"/post.log";FLAG=S+"/fail.flag"
for f in(LOG,FLAG):
    try:os.remove(f)
    except:pass
srv=subprocess.Popen(["python3","serve.py",os.environ.get("ROOT","dist"),"8845"],env=dict(os.environ,POSTLOG=LOG,FAILFLAG=FLAG));time.sleep(1.2)
B="http://localhost:8845";R=[]
def ok(c,m):R.append(c);print(("PASS " if c else "FAIL ")+m)
def last():return json.loads(open(LOG).read().strip().split("\n")[-1])
def chip(pg,form,name,val):pg.click(f'#f-{form} label.chip:has(input[name={name}][value="{val}"])')
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1280,375):
        ctx=b.new_context(viewport={"width":w,"height":860});pg=ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
        # deep links
        pg.goto(B+"/join/?path=mentor&help=problem");pg.wait_for_timeout(500)
        ok(pg.get_attribute("#p-mentor","aria-checked")=="true" and pg.is_visible('[data-panel=mentor]') and pg.is_checked('#f-mentor input[name=help][value=problem]'),f"{w} deep link opens mentor with help prefilled")
        pg.goto(B+"/join/?as=industry");pg.wait_for_timeout(400)
        ok(pg.is_visible('[data-panel=partner]'),f"{w} old ?as=industry link lands on partner")
        # switching + URL
        pg.goto(B+"/join/");pg.wait_for_timeout(400)
        ok(pg.is_visible('[data-panel=community]') and not pg.is_visible('[data-panel=support]'),f"{w} default community")
        pg.click("#p-support");pg.wait_for_timeout(500)
        ok(pg.is_visible('[data-panel=support]') and "path=support" in pg.url,f"{w} switch to support updates URL")
        pg.focus("#p-support");pg.keyboard.press("ArrowLeft");pg.wait_for_timeout(300)
        ok(pg.get_attribute("#p-partner","aria-checked")=="true",f"{w} arrow keys move between paths")
        # community: invalid then server failure then success
        pg.click("#p-community");pg.wait_for_timeout(300)
        n0=len(open(LOG).read().splitlines()) if os.path.exists(LOG) else 0
        pg.click("#f-community .fsubmit");pg.wait_for_timeout(300)
        ok(pg.locator("#f-community .fld.bad").count()==3 and (len(open(LOG).read().splitlines()) if os.path.exists(LOG) else 0)==n0,f"{w} community: 3 errors, nothing sent")
        chip(pg,"community","roles","professional");pg.fill("#community-name","Asha Rao");pg.fill("#community-email","asha@example.com")
        ok("What do you work on?" in pg.inner_text('[data-f=about] label'),f"{w} note prompt adapts to role")
        pg.wait_for_timeout(2600);open(FLAG,"w").close();pg.click("#f-community .fsubmit");pg.wait_for_timeout(700)
        ok(pg.is_visible("#f-community .fsend") and "mailto:" in pg.inner_html("#f-community .fsend"),f"{w} server down: retry message + email fallback")
        os.remove(FLAG);pg.click("#f-community .fsubmit");pg.wait_for_timeout(900)
        ok(pg.is_visible('[data-panel=community] .jdone') and "Asha" in pg.inner_text('[data-panel=community] .jdone-t'),f"{w} community success")
        L=last();ok(L["kind"]=="community" and L["roles"]==["professional"] and L["email"]=="asha@example.com","payload community")
        # mentor
        pg.click("#p-mentor");pg.wait_for_timeout(300)
        pg.fill("#mentor-name","Dr Meera Iyer");pg.fill("#mentor-email","meera@iit.ac.in");pg.fill("#mentor-role","Professor, IIT Delhi")
        chip(pg,"mentor","areas","solar");chip(pg,"mentor","help","mentor");chip(pg,"mentor","time","weekly")
        pg.fill("#mentor-link","notalink");pg.click("#f-mentor .fsubmit");pg.wait_for_timeout(300)
        ok(pg.is_visible('#f-mentor [data-f=link] .ferr'),f"{w} mentor: bad link flagged")
        pg.fill("#mentor-link","https://linkedin.com/in/meera");pg.wait_for_timeout(2600);pg.click("#f-mentor .fsubmit");pg.wait_for_timeout(900)
        L=last();ok(pg.is_visible('[data-panel=mentor] .jdone') and L["kind"]=="mentor" and L["areas"]==["solar"] and L["time"]=="weekly",f"{w} mentor success + payload")
        # partner with fold-out
        pg.click("#p-partner");pg.wait_for_timeout(300)
        pg.fill("#partner-org","SunGrid Pvt Ltd");chip(pg,"partner","orgtype","company");pg.fill("#partner-name","Raj Mehta");pg.fill("#partner-role","CTO");pg.fill("#partner-email","raj@sungrid.in")
        chip(pg,"partner","ways","problem")
        ok("Describe the problem" in pg.inner_text('#f-partner [data-f=details] label'),f"{w} partner prompt adapts")
        pg.fill("#partner-details","Predict inverter failures from SCADA data.")
        pg.click("#f-partner details.more summary");chip(pg,"partner","confidential","nda")
        pg.wait_for_timeout(2600);pg.click("#f-partner .fsubmit");pg.wait_for_timeout(900)
        L=last();ok(pg.is_visible('[data-panel=partner] .jdone') and L["kind"]=="partner" and L["ways"]==["problem"] and L["confidential"]=="nda",f"{w} partner success + payload")
        # support: org name appears only for organisations
        pg.click("#p-support");pg.wait_for_timeout(300)
        ok(not pg.is_visible('#f-support [data-f=org]'),f"{w} support: org hidden for individuals")
        chip(pg,"support","as","organisation");pg.wait_for_timeout(150)
        ok(pg.is_visible('#f-support [data-f=org]'),f"{w} support: org shown for organisations")
        pg.fill("#support-name","Neha Gupta");pg.fill("#support-email","neha@fund.org");pg.fill("#support-org","Green Fund");chip(pg,"support","give","events")
        pg.wait_for_timeout(2600);pg.click("#f-support .fsubmit");pg.wait_for_timeout(900)
        L=last();ok(pg.is_visible('[data-panel=support] .jdone') and L["kind"]=="support" and L["org"]=="Green Fund",f"{w} support success + payload")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),f"{w} no sideways scroll")
        # in-site link keeps query
        pg.goto(B+"/community/");pg.wait_for_timeout(600);pg.click('.wcard[href*="path=mentor"]');pg.wait_for_timeout(1200)
        ok("/join/" in pg.url and pg.is_visible('[data-panel=mentor]'),f"{w} home/community card opens the right path ({pg.url})")
        pg.goto(B+"/");pg.wait_for_timeout(500)
        ok(pg.eval_on_selector_all('a[href*="forms.cloud"]',"e=>e.length")==0,f"{w} no Microsoft Form links left")
        ok(not errs,f"{w} no JS errors {errs[:1]}")
        ctx.close()
    b.close()
srv.kill();print(sum(R),"/",len(R))
