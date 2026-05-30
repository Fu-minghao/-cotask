---
name: ui-design
description: 现代简约风格 UI 设计技能。当你需要设计界面、创建组件、写 CSS、做页面布局、选配色方案、优化视觉效果时使用。触发词包括"设计 UI"、"做个页面"、"写 CSS"、"配色"、"布局"、"组件设计"、"美化界面"、"UI 优化"等。
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# 现代简约 UI 设计技能

## 设计理念

现代简约（Modern Minimalism）的核心原则：

1. **少即是多** — 每个元素都要有存在的理由，删除一切不必要的装饰
2. **留白是设计** — 充足的呼吸空间让内容更突出
3. **层次清晰** — 通过字重、大小、颜色建立视觉层级
4. **一致性** — 统一的间距、圆角、阴影系统贯穿全局
5. **功能优先** — 好看服务于好用，不为好看牺牲可用性

---

## 色彩系统

### 基础色板

```
背景色：
├── #FFFFFF      纯白（卡片、弹窗）
├── #FAFAFA      极浅灰（页面背景）
├── #F5F5F5      浅灰（分割区域）
└── #0A0A0A      近黑（深色模式背景）

文字色：
├── #0A0A0A      主文字（标题、正文）
├── #525252      次要文字（描述、标签）
├── #A3A3A3      辅助文字（placeholder、提示）
└── #D4D4D4      禁用文字

边框/分割线：
├── #E5E5E5      默认边框
├── #D4D4D4      悬浮边框
└── #0A0A0A      激活边框
```

### 主题色选择

```
方案 A - 深邃蓝（商务、专业）：
├── 主色 #171717（近黑）
├── 强调 #2563EB（蓝）
└── 成功 #16A34A / 警告 #EAB308 / 错误 #DC2626

方案 B - 柔和紫（创意、科技）：
├── 主色 #18181B（锌黑）
├── 强调 #7C3AED（紫）
└── 成功 #10B981 / 警告 #F59E0B / 错误 #EF4444

方案 C - 温暖橙（活泼、亲切）：
├── 主色 #1C1917（暖黑）
├── 强调 #EA580C（橙）
└── 成功 #16A34A / 警告 #CA8A04 / 错误 #DC2626
```

### 渐变色（谨慎使用）

```
微妙渐变（背景、装饰）：
├── linear-gradient(135deg, #667eea 0%, #764ba2 100%)
├── linear-gradient(135deg, #f093fb 0%, #f5576c 100%)
└── linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)

原则：渐变只用于大面积背景或装饰元素，不用于文字和小图标
```

---

## 字体系统

### 字体选择

```css
/* 中文 */
font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
             "Noto Sans SC", sans-serif;

/* 英文 */
font-family: "Inter", "SF Pro Display", "Segoe UI", sans-serif;

/* 等宽（代码、数据） */
font-family: "JetBrains Mono", "SF Mono", "Fira Code", monospace;
```

### 字号层级

```
层级        字号    字重    行高    使用场景
─────────────────────────────────────────────
Display     36px    700     1.2     Hero 区域大标题
H1          24px    700     1.3     页面标题
H2          20px    600     1.4     区域标题
H3          16px    600     1.5     卡片标题
Body        14px    400     1.6     正文内容
Caption     12px    400     1.5     辅助说明
Overline    11px    500     1.4     标签、徽章（大写+字间距）
```

### 字重使用

```
700 (Bold)    — 标题、强调
600 (Semibold) — 副标题、按钮
500 (Medium)  — 导航、标签
400 (Regular) — 正文、描述
```

---

## 间距系统

### 基础间距（4px 基数）

```
token    值      使用场景
─────────────────────────────────
xs       4px    图标与文字间距
sm       8px    相关元素间距
md       12px   组件内边距（小）
lg       16px   组件内边距（标准）
xl       20px   卡片内边距
2xl      24px   区域间距
3xl      32px   大区域间距
4xl      48px   页面级间距
5xl      64px   Hero 区域间距
```

### 响应式间距

