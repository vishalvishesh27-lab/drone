"""CHAKRA RESQ local development server.

Serves the static website from the repository root while mapping `/videos/*`
directly to `public/videos/*` and supporting HTTP Range requests for smooth
local HTML5 video playback and seeking.
"""

from __future__ import annotations

import argparse
import mimetypes
import os
import posixpath
import re
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

ROOT_DIR = Path(__file__).resolve().parent
PUBLIC_VIDEOS_DIR = ROOT_DIR / "public" / "videos"
RANGE_RE = re.compile(r"bytes=(\d*)-(\d*)")


class ChakraResqHandler(SimpleHTTPRequestHandler):
    """HTTP request handler with /videos -> public/videos mapping and Range support."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".svg": "image/svg+xml",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
    }

    def translate_path(self, path: str) -> str:
        clean_path = unquote(path.split("?", 1)[0].split("#", 1)[0])
        normalized = posixpath.normpath(clean_path)

        if normalized == "/videos" or normalized.startswith("/videos/"):
            rel = normalized[len("/videos"):].lstrip("/")
            parts = [p for p in rel.split("/") if p and p not in (".", "..")]
            return str(PUBLIC_VIDEOS_DIR.joinpath(*parts))

        return super().translate_path(path)

    def end_headers(self) -> None:
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self) -> None:
        range_header = self.headers.get("Range")
        if not range_header:
            super().do_GET()
            return

        file_path = Path(self.translate_path(self.path))
        if not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        file_size = file_path.stat().st_size
        match = RANGE_RE.match(range_header.strip())
        if not match:
            self.send_error(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            return

        start_str, end_str = match.groups()
        if start_str == "" and end_str == "":
            self.send_error(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            return

        if start_str == "":
            suffix_len = int(end_str)
            start = max(0, file_size - suffix_len)
            end = file_size - 1
        else:
            start = int(start_str)
            end = int(end_str) if end_str else file_size - 1

        if start >= file_size or end < start:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{file_size}")
            self.end_headers()
            return

        end = min(end, file_size - 1)
        length = end - start + 1
        ctype, _ = mimetypes.guess_type(str(file_path))
        content_type = ctype or "application/octet-stream"

        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
        self.send_header("Content-Length", str(length))
        self.end_headers()

        with file_path.open("rb") as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                chunk = f.read(min(65536, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except BrokenPipeError:
                    break
                remaining -= len(chunk)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run CHAKRA RESQ local web server.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument(
        "--port",
        type=int,
        default=int(os.environ.get("PORT", "8000")),
        help="Port to listen on (default: 8000)",
    )
    args = parser.parse_args()

    PUBLIC_VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
    handler = partial(ChakraResqHandler, directory=str(ROOT_DIR))
    server = ThreadingHTTPServer((args.host, args.port), handler)
    print(f"CHAKRA RESQ server running at http://{args.host}:{args.port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down CHAKRA RESQ server.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
