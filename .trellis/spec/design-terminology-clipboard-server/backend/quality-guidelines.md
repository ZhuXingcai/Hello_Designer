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

---

## Testing Requirements

<!-- What level of testing is expected -->

(To be filled by the team)

---

## Code Review Checklist

<!-- What reviewers should check -->

(To be filled by the team)
