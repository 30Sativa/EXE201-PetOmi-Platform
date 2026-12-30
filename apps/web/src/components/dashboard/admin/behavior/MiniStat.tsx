export default function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-orange-100/80">
      <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-po-text-subtle">{label}</p>
      <p className="mt-1 text-sm font-extrabold text-po-text">{value}</p>
    </div>
  )
}
