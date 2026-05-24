interface Props {
  tag: string
  onRemove?: () => void
  small?: boolean
}

const PRESET_COLORS: Record<string, string> = {
  '工作': 'bg-blue-50 text-blue-600 border-blue-100',
  '学习': 'bg-emerald-50 text-emerald-600 border-emerald-100',
  '重要': 'bg-rose-50 text-rose-600 border-rose-100',
  '代码': 'bg-violet-50 text-violet-600 border-violet-100',
  '素材': 'bg-amber-50 text-amber-600 border-amber-100',
  '灵感': 'bg-cyan-50 text-cyan-600 border-cyan-100',
}

export default function TagBadge({ tag, onRemove, small }: Props): JSX.Element {
  const colorClass = PRESET_COLORS[tag] || 'bg-gray-50 text-gray-500 border-gray-100'

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-md border ${colorClass}
        ${small ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'}
        select-none font-medium
      `}
    >
      {tag}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove() }}
          className="hover:text-red-500 leading-none text-xs ml-0.5 opacity-50 hover:opacity-100 transition-opacity"
        >
          ×
        </button>
      )}
    </span>
  )
}
