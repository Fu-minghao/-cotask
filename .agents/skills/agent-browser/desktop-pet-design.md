# 桌面宠物网站 - 详细设计方案

## 一、技术架构

### 1.1 技术栈选型

```
前端：
├── 框架：React 18 + TypeScript
├── 状态管理：Zustand（轻量级）
├── 样式：Tailwind CSS + CSS Modules
├── 动画：Framer Motion + Lottie
├── 宠物渲染：SVG矢量图 + CSS动画
├── 构建工具：Vite
└── 包管理：pnpm

后端（可选，MVP可用纯前端）：
├── 运行时：Node.js
├── 框架：Express / Fastify
├── 数据库：SQLite（轻量）/ PostgreSQL
└── 认证：JWT
```

### 1.2 项目结构

```
desktop-pet/
├── public/
│   ├── pets/              # 宠物SVG资源
│   │   ├── cat/
│   │   ├── dog/
│   │   └── rabbit/
│   ├── accessories/       # 配饰资源
│   ├── backgrounds/       # 背景资源
│   └── animations/        # Lottie动画文件
├── src/
│   ├── components/
│   │   ├── Pet/
│   │   │   ├── PetDisplay.tsx      # 宠物主展示区
│   │   │   ├── PetAnimation.tsx    # 宠物动画控制
│   │   │   ├── PetExpression.tsx   # 表情系统
│   │   │   └── PetAccessory.tsx    # 配饰层
│   │   ├── Status/
│   │   │   ├── StatusBar.tsx       # 状态栏
│   │   │   ├── StatusIndicator.tsx # 状态指示器
│   │   │   └── LevelBadge.tsx      # 等级徽章
│   │   ├── Interaction/
│   │   │   ├── ActionButtons.tsx   # 交互按钮组
│   │   │   ├── FeedModal.tsx       # 喂食界面
│   │   │   ├── PlayModal.tsx       # 玩耍界面
│   │   │   └── ParticleEffect.tsx  # 粒子效果
│   │   ├── Customize/
│   │   │   ├── CustomizePanel.tsx  # 自定义面板
│   │   │   ├── BodySelector.tsx    # 身体选择
│   │   │   ├── EyesSelector.tsx    # 眼睛选择
│   │   │   ├── AccessoryShop.tsx   # 配饰商店
│   │   │   └── BackgroundPicker.tsx# 背景选择
│   │   ├── NameEditor/
│   │   │   └── NameEditor.tsx      # 名字编辑器
│   │   └── Layout/
│   │       ├── Header.tsx
│   │       ├── Sidebar.tsx
│   │       └── Footer.tsx
│   ├── stores/
│   │   ├── petStore.ts        # 宠物状态管理
│   │   ├── inventoryStore.ts  # 库存管理
│   │   └── settingsStore.ts   # 设置管理
│   ├── hooks/
│   │   ├── usePetAnimation.ts
│   │   ├── usePetStatus.ts
│   │   └── useLocalStorage.ts
│   ├── utils/
│   │   ├── petLogic.ts        # 宠物逻辑
│   │   ├── constants.ts       # 常量定义
│   │   └── helpers.ts
│   ├── types/
│   │   └── pet.types.ts       # 类型定义
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.ts
```

---

## 二、数据模型设计

### 2.1 宠物数据模型

```typescript
// types/pet.types.ts

interface Pet {
  id: string;
  name: string;                    // 自定义名字
  type: PetType;                   // 宠物类型
  level: number;                   // 等级
  exp: number;                     // 当前经验
  expToNext: number;               // 升级所需经验

  // 四维属性 (0-100)
  stats: {
    hunger: number;                // 饱食度
    happiness: number;             // 快乐值
    energy: number;                // 精力值
    cleanliness: number;           // 清洁度
  };

  // 外观配置
  appearance: {
    body: string;                  // 身体样式ID
    eyes: string;                  // 眼睛样式ID
    mouth: string;                 // 嘴巴样式ID
    accessory: string | null;      // 配饰ID
    background: string;            // 背景ID
  };

  // 时间戳
  createdAt: number;
  lastInteracted: number;
  lastFed: number;
  lastPlayed: number;
  lastSlept: number;

  // 统计
  totalInteractions: number;
  daysAlive: number;
}

type PetType = 'cat' | 'dog' | 'rabbit' | 'hamster';

interface PetAction {
  id: string;
  name: string;
  icon: string;
  animation: string;
  effects: Partial<Pet['stats']>;
  cooldown: number;                // 冷却时间(ms)
  expGain: number;
}

interface Appearance {
  id: string;
  name: string;
  category: 'body' | 'eyes' | 'mouth' | 'accessory' | 'background';
  preview: string;                 // 预览图路径
  unlockLevel: number;             // 解锁等级
  price: number;                   // 金币价格（0=免费）
}
```

