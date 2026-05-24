import { app } from 'electron'
import { join, dirname } from 'path'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs'
import type { ClipboardItem, Settings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'

let db: import('sql.js').Database | null = null
let SQL: import('sql.js').SqlJsStatic | null = null

const DB_PATH = join(app.getPath('userData'), 'database.db')
const SETTINGS_PATH = join(app.getPath('userData'), 'settings.json')
const IMAGES_DIR = join(app.getPath('userData'), 'images')
const THUMBNAILS_DIR = join(app.getPath('userData'), 'thumbnails')

function ensureDirs(): void {
  for (const dir of [IMAGES_DIR, THUMBNAILS_DIR]) {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true })
    }
  }
}

export async function initDatabase(): Promise<void> {
  ensureDirs()

  const initSqlJs = require('sql.js')
  SQL = await initSqlJs()

  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS clipboard_items (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      type          TEXT    NOT NULL,
      content       TEXT,
      image_path    TEXT,
      thumbnail_path TEXT,
      content_hash  TEXT    NOT NULL,
      char_count    INTEGER DEFAULT 0,
      source_app    TEXT,
      pinned        INTEGER DEFAULT 0,
      tags          TEXT    DEFAULT '',
      created_at    INTEGER NOT NULL,
      updated_at    INTEGER NOT NULL
    )
  `)

  db.run('CREATE INDEX IF NOT EXISTS idx_created_at ON clipboard_items(created_at DESC)')
  db.run('CREATE INDEX IF NOT EXISTS idx_pinned ON clipboard_items(pinned)')
  db.run('CREATE INDEX IF NOT EXISTS idx_type ON clipboard_items(type)')

  saveDb()
}

function saveDb(): void {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  writeFileSync(DB_PATH, buffer)
}

export function insertItem(item: Omit<ClipboardItem, 'id'>): number {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    INSERT INTO clipboard_items
      (type, content, image_path, thumbnail_path, content_hash, char_count, source_app, pinned, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  stmt.run([
    item.type,
    item.content,
    item.imagePath,
    item.thumbnailPath,
    item.contentHash,
    item.charCount,
    item.sourceApp,
    item.pinned ? 1 : 0,
    item.tags,
    item.createdAt,
    item.updatedAt
  ])

  stmt.free()
  saveDb()

  const result = db.exec('SELECT last_insert_rowid()')
  return result[0].values[0][0] as number
}

export function getAllItems(): ClipboardItem[] {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    SELECT id, type, content, image_path, thumbnail_path, content_hash, char_count,
           source_app, pinned, tags, created_at, updated_at
    FROM clipboard_items
    ORDER BY pinned DESC, created_at DESC
  `)

  const rows: ClipboardItem[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    rows.push({
      id: row.id as number,
      type: row.type as 'text' | 'image',
      content: row.content as string | null,
      imagePath: row.image_path as string | null,
      thumbnailPath: row.thumbnail_path as string | null,
      contentHash: row.content_hash as string,
      charCount: row.char_count as number,
      sourceApp: row.source_app as string | null,
      pinned: (row.pinned as number) === 1,
      tags: row.tags as string,
      createdAt: row.created_at as number,
      updatedAt: row.updated_at as number
    })
  }

  stmt.free()
  return rows
}

export function findByHash(hash: string): ClipboardItem | null {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    SELECT id, type, content, image_path, thumbnail_path, content_hash, char_count,
           source_app, pinned, tags, created_at, updated_at
    FROM clipboard_items
    WHERE content_hash = ?
    LIMIT 1
  `)

  stmt.bind([hash])

  if (stmt.step()) {
    const row = stmt.getAsObject()
    stmt.free()
    return {
      id: row.id as number,
      type: row.type as 'text' | 'image',
      content: row.content as string | null,
      imagePath: row.image_path as string | null,
      thumbnailPath: row.thumbnail_path as string | null,
      contentHash: row.content_hash as string,
      charCount: row.char_count as number,
      sourceApp: row.source_app as string | null,
      pinned: (row.pinned as number) === 1,
      tags: row.tags as string,
      createdAt: row.created_at as number,
      updatedAt: row.updated_at as number
    }
  }

  stmt.free()
  return null
}

export function findById(id: number): ClipboardItem | null {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    SELECT id, type, content, image_path, thumbnail_path, content_hash, char_count,
           source_app, pinned, tags, created_at, updated_at
    FROM clipboard_items WHERE id = ?
  `)

  stmt.bind([id])

  if (stmt.step()) {
    const row = stmt.getAsObject()
    stmt.free()
    return {
      id: row.id as number,
      type: row.type as 'text' | 'image',
      content: row.content as string | null,
      imagePath: row.image_path as string | null,
      thumbnailPath: row.thumbnail_path as string | null,
      contentHash: row.content_hash as string,
      charCount: row.char_count as number,
      sourceApp: row.source_app as string | null,
      pinned: (row.pinned as number) === 1,
      tags: row.tags as string,
      createdAt: row.created_at as number,
      updatedAt: row.updated_at as number
    }
  }

  stmt.free()
  return null
}

