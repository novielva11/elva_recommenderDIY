'use client'

import { useState } from 'react'
import { allCategories, type Category, type TransportMode, type TimeType } from '@/lib/destination-utils'

export interface FormData {
  budget: number
  userLat: number
  userLng: number
  maxDestinations: number
  transportMode: TransportMode
  timeType: TimeType
  categories: Category[]
}

interface RecommendationFormProps {
  onSubmit: (data: FormData) => void
  onReset: () => void
  isLoading: boolean
}

const CATEGORY_META: Record<Category, { emoji: string; color: string; bg: string }> = {
  'Taman Rekreasi': { emoji: '🎡', color: '#0f6e56', bg: '#e1f5ee' },
  'Alam':           { emoji: '🏞', color: '#185fa5', bg: '#e6f1fb' },
  'Sejarah':        { emoji: '🏛', color: '#854f0b', bg: '#faeeda' },
  'Budaya':         { emoji: '🎭', color: '#993556', bg: '#fbeaf0' },
}

const MAX_DEST_OPTIONS = [1, 2, 3, 5, 7, 10]

export function RecommendationForm({ onSubmit, onReset, isLoading }: RecommendationFormProps) {
  const [budget, setBudget] = useState('')
  const [userLat, setUserLat] = useState('-7.7956')
  const [userLng, setUserLng] = useState('110.3695')
  const [maxDestinations, setMaxDestinations] = useState(5)
  const [transportMode, setTransportMode] = useState<TransportMode>('motor')
  const [timeType, setTimeType] = useState<TimeType>('weekday')
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
  const [error, setError] = useState('')

  const toggleCat = (cat: Category) =>
    setSelectedCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])

  const formatCurrency = (val: string) =>
    val.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const budgetNum = parseInt(budget.replace(/\D/g, ''), 10)
    if (!budget || isNaN(budgetNum) || budgetNum <= 0) return setError('Masukkan anggaran yang valid.')
    if (selectedCategories.length === 0) return setError('Pilih minimal satu jenis wisata.')
    const latNum = parseFloat(userLat)
    const lngNum = parseFloat(userLng)
    if (isNaN(latNum) || isNaN(lngNum)) return setError('Koordinat tidak valid.')
    onSubmit({ budget: budgetNum, userLat: latNum, userLng: lngNum, maxDestinations, transportMode, timeType, categories: selectedCategories })
  }

  const handleReset = () => {
    setBudget(''); setUserLat('-7.7956'); setUserLng('110.3695')
    setMaxDestinations(5); setTransportMode('motor'); setTimeType('weekday')
    setSelectedCategories([]); setError(''); onReset()
  }

  const SLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">{children}</p>
  )

  return (
    <form onSubmit={handleSubmit}>
      <div className="p-5 grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_auto_auto] gap-5 items-start">

        {/* Kolom 1: Anggaran + Lokasi */}
        <div className="space-y-4">
          <div>
            <SLabel>Anggaran</SLabel>
            <div className="flex items-center border-2 border-[#1a3a2a] rounded-xl px-3 py-2.5 gap-2 bg-[#f0f7f3] focus-within:ring-2 focus-within:ring-[#1a3a2a]/20">
              <span className="text-sm text-[#2d6a45] font-semibold shrink-0">Rp</span>
              <input
                type="text"
                placeholder="200.000"
                value={budget}
                onChange={e => setBudget(formatCurrency(e.target.value))}
                className="flex-1 text-xl font-bold text-[#1a3a2a] bg-transparent border-none outline-none placeholder:text-gray-300 placeholder:font-normal placeholder:text-base w-full"
              />
            </div>
          </div>
          <div>
            <SLabel>Lokasi kamu</SLabel>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] text-gray-400 mb-1">Latitude</p>
                <input type="number" step="any" value={userLat} onChange={e => setUserLat(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:border-[#1a3a2a] font-mono transition-colors" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 mb-1">Longitude</p>
                <input type="number" step="any" value={userLng} onChange={e => setUserLng(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:border-[#1a3a2a] font-mono transition-colors" />
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Default: Titik Nol Yogyakarta</p>
          </div>
        </div>

        {/* Kolom 2: Waktu + Kendaraan */}
        <div className="space-y-4">
          <div>
            <SLabel>Hari kunjungan</SLabel>
            <div className="flex flex-col gap-1.5">
              {([
                { val: 'weekday', label: 'Weekday', sub: 'Senin – Jumat', emoji: '📅' },
                { val: 'weekend', label: 'Weekend / Libur', sub: 'Sabtu – Minggu', emoji: '🌅' },
              ] as const).map(({ val, label, sub, emoji }) => (
                <button key={val} type="button" onClick={() => setTimeType(val)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all ${
                    timeType === val ? 'border-[#1a3a2a] bg-[#f0f7f3]' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <span className="text-base">{emoji}</span>
                  <div>
                    <p className={`text-xs font-semibold ${timeType === val ? 'text-[#1a3a2a]' : 'text-gray-600'}`}>{label}</p>
                    <p className="text-[10px] text-gray-400">{sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <SLabel>Kendaraan</SLabel>
            <div className="flex gap-2">
              {([
                { val: 'motor', emoji: '🛵', label: 'Motor', sub: 'Rp500/km' },
                { val: 'mobil', emoji: '🚗', label: 'Mobil', sub: 'Rp1.500/km' },
              ] as const).map(({ val, emoji, label, sub }) => (
                <button key={val} type="button" onClick={() => setTransportMode(val)}
                  className={`flex-1 py-2.5 rounded-lg border text-center transition-all ${
                    transportMode === val ? 'border-[#1a3a2a] bg-[#f0f7f3]' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <div className="text-xl">{emoji}</div>
                  <div className={`text-xs font-semibold mt-0.5 ${transportMode === val ? 'text-[#1a3a2a]' : 'text-gray-600'}`}>{label}</div>
                  <div className={`text-[10px] ${transportMode === val ? 'text-[#2d6a45]' : 'text-gray-400'}`}>{sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Kolom 3: Jenis Wisata */}
        <div>
          <SLabel>Jenis wisata <span className="text-red-400 normal-case">*</span></SLabel>
          <div className="grid grid-cols-1 gap-1.5">
            {allCategories.map(cat => {
              const meta = CATEGORY_META[cat]
              const active = selectedCategories.includes(cat)
              return (
                <button key={cat} type="button" onClick={() => toggleCat(cat)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-all"
                  style={{
                    borderColor: active ? meta.color : '#e5e7eb',
                    background: active ? meta.bg : 'transparent',
                  }}>
                  <span className="text-lg">{meta.emoji}</span>
                  <div className="flex-1">
                    <p className="text-xs font-semibold" style={{ color: active ? meta.color : '#374151' }}>{cat}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {/* jumlah destinasi per kategori tidak tersedia di sini, skip */}
                    </p>
                  </div>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                    active ? 'border-0' : 'border-gray-300'
                  }`} style={{ background: active ? meta.color : 'transparent' }}>
                    {active && <span className="text-white text-[10px]">✓</span>}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Kolom 4: Maks Destinasi */}
        <div className="min-w-[120px]">
          <SLabel>Maks. destinasi</SLabel>
          <div className="grid grid-cols-3 lg:grid-cols-2 gap-1.5">
            {MAX_DEST_OPTIONS.map(n => (
              <button key={n} type="button" onClick={() => setMaxDestinations(n)}
                className={`py-2 rounded-lg border text-sm font-semibold transition-all ${
                  maxDestinations === n
                    ? 'bg-[#1a3a2a] text-white border-[#1a3a2a]'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>
                {n}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-2">tempat yang ditampilkan</p>
        </div>

        {/* Kolom 5: Submit */}
        <div className="flex flex-col gap-2 pt-[22px]">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-[10px] rounded-lg px-3 py-2 max-w-[160px]">
              ⚠️ {error}
            </div>
          )}
          <button type="submit" disabled={isLoading}
            className="bg-[#1a3a2a] text-white px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60 hover:bg-[#142e22] transition-colors flex items-center gap-2 whitespace-nowrap">
            {isLoading ? (
              <>
                <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Mencari...
              </>
            ) : '🔍 Cari Rekomendasi'}
          </button>
          <button type="button" onClick={handleReset} disabled={isLoading}
            className="text-xs text-gray-400 hover:text-gray-600 py-1.5 transition-colors text-center">
            Reset form
          </button>
        </div>

      </div>
    </form>
  )
}