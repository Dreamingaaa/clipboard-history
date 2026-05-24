interface Props {
  value: string
  onChange: (value: string) => void
}

export default function SearchBar({ value, onChange }: Props): JSX.Element {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3">
      <div className="flex items-center gap-2.5 flex-1 bg-white/15 backdrop-blur-lg rounded-xl px-3.5 py-2 border border-white/20 focus-within:border-white/40 focus-within:bg-white/25 transition-all">
        <svg className="w-4 h-4 text-white/50 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="搜索剪贴板内容..."
          className="flex-1 bg-transparent text-sm outline-none placeholder-white/40 text-white/90"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="text-white/50 hover:text-white text-base leading-none shrink-0 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}
