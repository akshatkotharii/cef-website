"""Join QR codes with the CEF logo in the centre. Run: python3 qr/make_qr.py  (writes qr/out/). Every code is checked to scan."""
import qrcode,os,cv2
from qrcode.constants import ERROR_CORRECT_H
from PIL import Image,ImageDraw
G=(19,98,60);HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,"out");os.makedirs(OUT,exist_ok=True)
LOGO=Image.open(os.path.join(HERE,"..","src","img","clean-energy-forum-logo.png")).convert("RGBA")
CODES={"join":"https://cleanenergyforum.in/join/?ref=qr","mentor":"https://cleanenergyforum.in/join/?path=mentor&ref=qr",
       "partner":"https://cleanenergyforum.in/join/?path=partner&ref=qr","support":"https://cleanenergyforum.in/join/?path=support&ref=qr"}
def render(url,clear,roundf,size=2000):
    q=qrcode.QRCode(error_correction=ERROR_CORRECT_H,border=4);q.add_data(url);q.make(fit=True)
    n=q.modules_count;m=q.get_matrix();cell=size//(n+8);S=cell*(n+8)
    img=Image.new("RGB",(S,S),"white");d=ImageDraw.Draw(img);off=4*cell
    fin=lambda r,c:(r<7 and c<7) or (r<7 and c>=n-7) or (r>=n-7 and c<7)
    L=int(n*clear)|1;lo=(n-L)//2
    for r in range(n):
        for c in range(n):
            if not m[r+4][c+4] or (roundf and fin(r,c)) or (lo-1<=r<=lo+L and lo-1<=c<=lo+L):continue
            x,y=off+c*cell,off+r*cell;d.rectangle([x,y,x+cell-1,y+cell-1],fill=G)
    if roundf:
        for r,c in((0,0),(0,n-7),(n-7,0)):
            x,y=off+c*cell,off+r*cell
            d.rounded_rectangle([x,y,x+7*cell-1,y+7*cell-1],radius=int(cell*1.4),fill=G)
            d.rounded_rectangle([x+cell,y+cell,x+6*cell-1,y+6*cell-1],radius=int(cell*.9),fill="white")
            d.rounded_rectangle([x+2*cell,y+2*cell,x+5*cell-1,y+5*cell-1],radius=int(cell*.6),fill=G)
    box=(L+1)*cell;bx=off+(lo-1)*cell+cell//2
    lg=LOGO.copy();lg.thumbnail((int(box*.9),int(box*.9)),Image.LANCZOS);img.paste(lg,(bx+(box-lg.width)//2,bx+(box-lg.height)//2),lg)
    return img
def scans(img,url):
    import numpy as np
    a=cv2.cvtColor(np.array(img),cv2.COLOR_RGB2BGR)
    for w in(1200,600,400,300):
        s=cv2.resize(a,(w,w),interpolation=cv2.INTER_AREA)
        if not any(D().detectAndDecode(s)[0]==url for D in(cv2.QRCodeDetector,cv2.QRCodeDetectorAruco)):return False
    return True
for k,u in CODES.items():
    for roundf in(True,False):
        for clear in(.24,.22,.2,.18):
            img=render(u,clear,roundf)
            if scans(img,u):break
        else:continue
        break
    else:raise SystemExit(f"{k}: no design scanned reliably")
    p=os.path.join(OUT,f"cef-qr-{k}.png");img.save(p,optimize=True);print(k,"ok","rounded" if roundf else "square",clear,u)
