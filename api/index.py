"""Vercel entry point: serves every /api route except /api/ask."""

import sys
from pathlib import Path

# Vercel runs this file on its own, so make the repository root importable first.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from api._core.main import app

__all__ = ["app"]
