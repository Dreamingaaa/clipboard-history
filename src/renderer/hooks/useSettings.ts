import { useState, useEffect, useCallback } from 'react'
import type { Settings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.clipboardAPI.getSettings().then(s => {
      setSettings(s)
    }).finally(() => setLoading(false))
  }, [])

  const saveSettings = useCallback(async (s: Settings) => {
    await window.clipboardAPI.updateSettings(s)
    setSettings(s)
  }, [])

  const cleanupNow = useCallback(async () => {
    return window.clipboardAPI.cleanupNow()
  }, [])

  return { settings, loading, saveSettings, cleanupNow }
}
