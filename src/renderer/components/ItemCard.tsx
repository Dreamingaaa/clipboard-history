import { useState, useEffect } from 'react'
import type { ClipboardItem } from '@shared/types'
import TagBadge from './TagBadge'
import { formatTime, truncateText, formatCharCount, parseTags } from '../utils/formatters'

interface Props {
  item: ClipboardItem
  isPinned?: boolean
  onCopy: (id: number) => void
  onDelete: (id: number) => void
  onTogglePin: (id: number, pinned: boolean) => void
  onUpdateTags: (id: number, tags: string) => void
}

export default function ItemCard({ item, isPinned, onCopy, onDelete, onTogglePin, onUpdateTags }: Props): JSX.Element {
  const [showActions, setShowActions] = useState(false)
  const [editingTags, setEditingTags] = useState(false)
  const [tagInput, setTagInput] = useState(item.tags)
  const [copied, setCopied] = useState(false)
  const [imgSrc, setImgSrc] = useState<string | null>(null)
  const [imgLoading, setImgLoading] = useState(false)
  const tags = parseTags(item.tags)

  useEffect(() => {
    if (item.type === 'image' && item.thumbnailPath && !imgSrc && !imgLoading) {
      setImgLoading(true)
      window.clipboardAPI.readImage(item.thumbnailPath).then(data => {
        if (data) setImgSrc(data)
      }).catch(() => {}).finally(() => setImgLoading(false))
    }
  }, [item.type, item.thumbnailPath, imgSrc, imgLoading])

  const handleCopy = () => {
    onCopy(item.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  const handleSaveTags = () => {
    onUpdateTags(item.id, tagInput)
    setEditingTags(false)
  }

  return (
    <div
      className={`
        relative bg-white/20 backdrop-blur-lg rounded-xl border border-white/20
        hover:bg-white/30 hover:shadow-lg hover:-translate-y-0.5 hover:border-white/30
        transition-all duration-200 ease-out
        ${isPinned ? 'border-l-[3px] border-l-white/60 bg-white/30' : ''}
        cursor-pointer select-none
      `}
      onClick={handleCopy}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setEditingTags(false) }}
    >
      {showActions && (
        <div className="absolute top-2.5 right-2.5 flex items-center gap-0.5 z-10">
          {copied && (
            <span className="text-xs text-primary font-medium bg-white/90 px-2 py-0.5 rounded-full shadow-sm animate-pulse">
              已复制
            </span>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onTogglePin(item.id, !item.pinned) }}
            className={`p-1.5 rounded-lg text-sm transition-colors ${
              item.pinned ? 'text-white bg-white/20' : 'text-white/50 hover:text-white hover:bg-white/10'
            }`}
            title={item.pinned ? '取消置顶' : '置顶'}
          >
            📌
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setEditingTags(!editingTags) }}
            className="p-1.5 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            title="编辑标签"
          >
            🏷
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item.id) }}
            className="p-1.5 rounded-lg text-sm text-white/50 hover:text-red-300 hover:bg-white/10 transition-colors"
            title="删除"
          >
            🗑
          </button>
        </div>
      )}

      <div className="p-3.5">
        {item.type === 'text' ? (
          <div className="text-sm text-white/90 whitespace-pre-wrap line-clamp-4 leading-relaxed">
            {truncateText(item.content || '', 200)}
          </div>
        ) : (
          <div className="flex justify-center">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt=""
                className="max-w-full max-h-80 rounded-lg object-contain bg-gray-50/50"
              />
            ) : (
              <div className="w-full h-40 flex items-center justify-center bg-gray-50/50 rounded-lg text-gray-400">
                {imgLoading ? (
                  <span className="text-sm">加载中...</span>
                ) : (
                  <span className="text-4xl">🖼</span>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-2.5 gap-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            {tags.map(tag => (
              <TagBadge key={tag} tag={tag} small />
            ))}
            {item.type === 'text' && (
              <span className="text-[11px] text-white/50 shrink-0">{formatCharCount(item.charCount)}</span>
            )}
          </div>
          <span className="text-[11px] text-white/50 shrink-0">{formatTime(item.createdAt)}</span>
        </div>

        {editingTags && (
          <div className="mt-2.5 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="输入标签，逗号分隔"
              className="flex-1 text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTags() }}
              autoFocus
            />
            <button
              onClick={handleSaveTags}
              className="text-xs bg-primary text-white rounded-lg px-3 py-1.5 hover:bg-primary-dark transition-colors shrink-0"
            >
              保存
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
