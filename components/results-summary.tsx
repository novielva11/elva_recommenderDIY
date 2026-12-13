'use client'

interface ResultsSummaryProps {
  totalCost: number
  remainingBudget: number
  totalDestinations: number
  budget: number
}

export function ResultsSummary({ totalCost, remainingBudget, totalDestinations, budget }: ResultsSummaryProps) {
  const fmt = (v: number) => new Intl.NumberFormat('id-ID').format(v)
  const pct = budget > 0 ? Math.round((totalCost / budget) * 100) : 0

  return (
    <div className="bg-[#1a3a2a] rounded-2xl p-5 text-white">
      <p className="text-[#7fbb99] text-xs font-semibold uppercase tracking-widest mb-4">
        💰 Ringkasan anggaran
      </p>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-[10px] text-[#7fbb99] uppercase tracking-wide">Total biaya</p>
          <p className="text-2xl font-bold text-white mt-1">Rp {fmt(totalCost)}</p>
          <p className="text-[10px] text-[#7fbb99] mt-0.5">{pct}% dari anggaran</p>
        </div>
        <div>
          <p className="text-[10px] text-[#7fbb99] uppercase tracking-wide">Sisa anggaran</p>
          <p className="text-2xl font-bold text-[#a3dfc0] mt-1">Rp {fmt(remainingBudget)}</p>
          <p className="text-[10px] text-[#7fbb99] mt-0.5">{100 - pct}% tersisa</p>
        </div>
        <div>
          <p className="text-[10px] text-[#7fbb99] uppercase tracking-wide">Destinasi</p>
          <p className="text-2xl font-bold text-white mt-1">{totalDestinations} tempat</p>
          <p className="text-[10px] text-[#7fbb99] mt-0.5">direkomendasikan</p>
        </div>
      </div>
      <div className="h-1.5 bg-[#2d6a45] rounded-full overflow-hidden">
        <div className="h-full bg-[#7fbb99] rounded-full transition-all duration-700"
          style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-[#4a9a6a] mt-1.5">
        <span>Rp 0</span>
        <span>Rp {fmt(budget)}</span>
      </div>
    </div>
  )
}