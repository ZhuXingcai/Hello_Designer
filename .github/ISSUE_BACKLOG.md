# Initial GitHub Issue Backlog

This backlog captures the known defects discovered before GitHub management was enabled. Create GitHub Issues from these items and link future Pull Requests to the relevant issue.

## P0

### 1. 后端当前无法构建

**Type**: bug  
**Area**: backend, ci

`npm run build:server` fails because TypeScript reports implicit `any` errors in:

- `server/src/routes/summary.ts`
- `server/src/routes/weeks.ts`

**Verification**

- `npm run build:server`

### 2. 后端生产构建不产出 dist

**Type**: tech-debt  
**Area**: backend, deployment

`server/package.json` uses `tsc` for build, but `server/tsconfig.json` currently sets `noEmit: true`. Even after fixing type errors, production start may fail because `server/dist/index.js` is not emitted.

**Verification**

- `npm run build:server`
- `npm run start --workspace=server`

### 3. Docker 后端部署路径不可用

**Type**: bug  
**Area**: docker, deployment

`Dockerfile.server` runs the backend build and expects a runnable server artifact. The current backend build fails, and the `noEmit` config likely prevents `server/dist/index.js` from existing.

**Verification**

- `docker build -f Dockerfile.server .`
- Container smoke test

## P1

### 4. 生产依赖存在安全漏洞

**Type**: security  
**Area**: dependencies

`npm audit --omit=dev` reports production vulnerabilities including:

- `drizzle-orm <0.45.2`
- `express/qs`
- `uuid <11.1.1`

`drizzle-orm` and `uuid` upgrades may require breaking-change validation.

**Verification**

- `npm audit --omit=dev`
- Existing tests and build checks

### 5. notes 路由 weekId 校验不一致

**Type**: bug  
**Area**: backend, api

`server/src/routes/notes.ts` validates only that `weekId` is a string and duplicates week date computation instead of using `server/src/utils/week.ts`. Invalid formats can return 500 instead of 400.

**Verification**

- API integration tests for invalid `weekId`
- Existing note route tests

### 6. 图片上传日期未校验是否属于 weekId

**Type**: bug  
**Area**: backend, api

`server/src/routes/images.ts` validates the date format but does not verify that the date falls within the selected `weekId`. A client bug or manual request can write images into the wrong week.

**Verification**

- API integration tests for cross-week date uploads

### 7. 前端笔记状态可能和服务端脱节

**Type**: bug  
**Area**: frontend, state

`client/src/components/notes/NoteArea.tsx` initializes local state from props but does not sync when `weekId` or server notes update. Switching weeks or refreshing query data can show stale notes or overwrite newer server data.

**Verification**

- Frontend test for week switching
- Frontend test for server notes refresh while local input is clean/dirty

### 8. 图片上传轮询缺少失败兜底

**Type**: bug  
**Area**: frontend, upload

`client/src/hooks/useImageUpload.ts` polls until status is not `loading`. Temporary `getImage` failures can mark an already-saved image as failed, and long-running analysis has no maximum polling time.

**Verification**

- Hook tests for transient failure retry
- Hook tests for timeout behavior

## P2

### 9. API 集成测试缺失

**Type**: tech-debt  
**Area**: testing, api

Current tests focus on utils/services. Route-level behavior, 400/500 handling, and mock/real database differences are not covered.

**Verification**

- Add route-level integration tests
- Run `npm test -- --reporter=dot`

### 10. 仓库卫生和运行产物治理

**Type**: tech-debt  
**Area**: repo

The workspace contains runtime/build artifacts such as uploads and TypeScript build info. GitHub management needs clear ignore rules and a clean first commit.

**Verification**

- `git status --ignored --short`
- Confirm no `node_modules`, build outputs, secrets, or uploaded runtime files are tracked
