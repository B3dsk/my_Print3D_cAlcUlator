"""Serve only the public calculator files on a trusted LAN."""
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class App(SimpleHTTPRequestHandler):
    def send_head(self):
        if self.path == '/':
            self.path = '/index.html'
        if self.path not in ('/index.html', '/style.css', '/ui.js', '/catalog.js', '/filament.js', '/calc.js', '/tests.html'):
            self.send_error(404)
            return
        return super().send_head()

if __name__ == '__main__':
    with ThreadingHTTPServer(('0.0.0.0', 8123), App) as server:
        for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
            print(f'Safari: http://{ip}:8123/')
        print('Stop: Ctrl+C')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
