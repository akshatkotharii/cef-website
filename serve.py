import http.server,socketserver,sys,os,functools
root,port=sys.argv[1],int(sys.argv[2])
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
            import json as _j;k=_j.loads(body or b"{}").get("kind","")
            out=b'{"ok":false,"error":"x"}' if fail else (b'{"ok":true,"id":"CR-TEST"}' if k=="apply" else b'{"ok":true}');code=502 if fail else 200
        self.send_response(code);self.send_header("Content-Type","application/json");self.send_header("Content-Length",str(len(out)));self.end_headers();self.wfile.write(out)
    def send_head(self):
        p=self.translate_path(self.path)
        if os.path.isdir(p) and not os.path.exists(os.path.join(p,"index.html")) or (not os.path.exists(p)):
            self.send_response(404);self.send_header("Content-Type","text/html");b=open(os.path.join(root,"404.html"),"rb").read();self.send_header("Content-Length",str(len(b)));self.end_headers();import io;return io.BytesIO(b)
        return super().send_head()
socketserver.TCPServer.allow_reuse_address=True
socketserver.ThreadingTCPServer(("",port),functools.partial(H,directory=root)).serve_forever()
