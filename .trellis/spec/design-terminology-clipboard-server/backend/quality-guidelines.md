# Quality Guidelines

> Code quality standards for backend development.

---

## Overview

<!--
Document your project's quality standards here.

Questions to answer:
- What patterns are forbidden?
- What linting rules do you enforce?
- What are your testing requirements?
- What code review standards apply?
-->

(To be filled by the team)

---

## Forbidden Patterns

<!-- Patterns that should never be used and why -->

(To be filled by the team)

---

## Required Patterns

<!-- Patterns that must always be used -->

### Convention: Keep backend typecheck and production emit separate

**What**:

- `npm run typecheck --workspace=server` must run `tsc --noEmit`.
- `npm run build:server` must emit production files through `server/tsconfig.build.json`.
- The production entrypoint must be `server/dist/index.js`, matching `npm run start --workspace=server`.

**Why**: `server/tsconfig.json` intentionally keeps `noEmit: true` for development typecheck. Reusing it for production build makes `npm run build:server` report success without creating `server/dist/index.js`.

**Build contract**:

```json
{
  "scripts": {
    "build": "node scripts/clean-dist.mjs && tsc -p tsconfig.build.json && node scripts/prepare-dist.mjs",
    "typecheck": "tsc --noEmit",
    "start": "node dist/index.js"
  }
}
```

**Verification**:

```bash
npm run build:server
test -f server/dist/index.js
npm run typecheck --workspace=server
npm run start --workspace=server
```

On Windows PowerShell, use `Test-Path server/dist/index.js` instead of `test -f`.

### Convention: Keep the Docker backend entrypoint explicit

**What**:

- `Dockerfile.server` must start the compiled server through `server/scripts/docker-start.sh`.
- The Docker runtime entrypoint must remain `node server/dist/index.js` when launched from the repository root inside the image.
- `USE_MOCK=true` is the only Docker startup path that skips `drizzle-kit migrate`; real database mode runs migrations before the server starts.
- Shell scripts copied into Alpine images must keep LF line endings.

**Why**: Docker starts from the repository root, while `npm run start --workspace=server` starts from `server/`. Keeping the container entrypoint explicit prevents path drift and allows backend-only smoke tests to bypass PostgreSQL intentionally.

**Verification**:

```bash
docker build -f Dockerfile.server .
docker run --rm -p 3000:3000 -e USE_MOCK=true -e AI_PROVIDER=mock <image-id>
curl http://localhost:3000/api/health
```

CI must also include a backend Docker image build step so pull requests catch Dockerfile regressions even when local Docker is unavailable.

---

## Testing Requirements

<!-- What level of testing is expected -->

(To be filled by the team)

---

## Code Review Checklist

<!-- What reviewers should check -->

(To be filled by the team)
