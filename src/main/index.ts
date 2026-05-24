import { app, BrowserWindow, shell, protocol, screen, ipcMain } from 'electron'
import { join } from 'path'
import { initDatabase, getSettings, cleanupOldItems, closeDatabase } from './database'
import { startMonitoring, stopMonitoring } from './clipboard-monitor'
import { registerIpcHandlers } from './ipc-handlers'
import { createTray, destroyTray } from './tray'
import { registerHotkey, unregisterHotkey } from './hotkey'
import { getAutoStart, setAutoStart } from './auto-start'
import { createMenu } from './menu'

let mainWindow: BrowserWindow | null = null
let isQuitting = false

function createWindow(): void {
  const { height: screenH } = screen.getPrimaryDisplay().workAreaSize
  const win = new BrowserWindow({
    width: 520,
    height: screenH,
    minWidth: 400,
    minHeight: 500,
    maxHeight: screenH,
    show: false,
    frame: false,
    title: '历史粘贴板',
    backgroundColor: '#F0F7FF',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.on('ready-to-show', () => {
    win.show()
  })

  // 关闭窗口 → 隐藏到托盘
  win.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      win.hide()
    }
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  const rendererUrl = process.env.ELECTRON_RENDERER_URL || process.env.VITE_DEV_SERVER_URL
  if (rendererUrl) {
    win.loadURL(rendererUrl)
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow = win

  // 窗口控制 IPC
  ipcMain.on('window-minimize', () => win.minimize())
  ipcMain.on('window-maximize', () => {
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
  })
  ipcMain.on('window-close', () => win.close())
}

app.whenReady().then(async () => {
  createMenu()

  // 注册自定义协议 appimg:// 用于加载本地背景图
  protocol.handle('appimg', (request) => {
    const raw = request.url.slice('appimg://'.length)
    const fileName = raw.split('?')[0]  // 去掉查询参数
    const filePath = 'C:/Temp/clipboard-bg/' + fileName
    const { readFileSync } = require('fs')
    try {
      const data = readFileSync(filePath)
      const ext = fileName.split('.').pop()?.toLowerCase() || 'jpg'
      const mimeMap: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' }
      return new Response(data, {
        status: 200,
        headers: { 'content-type': mimeMap[ext] || 'image/jpeg' }
      })
    } catch {
      return new Response('', { status: 404 })
    }
  })

  await initDatabase()
  registerIpcHandlers()
  createWindow()

  // 系统托盘
  createTray(mainWindow!, getAutoStart, (enable: boolean) => {
    setAutoStart(enable)
  })

  // 全局快捷键
  registerHotkey(mainWindow!)

  // 剪贴板监控
  startMonitoring(mainWindow!)

  // 定时清理
  const settings = getSettings()
  cleanupOldItems(settings.retentionDays, settings.maxItems)

  setInterval(() => {
    const s = getSettings()
    cleanupOldItems(s.retentionDays, s.maxItems)
  }, 10 * 60 * 1000)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
  stopMonitoring()
  unregisterHotkey()
  destroyTray()
  closeDatabase()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
