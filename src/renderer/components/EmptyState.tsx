export default function EmptyState(): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-gray-400 select-none py-12">
      <div className="w-20 h-20 rounded-2xl bg-white/50 flex items-center justify-center mb-4 shadow-sm">
        <span className="text-4xl">📋</span>
      </div>
      <p className="text-sm font-medium text-gray-500 mb-1">还没有记录</p>
      <p className="text-xs text-gray-400">复制文字或图片后会自动出现在这里</p>
    </div>
  )
}
