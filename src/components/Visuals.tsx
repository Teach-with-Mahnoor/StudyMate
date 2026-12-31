export function Bars({ data }: { data: { label: string; minutes: number }[] }) {
  const max = Math.max(1, ...data.map(d => d.minutes))
  return (
    <div className="flex items-end gap-3 h-52">
      {data.map(d => (
        <div key={d.label} className="flex-1 h-full flex flex-col justify-end items-center text-xs gap-1">
          <span>{d.minutes}m</span>
          <div className="w-full rounded-t-xl bg-gradient-to-t from-violet-500 to-pink-400 transition-all duration-700" style={{ height: `${(d.minutes / max) * 75}%` }} />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  )
}
export function Progress({ value, target }: { value: number; target: number }) {
  const percent = Math.min(100, Math.round((value / Math.max(1, target)) * 100))
  return (
    <div className="my-2">
      <div className="h-3 rounded-full bg-violet-500/20"><div className="h-3 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all" style={{ width: `${percent}%` }} /></div>
      <small>{value} of {target} ({percent}%)</small>
    </div>
  )
}