```css
/* 移动端缩小间距 */
@media (max-width: 640px) {
  padding: clamp(12px, 4vw, 24px);
  gap: clamp(8px, 2vw, 16px);
}
```

---

## 圆角系统

```
token       值       使用场景
──────────────────────────────────
none        0px     无圆角
sm          4px     小按钮、标签
md          8px     输入框、小卡片
lg          12px    按钮、卡片
xl          16px    大卡片、面板
2xl         20px    弹窗、模态框
full        9999px  药丸形、头像
```

---

## 阴影系统

```css
/* 层级阴影 */
--shadow-xs:  0 1px 2px rgba(0, 0, 0, 0.05);           /* 按钮默认 */
--shadow-sm:  0 1px 3px rgba(0, 0, 0, 0.1),             /* 卡片默认 */
              0 1px 2px rgba(0, 0, 0, 0.06);
--shadow-md:  0 4px 6px -1px rgba(0, 0, 0, 0.1),        /* 卡片悬浮 */
              0 2px 4px -2px rgba(0, 0, 0, 0.1);
--shadow-lg:  0 10px 15px -3px rgba(0, 0, 0, 0.1),      /* 弹窗 */
              0 4px 6px -4px rgba(0, 0, 0, 0.1);
--shadow-xl:  0 20px 25px -5px rgba(0, 0, 0, 0.1),      /* 模态框 */
              0 8px 10px -6px rgba(0, 0, 0, 0.1);

/* 原则：层级越高阴影越大，最多用 3-4 个层级即可 */
```

---

## 组件规范

### 按钮

```css
/* 主按钮 */
.btn-primary {
  background: #0A0A0A;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.15s ease;
}
.btn-primary:hover {
  background: #262626;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
.btn-primary:active {
  transform: translateY(0);
}

/* 次要按钮 */
.btn-secondary {
  background: white;
  color: #0A0A0A;
  border: 1px solid #E5E5E5;
  padding: 10px 20px;
  border-radius: 8px;
}
.btn-secondary:hover {
  border-color: #D4D4D4;
  background: #FAFAFA;
}

/* 幽灵按钮 */
.btn-ghost {
  background: transparent;
  color: #525252;
  padding: 10px 20px;
  border-radius: 8px;
}
.btn-ghost:hover {
  background: #F5F5F5;
  color: #0A0A0A;
}
```

### 输入框

```css
.input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #E5E5E5;
  border-radius: 8px;
  font-size: 14px;
  color: #0A0A0A;
  background: white;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.input:focus {
  outline: none;
  border-color: #0A0A0A;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}
.input::placeholder {
  color: #A3A3A3;
}
```

### 卡片

```css
.card {
  background: white;
  border: 1px solid #E5E5E5;
  border-radius: 12px;
  padding: 20px;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.card:hover {
  border-color: #D4D4D4;
  box-shadow: var(--shadow-md);
}
```

### 导航栏

```css
.navbar {
  height: 56px;
  padding: 0 24px;
  border-bottom: 1px solid #E5E5E5;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
}
```

