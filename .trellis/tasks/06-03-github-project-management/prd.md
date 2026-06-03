# 使用 GitHub 管理项目开发

## Goal

将当前项目纳入 GitHub 管理，建立基础版本控制、远程仓库、CI 检查、Issue/PR 工作流和项目治理规则，让后续缺陷修复和功能开发可以按可追踪、可回滚、可验证的方式推进。

## What I already know

* 当前工作区根目录还不是 Git 仓库，`git status` 返回 `fatal: not a git repository`。
* 根目录已有 `.gitignore`，已忽略 `node_modules/`、构建产物、环境文件和 `server/uploads/*`。
* 根目录已有 `package-lock.json`，CI 可以优先使用 `npm ci`。
* 根 `package.json` 提供 `test`、`build:client`、`build:server` 脚本。
* 当前已知 `npm run build:server` 失败，第一版 CI 可能先暴露红灯，待后续修复任务转绿。
* 当前没有发现 `.github` 工作流目录。
* 本机已安装 GitHub CLI：`gh version 2.89.0`。
* 项目已有 Trellis 任务管理目录 `.trellis/`，可与 GitHub Issue/PR 形成双轨管理。

## Assumptions

* GitHub 仓库应以当前根目录 `D:\My_projects\design-terminology-clipboard` 为单一仓库根。
* 第一版目标是建立轻量但完整的 GitHub 管理基础，而不是一次性修复全部业务缺陷。
* 默认分支使用 `main`。
* 首个远程仓库默认建议设为 private，除非用户明确希望公开。

## Open Questions

* 已确认：采用“本地 Git + GitHub private 远程”方案。

## Requirements

* 初始化 Git 仓库，并设置默认分支为 `main`。
* 通过 GitHub CLI 创建或连接 GitHub private 远程仓库。
* 确认 `.gitignore` 能覆盖依赖目录、构建产物、环境文件、上传文件和本地工具产物。
* 添加 GitHub Actions CI，至少运行 `npm ci`、`npm test -- --reporter=dot`、`npm run build:client`、`npm run build:server`。
* 添加 Issue 模板，用于 bug、feature、technical debt。
* 添加 Pull Request 模板，要求说明改动、验证命令、风险和关联 Issue/Trellis task。
* 建立基于 Issue/PR 的开发规则：每个修复或功能对应 Issue，PR 通过 CI 后合并。
* 将已发现缺陷整理成 GitHub Issues 或可导入的 issue backlog。
* 不提交密钥、`.env`、`node_modules`、运行上传文件和构建产物。

## Acceptance Criteria

* [ ] 根目录存在 Git 仓库，默认分支为 `main`。
* [ ] GitHub 远程仓库已创建或已连接，`origin` 指向正确地址。
* [ ] `.github/workflows/ci.yml` 存在，并覆盖 test/client build/server build。
* [ ] `.github/ISSUE_TEMPLATE/` 存在 bug、feature、tech debt 模板。
* [ ] `.github/pull_request_template.md` 存在。
* [ ] 首个 commit 只包含应纳入版本控制的源码、配置、文档和 Trellis 任务文件，不包含依赖、上传文件、构建产物或密钥。
* [ ] 若执行 push，GitHub 远程可以看到初始代码和 CI 运行记录。

## Definition of Done

* Git 状态可解释，未跟踪文件已按“纳入版本控制 / 忽略 / 暂不处理”分类。
* GitHub Actions 已创建并能在 push/PR 上触发。
* 如 CI 因已知后端构建缺陷失败，失败原因需在后续 issue 中明确记录。
* README 或项目治理文档说明基本开发流程。
* 不执行破坏性清理，不删除上传文件，除非用户后续明确确认。

## Technical Approach

推荐采用“先建仓库治理基础，再逐个 issue 修复缺陷”的方式：

1. 本地初始化 Git，先用 `.gitignore` 保护运行产物和敏感文件。
2. 新增 GitHub Actions、Issue 模板和 PR 模板。
3. 生成初始 backlog，把已发现的构建、部署、安全、数据一致性、前端状态和测试缺陷拆成 issues。
4. 创建 GitHub 远程仓库并 push 初始提交。
5. 后续每个缺陷走 issue -> branch -> PR -> CI -> review -> merge。

## Decision (ADR-lite)

**Context**: 当前项目没有 Git 仓库，运行产物和依赖目录已经混在工作区中，且后续有一批需要分阶段修复的缺陷。

**Decision**: 使用 GitHub 作为版本控制与协作入口，Trellis 保留为本地 AI 协作和任务上下文系统。GitHub Issue/PR 面向代码历史、CI 和发布追踪；Trellis 面向实现过程中的规格、上下文和经验沉淀。

**Consequences**: 需要维护 GitHub 与 Trellis 的对应关系。PR 模板中应要求填写关联 Issue 和 Trellis task，避免双轨信息脱节。

**User Decision**: 采用方案 1：初始化本地 Git，创建 GitHub private 仓库，添加 CI/Issue/PR 模板，首个 commit 并 push。

## Out of Scope

* 本任务不直接修复后端构建失败、Docker 启动失败、安全依赖漏洞或前端业务缺陷。
* 本任务不删除 `server/uploads` 中的现有图片。
* 本任务不公开仓库，除非用户明确选择 public。
* 本任务不配置部署平台，如 Vercel、Render、Fly.io 或服务器自动部署。

## Technical Notes

* Relevant files inspected: `package.json`, `client/package.json`, `server/package.json`, `.gitignore`。
* Existing scripts: `npm test -- --reporter=dot`, `npm run build:client`, `npm run build:server`。
* Known issue: `build:server` currently fails because of TypeScript errors and likely `noEmit` build config.
* GitHub CLI exists locally, but authentication and remote repository creation still need user approval.
