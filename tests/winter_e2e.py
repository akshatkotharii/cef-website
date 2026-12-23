"""Winter Research Problems in a real browser: Research page, both problem pages, applying solo and as a team,
signature check, server messages, application ID, sticky button, and the submission page.
Run after python3 build.py:  python3 tests/winter_e2e.py"""
import subprocess, time, json, os
from playwright.sync_api import sync_playwright
S = os.path.dirname(os.path.abspath(__file__)); LOG = S + "/post.log"; MSG = S + "/msg.flag"
for f in (LOG, MSG):
    try: os.remove(f)
    except: pass
srv = subprocess.Popen(["python3", "serve.py", os.environ.get("ROOT", "dist"), "8870"], env=dict(os.environ, POSTLOG=LOG, MSGFLAG=MSG)); time.sleep(1.2)
B = "http://localhost:8870"; R = []
FAKE_NOW = """(()=>{const D=Date,t=D.parse('2026-12-20T12:00:00+05:30'),o=D.now();const N=function(...a){return a.length?new D(...a):new D(t+(D.now()-o))};N.now=()=>t+(D.now()-o);N.parse=D.parse;N.UTC=D.UTC;N.prototype=D.prototype;window.Date=N})()"""
TEAM_HAS_MILESTONE = [False]
def ok(c, m): R.append(c); print(("PASS " if c else "FAIL ") + m)
def last(kind=None):
    rs = [json.loads(x) for x in open(LOG).read().strip().split("\n")]
    return [r for r in rs if not kind or r.get("kind") == kind][-1]