### 2.2 状态变化逻辑

```typescript
// utils/petLogic.ts

const STATUS_DECAY = {
  hunger: -0.5,        // 每分钟减少0.5
  happiness: -0.3,     // 每分钟减少0.3
  energy: -0.2,        // 每分钟减少0.2
  cleanliness: -0.4,   // 每分钟减少0.4
};

const ACTIONS: Record<string, PetAction> = {
  feed: {
    id: 'feed',
    name: '喂食',
    icon: '🍖',
    animation: 'eat',
    effects: { hunger: +20, happiness: +5 },
    cooldown: 30000,     // 30秒冷却
    expGain: 5,
  },
  play: {
    id: 'play',
    name: '玩耍',
    icon: '🎾',
    animation: 'jump',
    effects: { happiness: +15, energy: -10 },
    cooldown: 60000,
    expGain: 10,
  },
  pet: {
    id: 'pet',
    name: '抚摸',
    icon: '🤗',
    animation: 'purr',
    effects: { happiness: +10 },
    cooldown: 10000,
    expGain: 3,
  },
  walk: {
    id: 'walk',
    name: '散步',
    icon: '🚶',
    animation: 'walk',
    effects: { happiness: +10, energy: -15, cleanliness: -5 },
    cooldown: 120000,
    expGain: 15,
  },
  sleep: {
    id: 'sleep',
    name: '睡觉',
    icon: '😴',
    animation: 'sleep',
    effects: { energy: +30 },
    cooldown: 300000,
    expGain: 8,
  },
  bath: {
    id: 'bath',
    name: '洗澡',
    icon: '🛁',
    animation: 'bath',
    effects: { cleanliness: +30, happiness: -5 },
    cooldown: 180000,
    expGain: 8,
  },
};

// 经验值计算
function calculateExpToNext(level: number): number {
  return Math.floor(100 * Math.pow(1.2, level - 1));
}

// 状态情绪判定
function getPetMood(stats: Pet['stats']): PetMood {
  const avg = (stats.hunger + stats.happiness + stats.energy + stats.cleanliness) / 4;
  if (avg >= 80) return 'happy';
  if (avg >= 60) return 'normal';
  if (avg >= 40) return 'tired';
  if (avg >= 20) return 'sad';
  return 'critical';
}
```

---

## 三、UI设计规范

### 3.1 颜色系统

```css
:root {
  /* 主色调 - 温暖可爱系 */
  --primary: #FF9B50;          /* 橙色 - 主按钮、强调 */
  --primary-light: #FFB976;
  --primary-dark: #E88A40;

  --secondary: #A78BFA;        /* 紫色 - 次要元素 */
  --secondary-light: #C4B5FD;

  --accent: #F472B6;           /* 粉色 - 点缀 */
  --accent-light: #F9A8D4;

  /* 中性色 */
  --bg-primary: #FFF7ED;       /* 暖白背景 */
  --bg-secondary: #FFF1E6;
  --bg-card: #FFFFFF;

  --text-primary: #1F2937;
  --text-secondary: #6B7280;
  --text-muted: #9CA3AF;

  /* 状态颜色 */
  --hunger: #F59E0B;           /* 橙黄 - 饱食度 */
  --happiness: #EC4899;        /* 粉色 - 快乐值 */
  --energy: #10B981;           /* 绿色 - 精力值 */
  --cleanliness: #3B82F6;      /* 蓝色 - 清洁度 */

  /* 阴影 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  --shadow-glow: 0 0 20px rgba(255, 155, 80, 0.3);
}
```

### 3.2 页面布局

```
┌─────────────────────────────────────────────────┐
│  Desktop Pet                         [设置] [?] │
├────────┬───────────────────────────┬────────────┤
│        │                           │            │
│  背包   │     ┌─────────────┐      │   状态栏   │
│  商店   │     │             │      │            │
│  任务   │     │   宠物展示   │      │  饱食度 ████│
│  成就   │     │   (SVG动画)  │      │  快乐值 ███░│
│        │     │             │      │  精力值 ██░░│
│        │     │   [小萌]    │      │  清洁度 ███░│
│        │     │   Lv.2      │      │            │
│        │     └─────────────┘      │  ─────────│
│        │                           │  经验值    │
│        │  [喂食] [玩耍] [抚摸]     │  ██████░░░░│
│        │  [散步] [睡觉] [洗澡]     │  120/200   │
│        │                           │            │
├────────┴───────────────────────────┴────────────┤
│  [Home]    [Customize]    [Explore]    [Profile] │
└─────────────────────────────────────────────────┘
```

### 3.3 宠物SVG结构

