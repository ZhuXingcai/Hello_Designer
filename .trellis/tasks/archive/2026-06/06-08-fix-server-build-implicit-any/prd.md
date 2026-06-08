# 修复后端构建隐式 any 错误

## Goal

修复 GitHub issue #1 中记录的后端 TypeScript 构建失败，使 `npm run build:server` 不再因为 `summary.ts` 和 `weeks.ts` 中的隐式 `any` 报错失败。

## What I already know

* GitHub issue: https://github.com/ZevZhu/design-terminology-clipboard/issues/1
* 当前失败命令：`npm run build:server`
* 已知错误：
  * `server/src/routes/summary.ts(64,39)`: `row` implicitly has an `any` type
  * `server/src/routes/summary.ts(64,44)`: `index` implicitly has an `any` type
  * `server/src/routes/weeks.ts(91,46)`: `note` implicitly has an `any` type
* 相关包：`design-terminology-clipboard-server`
* 相关层：backend

## Requirements

* 为触发 TS7006 的回调参数补足明确类型。
* 保持现有运行行为不变，不重构路由逻辑。
* 不处理 `server/tsconfig.json` 的 `noEmit` 问题；那属于 GitHub issue #2。
* 不处理 Docker 部署问题；那属于 GitHub issue #3。

## Acceptance Criteria

* [ ] `npm run build:server` 不再出现 issue #1 中列出的隐式 `any` 错误。
* [ ] `npm test -- --reporter=dot` 通过。
* [ ] 若 `npm run build:server` 仍失败，失败原因必须不是 issue #1 的三处 TS7006。
* [ ] GitHub issue #1 被更新或关闭，说明修复和验证结果。

## Definition of Done

* 最小代码改动已提交。
* 本地验证结果已记录。
* 变更已推送到 GitHub。
* 如 CI 仍失败，失败原因已与后续 issue 对应。

## Technical Approach

先复现构建错误，再阅读 `summary.ts`、`weeks.ts`、相关类型定义和相邻代码。只在必要位置补类型，优先复用已有 schema/type，而不是引入新抽象。

## Out of Scope

* 不修改数据库 schema。
* 不修改 API 响应结构。
* 不修改 Dockerfile。
* 不修复生产构建 `dist` 输出问题。

## Technical Notes

* Use `systematic-debugging`: reproduce -> inspect local types -> form hypothesis -> minimal fix -> verify.
* Applicable spec indexes:
  * `.trellis/spec/design-terminology-clipboard-server/backend/index.md`
  * `.trellis/spec/guides/index.md`
