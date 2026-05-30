# 桌面宠物网站 - UI风格指南

## 一、设计风格分析

从Dribbble收集到的优秀设计案例：

### 1.1 发现的设计趋势

| 风格 | 特点 | 代表作品 |
|------|------|---------|
| **Neumorphism（新拟态）** | 柔和阴影、内凹外凸效果 | PetPal、Weather App |
| **Glassmorphism（毛玻璃）** | 半透明背景、模糊效果 | Crypto Tracker、Calm App |
| **Soft UI（柔和界面）** | 圆角大、颜色淡雅 | Plant App、DayTask |
| **Bold & Colorful** | 高饱和、渐变色 | Finance App、Weather App |
| **Minimalist（极简）** | 大量留白、清晰排版 | Crypto Tracker |

### 1.2 推荐风格：**Soft Neumorphism + Cute Elements**

结合新拟态的柔和质感 + 可爱的插画元素，打造温暖治愈的宠物界面。

---

## 二、配色方案

### 方案A：温暖治愈系（推荐）

```
主色调：
├── #FF9B50  暖橙（主按钮、强调色）
├── #FFB976  浅橙（悬停状态）
├── #FFF7ED  奶白（背景色）
└── #FFE4D6  桃粉（辅助背景）

功能色：
├── #F59E0B  橙黄 - 饱食度
├── #EC4899  粉色 - 快乐值
├── #10B981  薄荷绿 - 精力值
└── #3B82F6  天蓝 - 清洁度

中性色：
├── #1F2937  深灰 - 主文字
├── #6B7280  中灰 - 次要文字
├── #9CA3AF  浅灰 - 提示文字
└── #F3F4F6  极浅灰 - 分割线
```

### 方案B：梦幻少女系

```
主色调：
├── #A78BFA  薰衣草紫（主色）
├── #C4B5FD  淡紫（辅助色）
├── #F9A8D4  樱花粉（点缀色）
└── #FAF5FF  白紫（背景色）

功能色：
├── #F59E0B  金色 - 饱食度
├── #EC4899  玫粉 - 快乐值
├── #8B5CF6  紫色 - 精力值
└── #06B6D4  青色 - 清洁度
```

### 方案C：清新自然系

```
主色调：
├── #6BCB77  草绿（主色）
├── #90EE90  浅绿（辅助色）
├── #FF6B6B  珊瑚红（点缀色）
└── #F0FFF4  薄荷白（背景色）

功能色：
├── #F59E0B  橙色 - 饱食度
├── #FF6B6B  珊瑚 - 快乐值
├── #10B981  翠绿 - 精力值
└── #38BDF8  天蓝 - 清洁度
```

---

## 三、字体规范

### 3.1 字体选择

```css
/* 中文 */
font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;

/* 英文 */
font-family: "Nunito", "Poppins", "Inter", sans-serif;

/* 数字/等级 */
font-family: "Nunito", "SF Pro Rounded", sans-serif;
```

### 3.2 字号层级

| 用途 | 字号 | 字重 | 颜色 |
|------|------|------|------|
| 宠物名字 | 24px | 700 | #1F2937 |
| 等级标签 | 14px | 600 | #FF9B50 |
| 状态标题 | 14px | 600 | #374151 |
| 状态数值 | 13px | 500 | #6B7280 |
| 按钮文字 | 14px | 600 | #FFFFFF |
| 底部导航 | 12px | 500 | #6B7280 |
| 提示文字 | 11px | 400 | #9CA3AF |

---

## 四、圆角规范

```css
/* 小组件 - 按钮、标签 */
border-radius: 8px;

/* 卡片 - 状态栏、侧边栏 */
border-radius: 16px;

/* 主容器 - 宠物展示区 */
border-radius: 24px;

/* 全圆 - 头像、图标背景 */
border-radius: 50%;
```

---

## 五、阴影系统

```css
/* 轻微阴影 - 卡片默认 */
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.05);

/* 中等阴影 - 悬浮状态 */
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);

/* 强调阴影 - 弹窗、模态框 */
--shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);

/* 发光效果 - 主按钮 */
--shadow-glow: 0 4px 20px rgba(255, 155, 80, 0.3);

/* 新拟态效果 */
--neu-shadow: 6px 6px 12px rgba(0, 0, 0, 0.08),
              -6px -6px 12px rgba(255, 255, 255, 0.9);
```

---

## 六、动画规范

### 6.1 宠物动画

```css
/* 空闲呼吸 */
@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

/* 上下浮动 */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

/* 眨眼 */
@keyframes blink {
  0%, 90%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
}

/* 开心跳跃 */
@keyframes happy-jump {
  0%, 100% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-25px) scale(0.95); }
  50% { transform: translateY(-30px) scale(1.05); }
}

/* 尾巴摇摆 */
@keyframes tail-wag {
  0%, 100% { transform: rotate(-10deg); }
  50% { transform: rotate(10deg); }
}
```

