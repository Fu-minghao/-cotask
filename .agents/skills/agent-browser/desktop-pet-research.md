# 桌面宠物网站 - 设计调研报告

## 一、项目概述

**目标：** 设计一个交互式桌面宠物网站
**核心功能：**
1. 与宠物交互（抚摸、喂食、玩耍、散步、睡觉）
2. 自定义宠物名字
3. 提供图片改变宠物形象

---

## 二、竞品与灵感分析

### 2.1 Dribbble 设计参考

从 Dribbble 收集到以下优秀设计：

#### 设计1: Virtual Pet App - Marina Panasic
- **风格：** 橙色系，温暖可爱
- **宠物形象：** 像素风猫咪，拟人化表情
- **核心元素：**
  - 圆形头像区域，背景带小星星动画
  - 状态栏：食物、健康、能量（用emoji图标）
  - 交互按钮：Brush、Pet、Walk、Sleep、Care
  - Level 等级系统（Lv.2）
  - 水滴/水杯追踪
- **亮点：** 表情变化丰富，角色有情绪反馈

#### 设计2: Virtual Pet Solutions - Patricia Burleigh
- **风格：** 紫色渐变，品牌感强
- **宠物形象：** 拟人化猫咪角色，站立姿态
- **特色：** 360°展示宠物造型，品牌Logo集成

#### 设计3: Cute Virtual Pet Game - Alfrey Davilla (vaneltia)
- **风格：** 薰衣草紫主题，极简可爱
- **宠物形象：** Q版卡通生物
- **核心元素：**
  - 头部标签：Accessory、Body、Background、Eyes
  - 等级系统（Lv 7）
  - 自定义系统：My Room
  - 底部导航：Home、Customize、Explore、Profile
- **亮点：** **自定义装扮系统**（Accessory/Body/Eyes/Background）

#### 设计4: Pet Simulator - Dujima Studio
- **风格：** 清新绿色系
- **功能模块：**
  - Inventory（库存）
  - Wiki（图鉴）
  - Profile（个人资料）
  - Pet Age、Pet Weight 数据展示
  - 食物系统（Candy、Fruit等）
  - 大小切换（Smallest、Biggest）
- **亮点：** 数据化管理宠物状态

---

## 三、技术方案建议

### 3.1 前端技术栈

| 层级 | 推荐方案 | 备选方案 |
|------|---------|---------|
| **框架** | React / Vue 3 | Svelte |
| **动画** | Framer Motion / Lottie | CSS Animation |
| **宠物渲染** | SVG / Canvas | Spine / DragonBones |
| **状态管理** | Zustand / Pinia | Redux Toolkit |
| **UI组件库** | Ant Design / Element Plus | shadcn/ui |
| **样式** | Tailwind CSS | CSS Modules |

### 3.2 宠物形象方案

**推荐方案：SVG矢量图 + CSS动画**

```css
/* 宠物基础结构 */
.pet-container {
  position: relative;
  width: 200px;
  height: 200px;
}

.pet-body { /* 身体 */ }
.pet-eyes { /* 眼睛 - 可替换 */ }
.pet-mouth { /* 嘴巴 - 表情变化 */ }
.pet-accessory { /* 配饰 - 可穿戴 */ }
.pet-background { /* 背景 - 可更换 */ }
```

**状态动画：**
- 空闲：轻微上下浮动
- 开心：跳跃 + 爱心粒子
- 饥饿：蹲下 + 汗滴
- 困倦：眨眼 + Zzz粒子

### 3.3 交互系统设计

```javascript
// 宠物状态模型
const petState = {
  name: "小萌",           // 自定义名字
  level: 1,              // 等级
  exp: 0,                // 经验值

  // 四维属性（0-100）
  hunger: 80,            // 饱食度
  happiness: 70,         // 快乐值
  energy: 90,            // 精力值
  cleanliness: 85,       // 清洁度

  // 外观配置
  appearance: {
    body: "cat-default", // 身体类型
    eyes: "round",       // 眼睛样式
    accessory: null,     // 配饰
    background: "sky"    // 背景
  },

  // 交互记录
  lastFed: Date.now(),
  lastPlayed: Date.now(),
  lastSlept: Date.now()
}
```

