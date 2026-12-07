# Base44 sandbox notes

The repository holds two things: the original `jrnl` Python CLI (repo root) and
**Trail Journal**, a small web app in `web/` + `api/`.

## Services (`docker-compose.base44.yml`)

- `web` — Vite + React dev server on host port **3000** (the preview entry point).
  Proxies `/api` to the API service, so the browser only ever talks to one origin
  and the session cookie stays same-origin.
- `api` — Express + `node:sqlite` on port 8000 (internal only). Data lives in the
  `trail-data` volume at `/data/trail-journal.db`; the schema is created on boot in
  `api/src/db.js`, so there are no migrations to run.
- `jrnl` — the repo's Python CLI, kept for the original project:
  `docker compose -f docker-compose.base44.yml exec -T jrnl poetry run pytest -n0 tests/unit`

App services run `npm ci` on start and then their dev server, so dependency changes
apply on restart. Source is bind-mounted; `node_modules` lives in named volumes so it
never lands in the repo.

## Google sign-in

- `GOOGLE_CLIENT_ID` is read from `.env.base44-defaults` (public OAuth client id),
  with `/run/base44/app.env` listed last so a value saved in the Secrets dashboard
  overrides it. The browser gets it from `GET /api/config`.
- The API verifies the Google ID token (`google-auth-library`, audience = client id)
  and stores a session in SQLite behind an httpOnly cookie.
- **The Google Cloud OAuth client must list the app's origins** under
  *Authorized JavaScript origins* — `http://localhost:3000` and the preview origin
  `https://3000-<sandbox suffix>…` — otherwise the button opens a popup that fails
  with `origin_mismatch`. The preview origin changes per sandbox.
- Sign-in cannot be automated here (no Google account in the sandbox browser), so
  signed-in screens and the Google callback need a manual check.

## jrnl (the original Python CLI)

```bash
docker compose -f docker-compose.base44.yml exec -T jrnl poetry run jrnl --help
docker compose -f docker-compose.base44.yml exec -T jrnl poetry run pytest -n0 tests/unit
```

The test suite defaults to `-n=auto` (pytest-xdist); use `-n0` when debugging.
`jrnl.config.save_config()` writes to the real `~/.config/jrnl/jrnl.yaml` when no
`alt_config_path` is given (see `CLAUDE.md`) — reproduce through `tests/` fixtures.

## Checks used

```bash
curl -s localhost:3000/api/config          # client id reaches the browser
curl -s localhost:3000/api/hikes           # public feed + stats
curl -si -X POST localhost:3000/api/hikes  # 401 without a session
```
