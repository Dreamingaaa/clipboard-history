import type { ClipboardItem, Settings } from '@shared/types'

interface ClipboardAPI {
  getItems: () => Promise<ClipboardItem[]>
  copyItem: (id: number) => Promise<boolean>
  deleteItem: (id: number) => Promise<boolean>
  pinItem: (id: number, pinned: boolean) => Promise<ClipboardItem | null>
  updateTags: (id: number, tags: string) => Promise<ClipboardItem | null>
  getSettings: () => Promise<Settings>
  updateSettings: (settings: Settings) => Promise<boolean>
  cleanupNow: () => Promise<number>
  onNewItem: (callback: (item: ClipboardItem) => void) => void
  removeNewItemListener: () => void
  readImage: (filePath: string) => Promise<string | null>
  pickBgImage: () => Promise<string | null>
  saveBgImage: (path: string) => Promise<string | null>
  minimize: () => void
  maximize: () => void
  close: () => void
}

declare global {
  interface Window {
    clipboardAPI: ClipboardAPI
  }
}

export {}
