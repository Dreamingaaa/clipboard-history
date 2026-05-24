import { useState } from 'react'
import type { Settings } from '@shared/types'

interface Props {
  settings: Settings
  onSave: (s: Settings) => void
  onCleanup: () => Promise<number>
  onClose: () => void
}

const PRESET_COLORS = [
  '#F0F7FF', '#F5F5F5', '#FFF8F0', '#F0FFF4', '#FFF0F5',
  '#1A1A2E', '#2D2D2D', '#16213E', '#0F0F0F', '#1B1B2F',
  '#E8F4FD', '#FDF2E9', '#EAFAF1', '#F5EEF8', '#FDEDEC',
]

export default function SettingsPanel({ settings, onSave, onCleanup, onClose }: Props): JSX.Element {
  const [retentionDays, setRetentionDays] = useState(settings.retentionDays)
  const [maxItems, setMaxItems] = useState(settings.maxItems)
  const [bgColor, setBgColor] = useState(settings.bgColor || '#F0F7FF')
  const [bgOpacity, setBgOpacity] = useState(settings.bgOpacity ?? 1)
  const [bgImage, setBgImage] = useState<string | null>(settings.bgImage || null)
  const [cleaned, setCleaned] = useState<number | null>(null)

  const handleSave = () => {
    onSave({ ...settings, retentionDays, maxItems, bgColor, bgOpacity, bgImage })
    onClose()
  }

  const handleCleanup = async () => {
    const count = await onCleanup()
    setCleaned(count)
    setTimeout(() => setCleaned(null), 3000)
  }

  const retentionOptions: { value: 1 | 3 | 5; label: string }[] = [
    { value: 1, label: '1 天' },
    { value: 3, label: '3 天' },
    { value: 5, label: '5 天' },
  ]

  return (
    <div className="flex flex-col h-full bg-white" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-4 h-11 border-b border-gray-100 shrink-0">
        <h2 className="text-sm font-semibold text-gray-700">设置</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* 外观 */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-3 block">外观设置</label>

          {/* 背景色预设 */}
          <div className="flex flex-wrap gap-2 mb-4">
            {PRESET_COLORS.map(color => (
              <button
                key={color}
                onClick={() => setBgColor(color)}
                className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: color,
                  borderColor: bgColor === color ? '#4A9EFF' : '#e5e7eb',
                  boxShadow: bgColor === color ? '0 0 0 2px rgba(74,158,255,0.3)' : 'none'
                }}
              />
            ))}
          </div>

          {/* 自定义颜色 */}
          <div className="flex items-center gap-2 mb-4">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="flex-1 text-xs border border-gray-200 rounded px-2 py-1.5 font-mono outline-none focus:border-primary"
              placeholder="#F0F7FF"
            />
          </div>

          {/* 透明度 */}
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">
              背景透明度：<span className="font-semibold text-gray-700">{Math.round(bgOpacity * 100)}%</span>
            </label>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={Math.round(bgOpacity * 100)}
              onChange={(e) => setBgOpacity(Number(e.target.value) / 100)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>

          {/* 背景图 */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <label className="text-xs text-gray-500 mb-2 block">背景图片</label>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  const path = await window.clipboardAPI.pickBgImage()
                  if (path) setBgImage(path)
                }}
                className="flex-1 py-2 rounded-md text-xs border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary transition-colors"
              >
                {bgImage ? '更换图片' : '选择图片...'}
              </button>
              {bgImage && (
                <button
                  onClick={() => setBgImage(null)}
                  className="py-2 px-3 rounded-md text-xs border border-red-200 text-red-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  清除
                </button>
              )}
            </div>
            {bgImage && (
              <p className="text-[10px] text-gray-400 mt-1.5 truncate">{bgImage}</p>
            )}
          </div>
        </div>

        {/* 分隔线 */}
        <div className="border-t border-gray-100" />

        {/* 保留天数 */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">保留天数</label>
          <div className="flex gap-2">
            {retentionOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setRetentionDays(opt.value)}
                className={`flex-1 py-2 rounded-md text-sm border transition-all ${
                  retentionDays === opt.value
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 最大条数 */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            最大条数：<span className="text-primary font-semibold">{maxItems}</span>
          </label>
          <input
            type="range"
            min={100}
            max={2000}
            step={100}
            value={maxItems}
            onChange={(e) => setMaxItems(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>100</span>
            <span>2000</span>
          </div>
        </div>

        {/* 手动清理 */}
        <div>
          <button
            onClick={handleCleanup}
            className="w-full py-2.5 rounded-md text-sm border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
          >
            立即清理过期记录
          </button>
          {cleaned !== null && (
            <p className="text-xs text-green-600 mt-1.5 text-center">已清理 {cleaned} 条记录</p>
          )}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-gray-100 shrink-0">
        <button
          onClick={handleSave}
          className="w-full py-2.5 rounded-md text-sm bg-primary text-white hover:bg-primary-dark transition-colors font-medium"
        >
          保存设置
        </button>
      </div>
    </div>
  )
}
