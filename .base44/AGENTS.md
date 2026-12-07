# Base44 sandbox notes

`jrnl` is a Python CLI application (no web UI, no database, no external services),
so the sandbox runs a single long-lived container with the repo bind-mounted.

## Environment

- Compose file: `docker-compose.base44.yml`, one service `jrnl` (python:3.12-slim).
  On start it installs poetry 2.x and `poetry install --with dev`, then idles so
  commands can be run with `docker compose exec`.
- The host sandbox has no Python runtime: run the CLI, linters and tests inside the
  container.
- Nothing is published on host port 3000 (there is no HTML page), so the Base44
  preview intentionally stays on its loading screen.

## Commands

```bash
docker compose -f docker-compose.base44.yml up -d --build
docker compose -f docker-compose.base44.yml exec -T jrnl poetry run jrnl --help
docker compose -f docker-compose.base44.yml exec -T jrnl poetry run poe lint
docker compose -f docker-compose.base44.yml exec -T jrnl poetry run pytest -n0 tests/unit
```

The test suite defaults to `-n=auto` (pytest-xdist); use `-n0` when debugging.

## Quirks

- `jrnl.config.save_config()` writes to the real `~/.config/jrnl/jrnl.yaml` when no
  `alt_config_path` is given (see `CLAUDE.md`). Never run ad-hoc snippets against
  config/journal paths; reproduce through `tests/` fixtures, or pass an explicit
  `alt_config_path` under `/tmp`.
- `poetry install` runs on every container start, so lockfile changes are picked up
  automatically; only dependency *directory* layout changes need a rebuild.
