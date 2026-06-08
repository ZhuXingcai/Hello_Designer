# 修复后端生产构建 dist 输出

## Goal

修复 GitHub issue #2：`server/package.json` 的 build 当前运行 `tsc`，但 `server/tsconfig.json` 设置了 `noEmit: true`，导致后端生产构建不会输出 `server/dist/index.js`。本任务要让后端 build 产出可被 `npm run start --workspace=server` 使用的生产文件，同时保留开发 typecheck 能力。

## What I already know

* GitHub issue: https://github.com/ZevZhu/design-terminology-clipboard/issues/2
* 当前 `server/package.json`:
  * `build`: `tsc`
  * `start`: `node dist/index.js`
* 当前 `server/tsconfig.json` 设置 `noEmit: true`。
* Issue #1 已修复，`npm run build:server` 现在 typecheck 可通过。
* Docker 后端镜像问题属于 issue #3，不在本任务中修。

## Requirements

* 后端生产构建必须输出 `server/dist/index.js`。
* 开发 typecheck 能力必须保留。
* `npm run build:server` 必须继续作为 CI 的后端构建命令。
* `npm run start --workspace=server` 必须能使用 build 产物启动 Node 进程。
* 构建产物继续被 `.gitignore` 忽略，不提交 `server/dist`。

## Acceptance Criteria

* [ ] `npm run build:server` 通过。
* [ ] `server/dist/index.js` 存在。
* [ ] `npm run start --workspace=server` 能启动生产入口。
* [ ] `npm test -- --reporter=dot` 通过。
* [ ] GitHub PR CI 通过。
* [ ] GitHub issue #2 被关闭。

## Definition of Done

* 最小配置/脚本改动已提交。
* 本地验证结果已记录。
* PR 已创建、CI 通过、合并到 `main`。
* Trellis 任务归档并记录 session。

## Technical Approach

优先采用独立构建配置：保留 `server/tsconfig.json` 作为开发 typecheck 配置，新建 `server/tsconfig.build.json` 继承它并覆盖 `noEmit: false`、`outDir: dist`、`rootDir: src`。将 `server/package.json` 的 `build` 改为 `tsc -p tsconfig.build.json`，并增加 `typecheck` 脚本运行 `tsc --noEmit`。

## Out of Scope

* 不修改 Dockerfile.server；Docker 问题由 issue #3 跟进。
* 不修改 API 行为。
* 不修改数据库 schema。
* 不清理已有本地构建产物。

## Technical Notes

* Applicable spec indexes:
  * `.trellis/spec/design-terminology-clipboard-server/backend/index.md`
  * `.trellis/spec/guides/index.md`
* Verification commands:
  * `npm run build:server`
  * `Test-Path server/dist/index.js`
  * `npm run start --workspace=server`
  * `npm test -- --reporter=dot`
