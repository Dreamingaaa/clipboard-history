import { clipboard, nativeImage, BrowserWindow } from 'electron'
import { join } from 'path'
import { writeFileSync } from 'fs'
import { insertItem, findByHash, updateItemTime, getAllItems, getImagesDir, getThumbnailsDir } from './database'
import { IPC_CHANNELS } from '@shared/constants'

let intervalId: ReturnType<typeof setInterval> | null = null
let lastHash = ''

function hashContent(str: string): string {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0xffffffff
  }
  return hash.toString(16)
}

function notifyRenderer(mainWindow: BrowserWindow | null): void {
  if (!mainWindow || mainWindow.isDestroyed()) return
  try {
    const items = getAllItems()
    if (items.length > 0) {
      mainWindow.webContents.send(IPC_CHANNELS.NEW_ITEM, items[0])
    }
  } catch { /* renderer might not be ready */ }
}

function processText(mainWindow: BrowserWindow | null): void {
  const text = clipboard.readText()
  if (!text || text.length === 0) return

  const hash = hashContent(text)
  if (hash === lastHash) return
  lastHash = hash

  const existing = findByHash(hash)
  if (existing) {
    updateItemTime(existing.id)
    return
  }

  const now = Date.now()
  insertItem({
    type: 'text',
    content: text,
    imagePath: null,
    thumbnailPath: null,
    contentHash: hash,
    charCount: text.length,
    sourceApp: null,
    pinned: false,
    tags: '',
    createdAt: now,
    updatedAt: now
  })

  notifyRenderer(mainWindow)
}

function processImage(mainWindow: BrowserWindow | null): void {
  const img = clipboard.readImage()
  if (img.isEmpty()) return

  const pngBuffer = img.toPNG()
  const hash = hashContent(pngBuffer.toString('base64').slice(0, 200))

  if (hash === lastHash) return
  lastHash = hash

  const existing = findByHash(hash)
  if (existing) {
    updateItemTime(existing.id)
    notifyRenderer(mainWindow)
    return
  }

  const now = Date.now()
  const fileName = `${now}_${hash.slice(0, 8)}.png`
  const imagePath = join(getImagesDir(), fileName)
  writeFileSync(imagePath, pngBuffer)

  const size = img.getSize()
  let thumbnailPath: string | null = null
  if (size.width > 200) {
    const thumb = img.resize({ width: 200 })
    const thumbName = `${now}_${hash.slice(0, 8)}_thumb.png`
    thumbnailPath = join(getThumbnailsDir(), thumbName)
    writeFileSync(thumbnailPath, thumb.toPNG())
  } else {
    thumbnailPath = imagePath
  }

  insertItem({
    type: 'image',
    content: null,
    imagePath,
    thumbnailPath,
    contentHash: hash,
    charCount: 0,
    sourceApp: null,
    pinned: false,
    tags: '',
    createdAt: now,
    updatedAt: now
  })

  notifyRenderer(mainWindow)
}

export function startMonitoring(mainWindow: BrowserWindow | null): void {
  if (intervalId) return

  intervalId = setInterval(() => {
    const img = clipboard.readImage()
    if (!img.isEmpty()) {
      processImage(mainWindow)
      return
    }

    const text = clipboard.readText()
    if (text && text.length > 0) {
      processText(mainWindow)
    }
  }, 500)
}

export function stopMonitoring(): void {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
}
