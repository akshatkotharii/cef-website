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
def ok(c, m): R.append(c); print(("PASS " if c else "FAIL ") + m)
def last(): return json.loads(open(LOG).read().strip().split("\n")[-1])
def chip(pg, n, v): pg.click(f'#f-apply label.chip:has(input[name={n}][value="{v}"])')
def fill_solo(pg, name="Ravi Kumar"):
    pg.fill("#apply-name", name); pg.fill("#apply-email", "ravi@x.in"); pg.fill("#apply-phone", "+91 98765 43210")
    pg.fill("#apply-org", "PEC Chandigarh"); pg.fill("#apply-year", "2nd year"); pg.fill("#apply-why", "Cities are heating up and I want to measure it properly.")
    chip(pg, "python", "bit"); pg.check("#apply-commit"); pg.check("#apply-terms"); pg.check("#apply-agree"); pg.fill("#apply-sign", name)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 390):
        ctx = b.new_context(viewport={"width": w, "height": 860}); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(B + "/research/?ref=whatsapp"); pg.wait_for_timeout(1500)
        ok(pg.locator(".pcard").count() == 2 and "Applications close in" in pg.inner_text(".rbanner .cdown"), f"{w} research: two cards and a live countdown")
        ok(pg.locator(".steps5 li").count() == 5 and "Nothing is guaranteed" in pg.inner_text(".honest"), f"{w} research: 5 steps and the honest line")
        pg.click('.pcard[href="/research/cool-roofs/"]'); pg.wait_for_timeout(1300)
        ok("/research/cool-roofs/" in pg.url and pg.locator(".art-roofs").count() >= 1, f"{w} card opens the problem page")
        ok(pg.locator(".wsec").count() >= 9 and pg.locator(".weeks li").count() == 5 and pg.locator(".faq details").count() == 9, f"{w} all sections, 5 weeks, 9 FAQs")
        if w < 900:
            pg.evaluate("scrollTo(0,1800)"); pg.wait_for_timeout(700)
            ok("show" in (pg.get_attribute(".sticky-apply", "class") or ""), f"{w} sticky Apply appears while reading")
            pg.click(".sticky-apply"); pg.wait_for_timeout(1200)
            ok("show" not in (pg.get_attribute(".sticky-apply", "class") or ""), f"{w} sticky Apply hides at the form")
        pg.goto(B + "/research/cool-roofs/#apply"); pg.wait_for_timeout(900)
        ok(pg.locator("#f-apply .agreebox").count() == 1 and "P01-CONF-v1" in pg.inner_text("#f-apply .agreebox"), f"{w} confidentiality box in the form")
        pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(300)
        bad = pg.locator("#f-apply .fld.bad").count(); ok(bad >= 10, f"{w} empty form shows errors ({bad})")
        fill_solo(pg); pg.fill("#apply-sign", "Someone Else"); pg.wait_for_timeout(2600); pg.click("#f-apply .fsubmit"); pg.wait_for_timeout(300)
        ok(pg.is_visible('#f-apply [data-f=sign] .ferr'), f"{w} signature must match the name")
        pg.fill("#apply-sign", "ravi kumar")
        # team: leader tick and max 2 teammates
        chip(pg, "team", "team"); pg.wait_for_timeout(150)
        ok(pg.is_visible('#f-apply [data-f=leader]') and "Each teammate will get an email" in pg.inner_text('#f-apply [data-f=leader]'), f"{w} leader confirmation with warning")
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
        ok(pg.is_visible("#apply .jdone") and "CR-TEST" in pg.inner_text("#apply .jdone-id") and pg.is_visible("#apply .jdone-team"), f"{w} success shows application ID and teammate note")
        L = last()
        ok(L["kind"] == "apply" and L["slug"] == "cool-roofs" and L["team"] == "team" and len(L["mates"]) == 2 and L["leader"] is True and L["agree"] is True and L["sign"] == "ravi kumar" and L["python"] == "bit" and L["ref"] == "whatsapp", f"{w} payload complete ({sorted(L)[:4]}...)")
        # clean air: consent box instead of confidentiality, no private repo later
        pg.goto(B + "/research/clean-air/#apply"); pg.wait_for_timeout(900)
        ok("P02-DATA-v1" in pg.inner_text("#f-apply .agreebox") and pg.input_value("#apply-name") == "Ravi Kumar", f"{w} clean air consent box, details remembered")
        ok(pg.locator(".stats .stat").count() == 2, f"{w} clean air 88% vs 33% stats")
        # submission page
        pg.goto(B + "/research/cool-roofs/submit/"); pg.wait_for_timeout(900)
        ok(pg.locator("#f-submit").count() == 1 and pg.is_visible('#f-submit [data-f=private]'), f"{w} submit page with private-repo tick")
        pg.fill("#submit-appid", "CR-AB2C"); pg.fill("#submit-email", "riya@x.in"); pg.fill("#submit-repo", "https://github.com/x/y"); pg.check("#submit-private")
        pg.fill("#submit-writeup", "https://docs.google.com/x"); pg.fill("#submit-video", "https://youtu.be/x")
        open(MSG, "w").write("This application hasn’t been accepted yet, so it can’t take a submission."); pg.wait_for_timeout(2600); pg.click("#f-submit .fsubmit"); pg.wait_for_timeout(9000)
        ok("hasn’t been accepted" in pg.inner_text("#f-submit .fsend"), f"{w} not-accepted message shown")
        os.remove(MSG); pg.click("#f-submit .fsubmit"); pg.wait_for_timeout(9000)
        L = last(); ok(pg.is_visible(".jdone") and L["kind"] == "submit" and L["slug"] == "cool-roofs" and L["appid"] == "CR-AB2C", f"{w} submission sent")
        pg.goto(B + "/research/clean-air/submit/"); pg.wait_for_timeout(700)
        ok(pg.locator('#f-submit [data-f=private]').count() == 0, f"{w} clean air submit has no private-repo tick")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w} no sideways scroll")
        ok(not errs, f"{w} no JS errors {errs[:1]}")
        ctx.close()
    b.close()
srv.kill(); print(sum(R), "/", len(R))
