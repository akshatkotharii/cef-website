#!/usr/bin/env python3
"""Clean Energy Forum static build.
   python3 build.py [--src src] [--out dist] [--content path/to/content.js]
   Reads src/, renders every page to real static HTML with a headless browser, fingerprints css/js, writes the sitemap,
   robots.txt, 404 page and .htaccess into the output folder."""
import subprocess,argparse,hashlib,html,json,os,re,shutil,sys,threading,datetime,http.server,socketserver,functools
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument("--src",default="src");ap.add_argument("--out",default="dist");ap.add_argument("--content");a=ap.parse_args()
SRC,OUT=a.src,a.out
content_path=a.content or os.path.join(SRC,"js/content.js")
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+"/assets")
rd=lambda p:open(p,encoding="utf8").read()
def wr(p,s):
    os.makedirs(os.path.dirname(p) or ".",exist_ok=True);open(p,"w",encoding="utf8").write(s)
# ---- form schema for the server: the Cloudflare function checks answers against the same FORMS as the page
_js=f"""const vm=require('vm'),fs=require('fs');const c={{}};vm.createContext(c);
vm.runInContext(fs.readFileSync({json.dumps(content_path)},'utf8')+';this.__F=FORMS;this.__C=CONFIG;this.__P=PROBLEMS;this.__R=(typeof ROUND!=="undefined")?ROUND:{{}}',c);
const strip=fs=>fs.flatMap(f=>f.t==='more'?strip(f.f):f.t==='head'?[]:[f]).map(f=>({{n:f.n,t:f.t,l:f.l,req:!!f.req,max:f.max||0,o:f.o||null,from:f.from||null,when:f.when||null}}));
const out={{}};for(const k in c.__F)out[k]={{sheet:c.__F[k].sheet,title:c.__F[k].title,done:c.__F[k].done||'',next:c.__F[k].next||[],fields:strip(c.__F[k].fields)}};
const P={{}};for(const p of c.__P)if(p.code&&p.short)P[p.slug]={{slug:p.slug,code:p.code,short:p.short,title:p.title,status:p.status,deadline:p.deadline||null,agree:p.agree||null,privateRepo:!!p.privateRepo,needsResults:!!p.needsResults,needsBot:!!p.needsBot,parts:p.parts||null,mentor:p.mentor?p.mentor.name:''}};
const fd=s=>s?new Date(s.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-GB',{{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}}):'';
process.stdout.write(JSON.stringify({{forms:out,site:{{url:c.__C.siteUrl,whatsapp:c.__C.whatsappUrl||'',email:c.__C.contactEmail}},projects:P,round:{{replyByText:fd(c.__R.replyBy)||'the date on the page',kickoffText:fd(c.__R.kickoff),checkinText:fd(c.__R.checkinDue),finalText:fd(c.__R.finalDue),reviewText:fd(c.__R.review),finalDue:c.__R.finalDue,checkinDue:c.__R.checkinDue,starter:c.__R.starter||''}}}}));"""
_r=subprocess.run(["node","-e",_js],capture_output=True,text=True,check=True)
os.makedirs("lib",exist_ok=True)
_g=json.loads(_r.stdout)
open("lib/forms.gen.js","w",encoding="utf8").write("/* Made by build.py from FORMS and CONFIG in src/js/content.js. Do not edit by hand. */\nexport default "+json.dumps(_g["forms"],ensure_ascii=False)+";\nexport const SITE = "+json.dumps(_g["site"],ensure_ascii=False)+";\nexport const PROJECTS = "+json.dumps(_g["projects"],ensure_ascii=False)+";\nexport const ROUND = "+json.dumps(_g["round"],ensure_ascii=False)+";\n")
# ---- static files
for d in("fonts","img"):shutil.copytree(os.path.join(SRC,d),os.path.join(OUT,d))
from PIL import Image
for f in os.listdir(OUT+"/img/people"):      # every portrait also gets a smaller 280px copy for phones and small cards
    if f.endswith(".webp") and not f.endswith("-280.webp"):
        im=Image.open(f"{OUT}/img/people/{f}");im.resize((280,350),Image.LANCZOS).save(f"{OUT}/img/people/{f[:-5]}-280.webp","WEBP",quality=76,method=6)
