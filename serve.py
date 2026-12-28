"""Serve this folder on 127.0.0.1: `python3 serve.py [port]`."""
import http.server
import sys


class Server(http.server.ThreadingHTTPServer):
    # A page asks for a few dozen files at once. The default queue of 5 drops
    # some when the machine is busy, and one missing module leaves a blank page.
    request_queue_size = 128


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
print(f'Open http://localhost:{port}/game/', flush=True)
Server(('127.0.0.1', port), http.server.SimpleHTTPRequestHandler).serve_forever()
