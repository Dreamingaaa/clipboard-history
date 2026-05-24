import { ipcMain, clipboard, nativeImage, dialog } from 'electron'
import { unlinkSync, existsSync, copyFileSync, mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import {
  getAllItems,
  deleteItem,
  updatePin,
  updateTags,
  findById,
  getSettings,
  saveSettings,
  cleanupOldItems
} from './database'
import { IPC_CHANNELS } from '@shared/constants'

export function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.GET_ITEMS, () => {
    return getAllItems()
  })

  ipcMain.handle(IPC_CHANNELS.COPY_ITEM, (_event, id: number) => {
    const item = findById(id)
    if (!item) return false

    if (item.type === 'text' && item.content) {
      clipboard.writeText(item.content)
    } else if (item.type === 'image' && item.imagePath && existsSync(item.imagePath)) {
      const img = nativeImage.createFromPath(item.imagePath)
      clipboard.writeImage(img)
    }
    return true
  })

  ipcMain.handle(IPC_CHANNELS.DELETE_ITEM, (_event, id: number) => {
    const item = findById(id)
    if (!item) return false

    if (item.imagePath && existsSync(item.imagePath)) {
      try { unlinkSync(item.imagePath) } catch { /* ignore */ }
    }
    if (item.thumbnailPath && item.thumbnailPath !== item.imagePath && existsSync(item.thumbnailPath)) {
      try { unlinkSync(item.thumbnailPath) } catch { /* ignore */ }
    }

    deleteItem(id)
    return true
  })

  ipcMain.handle(IPC_CHANNELS.PIN_ITEM, (_event, id: number, pinned: boolean) => {
    updatePin(id, pinned)
    return findById(id)
  })

  ipcMain.handle(IPC_CHANNELS.UPDATE_TAGS, (_event, id: number, tags: string) => {
    updateTags(id, tags)
    return findById(id)
  })

  ipcMain.handle(IPC_CHANNELS.GET_SETTINGS, () => {
    return getSettings()
  })

  ipcMain.handle(IPC_CHANNELS.UPDATE_SETTINGS, (_event, settings) => {
    saveSettings(settings)
    return true
  })

  ipcMain.handle(IPC_CHANNELS.CLEANUP_NOW, () => {
    const settings = getSettings()
    return cleanupOldItems(settings.retentionDays, settings.maxItems)
  })

  ipcMain.handle(IPC_CHANNELS.PICK_BG_IMAGE, async () => {
    const result = await dialog.showOpenDialog({
      title: '选择背景图片',
      filters: [{ name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] }],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('read-image', async (_event, filePath: string) => {
    try {
      const { readFileSync, existsSync } = require('fs')
      const { extname } = require('path')
      if (!existsSync(filePath)) return null
      const data = readFileSync(filePath)
      const ext = extname(filePath).replace('.', '').toLowerCase()
      const mimeMap: Record<string, string> = {
        png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp'
      }
      const mime = mimeMap[ext] || 'image/png'
      return `data:${mime};base64,${data.toString('base64')}`
    } catch {
      return null
    }
  })

  // 保存背景图到纯英文目录
  ipcMain.handle('save-bg-image', async (_event, sourcePath: string) => {
    try {
      const bgDir = 'C:/Temp/clipboard-bg'
      if (!existsSync(bgDir)) mkdirSync(bgDir, { recursive: true })
      // 统一转为 JPG
      const img = nativeImage.createFromPath(sourcePath)
      if (img.isEmpty()) {
        // 非图片格式，直接复制
        copyFileSync(sourcePath, join(bgDir, 'background.jpg'))
      } else {
        writeFileSync(join(bgDir, 'background.jpg'), img.toJPEG(90))
      }
      return 'appimg://background.jpg?t=' + Date.now()
    } catch (err) {
      console.error('[save-bg-image] error:', err)
      return null
    }
  })
}