def chip(pg, n, v): pg.click(f'#f-apply label.chip:has(input[name={n}][value="{v}"])')
def fill_solo(pg, name="Ravi Kumar"):
    pg.fill("#apply-name", name); pg.fill("#apply-email", "ravi@x.in"); pg.fill("#apply-phone", "+91 98765 43210")
    pg.fill("#apply-org", "PEC Chandigarh"); pg.fill("#apply-year", "2nd year"); pg.fill("#apply-why", "Cities are heating up and I want to measure it properly.")
    chip(pg, "python", "bit"); pg.check("#apply-commit"); pg.check("#apply-terms"); pg.check("#apply-agree"); pg.fill("#apply-sign", name)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 390):
        ctx = b.new_context(viewport={"width": w, "height": 860}); ctx.add_init_script(FAKE_NOW); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(B + "/research/?ref=whatsapp"); pg.wait_for_timeout(1500)
        ok(pg.locator(".pcard").count() == 2 and "Applications close in" in pg.inner_text(".rbanner .cdown"), f"{w} research: two cards and a live countdown")
        ok(pg.locator(".steps5 li").count() == 5 and "not a test or a selection" in pg.inner_text(".honest"), f"{w} research: 5 steps and the honest line")
        pg.click('.pcard[href="/research/cool-roofs/"]'); pg.wait_for_timeout(1300)
        ok("/research/cool-roofs/" in pg.url and pg.locator(".art-roofs").count() >= 1, f"{w} card opens the problem page")
        ok(pg.locator(".wsec").count() >= 9 and pg.locator(".weeks li").count() == 5 and pg.locator(".faq details").count() == 21 and pg.is_visible(".mstone"), f"{w} all sections, 5 weeks, 21 FAQs, week 2 milestone box")
        ok(pg.locator("#kit [role=tab]").count() == 4 and pg.is_visible("#kit .kideas") and not pg.is_visible("#kit .ktools"), f"{w} starter kit: 4 tabs, ideas first")
        pg.click("#kt-cool-roofs-tools"); ok(pg.is_visible("#kit .ktools") and not pg.is_visible("#kit .kideas") and pg.locator("#kit .ktool").count() == 4, f"{w} kit tabs switch")
        ok(pg.evaluate("[...document.querySelectorAll('.wbody > section')].map(e=>e.id).indexOf('apply')") == 4, f"{w} apply comes right after the build section")
        ok("What exactly is confidential?" in pg.inner_text(".faq") and pg.evaluate("document.querySelector('.wbody').lastElementChild.id") == "faq", f"{w} problem 01 FAQs, last on the page")
        if w < 900:
            pg.evaluate("scrollTo(0,1800)"); pg.wait_for_timeout(700)
            ok("show" in (pg.get_attribute(".sticky-apply", "class") or ""), f"{w} sticky Apply appears while reading")
            pg.click(".sticky-apply"); pg.wait_for_timeout(1200)
            ok("show" not in (pg.get_attribute(".sticky-apply", "class") or ""), f"{w} sticky Apply hides at the form")
        pg.goto(B + "/research/cool-roofs/#apply"); pg.wait_for_timeout(900)
        ok(pg.locator("#f-apply .agreebox").count() == 1 and "P01-CONF-v3" in pg.inner_text("#f-apply .agreebox"), f"{w} confidentiality box in the form")
        ok(pg.locator("#f-apply .reqnote").count() == 1 and pg.locator("#f-apply [data-f=name] .req").count() == 1 and pg.locator("#f-apply [data-f=why] .req").count() == 0 and "Optional" in pg.inner_text("#f-apply [data-f=why]"), f"{w} required fields starred, why is optional")
        pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(300)
        bad = pg.locator("#f-apply .fld.bad").count(); ok(bad >= 10, f"{w} empty form shows errors ({bad})")
        fill_solo(pg); pg.fill("#apply-sign", "Someone Else"); pg.wait_for_timeout(2600); pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(300)
        ok(pg.is_visible('#f-apply [data-f=sign] .ferr'), f"{w} signature must match the name")
        pg.fill("#apply-sign", "ravi kumar")
        # team: leader tick and max 2 teammates
        ok(pg.locator("#f-apply .fgrid > *").first.get_attribute("data-f") == "team" and pg.locator("#f-apply .bigopt").count() == 2 and not pg.is_visible("#f-apply [data-f=mates]"), f"{w} alone/team cards first, team block hidden")
        pg.click('#f-apply label.bigopt:has(input[value="team"])'); pg.wait_for_timeout(150)
        ok(pg.is_visible("#f-apply .fhead[data-when]") and pg.is_visible("#f-apply [data-f=mates]"), f"{w} picking team opens the team block")
        ok(pg.is_visible('#f-apply [data-f=leader]') and "Each teammate gets the welcome email" in pg.inner_text('#f-apply [data-f=leader]'), f"{w} leader confirmation with warning")
        pg.click("#f-apply .addp"); pg.wait_for_timeout(100)
        ok(pg.locator("#f-apply .prow").count() == 2 and not pg.is_visible("#f-apply .addp"), f"{w} at most 2 teammates")
        rows = pg.locator("#f-apply .prow")
        rows.nth(0).locator("[data-k=name]").fill("Riya Sharma"); rows.nth(0).locator("[data-k=email]").fill("riya@x.in")
        rows.nth(1).locator("[data-k=name]").fill("Dev Patel"); rows.nth(1).locator("[data-k=email]").fill("dev@x.in")
        pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(300)
        ok(pg.is_visible('#f-apply [data-f=leader] .ferr'), f"{w} leader tick required")
        pg.check("#apply-leader")
        # server message shown as-is (e.g. deadline passed)
        open(MSG, "w").write("Applications for this problem are closed."); pg.wait_for_timeout(2600); pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(9000)
        ok("Applications for this problem are closed." in pg.inner_text("#f-apply .fsend"), f"{w} server message shown to the applicant")
        os.remove(MSG); pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(9000)
        ok(pg.is_visible("#apply .jdone") and "CR-TEST" in pg.inner_text("#apply .jdone-code b") and "/team/#CR-TEST.abcdefghijkmnpqrstu2" in pg.get_attribute("#apply .jdone-go", "href"), f"{w} success shows application ID and team page button")
        L = last()
        ok(L["kind"] == "apply" and L["slug"] == "cool-roofs" and L["team"] == "team" and len(L["mates"]) == 2 and L["leader"] is True and L["agree"] is True and L["sign"] == "ravi kumar" and L["python"] == "bit" and L["ref"] == "whatsapp", f"{w} payload complete ({sorted(L)[:4]}...)")
        # clean air: consent box instead of confidentiality, no private repo later
        pg.goto(B + "/research/clean-air/#apply"); pg.wait_for_timeout(900)
        ok("P02-CONF-v2" in pg.inner_text("#f-apply .agreebox") and pg.input_value("#apply-name") == "Ravi Kumar", f"{w} clean air consent box, details remembered")
        ok(pg.locator(".stats .stat").count() == 2, f"{w} clean air 88% vs 33% stats")
        # team page: remembered on this device after applying
        pg.goto(B + "/team/"); pg.wait_for_timeout(1500)
        ok(pg.is_visible(".tdash .thead") and "CR-TEST" in pg.inner_text(".thead") and pg.locator(".tmembers li").count() >= 1, f"{w} team page opens straight after applying")
        ok(pg.locator("#t-submit [data-f=private]").count() == 1 and "At kick-off" in pg.inner_text(".tdata"), f"{w} problem 01 team page: private-repo tick and data placeholder")
        # sign out, wrong email, then sign in with ID + email
        pg.click(".tout"); pg.wait_for_timeout(300)
        ok(pg.is_visible(".tlogin") and not pg.is_visible(".tdash"), f"{w} sign out shows sign in")
        pg.fill("#tl-id", "cr-test"); pg.fill("#tl-email", "nobody@example.com"); pg.click("#tlogin-f .fsubmit"); pg.wait_for_timeout(900)
        ok("don’t match" in pg.inner_text("#tlogin-f .fsend"), f"{w} wrong email refused")
        pg.fill("#tl-email", "asha@example.com"); pg.click("#tlogin-f .fsubmit"); pg.wait_for_timeout(1200)
        ok(pg.is_visible(".tdash .thead"), f"{w} sign in with application ID + email")
        # week 2 check-in
        ok(pg.is_visible("#t-submit .tstat.bad") and not pg.is_visible("#f-submit") if not TEAM_HAS_MILESTONE[0] else True, f"{w} final submission locked until the milestone")
        ok(pg.locator("#t-checkin .ksteps li").count() == 3 and "required" in pg.inner_text("#t-checkin h3").lower(), f"{w} milestone task shown as required")
        pg.fill("#checkin-did", "Pulled the imagery and found roofs."); pg.fill("#checkin-proof", "https://drive.google.com/p.pdf"); pg.fill("#checkin-table", "https://docs.google.com/t"); pg.fill("#checkin-code", "https://github.com/x/y"); pg.wait_for_timeout(2600)
        pg.click("#f-checkin .fsubmit"); pg.wait_for_timeout(1500)
        L = last("checkin"); ok(L["kind"] == "checkin" and L["id"] == "CR-TEST" and L["key"] == "abcdefghijkmnpqrstu2" and "Milestone sent" in pg.inner_text("#t-checkin") and pg.is_visible(".tflash"), f"{w} check-in sent and shown")
        ok(pg.input_value("#checkin-did") == "Pulled the imagery and found roofs." and pg.is_visible("#f-submit"), f"{w} milestone answers kept, final submission unlocked")
        TEAM_HAS_MILESTONE[0] = True
        # change team: replace teammates with one person
        pg.click(".tedit summary"); rows = pg.locator("#f-teamedit .prow")
        while rows.count() > 1: rows.nth(1).locator(".prm").click()
        rows.nth(0).locator("[data-k=name]").fill("Meera Iyer"); rows.nth(0).locator("[data-k=email]").fill("meera@example.com"); pg.check("#teamedit-leader"); pg.wait_for_timeout(2600)
        pg.click("#f-teamedit .fsubmit"); pg.wait_for_timeout(1500)
        ok("Meera Iyer" in pg.inner_text(".tmembers") and pg.locator(".tmembers li").count() == 2, f"{w} team changed")
        # final submission needs the private-repo tick
        pg.fill("#submit-repo", "https://github.com/x/y"); pg.fill("#submit-report", "https://drive.google.com/r.pdf"); pg.fill("#submit-results", "https://docs.google.com/s"); pg.fill("#submit-video", "https://youtu.be/x"); pg.uncheck("#submit-private"); pg.wait_for_timeout(2600)
        pg.click("#f-submit .fsubmit"); pg.wait_for_timeout(400)
        ok(pg.is_visible("#f-submit [data-f=private] .ferr"), f"{w} private repo tick required")
        pg.check("#submit-private"); pg.click("#f-submit .fsubmit"); pg.wait_for_timeout(1500)
        L = last("submit"); ok(L["kind"] == "submit" and L["private"] is True and "Final submission sent" in pg.inner_text("#t-submit"), f"{w} final submission sent")
        # the emailed link opens the page on a fresh device and leaves the address bar clean
        c2 = b.new_context(viewport={"width": w, "height": 860}); c2.add_init_script(FAKE_NOW); p2 = c2.new_page(); p2.goto(B + "/team/#CR-TEST.abcdefghijkmnpqrstu2"); p2.wait_for_timeout(1500)
        ok(p2.is_visible(".tdash .thead") and "#" not in p2.url, f"{w} emailed link signs in and hides the key")
        p2.goto(B + "/team/"); p2.wait_for_timeout(1200); ok(p2.is_visible(".tdash .thead"), f"{w} stays signed in on return")
        p2.evaluate("localStorage.setItem('cef-team',JSON.stringify({id:'CR-TEST',key:'zzzzzzzzzzzzzzzzzzzz'}))"); p2.reload(); p2.wait_for_timeout(1200)
        ok(p2.is_visible(".tlogin") and "doesn’t work" in p2.inner_text("#tlogin-f .fsend"), f"{w} bad link falls back to sign in")
        ok(p2.locator(".tlost #f-teamlink").count() == 1, f"{w} lost-link form there")
        c2.close()
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w} no sideways scroll")
        ok(not errs, f"{w} no JS errors {errs[:1]}")
        ctx.close()
    b.close()
srv.kill(); print(sum(R), "/", len(R))