```svg
<!-- 宠物基础结构 (cat为例) -->
<svg viewBox="0 0 200 200" class="pet-svg">
  <!-- 背景层 -->
  <g class="pet-background" data-layer="background">
    <!-- 背景内容 -->
  </g>

  <!-- 身体层 -->
  <g class="pet-body" data-layer="body">
    <!-- 身体轮廓 -->
    <ellipse cx="100" cy="130" rx="50" ry="40" fill="#FFB366"/>
    <!-- 耳朵 -->
    <polygon points="60,70 50,40 75,60" fill="#FFB366"/>
    <polygon points="140,70 150,40 125,60" fill="#FFB366"/>
    <!-- 耳内 -->
    <polygon points="63,68 56,48 72,62" fill="#FF9B9B"/>
    <polygon points="137,68 144,48 128,62" fill="#FF9B9B"/>
  </g>

  <!-- 眼睛层 (可替换) -->
  <g class="pet-eyes" data-layer="eyes">
    <!-- 圆眼睛 -->
    <circle cx="80" cy="100" r="12" fill="white"/>
    <circle cx="120" cy="100" r="12" fill="white"/>
    <circle cx="82" cy="100" r="6" fill="#333"/>
    <circle cx="122" cy="100" r="6" fill="#333"/>
    <!-- 高光 -->
    <circle cx="85" cy="97" r="2" fill="white"/>
    <circle cx="125" cy="97" r="2" fill="white"/>
  </g>

  <!-- 嘴巴层 (可替换) -->
  <g class="pet-mouth" data-layer="mouth">
    <!-- 微笑 -->
    <path d="M90,120 Q100,130 110,120" stroke="#333" stroke-width="2" fill="none"/>
    <!-- 腮红 -->
    <ellipse cx="65" cy="115" rx="8" ry="5" fill="#FFB6C1" opacity="0.6"/>
    <ellipse cx="135" cy="115" rx="8" ry="5" fill="#FFB6C1" opacity="0.6"/>
  </g>

  <!-- 配饰层 (可选) -->
  <g class="pet-accessory" data-layer="accessory">
    <!-- 配饰内容 -->
  </g>

  <!-- 粒子效果层 -->
  <g class="pet-particles" data-layer="particles">
    <!-- 动态粒子 -->
  </g>
</svg>
```

### 3.4 动画定义

```css
/* 宠物基础动画 */

/* 空闲 - 轻微浮动 */
@keyframes idle-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* 眨眼 */
@keyframes blink {
  0%, 90%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
}

/* 开心 - 跳跃 */
@keyframes happy-jump {
  0%, 100% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-30px) scale(0.95); }
  50% { transform: translateY(-35px) scale(1.05); }
  80% { transform: translateY(0) scale(0.98); }
}

/* 吃东西 */
@keyframes eating {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

/* 睡觉 */
@keyframes sleeping {
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(0.95) rotate(-3deg); }
}

/* 抚摸 - 满足 */
@keyframes purring {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

/* 散步 - 走路 */
@keyframes walking {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(5px) rotate(2deg); }
  75% { transform: translateX(-5px) rotate(-2deg); }
}

/* 粒子效果 */
@keyframes particle-float {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-50px) scale(0.5); }
}

@keyframes heart-pop {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.3); opacity: 1; }
  100% { transform: scale(1) translateY(-20px); opacity: 0; }
}

@keyframes zzz-float {
  0% { opacity: 0; transform: translate(0, 0) rotate(0deg); }
  50% { opacity: 1; }
  100% { opacity: 0; transform: translate(20px, -40px) rotate(15deg); }
}
```

---

## 四、核心功能实现要点

### 4.1 名字自定义

```tsx
// components/NameEditor/NameEditor.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePetStore } from '../../stores/petStore';

export function NameEditor() {
  const { pet, updateName } = usePetStore();
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(pet.name);

  const handleSave = () => {
    if (newName.trim() && newName.length <= 10) {
      updateName(newName.trim());
      setIsEditing(false);
    }
  };

  return (
    <div className="name-editor">
      {isEditing ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={10}
            className="name-input"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          />
          <button onClick={handleSave} className="btn-save">✓</button>
          <button onClick={() => setIsEditing(false)} className="btn-cancel">✕</button>
        </motion.div>
      ) : (
        <motion.h2
          onClick={() => setIsEditing(true)}
          className="pet-name cursor-pointer hover:scale-105 transition-transform"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {pet.name} ✏️
        </motion.h2>
      )}
    </div>
  );
}
```

### 4.2 图片上传改变形象

