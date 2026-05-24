import { useState, useCallback } from 'react'
import Layout from './components/Layout'
import SearchBar from './components/SearchBar'
import Timeline from './components/Timeline'
import SettingsPanel from './components/SettingsPanel'
import { useClipboardItems } from './hooks/useClipboardItems'
import { useSearch } from './hooks/useSearch'
import { useSettings } from './hooks/useSettings'

export default function App(): JSX.Element {
  const [keyword, setKeyword] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const { items, loading, refreshItems } = useClipboardItems()
  const { settings, saveSettings, cleanupNow } = useSettings()
  const filteredItems = useSearch(items, keyword)

  const bgColor = settings.bgColor || '#F0F7FF'
  const bgOpacity = settings.bgOpacity ?? 1

  const handleCopy = useCallback(async (id: number) => {
    await window.clipboardAPI.copyItem(id)
  }, [])

  const handleDelete = useCallback(async (id: number) => {
    await window.clipboardAPI.deleteItem(id)
    refreshItems()
  }, [refreshItems])

  const handleTogglePin = useCallback(async (id: number, pinned: boolean) => {
    await window.clipboardAPI.pinItem(id, pinned)
    refreshItems()
  }, [refreshItems])

  const handleUpdateTags = useCallback(async (id: number, tags: string) => {
    await window.clipboardAPI.updateTags(id, tags)
    refreshItems()
  }, [refreshItems])

  if (showSettings) {
    return (
      <Layout count={filteredItems.length} bgColor={bgColor} bgOpacity={1} bgImage={settings.bgImage}>
        <SettingsPanel
          settings={settings}
          onSave={saveSettings}
          onCleanup={cleanupNow}
          onClose={() => setShowSettings(false)}
        />
      </Layout>
    )
  }

  return (
    <Layout count={filteredItems.length} bgColor={bgColor} bgOpacity={bgOpacity} bgImage={settings.bgImage}>
      <div className="flex items-center gap-2 px-4">
        <div className="flex-1">
          <SearchBar value={keyword} onChange={setKeyword} />
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition-colors shrink-0"
          title="设置"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
      <Timeline
        items={filteredItems}
        loading={loading}
        onCopy={handleCopy}
        onDelete={handleDelete}
        onTogglePin={handleTogglePin}
        onUpdateTags={handleUpdateTags}
      />
    </Layout>
  )
}
