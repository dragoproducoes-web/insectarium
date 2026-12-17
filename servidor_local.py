#!/usr/bin/env python3
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import threading, webbrowser, time, os
os.chdir(Path(__file__).resolve().parent)
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control","no-cache")
        super().end_headers()
    def log_message(self, fmt, *args): pass
server=ThreadingHTTPServer(("127.0.0.1",8765),Handler)
url="http://127.0.0.1:8765/index.html"
def open_browser():
    time.sleep(0.8)
    webbrowser.open(url)
threading.Thread(target=open_browser,daemon=True).start()
print("\nINSECTARIUM pronto. Se nao abrir, acesse:",url,flush=True)
print("Mantenha esta janela aberta. Ctrl+C encerra.\n",flush=True)
try: server.serve_forever()
except KeyboardInterrupt: print("\nINSECTARIUM encerrado.")
finally: server.server_close()