for f in("favicon.ico","site.webmanifest"):shutil.copy(os.path.join(SRC,f),OUT)
# ---- fingerprinted assets
def fp(name,text):
    h=hashlib.sha1(text.encode()).hexdigest()[:8];stem,ext=name.rsplit(".",1);fn=f"/assets/{stem}.{h}.{ext}";wr(OUT+fn,text);return fn
import subprocess
NODE=os.path.join(os.path.dirname(os.path.abspath(__file__)),"node_modules/.bin")
def minify(cmd,text,suffix):
    """Minify with terser (js) or csso (css) when installed; otherwise ship the text as is."""
    tool=os.path.join(NODE,cmd)
    if not os.path.exists(tool):return text
    tmp=os.path.join(OUT,"__min"+suffix);wr(tmp,text)
    args=[tool,tmp,"--compress","--output","/dev/stdout"] if cmd=="terser" else [tool,"--input",tmp,"--no-restructure"]
    r=subprocess.run(args,capture_output=True,text=True);os.remove(tmp)
    return r.stdout if r.returncode==0 and r.stdout.strip() else text
# the stylesheet is inlined in every page (visitors move between pages without reloading, so it is only paid for once)
css=minify("csso",rd(SRC+"/css/site.css"),".css")
cjs=fp("content.js",minify("terser",rd(content_path),".js"));ajs=fp("app.js",minify("terser",rd(SRC+"/js/app.js"),".js"))
site=re.search(r'siteUrl:"([^"]+)"',rd(content_path)).group(1).rstrip("/")
tpl=rd(SRC+"/page.html");body=rd(SRC+"/body.html")
def fill(t,m):
    for k,v in m.items():t=t.replace("{{"+k+"}}",v)
    return t
base=dict(SITE=site,CSS=css,CONTENT=cjs,APP=ajs,HTMLATTR="",PRELOAD="")
# ---- render shell (no prerender) served locally so the browser can run the real app
shell=fill(tpl,dict(base,OGIMG="/img/og-image.png",OGALT="",TITLE="",DESC="",ROBOTS="index",URL="",LD="{}",BODY=fill(body,dict(NAV="",MP="",SUB="",MAIN="",ROUTE=""))))
wr(OUT+"/__shell.html",shell)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*x,**k):super().__init__(*x,directory=OUT,**k)
    def log_message(s,*x):pass
    def do_GET(s):
        if not os.path.exists(OUT+s.path.split("?")[0]) or s.path.endswith("/"):s.path="/__shell.html"
        return super().do_GET()
