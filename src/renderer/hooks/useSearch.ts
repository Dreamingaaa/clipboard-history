import { useMemo } from 'react'
import type { ClipboardItem } from '@shared/types'

export function useSearch(items: ClipboardItem[], keyword: string) {
  return useMemo(() => {
    if (!keyword.trim()) return items

    const kw = keyword.toLowerCase()
    return items.filter(item => {
      if (item.type === 'text' && item.content) {
        return item.content.toLowerCase().includes(kw)
      }
      if (item.type === 'image' && item.imagePath) {
        return item.imagePath.toLowerCase().includes(kw)
      }
      return item.tags.toLowerCase().includes(kw)
    })
  }, [items, keyword])
}