```tsx
// components/Customize/ImageUploader.tsx
import { useRef, useState } from 'react';
import { usePetStore } from '../../stores/petStore';

export function ImageUploader() {
  const { updateAppearance } = usePetStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!['image/png', 'image/svg+xml', 'image/webp'].includes(file.type)) {
      alert('请上传 PNG、SVG 或 WebP 格式的图片');
      return;
    }

    // 验证文件大小 (最大2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('图片大小不能超过2MB');
      return;
    }

    // 读取并预览
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPreview(dataUrl);
      // 保存到宠物外观
      updateAppearance({ customBody: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="image-uploader">
      <input
        ref={fileRef}
        type="file"
        accept=".png,.svg,.webp"
        onChange={handleUpload}
        className="hidden"
      />
      <button
        onClick={() => fileRef.current?.click()}
        className="upload-btn"
      >
        <span className="icon">📷</span>
        <span>上传自定义形象</span>
      </button>
      {preview && (
        <div className="preview-container">
          <img src={preview} alt="预览" className="preview-image" />
        </div>
      )}
    </div>
  );
}
```

### 4.3 宠物状态系统

```tsx
// stores/petStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PetStore {
  pet: Pet;
  updateName: (name: string) => void;
  updateStats: (effects: Partial<Pet['stats']>) => void;
  updateAppearance: (appearance: Partial<Pet['appearance']>) => void;
  addExp: (amount: number) => void;
  tick: () => void;  // 每分钟调用，衰减状态
}

export const usePetStore = create<PetStore>()(
  persist(
    (set, get) => ({
      pet: {
        id: crypto.randomUUID(),
        name: '小萌',
        type: 'cat',
        level: 1,
        exp: 0,
        expToNext: 100,
        stats: {
          hunger: 80,
          happiness: 70,
          energy: 90,
          cleanliness: 85,
        },
        appearance: {
          body: 'cat-default',
          eyes: 'round',
          mouth: 'smile',
          accessory: null,
          background: 'sky',
        },
        createdAt: Date.now(),
        lastInteracted: Date.now(),
        lastFed: Date.now(),
        lastPlayed: Date.now(),
        lastSlept: Date.now(),
        totalInteractions: 0,
        daysAlive: 1,
      },

      updateName: (name) =>
        set((state) => ({ pet: { ...state.pet, name } })),

      updateStats: (effects) =>
        set((state) => {
          const newStats = { ...state.pet.stats };
          Object.entries(effects).forEach(([key, value]) => {
            newStats[key as keyof Pet['stats']] = Math.max(
              0,
              Math.min(100, newStats[key as keyof Pet['stats']] + value)
            );
          });
          return {
            pet: {
              ...state.pet,
              stats: newStats,
              lastInteracted: Date.now(),
              totalInteractions: state.pet.totalInteractions + 1,
            },
          };
        }),

      updateAppearance: (appearance) =>
        set((state) => ({
          pet: {
            ...state.pet,
            appearance: { ...state.pet.appearance, ...appearance },
          },
        })),

      addExp: (amount) =>
        set((state) => {
          let exp = state.pet.exp + amount;
          let level = state.pet.level;
          let expToNext = state.pet.expToNext;

          while (exp >= expToNext) {
            exp -= expToNext;
            level += 1;
            expToNext = Math.floor(100 * Math.pow(1.2, level - 1));
          }

          return { pet: { ...state.pet, exp, level, expToNext } };
        }),

      tick: () =>
        set((state) => {
          const newStats = { ...state.pet.stats };
          newStats.hunger = Math.max(0, newStats.hunger - 0.5);
          newStats.happiness = Math.max(0, newStats.happiness - 0.3);
          newStats.energy = Math.max(0, newStats.energy - 0.2);
          newStats.cleanliness = Math.max(0, newStats.cleanliness - 0.4);
          return { pet: { ...state.pet, stats: newStats } };
        }),
    }),
    { name: 'desktop-pet-storage' }
  )
);
```

---

## 五、响应式设计

```css
/* 移动端适配 */
@media (max-width: 768px) {
  .main-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }

  .sidebar {
    position: fixed;
    bottom: 60px;
    left: 0;
    right: 0;
    flex-direction: row;
    justify-content: space-around;
    background: white;
    box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
  }

  .status-panel {
    position: fixed;
    top: 60px;
    right: 10px;
    width: auto;
    max-width: 200px;
  }

  .pet-display {
    height: 60vh;
  }
}
```

---

## 六、开发时间估算

| 阶段 | 内容 | 预计时间 |
|------|------|---------|
| **P1** | 项目搭建 + 宠物基础展示 | 2天 |
| **P2** | 状态系统 + 基础交互 | 3天 |
| **P3** | 自定义系统（名字+外观） | 2天 |
| **P4** | 动画优化 + 粒子效果 | 2天 |
| **P5** | 响应式 + 打磨 | 1天 |
| **合计** | | **10天** |

---

*设计日期：2026-05-29*
