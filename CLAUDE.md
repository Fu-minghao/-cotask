# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CoTask** — 校园小组作业协作管理平台。专为大学生设计的小组作业协作工具，解决任务分配不清、贡献不均、deadline 前夜通宵的核心痛点。

## 修改原则

每次修改代码，尽量用最小限度代码来解决问题，改动前先思考如果不确定请询问而非猜测，改完后告诉改了什么地方，有什么影响

## Development Commands

```bash
# 安装依赖
pnpm install

# 配置环境变量（.env 放在仓库根目录，不在 packages/server/ 下）
cp .env.example .env
# 必填：DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET（用 openssl rand -base64 48 生成）

# 启动 PostgreSQL（Docker 或本地安装均可，端口 5432，密码 postgres）
docker run --name cotask-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cotask -p 5432:5432 -d postgres

# 初始化数据库（创建表）
pnpm db:push

# 启动全部开发服务器
pnpm dev            # 前端 localhost:3000 + 后端 localhost:8000
pnpm dev:web        # 仅前端
pnpm dev:server     # 仅后端

# Prisma 工具
pnpm db:generate    # schema 变更后重新生成 Prisma Client
pnpm db:push        # 同步 schema 到数据库（开发用，不用写 migration）
pnpm db:studio      # 图形化数据库管理
pnpm db:seed        # 种子数据（当前无种子文件）

# 构建
pnpm build          # 构建所有包（server: tsc, web: tsc + vite build）

# Lint
pnpm lint           # lint 所有包

# 类型检查（无测试框架，用此替代）
npx tsc --noEmit -p packages/web/tsconfig.json     # 前端类型检查
npx tsc --noEmit -p packages/server/tsconfig.json  # 后端类型检查
```

## Architecture

pnpm workspace monorepo，三个包：

- **`packages/shared`** — 前后端共享：类型定义（User/Project/Task/Contribution）、常量（TaskStatus/Priority/Role）、工具函数。通过 `@cotask/shared` 导入，直接引用源码（`exports: "./src/index.ts"`），无需构建。
- **`packages/server`** — Express + TypeScript 后端。ESM 模块（`"type": "module"`），用 `tsx watch` 开发。**导入路径必须加 `.js` 后缀**（如 `import { env } from './config/env.js'`）。
- **`packages/web`** — React 18 + Vite 前端。`@` 路径别名指向 `src/`，开发时通过 Vite proxy 转发 `/api` 和 `/socket.io` 到后端。

### 后端约定

- 路由：`src/routes/`，按资源拆分，统一挂载在 `/api` 下
- 控制器：`src/controllers/`，处理请求/响应
- 服务：`src/services/`，业务逻辑
- 中间件：`src/middleware/`，auth（JWT Bearer）、rbac（角色）、validate（Zod）、error
- API 响应格式：`{ code: 0, message: 'success', data: ... }`（通过 `src/utils/response.ts` 的 `success()` 和 `error()` 函数）
- 错误处理：抛出 `AppError(statusCode, message)` 会被全局 errorHandler 捕获并返回对应状态码
- 认证：JWT access token，通过 Authorization: Bearer header 传递；refresh token 通过 httpOnly cookie 传递。auth 中间件解码后将 `userId` 挂载到 `req.userId`
- Socket.IO：`src/socket/service.ts` 提供事件发射函数，`src/socket/handlers/presence.ts` 处理连接/断开
- 请求校验：路由文件中用 Zod schema 定义，通过 `validate(schema)` 中间件应用
- 数据库：`src/config/database.ts` 使用 Prisma 单例模式（`globalThis` 缓存，开发环境热重载时避免连接耗尽）。schema 在 `prisma/schema.prisma`，用 `prisma db push` 同步（开发阶段不用 migration）
- RBAC 中间件：`requireRole(...roles)` 和 `requireMember()` 都已包含 try/catch，错误通过 `next(err)` 传递
- Prisma 错误码映射（`error.middleware.ts`）：P2002→409（唯一约束冲突）、P2025→404（记录不存在）、P2003→400（关联数据不存在）

### 前端约定

