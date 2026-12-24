"""Vercel entry point for /api/ask: the same app with a longer time limit (see vercel.json)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from api._core.main import app

__all__ = ["app"]
