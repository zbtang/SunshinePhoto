# 晒照片 Sunshine Photo

Cocos Creator 3.8 + TypeScript 跨平台复刻版。

## 前置要求

**必须使用 [Cocos Creator 3.8.x](https://www.cocos.com/creator-download) 编辑器** 才能：

- 编辑器内预览（▶ 按钮）
- 构建 Android / iOS / Web

`npm test` 仅验证领域层逻辑，**不能**替代 Creator 预览或打包。

## 快速开始

```bash
cd sunshine-photo
npm install
npm run generate-meta   # 首次克隆后执行一次
```

1. 启动 **Cocos Creator 3.8.x**
2. 选择「打开项目」→ 指向 `sunshine-photo/` 目录
3. 等待资源导入完成（首次约 1-2 分钟）
4. 在资源管理器打开 `assets/scenes/Main.scene`
5. 点击顶部 **▶ 预览** 运行游戏

## 构建发布

菜单：**项目 → 构建发布**

| 平台 | 说明 |
|------|------|
| Web Mobile | 浏览器试玩 |
| Android | 需配置 SDK/NDK |
| iOS | 需 macOS + Xcode |

## 测试

```bash
npm test
npm run typecheck:domain
```

## 目录

| 路径 | 说明 |
|------|------|
| `assets/scripts/domain/` | 纯逻辑（可单元测试） |
| `assets/scripts/presentation/` | 屏幕与 UI |
| `assets/resources/textures/` | 游戏贴图 |
| `assets/scenes/Main.scene` | 入口场景 |

## 设计文档

`docs/superpowers/specs/2026-06-30-sunshine-photo-rewrite-design.md`
