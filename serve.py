import http.server,socketserver,sys,os,functools
root,port=sys.argv[1],int(sys.argv[2])
import json as _j
KEY="abcdefghijkmnpqrstu2"
TEAM={"id":"CR-TEST","key":KEY,"teamname":"Roof Rats","lead":{"name":"Asha Rao","email":"asha@example.com"},"mates":[{"name":"Dev Shah","email":"dev@example.com"}],
      "dataLink":"","whatsapp":"","checkin":None,"submission":None,"slug":"cool-roofs","short":"Cool roofs","title":"6,000 cool roofs. Are they really there?","privateRepo":True,"needsResults":True,"needsBot":False}
def mock(body,fail):
    if fail:return b'{"ok":false,"error":"x"}',502
    d=_j.loads(body or b"{}");k=d.get("kind","")
    bad=lambda m:(_j.dumps({"ok":False,"error":m}).encode(),400)
    if k=="apply":return _j.dumps({"ok":True,"id":"CR-TEST","key":KEY}).encode(),200
    if k in("team","teamedit","checkin","submit"):
        if d.get("id")!="CR-TEST":return bad("That application ID and email don’t match.") if d.get("login") else bad("This team page link doesn’t work.")
        if d.get("key"):
            if d["key"]!=KEY:return bad("This team page link doesn’t work.")
        elif not(k=="team" and d.get("login") in [TEAM["lead"]["email"]]+[m["email"] for m in TEAM["mates"]]):return bad("That application ID and email don’t match.")
        if k=="teamedit":TEAM["mates"]=[{"name":m["name"],"email":m["email"]} for m in d.get("mates",[])];TEAM["teamname"]=d.get("teamname","")
        if k=="checkin":TEAM["checkin"]={"Submitted":"3 Jan 2027, 6:00 pm","Times sent":(TEAM["checkin"] or {}).get("Times sent",0)+1,"What did your team do in the first two weeks?":d.get("did",""),"Link to your progress PDF":d.get("proof",""),"Link to your table of 5 sites":d.get("table",""),"Link to your code":d.get("code",""),"Anything blocking you?":d.get("stuck","")}
        if k=="submit":TEAM["submission"]={"Submitted":"17 Jan 2027, 9:00 pm","Times sent":1,"Link to your code":d.get("repo",""),"My code is private (a private repository or Drive folder) and shared only with the mentor. None of the data is anywhere public.":"Yes" if d.get("private") else "No","Link to your PDF report":d.get("report",""),"Link to your results table":d.get("results",""),"Link to your 3-minute demo video":d.get("video",""),"Anything the mentor should know?":d.get("notes","")}
        return (_j.dumps({"ok":True,"team":TEAM}).encode() if k=="team" else b'{"ok":true}'),200
    return b'{"ok":true}',200
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_POST(self):
        n=int(self.headers.get("Content-Length",0));body=self.rfile.read(n)
        open(os.environ.get("POSTLOG","/dev/null"),"ab").write(body+b"\n")
        fail=os.path.exists(os.environ.get("FAILFLAG","/nonexistent"))
        msgf=os.environ.get("MSGFLAG","/nonexistent")
        if os.path.exists(msgf):
            out=('{"ok":false,"error":%s}'%__import__("json").dumps(open(msgf).read())).encode();code=400
        else:
            out,code=mock(body,fail)
        self.send_response(code);self.send_header("Content-Type","application/json");self.send_header("Content-Length",str(len(out)));self.end_headers();self.wfile.write(out)
    def send_head(self):
        p=self.translate_path(self.path)
        if os.path.isdir(p) and not os.path.exists(os.path.join(p,"index.html")) or (not os.path.exists(p)):
            self.send_response(404);self.send_header("Content-Type","text/html");b=open(os.path.join(root,"404.html"),"rb").read();self.send_header("Content-Length",str(len(b)));self.end_headers();import io;return io.BytesIO(b)
        return super().send_head()
socketserver.TCPServer.allow_reuse_address=True
socketserver.ThreadingTCPServer(("",port),functools.partial(H,directory=root)).serve_forever()
