# Fix Docker Server Deployment Path

## Goal

Make the backend Docker image build and start reliably after the server build output fix. This closes GitHub issue #3 by validating the image build, the runtime entrypoint, and the documented runtime environment contract.

## Requirements

* The backend Docker image must build from `Dockerfile.server` on a clean checkout.
* The production container must start the compiled server entrypoint at `server/dist/index.js`.
* Startup must run database migrations before serving traffic when using the real PostgreSQL compose stack.
* Runtime uploads must be stored under `/app/server/uploads` and remain compatible with the existing static `/uploads` route.
* Docker build context must exclude local dependency folders, build outputs, uploaded runtime files, logs, and secret env files.
* README and env examples must document the Docker runtime variables and smoke-test commands.
* The fix must stay scoped to Docker deployment path reliability. Do not perform dependency security upgrades or unrelated API validation fixes in this task.

## Acceptance Criteria

* [ ] `docker build -f Dockerfile.server .` succeeds.
* [ ] A backend container starts with the expected server entrypoint.
* [ ] `GET /api/health` returns a successful response from the running container.
* [ ] `docker compose` backend env requirements are documented.
* [ ] Existing project checks still pass or any skipped checks are explicitly explained.

## Definition of Done

* Dockerfile and compose behavior are verified locally where the environment supports Docker.
* GitHub Actions verifies the backend Docker image build on pull requests.
* Relevant documentation is updated.
* Trellis quality check is run before completion.
* Changes are committed on a GitHub issue branch and opened as a PR linked to issue #3.

## Technical Approach

Use the newly fixed server production build as the container contract: `npm run build --workspace=server` emits `server/dist/index.js`, and the container starts that artifact from the repository root. Add a root `.dockerignore` so Docker builds are deterministic and do not upload local `node_modules`, generated bundles, TypeScript build metadata, runtime uploads, or secrets.

Keep migrations in the server startup command for the compose PostgreSQL path because `docker-compose.yml` already waits for the database health check and supplies `DATABASE_URL=postgresql://postgres:postgres@db:5432/design_clipboard`.

## Decision (ADR-lite)

**Context**: Issue #3 originally combined two failures: backend TypeScript build did not emit a production artifact, and Docker expected `server/dist/index.js`. Issues #1 and #2 fixed the build and dist output; this task validates and hardens the Docker path.

**Decision**: Keep the existing entrypoint shape but verify it against the emitted artifact, add Docker context hygiene, and document the environment/runtime contract.

**Consequences**: The container remains simple and compatible with the current compose stack. A future task can optimize image size with a multi-stage production install if needed.

## Out of Scope

* Production dependency security upgrades from audit findings.
* Notes/week/date validation fixes.
* Frontend upload polling changes.
* Full deployment automation outside the local Docker/compose contract.

## Technical Notes

* GitHub issue: https://github.com/ZevZhu/design-terminology-clipboard/issues/3
* Relevant files inspected: `Dockerfile.server`, `docker-compose.yml`, `.env.example`, `server/package.json`, `server/src/index.ts`, `server/src/db/index.ts`, `drizzle.config.ts`, `README.md`.
* `server/src/index.ts` serves uploads from `path.join(__dirname, '..', 'uploads')`; with compiled output under `server/dist`, that resolves to `/app/server/uploads`.
* `server/package.json` starts with `node dist/index.js` when run from `server/`; `Dockerfile.server` starts with `node server/dist/index.js` when run from repo root.
* There is currently no root `.dockerignore`.