### 徽章/标签

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.badge-default { background: #F5F5F5; color: #525252; }
.badge-primary { background: #EFF6FF; color: #2563EB; }
.badge-success { background: #F0FDF4; color: #16A34A; }
.badge-warning { background: #FEFCE8; color: #CA8A04; }
.badge-danger  { background: #FEF2F2; color: #DC2626; }
```

---

## 布局模式

### 页面布局

```html
<!-- 标准布局 -->
<div class="min-h-screen bg-[#FAFAFA]">
  <!-- 顶部导航 -->
  <nav class="sticky top-0 z-50 h-14 border-b bg-white/80 backdrop-blur">
  </nav>

  <!-- 主内容 -->
  <main class="max-w-5xl mx-auto px-6 py-8">
    <!-- 内容区域 -->
  </main>

  <!-- 底部（可选） -->
  <footer class="border-t py-8 text-center text-sm text-[#A3A3A3]">
  </footer>
</div>
```

### 响应式断点

```css
/* 移动优先 */
/* 默认：移动端 < 640px */
/* sm: 640px+ */
/* md: 768px+ */
/* lg: 1024px+ */
/* xl: 1280px+ */

/* 常用布局切换 */
/* 移动端：单列，底部导航 */
/* 平板：两列 */
/* 桌面：三列 / 宽内容区 */
```

---

## 动画规范

### 过渡时间

```
场景              时间       缓动
───────────────────────────────────
按钮 hover        150ms     ease-out
按钮 click        100ms     ease-in-out
页面切换          300ms     ease-in-out
弹窗出现          250ms     cubic-bezier(0.34, 1.56, 0.64, 1)
列表项出现        200ms     ease-out (stagger 50ms)
骨架屏 → 内容     400ms     ease
```

### 常用动画

```css
/* 淡入上滑 */
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* 缩放进入 */
@keyframes scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to   { opacity: 1; transform: scale(1); }
}

/* 原则：动画要快、轻、自然。不要花哨，服务于交互反馈 */
```

---

## 设计检查清单

完成 UI 设计后，逐项检查：

- [ ] **留白充足** — 元素之间有足够的呼吸空间
- [ ] **层级清晰** — 一眼能看出什么是标题、正文、辅助信息
- [ ] **颜色克制** — 整个页面不超过 3 种主色
- [ ] **字体统一** — 全站不超过 2 种字体家族
- [ ] **间距一致** — 同类元素间距相同
- [ ] **状态完整** — hover、active、disabled、loading、empty、error 状态
- [ ] **响应式** — 移动端、平板、桌面端都能用
- [ ] **可访问性** — 文字对比度 ≥ 4.5:1，可键盘操作

---

## Tailwind CSS 快速参考

```html
<!-- 间距：p/m + 方向 + 大小 -->
<div class="p-4 m-2 px-6 py-3 gap-4">

<!-- 文字：text-{size}/{line-height} font-{weight} -->
<h1 class="text-2xl/7 font-bold">
<p class="text-sm/6 text-neutral-500">

<!-- 背景 + 圆角 + 阴影 -->
<div class="bg-white rounded-xl shadow-sm border border-neutral-200">

<!-- Flex/Grid -->
<div class="flex items-center justify-between">
<div class="grid grid-cols-3 gap-4">

<!-- 响应式 -->
<div class="flex flex-col md:flex-row gap-4 md:gap-6">

<!-- 动画 -->
<div class="transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
```

---

## 常见页面模板

### 登录/注册页

```html
<div class="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4">
  <div class="w-full max-w-sm">
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold">欢迎回来</h1>
      <p class="mt-2 text-sm text-neutral-500">登录你的账号继续</p>
    </div>
    <div class="bg-white rounded-xl border p-6 space-y-4">
      <!-- 表单内容 -->
    </div>
  </div>
</div>
```

### 仪表盘

```html
<div class="min-h-screen bg-[#FAFAFA]">
  <nav class="sticky top-0 z-50 h-14 border-b bg-white/80 backdrop-blur px-6">
  </nav>
  <div class="max-w-7xl mx-auto px-6 py-8">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    </div>
    <!-- 内容区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    </div>
  </div>
</div>
```

### 列表/表格页

```html
<div class="bg-white rounded-xl border">
  <div class="flex items-center justify-between p-4 border-b">
    <h2 class="font-semibold">标题</h2>
    <button class="btn-primary">新建</button>
  </div>
  <div class="divide-y">
    <!-- 列表项 -->
  </div>
  <div class="flex items-center justify-between p-4 border-t">
    <!-- 分页 -->
  </div>
</div>
```

---

## 灵感来源

- [shadcn/ui](https://ui.shadcn.com) — 最佳现代简约组件库参考
- [Tailwind UI](https://tailwindui.com) — 高质量模板
- [Vercel Design](https://vercel.com/design) — 极简设计标杆
- [Linear](https://linear.app) — 最佳 SaaS 界面之一
- [Raycast](https://raycast.com) — 桌面端极简典范

---

*技能版本：v1.0*
*风格：现代简约（Modern Minimalism）*
*适用范围：全端通用（Web + Mobile）*
