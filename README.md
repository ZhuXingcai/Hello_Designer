# Design Terminology Clipboard

Weekly-organized design terminology clipboard web application.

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

The server build is currently a known failing check and is tracked in the GitHub issue backlog.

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