srv=socketserver.TCPServer(("127.0.0.1",0),H);port=srv.server_address[1]
threading.Thread(target=lambda:srv.serve_forever(),daemon=True).start()
pages={}
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page()
    errs=[];pg.on("pageerror",lambda e:print("PAGEERR",e.stack if hasattr(e,"stack") else e));pg.on("console",lambda m:print("CONSOLE",m.text) if m.type=="error" else None)
    pg.goto(f"http://127.0.0.1:{port}/");pg.wait_for_function("() => !!window.CEF");
    routes=pg.evaluate("window.CEF.routes")
    toks=["home","join","research","events","insights","community","about","leadership","mentors","team"]+["p-"+r.strip("/").split("/")[1] for r in routes if r.count("/")==3]
    for tok in toks+["notfound"]:
        pg.goto(f"http://127.0.0.1:{port}/");pg.wait_for_function("() => !!window.__cefPage")
        pages[tok]=pg.evaluate("t=>window.__cefPage(t)",tok)
    # link-preview cards (WhatsApp, LinkedIn, iMessage...) for the Join page and every open project
    import base64
    b64=lambda p:base64.b64encode(open(p,"rb").read()).decode()
    font=b64(os.path.join(SRC,"fonts/open-sans-var.woff2"));logo=b64(os.path.join(SRC,"img/cef-logo-300.webp"))
    cards={"join":("Free and open to everyone","Join Clean Energy Forum","Members, mentors, partners and supporters. It takes a minute.","cleanenergyforum.in/join")}
    for t in toks:
        if t.startswith("p-"):
            m=pages[t];cards[t]=("Open project · apply now" if 'id="apply"' in m["main"] else "Project",m["title"].split(" | ")[0],m["desc"],"cleanenergyforum.in"+m["url"][len(site):].rstrip("/"))
    os.makedirs(OUT+"/img/og",exist_ok=True)
    cp=b.new_page(viewport={"width":1200,"height":630})
    for t,(kick,big,sub,url) in cards.items():
        cp.set_content(f"""<style>@font-face{{font-family:O;src:url(data:font/woff2;base64,{font})}}*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:O,sans-serif;background:#F1F0EC;position:relative;overflow:hidden}}
.g{{position:absolute;inset:0;background-image:linear-gradient(#dad9d5 1px,transparent 1px),linear-gradient(90deg,#dad9d5 1px,transparent 1px);background-size:44px 44px;opacity:.55}}
.bar{{position:absolute;left:0;top:0;bottom:0;width:22px;background:#13623C}}
.w{{position:absolute;left:96px;right:96px;top:80px;bottom:76px;display:flex;flex-direction:column}}
img{{width:140px;height:auto}}.k{{margin-top:auto;font:700 24px/1 O;letter-spacing:.08em;text-transform:uppercase;color:#13623C}}
h1{{margin-top:16px;font:800 {"80" if len(big)<28 else "64" if len(big)<48 else "52"}px/1.05 O;letter-spacing:-.03em;color:#000;max-width:1000px;text-wrap:balance}}
.s{{margin-top:18px;font:500 28px/1.35 O;color:#333;max-width:940px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}
.u{{position:absolute;right:96px;top:92px;font:600 24px/1 O;color:#13623C}}</style>
<div class="g"></div><div class="bar"></div><div class="u">{html.escape(url)}</div>
<div class="w"><img src="data:image/webp;base64,{logo}"><p class="k">{html.escape(kick)}</p><h1>{html.escape(big)}</h1><p class="s">{html.escape(sub)}</p></div>""")
        cp.wait_for_timeout(150);cp.screenshot(path=f"{OUT}/img/og/{t}.png")
    b.close()
