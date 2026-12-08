"""Vercel entrypoint (Python runtime). Vercel serves the module-level ASGI `app`."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))  # make `app` importable

from app.main import create_app  # noqa: E402

app = create_app()
