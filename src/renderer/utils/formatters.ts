export function formatTime(ts: number): string {
  const now = Date.now()
  const diff = now - ts
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`

  const date = new Date(ts)
  const month = date.getMonth() + 1
  const day = date.getDate()
  if (date.getFullYear() === new Date().getFullYear()) {
    return `${month}月${day}日`
  }
  return `${date.getFullYear()}年${month}月${day}日`
}

export function truncateText(text: string, maxLen = 80): string {
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen) + '...'
}

export function formatCharCount(count: number): string {
  if (count < 1000) return `${count} 字`
  if (count < 10000) return `${(count / 1000).toFixed(1)}k 字`
  return `${(count / 10000).toFixed(1)}w 字`
}

export function parseTags(tags: string): string[] {
  return tags
    .split(',')
    .map(t => t.trim())
    .filter(t => t.length > 0)
}
