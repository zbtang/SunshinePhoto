# 晒照片 Sunshine Photo

Cocos Creator 3.8 + TypeScript 跨平台复刻版。

## 快速开始

1. 安装 [Cocos Creator 3.8.x](https://www.cocos.com/creator-download)
2. 用 Creator 打开 `sunshine-photo/` 目录
3. 若资源缺少 `.meta`，运行：

```bash
cd sunshine-photo
npm install
npm run generate-meta
```

4. 在 Creator 中打开 `assets/scenes/Main.scene`，点击预览

## 构建

- **Android / iOS**：项目 → 构建发布
- **Web**：构建发布 → Web Mobile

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
| `legacy/` | 原版 Cocos2d-x C++ 代码 |

## 设计文档

见 `docs/superpowers/specs/2026-06-30-sunshine-photo-rewrite-design.md`