srv.shutdown();os.remove(OUT+"/__shell.html")
if errs:print("PAGE ERRORS",errs);sys.exit(1)
E=lambda s:html.escape(s,quote=True)
def write(tok,path):
    m=pages[tok];ld=json.dumps(m["ld"],ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
    nf=tok=="notfound"
    # pages that set long text in the serif font load it up front so the text does not shift when it arrives
    pre="".join(f'\n<link rel="preload" href="/fonts/merriweather-latin-{w}-normal.woff2" as="font" type="font/woff2" crossorigin>' for w in ((400,) if tok=="about" else (400,700) if tok.startswith("p-") else ()))
    og=f"/img/og/{tok}.png" if os.path.exists(f"{OUT}/img/og/{tok}.png") else "/img/og-image.png"
    out=fill(tpl,dict(base,OGIMG=og,OGALT=E(m["title"].split(" | ")[0]+", Clean Energy Forum") if og!="/img/og-image.png" else "Clean Energy Forum logo on a green background",PRELOAD=pre,TITLE=E(m["title"]),DESC=E(m["desc"]),ROBOTS=m["robots"],URL=E(m["url"]),LD=ld,HTMLATTR=' data-status="404"' if nf else "",
       BODY=fill(body,dict(NAV=m["nav"],MP=m["mp"],SUB=m["sub"],MAIN=m["main"],ROUTE=tok))))
    wr(OUT+path,out)
urls=[]
for tok,m in pages.items():
    if tok=="notfound":write(tok,"/404.html");continue
    p=m["url"][len(site):]
    write(tok,p+"index.html")
    if "noindex" not in m["robots"]:urls.append(m["url"])
today=datetime.date.today().isoformat()
def imgs_of(u):
    t=rd(OUT+u[len(site):]+"index.html");found=re.findall(r'<img [^>]*?src="(/img/[^"]+)"[^>]*?alt="([^"]*)"',t)
    seen=[];out=""
    for src,alt in found:
        if src in seen or "-280" in src or ("logo" in src and u!=site+"/"):continue
        seen.append(src);out+=f"<image:image><image:loc>{site}{src}</image:loc><image:title>{html.escape(html.unescape(alt))}</image:title></image:image>"
    return out
wr(OUT+"/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+"".join(f"  <url><loc>{u}</loc><lastmod>{today}</lastmod>{imgs_of(u)}</url>\n" for u in urls)+"</urlset>\n")
wr(OUT+"/robots.txt",f"User-agent: *\nAllow: /\n\nSitemap: {site}/sitemap.xml\n")
hm=pages["home"]
wr(OUT+"/llms.txt","\n".join(["# Clean Energy Forum","","> "+hm["desc"],"","Clean Energy Forum is a global community of students, academics and practitioners working on clean energy problems, powered by the Indorama Ventures Center for Clean Energy (IVCCE). Vision: To be a leading global community that enables a clean, equitable, and resilient energy future. Mission: To bring together students, academics, and practitioners to exchange ideas, advance research, and build solutions to the energy challenges of today and tomorrow. Everyone is welcome. Contact: admin@cleanenergyforum.in","","## Pages",""]+[f"- [{pages[t]['title'].split(' | ')[0]}]({pages[t]['url']}): {pages[t]['desc']}" for t in pages if t!="notfound" and "noindex" not in pages[t]["robots"]])+"\n")
host=site.split("//")[1]
wr(OUT+"/_headers","""# Used automatically by Cloudflare Pages and Netlify. Same rules as .htaccess, for hosts that are not Apache.
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://cloudflareinsights.com https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self' mailto:; object-src 'none'
  Cross-Origin-Opener-Policy: same-origin
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/img/*
  Cache-Control: public, max-age=2592000
/favicon.ico
  Content-Type: image/x-icon
/api/*
  Cache-Control: no-store
""")
wr(OUT+"/.nojekyll","")
# only /api/* runs code on Cloudflare; every page is served straight from the cache (fast first byte)
wr(OUT+"/_routes.json",json.dumps({"version":1,"include":["/api/*"],"exclude":[]}))
# short links for posters, QR codes and messages: cleanenergyforum.in/mentor and so on
wr(OUT+"/_redirects","\n".join([
  "/mentor /join/?path=mentor 302","/research/*/submit/ /team/ 301","/research/*/submit /team/ 301","/mentors/join /join/?path=mentor 302",
  "/partner /join/?path=partner 302","/partners /join/?path=partner 302",
  "/support /join/?path=support 302","/fund /join/?path=support 302",
  "/qr /join/?ref=qr 302","/whatsapp /join/?ref=whatsapp 302",
  "/apply /research/ 302","/projects /research/ 302",
])+"\n")
wr(OUT+"/.htaccess",f'''# Clean Energy Forum on Hostinger (Apache / LiteSpeed). Keep this file next to index.html in public_html.
DirectoryIndex index.html
Options -Indexes
ErrorDocument 404 /404.html

RewriteEngine On
# One address only: HTTPS and no www (turn on the free SSL in hPanel first)
RewriteCond %{{HTTPS}} !=on
RewriteCond %{{HTTP:X-Forwarded-Proto}} !=https
RewriteRule ^ https://{host}%{{REQUEST_URI}} [L,R=301]
RewriteCond %{{HTTP_HOST}} ^www\\. [NC]
RewriteRule ^ https://{host}%{{REQUEST_URI}} [L,R=301]
# /index.html is the same page as /
RewriteCond %{{THE_REQUEST}} \\s/(.*/)?index\\.html[\\s?] [NC]
RewriteRule ^(.*/)?index\\.html$ /$1 [L,R=301]

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/xml application/xml application/javascript application/json application/manifest+json image/svg+xml
</IfModule>

# Fingerprinted css/js (/assets) never change, so they cache for a year. Images and fonts for a month. Pages are always re-checked.
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/png "access plus 1 month"
  ExpiresByType image/jpeg "access plus 1 month"
  ExpiresByType image/x-icon "access plus 1 month"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/javascript "access plus 1 year"
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType application/xml "access plus 1 day"
  ExpiresByType image/webp "access plus 1 month"
  ExpiresByType application/manifest+json "access plus 1 week"
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
</IfModule>
''')
print("built",len(urls),"pages ->",OUT)
