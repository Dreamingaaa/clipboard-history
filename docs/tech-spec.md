# 技术规格说明

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 桌面框架 | Electron | 31.x |
| 前端 UI | React + TypeScript | 18.x |
| 构建工具 | Vite + vite-plugin-electron | 5.x |
| 样式方案 | Tailwind CSS | 3.x |
| 数据库 | SQLite (sql.js) | 1.x |
| 打包工具 | electron-builder | 25.x |

## 进程架构

```
┌─────────────────────────────────────────┐
│              主进程 (Main)               │
│  - 窗口管理                              │
│  - 剪贴板监控 (500ms 轮询)               │
│  - SQLite 数据库操作                      │
│  - 系统托盘                              │
│  - 全局快捷键                            │
│  - 开机自启                              │
│  - 图片文件管理                          │
├─────────────────────────────────────────┤
│           预加载脚本 (Preload)            │
│  - contextBridge 安全桥接                │
│  - 暴露白名单 API 给渲染进程              │
├─────────────────────────────────────────┤
│           渲染进程 (Renderer)             │
│  - React UI                              │
│  - 组件：卡片、搜索、设置                 │
│  - Hooks：数据管理、搜索、设置            │
└─────────────────────────────────────────┘
```

## 数据库设计

### clipboard_items 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| type | TEXT | 'text' 或 'image' |
| content | TEXT | 文字内容（图片时为空） |
| image_path | TEXT | 原始图片文件路径 |
| thumbnail_path | TEXT | 缩略图文件路径 |
| content_hash | TEXT | 内容哈希值（去重用） |
| char_count | INTEGER | 文字字数 |
| source_app | TEXT | 来源应用名 |
| pinned | INTEGER | 0=未置顶, 1=已置顶 |
| tags | TEXT | 逗号分隔标签 |
| created_at | INTEGER | 创建时间戳（毫秒） |
| updated_at | INTEGER | 更新时间戳（毫秒） |

### 索引
- `idx_created_at` — 按时间降序查询
- `idx_pinned` — 置顶条目筛选
- `idx_type` — 按类型筛选

## 文件存储路径

```
{userData}/
├── database.db          # SQLite 数据库文件
├── settings.json        # 应用设置
├── images/              # 原始图片
│   └── {ts}_{uuid}.png
└── thumbnails/          # 缩略图（200px 宽）
    └── {ts}_{uuid}.png
```

## IPC 通信通道

| 通道名 | 方向 | 说明 |
|--------|------|------|
| clipboard:get-items | 渲染→主 | 获取所有历史记录 |
| clipboard:new-item | 主→渲染 | 推送新记录通知 |
| clipboard:copy-item | 渲染→主 | 复制指定条目到剪贴板 |
| clipboard:delete-item | 渲染→主 | 删除指定条目 |
| clipboard:pin-item | 渲染→主 | 切换置顶状态 |
| clipboard:update-tags | 渲染→主 | 更新标签 |
| clipboard:get-settings | 渲染→主 | 获取设置 |
| clipboard:update-settings | 渲染→主 | 更新设置 |
| clipboard:cleanup-now | 渲染→主 | 手动触发清理 |

## 安全措施

- `contextIsolation: true` — 渲染进程隔离
- `nodeIntegration: false` — 禁止渲染进程直接访问 Node
- 所有数据库操作使用参数化查询
- 图片文件删除前校验路径合法性
- 剪切板写入前校验内容类型
