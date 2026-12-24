# Samir Karavadara: portfolio

Portfolio of a Python backend developer. The website is Next.js, and its backend is a typed, tested FastAPI service.

## Run it

```powershell
pnpm install
py -3.12 -m venv .venv
.venv\Scripts\activate           # macOS and Linux: source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
copy .env.example .env           # macOS and Linux: cp .env.example .env
pnpm dev:all
```

Website: <http://localhost:3000>. API docs: <http://localhost:3000/api/docs>.
