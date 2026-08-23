# Agent Onboarding

本文档用于另一台机器上的 Agent 第一次接手本项目时快速建立上下文。项目的代码源、任务文档和协作记录通过 Git 同步；密钥、依赖目录、构建产物和运行时上传文件不进入 Git。

## 1. 首次接入

在新机器上执行：

```bash
git clone https://github.com/ZhuXingcai/Hello_Designer.git
cd Hello_Designer
npm ci
```

建议使用 Node.js 20。首次接入后先阅读：

1. `AGENTS.md`
2. `README.md`
3. `.trellis/workflow.md`
4. `AGENT_ONBOARDING.md`

然后加载 Trellis 上下文：

```bash
python ./.trellis/scripts/get_context.py
python ./.trellis/scripts/get_context.py --mode packages
python ./.trellis/scripts/task.py list --mine
```

Trellis 的当前会话指针是机器本地状态，不会仅因为任务目录被 Git 同步就自动出现在新机器上。如果要继续某个任务，先确认任务目录和 `prd.md`，再按当前机器的会话身份激活：

```bash
python ./.trellis/scripts/init_developer.py <developer-name>
python ./.trellis/scripts/task.py start .trellis/tasks/<task-dir>
```

不要在没有阅读 `prd.md` 的情况下直接重写任务目标，也不要把已经完成的任务重新打开。

## 2. 与主力开发机器协作

主力开发机器负责日常实现；其他机器用于接续开发、验证或处理独立任务。协作边界如下：

- GitHub 是唯一代码源，不通过网盘同步整个仓库。
- 每个任务使用独立分支；不要在两台机器同时修改同一个分支。
- 开始工作前执行 `git fetch origin` 和 `git pull --rebase`。
- 结束工作前运行定向验证，提交清晰的 commit，并在已获授权时 push。
- 发现未提交改动时先阅读 `git status` 和 `git diff`，保留其他人的改动；禁止使用 `git reset --hard` 或 `git checkout --` 覆盖未知改动。
- 任务、PRD、研究记录和 Trellis 规范属于项目上下文，应随代码一起维护。
- `.env`、API key、`node_modules`、`dist`、`server/uploads` 不应提交。

### GitHub 双账号切换

如果同一台机器上需要使用两个 GitHub 账号，先确认账号状态：

```bash
gh auth status --hostname github.com
```

登录第二个账号时使用设备登录：

```bash
gh auth login --hostname github.com --git-protocol https --web
```

之后按账号切换：

```bash
gh auth switch --hostname github.com --user ZhuXingcai
gh auth switch --hostname github.com --user ZevZhu
```

推送前确认当前账号和仓库权限：

```bash
gh auth status --hostname github.com
gh repo view ZhuXingcai/Hello_Designer --json nameWithOwner,viewerPermission
```

不要把 token 写入项目文件或 shell 脚本。`gh` 会把登录凭据保存在本机凭据存储中；另一台机器需要分别登录，不能依赖 Git 仓库同步凭据。

推荐的日常切换流程：

```bash
git fetch origin
git switch <task-branch>
git pull --rebase
npm ci                 # package-lock.json 或 package.json 变化时执行
```

完成交接时记录：当前分支、已完成内容、未完成内容、验证命令及结果、已知阻塞和下一步建议。优先写入对应 Trellis 任务的 `prd.md`、`research/` 或工作日志，不要只留在聊天记录里。

## 3. 开发前流程

这是一个 Trellis 项目。开始代码修改前：

1. 判断是否已有 active task。
2. 需求不清晰时使用 `trellis-brainstorm`，把结论写入 `prd.md`。
3. 开始实现前使用 `trellis-before-dev`，读取相关 `.trellis/spec/` 规范。
4. 多步任务使用 `update_plan`，任意时刻只保留一个 `in_progress` 步骤。
5. 修改完成后使用 `trellis-check` 做 spec、类型、测试和构建检查。
6. 若形成了新的工程约定，使用 `trellis-update-spec` 更新规范。

除非用户明确要求，否则不要擅自扩大到依赖升级、数据库 schema 迁移、CI 重构或无关 API 修复。

## 4. 本地运行

不依赖 PostgreSQL 和 AI key 的快速开发模式：

```bash
npm run dev:mock
```

也可以分别启动：

```bash
npm run dev:server
npm run dev:client
```

默认地址：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3000`
- 健康检查：`http://localhost:3000/api/health`

真实数据库模式需要 `DATABASE_URL`；AI provider 由 `AI_PROVIDER` 和对应 API key 决定。真实环境变量从 `.env.example` 复制，不要把实际值写回仓库。

## 5. 验证门禁

提交或声称可交付前，至少运行：

```bash
npm test -- --reporter=dot
npm run build:client
npm run build:server
git diff --check
```

Docker 相关改动还需要：

```bash
docker build -f Dockerfile.server .
docker run --rm -p 3000:3000 -e USE_MOCK=true -e AI_PROVIDER=mock <image-id>
curl http://localhost:3000/api/health
```

如果 Docker daemon、PostgreSQL 或外部 AI 服务不可用，必须在交接记录中写明具体未执行的命令和阻塞原因，不要把未验证的检查描述为通过。

## 6. 当前上下文（接入时请重新确认）

当前项目最近的工作集中在 Docker server 部署路径：

- 分支：`fix/3-docker-server-deploy-path`
- 任务：`.trellis/tasks/06-08-fix-docker-server-deploy-path/`
- 生产入口：`server/dist/index.js`
- 容器启动脚本：`server/scripts/docker-start.sh`

接手时以 GitHub 最新分支、`git status`、active task 和实际测试结果为准，不要假设上述状态仍然未变。
