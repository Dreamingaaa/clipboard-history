import type { ClipboardItem } from '@shared/types'
import ItemCard from './ItemCard'
import EmptyState from './EmptyState'

interface Props {
  items: ClipboardItem[]
  loading: boolean
  onCopy: (id: number) => void
  onDelete: (id: number) => void
  onTogglePin: (id: number, pinned: boolean) => void
  onUpdateTags: (id: number, tags: string) => void
}

export default function Timeline({ items, loading, onCopy, onDelete, onTogglePin, onUpdateTags }: Props): JSX.Element {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        加载中...
      </div>
    )
  }

  if (items.length === 0) {
    return <EmptyState />
  }

  const pinnedItems = items.filter(i => i.pinned)
  const normalItems = items.filter(i => !i.pinned)

  return (
    <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
      {/* 置顶区域 */}
      {pinnedItems.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-gray-400 font-medium px-1 mb-1.5">
            置顶 · {pinnedItems.length} 条
          </div>
          <div className="space-y-2">
            {pinnedItems.map(item => (
              <ItemCard
                key={`pinned-${item.id}`}
                item={item}
                isPinned
                onCopy={onCopy}
                onDelete={onDelete}
                onTogglePin={onTogglePin}
                onUpdateTags={onUpdateTags}
              />
            ))}
          </div>
        </div>
      )}

      {/* 普通区域 */}
      {pinnedItems.length > 0 && (
        <div className="text-xs text-gray-400 font-medium px-1 mb-1.5">
          历史记录 · {normalItems.length} 条
        </div>
      )}
      <div className="space-y-2">
        {normalItems.map(item => (
          <ItemCard
            key={item.id}
            item={item}
            onCopy={onCopy}
            onDelete={onDelete}
            onTogglePin={onTogglePin}
            onUpdateTags={onUpdateTags}
          />
        ))}
      </div>
    </div>
  )
}
