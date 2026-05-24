# clipboard-history

## 项目简介

Windows 剪贴板历史管理工具。支持自动记录文本和图片、卡片式时间线展示、搜索、置顶、标签、系统托盘与全局热键。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发模式（普通 Windows 环境） |
| `npm run dev:cc` | 启动开发模式（Claude Code 环境） |
| `npm run build` | 构建生产版本 |
| `npm run build:cc` | 构建生产版本（Claude Code 环境） |

## 标准文档

所有标准化文档存放在 `docs/` 目录：

| 文件 | 说明 |
|------|------|
| [docs/requirements.md](docs/requirements.md) | 需求规格文档 |
| [docs/tech-spec.md](docs/tech-spec.md) | 技术规格说明 |
| [docs/design-guidelines.md](docs/design-guidelines.md) | 设计指南（配色、间距、组件规范） |
| [docs/execution-steps.md](docs/execution-steps.md) | 执行步骤跟踪 |

## 每日工作流程

1. 开始开发前，阅读 [docs/execution-steps.md](docs/execution-steps.md) 确认当前阶段任务
2. 开发过程中，在 `dev-logs/` 目录下按日期创建日志文件（文件名格式：`YYYY-MM-DD.md`）
3. 日志记录内容：已完成的任务（✅）、遇到的问题（⚠️）、待处理事项（📋）、测试结果
4. 每日结束时更新 [docs/execution-steps.md](docs/execution-steps.md) 标记进度
5. 每完成一个阶段，更新 [docs/execution-steps.md](docs/execution-steps.md) 中对应阶段的完成状态

## 架构概述

```
src/main/      主进程 — 数据库、剪贴板监控、托盘、快捷键、IPC 处理
src/preload/   预加载脚本 — contextBridge 安全桥接，暴露白名单 API
src/renderer/  渲染进程 — React UI，组件、Hooks、样式
src/shared/    共享 — 类型定义、IPC 通道名常量
```

## 编码约定

- 所有新代码使用 TypeScript，类型必须完整
- IPC 通道名统一在 `src/shared/constants.ts` 中定义
- 组件使用函数式组件 + Hooks
- 样式使用 Tailwind CSS 原子类，避免内联 style
- 主进程数据库操作使用 try-catch 包裹，不崩溃主进程
- 禁止在渲染进程中直接访问 Node.js API，必须通过 preload 桥接