export function deleteItem(id: number): void {
  if (!db) throw new Error('Database not initialized')
  db.run('DELETE FROM clipboard_items WHERE id = ?', [id])
  saveDb()
}

export function updatePin(id: number, pinned: boolean): void {
  if (!db) throw new Error('Database not initialized')
  db.run('UPDATE clipboard_items SET pinned = ?, updated_at = ? WHERE id = ?', [
    pinned ? 1 : 0,
    Date.now(),
    id
  ])
  saveDb()
}

export function updateTags(id: number, tags: string): void {
  if (!db) throw new Error('Database not initialized')
  db.run('UPDATE clipboard_items SET tags = ?, updated_at = ? WHERE id = ?', [
    tags,
    Date.now(),
    id
  ])
  saveDb()
}

export function updateItemTime(id: number): void {
  if (!db) throw new Error('Database not initialized')
  db.run('UPDATE clipboard_items SET updated_at = ? WHERE id = ?', [Date.now(), id])
  saveDb()
}

export function cleanupOldItems(retentionDays: number, maxItems: number): number {
  if (!db) throw new Error('Database not initialized')

  let deletedCount = 0

  // 时间清理：删除过期非置顶条目
  const cutoffTime = Date.now() - retentionDays * 86400000
  const timeResult = db.exec(
    'SELECT id, image_path, thumbnail_path FROM clipboard_items WHERE pinned = 0 AND created_at < ?',
    [cutoffTime]
  )
  if (timeResult.length > 0 && timeResult[0].values.length > 0) {
    for (const row of timeResult[0].values) {
      const id = row[0] as number
      const imgPath = row[1] as string | null
      const thumbPath = row[2] as string | null
      deleteFiles(imgPath, thumbPath)
      db.run('DELETE FROM clipboard_items WHERE id = ?', [id])
      deletedCount++
    }
  }

  // 数量清理：超出上限时删除最旧的非置顶条目
  const countResult = db.exec('SELECT COUNT(*) as cnt FROM clipboard_items')
  const totalCount = countResult[0].values[0][0] as number

  if (totalCount > maxItems) {
    const excess = totalCount - maxItems
    const excessResult = db.exec(
      'SELECT id, image_path, thumbnail_path FROM clipboard_items WHERE pinned = 0 ORDER BY created_at ASC LIMIT ?',
      [excess]
    )
    if (excessResult.length > 0 && excessResult[0].values.length > 0) {
      for (const row of excessResult[0].values) {
        const id = row[0] as number
        const imgPath = row[1] as string | null
        const thumbPath = row[2] as string | null
        deleteFiles(imgPath, thumbPath)
        db.run('DELETE FROM clipboard_items WHERE id = ?', [id])
        deletedCount++
      }
    }
  }

  if (deletedCount > 0) saveDb()
  return deletedCount
}

function deleteFiles(imagePath: string | null, thumbnailPath: string | null): void {
  if (imagePath) {
    try {
      const { unlinkSync } = require('fs')
      unlinkSync(imagePath)
    } catch { /* ignore */ }
  }
  if (thumbnailPath) {
    try {
      const { unlinkSync } = require('fs')
      unlinkSync(thumbnailPath)
    } catch { /* ignore */ }
  }
}

export function getSettings(): Settings {
  try {
    if (existsSync(SETTINGS_PATH)) {
      const data = readFileSync(SETTINGS_PATH, 'utf-8')
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) }
    }
  } catch { /* fall through to defaults */ }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(settings: Settings): void {
  writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2))
}

export function getImagesDir(): string {
  return IMAGES_DIR
}

export function getThumbnailsDir(): string {
  return THUMBNAILS_DIR
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
    SQL = null
  }
}