### 6.2 界面动画

```css
/* 按钮点击 */
@keyframes button-press {
  0% { transform: scale(1); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); }
}

/* 状态条变化 */
@keyframes status-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

/* 页面切换 */
@keyframes page-enter {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 弹窗出现 */
@keyframes modal-enter {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
```

### 6.3 粒子效果

```css
/* 爱心飘出 */
@keyframes heart-float {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-60px) scale(0.5); }
}

/* 星星闪烁 */
@keyframes star-twinkle {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

/* Zzz飘出 */
@keyframes zzz-float {
  0% { opacity: 0; transform: translate(0, 0) rotate(0deg); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translate(30px, -50px) rotate(20deg); }
}

/* 食物掉落 */
@keyframes food-drop {
  0% { transform: translateY(-30px) rotate(0deg); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translateY(20px) rotate(15deg); opacity: 0; }
}
```

### 6.4 过渡时间

| 场景 | 时间 | 缓动函数 |
|------|------|---------|
| 按钮悬停 | 150ms | ease-out |
| 按钮点击 | 100ms | ease-in-out |
| 页面切换 | 300ms | ease-in-out |
| 弹窗出现 | 250ms | cubic-bezier(0.34, 1.56, 0.64, 1) |
| 状态条变化 | 500ms | ease |
| 宠物动作 | 600ms | ease-in-out |

---

## 七、组件设计规范

### 7.1 按钮

```css
/* 主按钮 */
.btn-primary {
  background: linear-gradient(135deg, #FF9B50, #FFB976);
  color: white;
  padding: 12px 24px;
  border-radius: 16px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(255, 155, 80, 0.3);
  transition: all 0.15s ease-out;
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(255, 155, 80, 0.4);
}
.btn-primary:active {
  transform: translateY(0);
}

/* 次要按钮 */
.btn-secondary {
  background: white;
  color: #FF9B50;
  border: 2px solid #FF9B50;
  padding: 10px 22px;
  border-radius: 16px;
}

/* 图标按钮 */
.btn-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: white;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}
```

### 7.2 卡片

```css
.card {
  background: white;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 新拟态卡片 */
.card-neu {
  background: #FFF7ED;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 6px 6px 12px rgba(0, 0, 0, 0.08),
              -6px -6px 12px rgba(255, 255, 255, 0.9);
}

/* 玻璃卡片 */
.card-glass {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}
```

### 7.3 状态条

```css
.status-bar {
  margin-bottom: 12px;
}
.status-bar-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 6px;
}
.status-bar-track {
  height: 8px;
  background: #F3F4F6;
  border-radius: 4px;
  overflow: hidden;
}
.status-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

/* 低状态警告动画 */
.status-low {
  animation: status-warning 1s ease-in-out infinite;
}
@keyframes status-warning {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

### 7.4 输入框

```css
.input {
  background: white;
  border: 2px solid #E5E7EB;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  transition: border-color 0.2s;
}
.input:focus {
  border-color: #FF9B50;
  outline: none;
  box-shadow: 0 0 0 3px rgba(255, 155, 80, 0.1);
}
```

---

## 八、图标风格

### 推荐图标库

| 图标库 | 风格 | 适用场景 |
|--------|------|---------|
| **Lucide Icons** | 线性、简洁 | 界面图标 |
| **Emoji** | 彩色、生动 | 状态指示、交互按钮 |
| **自定义SVG** | 品牌化 | 宠物形象、配饰 |

### Emoji使用规范

```
状态指示：🍖 💖 ⚡ 💧
交互按钮：🎾 🤗 🚶 😴 🛁
导航图标：🏠 ✨ 🌍 👤
装饰元素：⭐ 💝 🌟 ✨
```

---

## 九、响应式断点

```css
/* 移动端 */
@media (max-width: 480px) {
  /* 单列布局，底部导航 */
}

/* 平板 */
@media (min-width: 481px) and (max-width: 768px) {
  /* 两列布局 */
}

/* 桌面 */
@media (min-width: 769px) {
  /* 三列布局：侧边栏 + 主内容 + 状态栏 */
}
```

---

## 十、设计资源

### 灵感来源
- [Dribbble: Cute Pet App UI](https://dribbble.com/search/cute-pet-app-ui)
- [Dribbble: Virtual Pet](https://dribbble.com/search/virtual-pet)
- [Dribbble: Pastel Colors](https://dribbble.com/search/pastel-color-palette-cute)

### 推荐工具
- **Figma** - UI设计
- **Lottie** - 动画导出
- **SVGator** - SVG动画制作
- **Coolors** - 配色方案生成

---

*风格指南日期：2026-05-29*