- 状态管理：Zustand，按功能域拆分 store（`features/*/*.store.ts`）
- 页面组件：`src/pages/`（薄层，re-export 自 `src/features/*/`）
- 功能组件：`src/features/*/`（包含 page、store、api、子组件）
- 布局：`src/components/layout/`（AuthLayout 登录页，AppLayout 主应用，ProtectedRoute 鉴权，Sidebar 项目侧边导航）
- UI 基础组件：`src/components/ui/`（Button/Input/Modal/Badge/Avatar/Spinner）
- CSS 组件类：`index.css` 定义了 `btn-primary`、`btn-secondary`、`btn-ghost`、`input`、`card`，可直接在 JSX 中使用
- 拖拽看板：`@dnd-kit`（DndContext + useDroppable 列 + useSortable 卡片）
- HTTP 请求：axios 实例 `src/lib/api.ts`，自动附加 Bearer token，401 时自动刷新（刷新失败会清除 accessToken + userId 并跳转登录页）
- Socket.IO：`src/lib/socket.ts` 提供连接管理。`getSocket()` 返回 `Socket | null`（无 accessToken 时返回 null），auth 使用动态函数保证 token 刷新后重连可用，`disconnectSocket()` 断开并清理所有监听器和回调
- 路由：react-router-dom v6，路由定义在 `App.tsx`
- ProtectedRoute：检查 `accessToken` + `isInitialized` + `isLoading`，等待 `fetchMe` 完成后才渲染子路由
- **Hooks 规则**：`useState`/`useEffect` 等 hook 必须在组件顶部、所有条件返回（early return）之前调用，否则会导致 "Rendered more hooks than during the previous render" 错误，页面白屏

### 实时协同架构

**Socket.IO 事件流：**

1. **连接**：客户端通过 `getSocket()` 连接，auth 使用动态函数读取 localStorage 中最新的 accessToken（支持 token 刷新后自动重连）
2. **加入项目房间**：`joinProjectRoom(projectId)` → 发送 `join:project` 事件 → 服务器验证用户是项目成员后才加入 `project:{projectId}` 房间
3. **任务变更广播**：
   - `task:created` - 创建任务时广播
   - `task:updated` - 更新任务时广播
   - `task:deleted` - 删除任务时广播
   - `task:moved` - 拖拽移动任务时广播
4. **讨论消息广播**：
   - `discussion:send` - 客户端发送消息 → 服务器验证成员身份 → 存 DB → 广播 `discussion:new`
5. **前端接收**：通过 `registerTaskCallbacks()` 注册回调，自动更新本地状态；讨论消息通过 store 直接监听 `discussion:new`
6. **登出**：`disconnectSocket()` 断开连接、移除事件监听器、清空回调。注意：网络断开时 Socket.IO 自动重连，disconnect 事件只广播 `user:offline`，不清空回调，重连后自动恢复

**关键文件：**
- `packages/server/src/socket/service.ts` - 事件发射函数
- `packages/server/src/socket/handlers/presence.ts` - 连接/房间管理
- `packages/server/src/socket/handlers/discussion.ts` - 讨论消息处理
- `packages/web/src/lib/socket.ts` - 前端 socket 客户端
- `packages/web/src/features/tasks/tasks.store.ts` - 集成 socket 事件处理
- `packages/web/src/features/discussion/discussion.store.ts` - 讨论消息 store

## Database Schema

7 张表，通过 Prisma 管理：

- **users** — 用户（email 唯一，skillTags 技能标签）
- **projects** — 项目（inviteCode 邀请码，course 课程）
- **project_members** — 项目成员（复合主键 projectId+userId，角色 OWNER/ADMIN/MEMBER）
- **tasks** — 任务（状态 TODO/IN_PROGRESS/REVIEW/DONE，优先级 P0/P1/P2，支持任务依赖）
- **contributions** — 贡献记录（type 类型 + value 分值 + metadata JSON）
- **project_applications** — 项目申请（复合唯一键 projectId+userId，状态 PENDING/APPROVED/REJECTED）
- **discussion_messages** — 讨论消息（projectId+userId 关联，按 createdAt 索引排序）

**任务依赖**：`tasks.dependsOn` 字段通过 Prisma 自关联关系 `@relation("TaskDependency")` 实现外键约束。删除有依赖的任务会返回 409 错误。

**项目申请流程**：
- 用户在项目广场点击「申请加入」→ 创建 PENDING 状态申请
- 项目创建者/管理员在项目概览页看到「待审批申请」列表
- 点击「同意」→ 用户成为项目成员，申请状态变为 APPROVED
- 点击「拒绝」→ 申请状态变为 REJECTED
- 被拒绝的用户可以重新申请

## Core Innovation (Software Copyright)

