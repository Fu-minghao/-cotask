# CoTask

校园小组作业协作管理平台 — 解决"任务分配不清、贡献不均、deadline 前夜通宵"的核心痛点。

## 技术栈

- **前端：** React 18 + TypeScript + Vite + Tailwind CSS + Zustand
- **后端：** Express + TypeScript + Prisma + PostgreSQL
- **实时：** Socket.IO
- **包管理：** pnpm workspace monorepo

## 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env

# 3. 启动 PostgreSQL（推荐 Docker）
docker run --name cotask-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cotask -p 5432:5432 -d postgres

# 4. 初始化数据库
pnpm db:push

# 5. 启动开发服务器
pnpm dev
```

前端：http://localhost:3000
后端：http://localhost:8000

## 项目结构

```
packages/
├── shared/    # 前后端共享类型和常量
├── web/       # React 前端应用
└── server/    # Express 后端 API
prisma/        # 数据库 Schema 和种子数据
```

## 开发文档

- [产品设计文档](./小组作业协作平台-产品设计.md)
- [交互原型](./cotask-wireframe.html)
- [需求调研报告](./需求调研报告.html)
