# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CoTask** — 校园小组作业协作管理平台。专为大学生设计的小组作业协作工具，解决任务分配不清、贡献不均、deadline 前夜通宵的核心痛点。

## Development Commands

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env

# 启动 PostgreSQL（Docker）
docker run --name cotask-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cotask -p 5432:5432 -d postgres

# 初始化数据库（创建表）
pnpm db:push

# 启动全部开发服务器
pnpm dev

# 单独启动前端/后端
pnpm dev:web        # http://localhost:3000
pnpm dev:server     # http://localhost:8000

# Prisma 工具
pnpm db:generate    # 重新生成 Prisma Client
pnpm db:studio      # 打开 Prisma Studio 图形化管理
```

## Architecture

pnpm workspace monorepo，三个包：

- **`packages/shared`** — 前后端共享：类型定义（User/Project/Task/Contribution）、常量（TaskStatus/Priority/Role）、工具函数。前后端都通过 `@cotask/shared` 导入。
- **`packages/server`** — Express + TypeScript 后端。ESM 模块（`"type": "module"`），用 `tsx watch` 开发。**导入路径必须加 `.js` 后缀**（如 `import { env } from './config/env.js'`）。
- **`packages/web`** — React 18 + Vite 前端。`@` 路径别名指向 `src/`，开发时通过 Vite proxy 转发 `/api` 和 `/socket.io` 到后端。

### 后端约定

- 路由：`src/routes/`，按资源拆分，统一挂载在 `/api` 下
- 控制器：`src/controllers/`，处理请求/响应
- 服务：`src/services/`，业务逻辑
- 中间件：`src/middleware/`，auth（JWT Bearer）、rbac（角色）、validate（Zod）、error
- API 响应格式：`{ code: 0, message: 'success', data: ... }`（通过 `src/utils/response.ts`）
- 认证：JWT access token，通过 Authorization: Bearer header 传递
- Socket.IO：`src/socket/handlers/`，当前有 presence handler
- `.env` 文件放在**仓库根目录**，server 通过 `import.meta.url` 定位加载（不是 packages/server/ 下）
- 请求校验：路由文件中用 Zod schema 定义，通过 `validate(schema)` 中间件应用

### 前端约定

- 状态管理：Zustand，按功能域拆分 store（`features/*/auth.store.ts`）
- 页面组件：`src/pages/`，功能组件：`src/features/*/`
- 布局：`src/components/layout/`（AuthLayout 用于登录页，AppLayout 用于主应用，ProtectedRoute 做鉴权）
- UI 基础组件：`src/components/ui/`（Button/Input/Modal/Badge/Avatar/Spinner）
- 拖拽看板：使用 `@dnd-kit`
- 路由：react-router-dom v6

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
