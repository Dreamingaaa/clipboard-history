export interface ClipboardItem {
  id: number
  type: 'text' | 'image'
  content: string | null
  imagePath: string | null
  thumbnailPath: string | null
  contentHash: string
  charCount: number
  sourceApp: string | null
  pinned: boolean
  tags: string
  createdAt: number
  updatedAt: number
}

export interface Settings {
  retentionDays: 1 | 3 | 5
  maxItems: number
  autoStart: boolean
  hotkey: string
  bgColor: string
  bgOpacity: number
  bgImage: string | null
}

export const DEFAULT_SETTINGS: Settings = {
  retentionDays: 3,
  maxItems: 500,
  autoStart: true,
  hotkey: 'Ctrl+Shift+V',
  bgColor: '#F0F7FF',
  bgOpacity: 1,
  bgImage: null
}