### 3.4 交互动作

| 动作 | 效果 | 消耗 |
|------|------|------|
| **喂食** | hunger +20, happiness +5 | - |
| **玩耍** | happiness +15, energy -10 | - |
| **抚摸** | happiness +10 | - |
| **散步** | cleanliness -5, happiness +10 | energy -15 |
| **睡觉** | energy +30 | 时间流逝 |
| **洗澡** | cleanliness +30 | - |

### 3.5 自定义形象系统

```
装扮分类：
├── Body（身体样式）
│   ├── cat / dog / rabbit / hamster
│   └── 不同颜色变体
├── Eyes（眼睛样式）
│   ├── round / sleepy / sparkle / heart
│   └── 不同颜色
├── Accessory（配饰）
│   ├── 帽子、眼镜、围巾、蝴蝶结
│   └── 解锁条件：等级/任务
├── Background（背景）
│   ├── 房间、花园、星空、海滩
│   └── 解锁条件：等级/金币
└── Expression（表情包）
    └── 可用于聊天/分享
```

---

## 四、页面结构建议

```
首页 (Home)
├── 宠物展示区（中央）
│   ├── 宠物形象（SVG动画）
│   ├── 名字（可点击编辑）
│   ├── 等级/经验条
│   └── 状态指示器（四维属性）
├── 交互按钮区（底部）
│   ├── 喂食 / 玩耍 / 抚摸
│   ├── 散步 / 睡觉 / 洗澡
│   └── 更多...
├── 快捷操作栏（侧边）
│   ├── 背包 / 商店
│   ├── 任务 / 成就
│   └── 设置
└── 自定义页面 (Customize)
    ├── 身体选择
    ├── 眼睛选择
    ├── 配饰穿戴
    └── 背景更换
```

---

## 五、UI设计风格建议

### 推荐配色方案

| 方案 | 主色 | 辅色 | 风格 |
|------|------|------|------|
| **温暖系** | #FF9B50 (橙) | #FFD93D (黄) | 活泼可爱 |
| **清新系** | #6BCB77 (绿) | #FF6B6B (粉) | 自然舒适 |
| **梦幻系** | #A78BFA (紫) | #F9A8D4 (粉) | 梦幻浪漫 |
| **简约系** | #6366F1 (蓝紫) | #F472B6 (粉) | 现代感强 |

### 字体推荐
- 中文：思源黑体 / 阿里巴巴普惠体
- 英文：Inter / Nunito / Poppins

### 动效原则
- 所有交互都有响应动画
- 宠物有持续的微动画（呼吸、眨眼）
- 状态变化用粒子效果（爱心、星星、Zzz）
- 页面切换用弹性动画

---

## 六、开发优先级

### Phase 1 - MVP（最小可行产品）
- [ ] 宠物基础形象展示
- [ ] 名字自定义
- [ ] 四维属性系统
- [ ] 基础交互（喂食、玩耍、抚摸）
- [ ] 状态持久化（localStorage）

### Phase 2 - 自定义系统
- [ ] 身体样式切换
- [ ] 眼睛样式切换
- [ ] 背景更换
- [ ] 配饰系统

### Phase 3 - 社交功能
- [ ] 多宠物支持
- [ ] 好友系统
- [ ] 排行榜
- [ ] 分享功能

### Phase 4 - 高级功能
- [ ] 成就系统
- [ ] 每日任务
- [ ] 小游戏
- [ ] 语音交互

---

## 七、参考资源

### 设计灵感
- [Dribbble: Virtual Pet App](https://dribbble.com/search/virtual-pet) - 大量UI设计参考
- [Marina Panasic's Pet App](https://dribbble.com/shots/26147081-A-Virtual-Pet-App) - 交互式宠物界面
- [Alfrey Davilla's Pet Game](https://dribbble.com/shots/25899614-Cute-Virtual-Pet-Game) - 自定义系统设计

### 技术参考
- HTML5 Canvas 动画
- SVG 动画技术
- CSS Keyframe Animation
- Framer Motion (React动画库)
- Lottie (AE动画导出)

---

*调研日期：2026-05-29*
*调研工具：agent-browser + Dribbble*
