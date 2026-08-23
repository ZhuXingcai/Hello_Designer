# Design Terminology Clipboard

Weekly-organized design terminology clipboard web application.

For a new development machine or agent, start with [AGENT_ONBOARDING.md](./AGENT_ONBOARDING.md).

## Development

Install dependencies:

```bash
npm ci
```

Run the mock development environment:

```bash
npm run dev:mock
```

Run client and server separately:

```bash
npm run dev:client
npm run dev:server
```

## Verification

Use these commands before opening a pull request:

```bash
npm test -- --reporter=dot
npm run build:client
npm run build:server
```

All three commands are expected to pass before a pull request is opened.

## Docker

Build the backend image:

```bash
docker build -f Dockerfile.server .
```

Run the full local stack:

```bash
docker compose up --build
```

The compose backend uses PostgreSQL from the `db` service:

```text
DATABASE_URL=postgresql://postgres:postgres@db:5432/design_clipboard
PORT=3000
AI_PROVIDER=mock
```

On startup, the backend container runs `drizzle-kit migrate` before launching `node server/dist/index.js`. Set `USE_MOCK=true` only for backend-only smoke tests that intentionally bypass PostgreSQL and migrations.

For a backend-only container smoke test without PostgreSQL, run the image with mock mode:

```bash
docker run --rm -p 3000:3000 -e USE_MOCK=true -e AI_PROVIDER=mock <image-id>
```

Then verify:

```bash
curl http://localhost:3000/api/health
```

## GitHub Workflow

Development is managed through GitHub:

1. Create or pick an Issue for each bug fix, feature, or technical debt item.
2. Create a short-lived branch from `main`.
3. Open a Pull Request with the PR template filled in.
4. Run local verification and wait for GitHub Actions.
5. Merge only after the change is reviewed and CI status is understood.

Trellis remains the local AI development context system. Link the related Trellis task in each PR when applicable.

## Repository Hygiene

Do not commit:

- `.env` or other secret files
- `node_modules`
- build outputs such as `dist`, `client/dist`, `client/dist-node`, `server/dist`
- TypeScript incremental files such as `*.tsbuildinfo`
- uploaded runtime files under `server/uploads`
