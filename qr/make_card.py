"""Printable 'Scan to join' card (A5 portrait, PNG + PDF) using the join QR. Run after make_qr.py."""
import base64,os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));b=lambda p:base64.b64encode(open(p,"rb").read()).decode()
font=b(os.path.join(H,"..","src","fonts","open-sans-var.woff2"));qr=b(os.path.join(H,"out","cef-qr-join.png"))
html=f"""<style>@font-face{{font-family:O;src:url(data:font/woff2;base64,{font})}}@page{{size:148mm 210mm;margin:0}}*{{margin:0;box-sizing:border-box}}
body{{width:148mm;height:210mm;font-family:O,sans-serif;background:#F1F0EC;display:flex;flex-direction:column;align-items:center;text-align:center;padding:16mm 12mm 12mm;border-top:5mm solid #13623C}}
.k{{font:700 11pt/1 O;letter-spacing:.12em;text-transform:uppercase;color:#13623C}}h1{{margin-top:5mm;font:800 30pt/1.05 O;letter-spacing:-.02em}}
p{{margin-top:4mm;font:500 12pt/1.45 O;color:#333;max-width:110mm}}.q{{margin-top:9mm;background:#fff;padding:5mm;border-radius:4mm}}.q img{{width:86mm;height:86mm;display:block}}
.u{{margin-top:7mm;font:700 15pt/1 O;color:#13623C}}.s{{margin-top:auto;font:500 10pt/1.4 O;color:#666}}</style>
<p class="k">Free and open to everyone</p><h1>Join Clean Energy Forum</h1>
<p>Students, mentors, industry, researchers and anyone curious about clean energy. It takes a minute.</p>
<div class="q"><img src="data:image/png;base64,{qr}"></div><div class="u">cleanenergyforum.in/join</div>
<div class="s">Scan with your phone camera · Powered by IVCCE</div>"""
with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page(viewport={"width":560,"height":794},device_scale_factor=3);pg.set_content(html);pg.wait_for_timeout(300)
    pg.screenshot(path=os.path.join(H,"out","cef-join-card.png"));pg.pdf(path=os.path.join(H,"out","cef-join-card.pdf"),width="148mm",height="210mm",print_background=True);br.close()
print("card ok")
