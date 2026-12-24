"""Writes one JSON Schema per content file to content/schemas/, from the Pydantic models.

Run it after changing a model:  pnpm gen:types
"""

import json
import sys
from pathlib import Path

from pydantic import TypeAdapter

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from api._core.services.content_loader import CONTENT_FILES  # noqa: E402

OUTPUT = ROOT / "content" / "schemas"


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, content_type in CONTENT_FILES.items():
        schema = TypeAdapter(content_type).json_schema(by_alias=True)
        schema["$schema"] = "https://json-schema.org/draft/2020-12/schema"
        target = OUTPUT / f"{name}.schema.json"
        text = json.dumps(schema, indent=2, ensure_ascii=False) + "\n"
        target.write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {len(CONTENT_FILES)} schemas to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
