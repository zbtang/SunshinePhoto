# AGENTS.md

## Cursor Cloud specific instructions

本仓库是单一产品 **SunshinePhoto / 晒照片**：Cocos Creator 3.8.3 + TypeScript 的休闲小游戏，代码全部位于 `sunshine-photo/`。

### 服务与运行

- 这是一个 **Cocos Creator 编辑器项目**，没有可在无头环境运行的服务器/Web 进程。
- 编辑器内预览（▶）与构建 Android/iOS/Web 必须使用本地安装的 [Cocos Creator 3.8.x](https://www.cocos.com/creator-download) GUI 编辑器，云端无头环境**无法**完成。详见 `sunshine-photo/README.md`。
- 云端可运行的开发面是**领域层逻辑**（纯 TS，无 Cocos SDK 依赖）：单元测试与类型检查。

### 命令（均在 `sunshine-photo/` 目录下执行）

- 测试：`npm test`（vitest，仅覆盖 `tests/domain/`）
- 领域层类型检查：`npm run typecheck:domain`
- 见 `sunshine-photo/package.json` 获取完整脚本列表。

### 重要注意事项

- **不要把 `npm run generate-meta` 放进自动更新脚本**。该工具会为每个脚本 `.meta` 重新生成随机 UUID（非幂等），重复运行会改动已提交的 meta 并破坏场景对脚本的引用。仓库已提交全部 `.meta`，仅在首次克隆且缺少 meta 时手动执行一次。
- `npm test` 只验证领域逻辑，**不能**替代 Creator 编辑器预览或打包来验证完整游戏表现层。