1. **五维贡献度量化算法** — 任务(40%) + 编辑(25%) + 协作(15%) + 时间(10%) + 质量(10%)
2. **基于行为数据的智能任务分配** — 根据历史贡献、擅长领域、当前负载推荐负责人
3. **协作行为异常检测** — 检测搭便车/恶意评分/抱团打分
4. **实时协同编辑与版本追溯**
5. **智能催促与进度预警**

## UI Design Style

现代简约（Modern Minimalism），参考 Linear + Notion + 飞书：
- 配色：`#5E6AD2`（紫蓝主色）+ `#FAFAFA`（背景）
- 字体：PingFang SC + Inter
- 圆角：8-12px 卡片，9999px 徽章
- 阴影：分层级（sm/md/lg）
- 动画：150ms hover，250ms 弹窗，spring 弹性物理

## Development Plan

| Phase | Content | Duration |
|-------|---------|----------|
| P1 | MVP：登录/项目/看板/基础贡献统计 | 4 weeks |
| P2 | 核心：贡献度算法/文档编辑/智能提醒 | 4 weeks |
| P3 | 智能化：AI 拆解/智能分配/互评 | 3 weeks |
| P4 | 教师端 + 打磨 | 3 weeks |

## Key Implementation Details

### Refresh Token 机制

- 登录/注册时，服务器返回 `accessToken` 和 `refreshToken`
- `refreshToken` 通过 httpOnly cookie 设置（路径 `/api/auth`，7天过期）
- 前端通过 axios 拦截器自动处理 401，调用 `/api/auth/refresh` 刷新 token
- 刷新接口会验证用户是否仍存在于数据库（已删除用户无法刷新）
- 刷新失败时，前端清除 accessToken + userId 并跳转登录页

### 任务依赖功能

- 创建和更新任务时可设置 `dependsOn` 字段（依赖任务的 ID）
- 创建/更新时校验：依赖任务必须属于同一项目、不能自引用
- 查询任务时返回 `dependsOnTask` 字段（依赖任务的 id 和 title）
- Prisma schema 中定义了自关联关系，确保外键约束
- 删除任务前会检查是否有其他任务依赖它，有依赖时返回 409

### 贡献记录防重复

- 任务状态变为 DONE 时自动创建贡献记录，状态从 DONE 变为其他时自动删除贡献记录
- 数据库层面通过 `@@unique([projectId, userId, type, targetId])` 唯一约束防止重复
- 代码层面通过 `try/catch` 捕获 Prisma P2002 错误码（唯一约束冲突）静默忽略重复
- `handleTaskCompletion()` 在 `task.service.ts` 的 `update` 和 `reorder` 中均被调用

### 实时协同

- 任务 CRUD 操作时自动广播事件到项目房间
- 前端通过 `joinProjectRoom()`/`leaveProjectRoom()` 管理房间订阅
- 多用户同时操作时，状态自动同步

### 项目申请 API

- `POST /api/projects/:id/apply` - 申请加入项目
- `GET /api/projects/:id/applications` - 获取待审批申请列表（需 OWNER/ADMIN 权限）
- `GET /api/projects/:id/my-application` - 获取当前用户的申请状态
- `PATCH /api/projects/:id/applications/:appId/approve` - 同意申请
- `PATCH /api/projects/:id/applications/:appId/reject` - 拒绝申请

### 小组讨论 API

- `GET /api/projects/:id/discussion/messages?limit=50&before=cursor` - 获取历史消息（分页，需项目成员）
- Socket `discussion:send` → `discussion:new` - 实时消息收发

### 可拖拽弹窗

- Modal 组件支持 `draggable` 属性，通过原生 pointer events 实现
- 标题栏可拖拽移动，关闭时自动重置位置
- 使用 ref 存储位置状态（非 useState），避免闭包过期问题

### 踩坑记录

- **express.json() body 限制**：默认 100KB，base64 头像（最大 2MB ≈ 2.7MB）会超限。已改为 `express.json({ limit: '5mb' })`
- **Tailwind 颜色 DEFAULT**：定义 `primary: { 500: '#5E6AD2' }` 时，`bg-primary` 不生效（需要 `DEFAULT` 值）。已添加 `DEFAULT: '#5E6AD2'`
- **Sidebar 组件重复**：`components/sidebar/Sidebar.tsx`（空 stub）和 `components/layout/Sidebar.tsx`（有导航项）。AppLayout 应引用后者
- **Prisma Client 生成锁**：Windows 上 dev 服务器运行时 `prisma generate` 可能因文件锁失败（EPERM），需先停止服务器再生成
