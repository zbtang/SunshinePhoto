# AGENTS.md

## Cursor Cloud specific instructions

### What this project is
`SunshinePhoto`（晒照片）是一个基于 **cocos2d-x 2.x** 的 C++ 小游戏。仓库只包含游戏自身代码：
- `Classes/`：游戏逻辑（cocos2d-x 2.x API，如 `CCDirector`/`CCLayer`/`CCEGLView`，含 Box2D 物理与 CocosDenshion 音频）。
- `Resources/`：图片与音频资源。
- `proj.win32/`：唯一的构建工程，Visual Studio (MSVC `v110` / VS2012)、`Win32`、入口为 `_tWinMain`。

### 关键限制：无法在本 Linux Cloud VM 构建或运行
本仓库是 **Windows 专用** 工程，且 **没有把 cocos2d-x 引擎随仓库提供**，因此在当前 Linux 环境无法构建或运行：
- 仅有 `proj.win32/*.vcxproj`（MSVC v110 + Win32 + OpenGL），没有 Linux/macOS/Android 构建，没有 `CMakeLists.txt`/`Makefile`/`proj.android`/`proj.linux`。
- 入口 `proj.win32/main.cpp` 使用 Win32 专有 API（`_tWinMain`、`HINSTANCE`、`_CrtSetDbgFlag`），只能在 Windows + MSVC 下编译。
- 工程依赖外部 cocos2d-x 2.x 引擎（vcxproj 中引用 `$(SolutionDir)cocos2dx`、`CocosDenshion`、`external` 等），但仓库未 vendoring，也没有 git submodule。直接编译会报 `fatal error: cocos2d.h: No such file or directory`。

### 运行/构建方式（仅供参考，需 Windows 环境）
1. 准备与本工程匹配的 cocos2d-x **2.x** 引擎源码，将本仓库作为引擎目录下的一个游戏工程放置（使 `$(SolutionDir)` 指向引擎根，能解析到 `cocos2dx/`、`CocosDenshion/`、`external/`）。
2. 用 Visual Studio 2012（PlatformToolset v110，Win32）打开 `proj.win32/SunshinePhotos.win32.vcxproj` 构建运行。

### 测试 / Lint / 依赖
- 没有自动化测试、没有 lint 配置、没有任何包管理清单（npm/pip/gradle 等都没有）。
- 当前 VM 自带 `g++`/`clang`/`cmake`，但因缺少引擎且为 Win32 专用，无可在 Linux 上执行的构建。因此 startup 更新脚本无需安装任何依赖（no-op）。
