# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CoTask** — 校园小组作业协作管理平台。专为大学生设计的小组作业协作工具，解决任务分配不清、贡献不均、deadline 前夜通宵的核心痛点。

当前处于**设计阶段**，尚无可运行代码。设计文档齐全，准备进入开发。

## Design Documents

| File | Contents |
|------|----------|
| `小组作业协作平台-产品设计.md` | 完整产品方案：7大模块、技术架构、数据库设计、创新算法、开发计划 |
| `cotask-wireframe.html` | 7页交互原型：登录/项目列表/Dashboard/任务看板/贡献度/文档编辑器/互评 |
| `需求调研报告.html` | 大学校园+社会需求痛点调研（百度/知乎等社区综合整理） |
| `.agents/skills/ui-design/` | 现代简约 UI 设计规范技能 |
| `.agents/skills/css-animations/` | CSS 动画技能（heygen-com/hyperframes，50.8K installs） |

## Planned Tech Stack

- React 18 + TypeScript + Vite + pnpm
- Zustand（状态管理）
- Tailwind CSS
- Framer Motion（动画）
- Tiptap（富文本协同编辑）
- Recharts（数据可视化）
- Socket.IO（实时通信）
- PostgreSQL + Prisma（后端）

## Core Innovation (Software Copyright)

软件著作权的核心创新点：

1. **五维贡献度量化算法** — 任务(40%) + 编辑(25%) + 协作(15%) + 时间(10%) + 质量(10%)
2. **基于行为数据的智能任务分配** — 根据历史贡献、擅长领域、当前负载推荐负责人
3. **协作行为异常检测** — 检测搭便车/恶意评分/抱团打分
4. **实时协同编辑与版本追溯**
5. **智能催促与进度预警**

## 7 Core Modules

1. **项目空间** — 课程/作业创建，成员管理，全局进度看板
2. **智能任务管理** — 可视化拆解 + AI 推荐分配 + 拖拽看板（待办/进行中/待审核/已完成）
3. **贡献度量化** — 五维算法 + 饼图/雷达图/热力图可视化
4. **云端文档协作** — Tiptap 编辑器 + 实时协同 + 版本历史
5. **智能提醒催促** — Deadline 倒计时 + 逾期自动催 + 异常预警
6. **互评系统** — 双盲评分 + 数据支撑 + 防异常机制
7. **教师端** — 课程管理 + 贡献度查看 + 评分报告导出

## Development Plan

| Phase | Content | Duration |
|-------|---------|----------|
| P1 | MVP：登录/项目/看板/基础贡献统计 | 4 weeks |
| P2 | 核心：贡献度算法/文档编辑/智能提醒 | 4 weeks |
| P3 | 智能化：AI 拆解/智能分配/互评 | 3 weeks |
| P4 | 教师端 + 打磨 | 3 weeks |

## UI Design Style

现代简约（Modern Minimalism），参考 Linear + Notion + 飞书 风格：
- 配色：`#5E6AD2`（紫蓝主色）+ `#FAFAFA`（背景）
- 字体：PingFang SC + Inter
- 圆角：8-12px 卡片，9999px 徽章
- 阴影：分层级（sm/md/lg）
- 动画：150ms hover，250ms 弹窗，spring 弹性物理

## Browser Automation

Use `agent-browser` for web automation and testing:

```bash
agent-browser skills get core             # workflows and patterns
agent-browser skills get core --full      # full command reference
```

Core workflow:
1. `agent-browser open <url>` — Navigate to a page
2. `agent-browser snapshot -i` — Get interactive elements with `@eN` refs
3. `agent-browser click @e1` / `agent-browser fill @e2 "text"` — Interact using refs
4. Re-snapshot after page changes
