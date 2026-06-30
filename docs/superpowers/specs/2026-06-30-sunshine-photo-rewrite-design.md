# 晒照片（SunshinePhoto）跨平台复刻技术方案

## 1. 方案目标

| 维度 | 定义 |
|------|------|
| 产品目标 | 1:1 复刻原版玩法与手感，支持现代移动端上架 |
| 技术目标 | 单代码库、多平台构建（Android / iOS / Web） |
| 非目标 | 新增玩法、联网排行、用户系统、内购 |

**验收标准：**
- 蒲公英吹力 → 照片飘动 → 挂夹晾晒 → 计分，链路完整
- 绳段下垂视觉效果与原版接近
- 5 分钟倒计时、521 张累计触发 Surprise 场景
- 三平台可安装/可访问，帧率稳定 60fps（中端机）

## 2. 技术栈

| 层级 | 选型 | 版本 |
|------|------|------|
| 引擎 | Cocos Creator | 3.8.x LTS |
| 语言 | TypeScript | 5.x |
| 物理 | 内置 Box2D（2D Physics） | 引擎内置 |
| 音频 | AudioSource + AudioClip | 引擎内置 |
| 单元测试 | Vitest | 2.x |

**设计分辨率：** 800 × 480，适配策略 SHOW_ALL，物理比例 PTM_RATIO = 32。

## 3. 系统架构

采用 **领域逻辑与引擎表现分离** 的轻量分层：

```
presentation → application → domain ← infrastructure
```

- **domain**：纯 TypeScript，零 `cc` 依赖，可单元测试
- **application**：会话编排、场景路由、音频服务
- **infrastructure**：物理适配、本地存储、资源加载
- **presentation**：屏幕控制器、组件、动画

## 4. 目录结构

```
sunshine-photo/
├── assets/
│   ├── resources/textures/   # 游戏图片（resources.load）
│   ├── audio/                # 背景音乐
│   ├── scenes/Main.scene     # 唯一入口场景
│   └── scripts/
│       ├── domain/
│       ├── application/
│       ├── infrastructure/
│       ├── presentation/
│       └── bootstrap/
├── tests/domain/
├── settings/
└── package.json
```

## 5. 场景流转

采用 **单场景 + Screen 切换** 模式（避免多场景 JSON 维护成本）：

```
Start → Game → GameOver / Surprise
Start → About → Start
```

`ScreenRouter` 负责淡入淡出过渡（1.2s）。

## 6. 核心领域模型

### Photo 状态机

```
Unborn → Floating → Hanging → Finished → Gone
Floating → Gone（碰地面）
```

### GameConfig

- `PTM_RATIO = 32`
- `PHOTO_CREATE_INTERVAL = 10`
- `MAX_PHOTO_ID = 53`
- `TIME_TO_BASK_PHOTO = 15`
- `SURPRISE_PHOTO_COUNT = 521`
- `COUNT_DOWN_TIME = 300`

## 7. 物理系统

| 物体 | 类型 | 说明 |
|------|------|------|
| 地面边界 | Static Edge | 四边围墙 |
| 夹子 ×3 | Static | group=CLIP，fixedRotation |
| 照片 | Dynamic | density=0.2, friction=0.3 |

**关节：**
- `DistanceJoint2D` ×4 替代原版 RopeJoint（Creator 无原生 RopeJoint）
- `HingeJoint2D` 照片挂夹

**绳渲染：** 保留 Verlet 质点-弹簧算法（`VerletRope`），与物理关节锚点同步。

## 8. 数据持久化

| Key | 含义 |
|-----|------|
| `totalBaskedPhotos` | 累计晒好张数 |
| `lastSessionBasked` | 上局成绩 |

底层：`sys.localStorage`。

## 9. 实施阶段

1. Phase 0：工程初始化、资源迁移
2. Phase 1：框架与屏幕骨架
3. Phase 2：物理核心
4. Phase 3：绳渲染
5. Phase 4：玩法闭环
6. Phase 5：跨平台构建验证

## 10. 风险与应对

| 风险 | 应对 |
|------|------|
| Creator 无 RopeJoint | DistanceJoint2D + Verlet 视觉绳 |
| 物理单位偏差 | PhysicsWorldAdapter 集中换算 |
| 资源 .meta 缺失 | 运行 `npm run generate-meta`，首次打开 Creator 自动补全 |

## 11. 开发与构建

**必须使用 Cocos Creator 3.8.x 编辑器** 进行预览和平台构建。`npm test` 仅覆盖领域层单元测试。
