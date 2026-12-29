# Samir Karavadara: portfolio

[![CI](https://github.com/samir00777/Samir/actions/workflows/ci.yml/badge.svg)](https://github.com/samir00777/Samir/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

The portfolio of a Python backend developer. The website is Next.js, and its backend is a typed, tested FastAPI service that you can call from the home page.

![The home page: the headline, a short introduction and real code from a project](docs/home.webp)

## How it fits together

```mermaid
flowchart LR
  Browser --> Next["Next.js on Vercel"]
  Next -->|"/api/*"| API["FastAPI function"]
  Content[("content/*.json, *.mdx")] --> Next
  Content --> API
  API --> Neon[("Neon Postgres")]
  API --> Upstash[("Upstash Redis")]
  API --> Resend["Resend (email)"]
  API --> GitHub["GitHub API"]
  API -.->|"optional"| LLM["Language model"]
```

Every service has a local stand-in, so the project runs without any account: SQLite, limits in memory, and emails written to the log.

| Part               | Why                                                                               |
| ------------------ | --------------------------------------------------------------------------------- |
| FastAPI, Pydantic  | One set of typed models checks the content, the requests and the answers.         |
| SQLModel, Postgres | Contact messages are stored before they are emailed, and deleted after 12 months. |
| Upstash Redis      | Rate limits and the GitHub cache are shared between serverless functions.         |
| Next.js, React     | Pages are rendered on the server and work without JavaScript.                     |
| TypeScript         | Its content types are generated from the Pydantic models.                         |
| Tailwind CSS       | Colours, sizes and motion come from one set of variables.                         |
| Playwright, axe    | Every page is checked in both themes, for keyboards and for screen readers.       |

Why things are the way they are: [docs/DECISIONS.md](docs/DECISIONS.md).

## Run it

**Windows:** double-click `start.cmd`. The first start installs everything. It needs [Node.js 24](https://nodejs.org), `npm install --global pnpm`, and either [uv](https://docs.astral.sh/uv/) or Python 3.12.

**By hand, in PowerShell:**

```powershell
pnpm install
uv venv --python 3.12 .venv      # or: py -3.12 -m venv .venv
uv pip install -r requirements.txt -r requirements-dev.txt
copy .env.example .env
pnpm dev:all
```

**macOS and Linux:** the same, with `cp .env.example .env`.

Website: <http://localhost:3000>. API docs: <http://localhost:3000/api/docs>. If port 8000 is taken, set `API_PORT` in `.env`.

## Change the content

Texts live in `content/`. The website and the API read the same files. Run `pnpm check:content` after a change: it names the file and what is wrong with it.

| To do this               | Change this                                                                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a project            | Copy a `.json` and `.mdx` pair in `content/projects/`. The file name is the `slug`. Set `"published": true` when it is ready.                                                                 |
| Add or change your photo | Save it as `public/samir.jpg` (or `.png`, `.webp`) and start the site again. It appears on the About page, cut to a square. Remove the location from a phone photo first: the file is public. |
| Add a screenshot         | Put it in `public/work/<slug>/` and list it under `screenshots`, with a text that says what the picture shows.                                                                                |
| Change a number          | Edit `metrics` in the project, or `content/home.json`. Every number needs a `receipt`: a link to its proof.                                                                                   |
| Publish a note           | In `content/notes/`, set `"draft": false` and a `published_on` date. The Notes page appears with the first one.                                                                               |
| Update "Now"             | Edit `content/now.json`.                                                                                                                                                                      |
| Change the availability  | Edit `availability` in `content/profile.json`.                                                                                                                                                |
| Change the résumé        | Edit the same content, then run the site and `pnpm resume:pdf`.                                                                                                                               |
| Change a code excerpt    | Edit `content/code/<id>.txt`, then run `pnpm gen:code`.                                                                                                                                       |
| Change the shape of data | Edit the models in `api/_core/models/content.py`, then run `pnpm gen:types`.                                                                                                                  |

## Check it

```powershell
pnpm lint; pnpm typecheck; pnpm check:content; pnpm test
pnpm build; pnpm test:e2e        # $env:ALL_BROWSERS = 1 adds Firefox, WebKit and an iPhone
.venv\Scripts\activate
ruff check .; mypy --strict api/_core; pytest --cov=api/_core
```

GitHub Actions runs all of it for every push, builds the API container, and looks for known vulnerabilities and leaked secrets. The API tests must cover at least 90 percent of the code.

It also compares every page with a reviewed picture (`tests/visual`). After a change of the design, push a branch called `update-pictures`: a workflow adds the new pictures to it, ready to look at and merge.

## The API

| Address                    | Answer                                               |
| -------------------------- | ---------------------------------------------------- |
| `GET /api/profile`         | Who Samir is and what he is open to                  |
| `GET /api/projects`        | All projects, with filters                           |
| `GET /api/projects/{slug}` | One project                                          |
| `GET /api/skills`          | Skills and the projects that prove them              |
| `GET /api/experience`      | Internship, education and certifications             |
| `GET /api/github/activity` | Latest commits and languages                         |
| `GET /api/health`          | Service status                                       |
| `POST /api/contact`        | Stores and emails a message, with limits per visitor |
| `POST /api/ask`            | The optional assistant, answers with its sources     |

## Put it online

1. Import the repository in [Vercel](https://vercel.com/new). `vercel.json` sets up the website and the Python functions.
2. Add the settings from [.env.example](.env.example), with `ENVIRONMENT=production` and your address in `SITE_URL` and `NEXT_PUBLIC_SITE_URL`.
3. For the contact form, set `RESEND_API_KEY` (or the `SMTP_` values), `CONTACT_FROM_EMAIL`, `IP_HASH_SALT` and `DATABASE_URL`.
4. Optional: Upstash Redis, a GitHub token for the contribution calendar, Sentry, and the assistant.

The API also runs anywhere as a container: `docker build -t portfolio-api .`

## Licence

The code is under the [MIT licence](LICENSE). The texts, screenshots and résumé belong to Samir Karavadara. The Clash Display font is downloaded during installation, under its own licence.
