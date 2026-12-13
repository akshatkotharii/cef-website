import subprocess,time,json,sys,re,os
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1] if len(sys.argv)>1 else "dist"
srv=subprocess.Popen(["python3","serve.py",ROOT,"8830"]);time.sleep(1.2)
AXE=open("node_modules/axe-core/axe.min.js").read()
PAGES=["","join","research","events","dispatches","community","about","leadership","mentors","nope"]+[x for x in os.environ.get("EXTRA","").split(",") if x]
issues={}
def add(k,v):issues.setdefault(k,set()).add(v)
with sync_playwright() as p:
    b=p.chromium.launch()
    links=set()
    for w in(320,375,414,768,1024,1280,1536):
        ctx=b.new_context(viewport={"width":w,"height":800});pg=ctx.new_page()
        errs=[];pg.on("console",lambda m:errs.append(m.text) if m.type=="error" else None);pg.on("pageerror",lambda e:errs.append(str(e)))
        for path in PAGES:
            pg.goto(f"http://localhost:8830/{path}/");pg.wait_for_timeout(500)
            r=pg.evaluate("""()=>{const q=s=>[...document.querySelectorAll(s)];
            const o={ov:document.documentElement.scrollWidth>innerWidth+1,
            wide:q('body *').filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&getComputedStyle(e).position!='fixed'&&r.width>0}).map(e=>e.tagName+'.'+e.className).slice(0,3),
            small:q('a,button,input,select,textarea,summary').filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<24&&getComputedStyle(e).display!='inline'}).map(e=>(e.textContent||e.name||'').trim().slice(0,20)).slice(0,4),
            tiny:q('main *,footer *').filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14&&e.offsetParent).map(e=>getComputedStyle(e).fontSize+' '+e.textContent.trim().slice(0,20)).slice(0,3),
            links:q('a[href]').map(a=>a.getAttribute('href')),
            imgs:q('img').filter(i=>i.complete&&i.naturalWidth==0&&i.loading!='lazy').map(i=>i.src)};return o}""")
            for l in r["links"]:links.add(l)
            if r["ov"]:add("horizontal scroll",f"{w} {path} {r['wide']}")
            if r["small"]:add("small tap target",f"{w} {path} {r['small']}")
            if r["tiny"]:add("text under 14px",f"{w} {path} {r['tiny']}")
            if r["imgs"]:add("broken image",f"{w} {path} {r['imgs']}")
            if w in(375,1280):
                pg.evaluate(AXE);res=pg.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>v.id+':'+v.impact+':'+v.nodes.length)}")
                for v in res:add("axe",f"{w} {path} {v}")
        for e in errs:
            if "404" not in e:add("console",f"{w} {e[:120]}")
        ctx.close()
    # internal links
    pg=b.new_page()
    for l in sorted(links):
        if l.startswith("/") :
            r=pg.request.get("http://localhost:8830"+l)
            if r.status!=200:add("broken link",f"{l} {r.status}")
        elif l.startswith("http") and "cleanenergyforum" not in l:add("external link",l)
    b.close()
srv.kill()
for k,v in issues.items():
    print("==",k,len(v));[print("  ",x) for x in sorted(v)[:12]]
