# 执行步骤跟踪

## 开发阶段总览

| 阶段 | 内容 | 状态 | 完成日期 |
|------|------|------|----------|
| 第 1 阶段 | 项目脚手架与基础设施 | ✅ 已完成 | 2026-05-23 |
| 第 2 阶段 | 数据库与剪贴板监控 | ✅ 已完成 | 2026-05-23 |
| 第 3 阶段 | 主界面 - 卡片时间线与搜索 | ✅ 已完成 | 2026-05-23 |
| 第 4 阶段 | 项目操作 - 复制/删除/置顶/标签 | ✅ 已完成 | 2026-05-23 |
| 第 5 阶段 | 系统集成 - 托盘/快捷键/开机自启 | ✅ 已完成 | 2026-05-23 |
| 第 6 阶段 | 设置页面与自动清理 | ✅ 已完成 | 2026-05-23 |

## 第 1 阶段：项目脚手架与基础设施 ✅

完成日期：2026-05-23

- 技术栈: Electron 31 + React 18 + TypeScript 5 + Vite 5 + Tailwind CSS 3 + sql.js
- 构建: vite-plugin-electron@0.28.8
- 环境: 需 `env -u ELECTRON_RUN_AS_NODE` 排除宿主环境变量

## 第 2 阶段：数据库与剪贴板监控 ✅

完成日期：2026-05-23

### 完成清单
- [x] 创建 database.ts（sql.js 初始化、clipboard_items 建表、CRUD、设置读写、双重清理）
- [x] 创建 clipboard-monitor.ts（500ms 轮询、djb2 哈希去重、缩略图 200px）
- [x] 创建 ipc-handlers.ts（11 个 IPC 通道全覆盖）
- [x] 改造 main/index.ts（异步初始化数据库 + 注册 IPC + 启动监控 + 定时清理）
- [x] 更新 preload/index.ts（暴露完整 clipboardAPI）
- [x] 创建 renderer/env.d.ts（window.clipboardAPI 类型）
- [x] 构建验证通过（main 14.6kB, preload 1.4kB）

### 数据库表
- clipboard_items: id, type, content, image_path, thumbnail_path, content_hash, char_count, source_app, pinned, tags, created_at, updated_at
- 索引: idx_created_at DESC, idx_pinned, idx_type

### 文件存储
- userData/database.db — SQLite 数据库
- userData/settings.json — 应用设置
- userData/images/ — 原始图片
- userData/thumbnails/ — 200px 缩略图

## 第 3 阶段：主界面 - 卡片时间线与搜索 ✅

完成日期：2026-05-23

### 完成清单
- [x] 创建 formatters.ts（formatTime, truncateText, formatCharCount, parseTags）
- [x] 创建 useClipboardItems.ts（加载 + 实时推送 + 刷新）
- [x] 创建 useSearch.ts（关键字过滤文本/图片/标签）
- [x] 创建 EmptyState.tsx（空状态提示）
- [x] 创建 TagBadge.tsx（预设 6 组配色）
- [x] 创建 SearchBar.tsx（搜索图标 + 输入 + 清除）
- [x] 创建 ItemCard.tsx（文字/图片双模式卡片）
- [x] 创建 Timeline.tsx（置顶区 + 历史区分组）
- [x] 创建 Layout.tsx（顶栏布局）
- [x] 改造 App.tsx（串联所有组件 + IPC 调用）
- [x] 构建验证通过

## 第 4 阶段：项目操作 - 复制/删除/置顶/标签 ✅

完成日期：2026-05-23
（与第 3 阶段合并实现 — ItemCard 组件内建操作按钮，App.tsx 串联 IPC）

### 完成清单
- [x] 点击卡片复制文字/图片到剪贴板
- [x] 删除确认（hover 显示删除按钮）
- [x] 置顶/取消置顶切换
- [x] 标签编辑（浮层输入 + 回车/按钮保存）
- [x] 复制后视觉反馈（"已复制"提示）
- [x] 所有操作通过 IPC 持久化到 SQLite
