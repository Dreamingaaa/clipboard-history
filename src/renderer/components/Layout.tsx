import { useEffect, type ReactNode } from 'react'

interface Props {
  count?: number
  bgColor?: string
  bgOpacity?: number
  bgImage?: string | null
  children: ReactNode
}

export default function Layout({ count, bgColor = '#F0F7FF', bgOpacity = 1, bgImage, children }: Props): JSX.Element {
  useEffect(() => {
    const img = document.getElementById('bg-img') as HTMLImageElement | null
    if (!img) return

    if (bgImage) {
      window.clipboardAPI.saveBgImage(bgImage).then((url: string | null) => {
        if (url && img) img.src = url
      })
    } else {
      img.src = 'appimg://background.jpg'
    }
  }, [bgImage])

  useEffect(() => {
    const root = document.getElementById('root')
    if (!root) return
    const r = parseInt(bgColor.slice(1, 3), 16)
    const g = parseInt(bgColor.slice(3, 5), 16)
    const b = parseInt(bgColor.slice(5, 7), 16)
    root.style.backgroundColor = bgImage ? 'transparent' : `rgba(${r}, ${g}, ${b}, ${bgOpacity})`
  }, [bgColor, bgOpacity, bgImage])

  return (
    <div className="flex flex-col h-screen">
      {/* 自定义标题栏 */}
      <header
        className="flex items-center justify-between px-3 h-10 bg-white/10 backdrop-blur-xl border-b border-white/10 select-none shrink-0"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <h1 className="text-white/90 text-xs font-medium tracking-wide">历史粘贴板</h1>
        <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          {count !== undefined && (
            <span className="text-white/50 text-[10px] mr-2">{count} 条</span>
          )}
          <button
            onClick={() => window.clipboardAPI.minimize()}
            className="w-7 h-7 flex items-center justify-center rounded-md text-white/60 hover:text-white hover:bg-white/10 text-sm transition-colors"
          >
            ─
          </button>
          <button
            onClick={() => window.clipboardAPI.maximize()}
            className="w-7 h-7 flex items-center justify-center rounded-md text-white/60 hover:text-white hover:bg-white/10 text-sm transition-colors"
          >
            □
          </button>
          <button
            onClick={() => window.clipboardAPI.close()}
            className="w-7 h-7 flex items-center justify-center rounded-md text-white/60 hover:text-white hover:bg-red-400/60 text-sm transition-colors"
          >
            ✕
          </button>
        </div>
      </header>
      <div className="flex-1 min-h-0">
        {children}
      </div>
    </div>
  )
}
