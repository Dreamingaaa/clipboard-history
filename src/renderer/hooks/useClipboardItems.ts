import { useState, useEffect, useCallback } from 'react'
import type { ClipboardItem } from '@shared/types'

export function useClipboardItems() {
  const [items, setItems] = useState<ClipboardItem[]>([])
  const [loading, setLoading] = useState(true)

  const loadItems = useCallback(async () => {
    try {
      console.log('[Renderer] loading items via IPC...')
      console.log('[Renderer] clipboardAPI available:', !!window.clipboardAPI)
      const data = await window.clipboardAPI.getItems()
      console.log('[Renderer] loaded', data.length, 'items')
      setItems(data)
    } catch (err) {
      console.error('[Renderer] Failed to load items:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadItems()

    console.log('[Renderer] setting up NEW_ITEM listener')
    window.clipboardAPI.onNewItem((newItem: ClipboardItem) => {
      console.log('[Renderer] received NEW_ITEM:', newItem.id, newItem.type)
      setItems(prev => {
        const exists = prev.find(i => i.id === newItem.id)
        if (exists) {
          return prev.map(i => i.id === newItem.id ? newItem : i)
        }
        return [newItem, ...prev]
      })
    })

    return () => {
      console.log('[Renderer] removing NEW_ITEM listener')
      window.clipboardAPI.removeNewItemListener()
    }
  }, [loadItems])

  const refreshItems = useCallback(async () => {
    setLoading(true)
    await loadItems()
  }, [loadItems])

  return { items, loading, refreshItems }
}
