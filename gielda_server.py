"""
Lokalny serwer dla strony gielda-live.html.

Uruchomienie (Python 3, bez dodatkowych pakietów):
    python gielda_server.py
Strona otworzy się pod adresem http://localhost:8000/gielda-live.html

Serwer udostępnia pliki z folderu, w którym leży ten skrypt, oraz
pośredniczy w pobieraniu danych z Yahoo Finance (/api/yahoo?url=...),
dzięki czemu przeglądarka nie blokuje zapytań (CORS).
Działa tylko lokalnie (127.0.0.1) i tylko dla adresów finance.yahoo.com.
"""
import http.server
import json
import os
import socketserver
import threading
import urllib.parse
import urllib.request
import webbrowser

PORT = 8000
HERE = os.path.dirname(os.path.abspath(__file__))
ALLOWED_HOSTS = {"query1.finance.yahoo.com", "query2.finance.yahoo.com"}
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=HERE, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/yahoo":
            return self.proxy_yahoo(parsed)
        if parsed.path == "/favicon.ico":          # brak ikonki – odpowiedz bez błędu
            self.send_response(204)
            self.end_headers()
            return
        return super().do_GET()

    def proxy_yahoo(self, parsed):
        target = urllib.parse.parse_qs(parsed.query).get("url", [""])[0]
        t = urllib.parse.urlparse(target)
        if t.scheme != "https" or t.hostname not in ALLOWED_HOSTS:
            return self.send_json(400, {"error": "Niedozwolony adres"})
        try:
            req = urllib.request.Request(target, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=15) as r:
                body = r.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except Exception as e:  # noqa: BLE001
            self.send_json(502, {"error": str(e)})

    def send_json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        first = str(args[0]) if args else ""
        if "/api/yahoo" in first or "favicon.ico" in first:
            return
        super().log_message(fmt, *args)


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    url = f"http://localhost:{PORT}/gielda-live.html"
    with Server(("127.0.0.1", PORT), Handler) as httpd:
        print(f"Serwer działa: {url}  (Ctrl+C aby zatrzymać)")
        threading.Timer(1.0, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nZatrzymano.")
