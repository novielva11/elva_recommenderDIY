'use client'

import { useState, useEffect, useCallback } from 'react'
import { RecommendationForm, type FormData } from '@/components/recommendation-form'
import { DestinationCard } from '@/components/destination-card'
import { ResultsSummary } from '@/components/results-summary'
import { LoadingOverlay } from '@/components/loading-overlay'
import {
  processDestinations,
  generateRecommendations,
  type RawDestination,
  type ProcessedDestination,
  type WisataJson,
} from '@/lib/destination-utils'
import wisataFile from '@/data/wisata.json'

const wisataData = (wisataFile as WisataJson).destinasi

const SLIDES = [
  '/jogja1.jpg',
  '/jogja2.jpg',
  '/jogja3.jpg',
]

const SLIDE_INTERVAL = 5000

interface RecommendationResult {
  destinations: ProcessedDestination[]
  totalCost: number
  remainingBudget: number
  budget: number
}

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<RecommendationResult | null>(null)
  const [activeSlide, setActiveSlide] = useState(0)

  // Auto-slide tanpa pause
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length)
    }, SLIDE_INTERVAL)
    return () => clearInterval(timer)
  }, [])

  const goTo = useCallback((i: number) => {
    setActiveSlide(i)
  }, [])

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1600))
    try {
      const processed = processDestinations(
        wisataData as RawDestination[],
        formData.userLat,
        formData.userLng,
        formData.transportMode,
        formData.timeType
      )
      const recommendations = generateRecommendations(
        processed,
        formData.budget,
        formData.categories,
        formData.maxDestinations
      )
      const totalCost = recommendations.reduce((sum, d) => sum + d.totalCost, 0)
      setResults({
        destinations: recommendations,
        totalCost,
        remainingBudget: formData.budget - totalCost,
        budget: formData.budget,
      })
      setTimeout(() => {
        document.getElementById('hasil-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (e) {
      console.error(e)
      setResults({ destinations: [], totalCost: 0, remainingBudget: formData.budget, budget: formData.budget })
    }
    setIsLoading(false)
  }

  const handleReset = () => {
    setResults(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f6f2]">
      {isLoading && <LoadingOverlay />}

      {/* ─── NAVBAR ─── */}
      <nav className="absolute top-0 left-0 right-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🗺</span>
            <span className="font-semibold text-sm text-white tracking-tight drop-shadow">Wisata Jogja</span>
            <span className="hidden sm:block text-white/60 text-xs">· Rekomendasi Berbasis Anggaran</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden md:block text-white/70">📍 Daerah Istimewa Yogyakarta</span>
            <span className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full font-medium border border-white/20">
              {wisataData.length} destinasi
            </span>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section
        className="relative w-full overflow-hidden"
        style={{ height: '92vh', minHeight: '560px', maxHeight: '800px' }}
      >
        {/* Slide images */}
        {SLIDES.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
            style={{ opacity: activeSlide === i ? 1 : 0 }}
          />
        ))}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent z-10" />

        {/* Teks di atas gambar */}
        <div className="absolute inset-0 z-20 flex flex-col justify-end pb-24 px-6">
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-[#7fbb99] text-xs font-semibold uppercase tracking-widest mb-3 drop-shadow">
              Sistem Rekomendasi Wisata DIY
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5 drop-shadow-lg">
              Jalan-jalan seru,<br />
              <span className="text-[#7fbb99]">tanpa was-was budget.</span>
            </h1>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-xl mb-10 drop-shadow">
              Masukkan anggaran dan preferensimu, sistem akan mencari destinasi terbaik
              di Jogja yang sesuai kantong — lengkap dengan estimasi biaya tiket, parkir, dan BBM.
            </p>
            <div className="flex flex-wrap gap-8 pt-6 border-t border-white/20">
              {[
                { val: `${wisataData.length}`, label: 'Destinasi tersedia' },
                { val: '5', label: 'Kabupaten/Kota' },
                { val: '4', label: 'Jenis wisata' },
                { val: 'Greedy', label: 'Algoritma seleksi' },
              ].map(({ val, label }) => (
                <div key={label}>
                  <div className="text-2xl sm:text-3xl font-bold text-white drop-shadow">{val}</div>
                  <div className="text-[10px] text-white/60 uppercase tracking-widest mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dots navigasi */}
        <div className="absolute bottom-16 right-8 z-30 flex gap-2 items-center">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
              className="rounded-full transition-all duration-300"
              style={{
                width: activeSlide === i ? '24px' : '8px',
                height: '8px',
                background: activeSlide === i ? '#7fbb99' : 'rgba(255,255,255,0.4)',
              }}
            />
          ))}
        </div>

        {/* Tombol prev / next */}
        <button
          onClick={() => goTo((activeSlide - 1 + SLIDES.length) % SLIDES.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all text-lg border border-white/20"
        >
          ‹
        </button>
        <button
          onClick={() => goTo((activeSlide + 1) % SLIDES.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all text-lg border border-white/20"
        >
          ›
        </button>
      </section>

      {/* ─── FORM ─── */}
      <section className="max-w-6xl mx-auto w-full px-6 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-800">🔎 Atur preferensi wisatamu</h2>
              <p className="text-xs text-gray-400 mt-0.5">Lengkapi semua bagian lalu klik Cari Rekomendasi</p>
            </div>
            {results && (
              <button
                onClick={handleReset}
                className="text-xs text-gray-400 hover:text-[#1a3a2a] border border-gray-200 hover:border-[#1a3a2a] px-3 py-1.5 rounded-lg transition-all"
              >
                ↺ Cari ulang
              </button>
            )}
          </div>
          <RecommendationForm onSubmit={handleSubmit} onReset={handleReset} isLoading={isLoading} />
        </div>
      </section>

      {/* ─── HASIL / PLACEHOLDER ─── */}
      <section id="hasil-section" className="max-w-6xl mx-auto w-full px-6 py-10">
        {results ? (
          <>
            <ResultsSummary
              totalCost={results.totalCost}
              remainingBudget={results.remainingBudget}
              totalDestinations={results.destinations.length}
              budget={results.budget}
            />
            <div className="flex items-center justify-between mt-8 mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">📍 Rekomendasi untukmu</h2>
                <p className="text-xs text-gray-400 mt-0.5">Diurutkan dari skor rekomendasi tertinggi</p>
              </div>
              <span className="text-xs bg-[#e8f4ee] text-[#1a3a2a] font-semibold px-3 py-1.5 rounded-full">
                {results.destinations.length} tempat ditemukan
              </span>
            </div>
            {results.destinations.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {results.destinations.map((dest, index) => (
                  <DestinationCard key={dest.id} destination={dest} index={index} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-16 text-center">
                <div className="text-5xl mb-4">🔍</div>
                <p className="font-semibold text-gray-700">Tidak ada destinasi yang cocok</p>
                <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto">
                  Coba naikkan anggaran, tambah jenis wisata, atau kurangi jumlah destinasi.
                </p>
                <button
                  onClick={handleReset}
                  className="mt-6 text-sm bg-[#1a3a2a] text-white px-5 py-2.5 rounded-lg hover:bg-[#142e22] transition-colors"
                >
                  Cari Ulang
                </button>
              </div>
            )}
            {results.destinations.length > 0 && (
              <p className="text-xs text-gray-400 text-center mt-8 leading-relaxed">
                ⚠️ Estimasi biaya = tiket + parkir + BBM dari lokasimu. Harga aktual bisa berbeda — cek info terbaru sebelum berangkat.
              </p>
            )}
          </>
        ) : (
          <div>
            <h2 className="text-base font-semibold text-gray-700 mb-4">Cara kerja sistem ini</h2>
            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              {[
                { step: '1', icon: '📝', title: 'Isi preferensimu', desc: 'Masukkan anggaran, lokasi saat ini, kendaraan yang dipakai, dan jenis wisata yang diinginkan.' },
                { step: '2', icon: '⚙️', title: 'Sistem memproses', desc: 'Algoritma greedy menghitung skor tiap destinasi dari sentimen ulasan, rating, fasilitas, dan jarak.' },
                { step: '3', icon: '✅', title: 'Hasil ditampilkan', desc: 'Destinasi terbaik yang muat dalam anggaranmu ditampilkan dengan rincian biaya lengkap.' },
              ].map(({ step, icon, title, desc }) => (
                <div key={step} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-[#1a3a2a] text-white text-xs font-bold rounded-full flex items-center justify-center shrink-0">{step}</div>
                    <span className="text-xl">{icon}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-1">{title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-base font-semibold text-gray-700 mb-4">Jenis wisata yang tersedia</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {[
                { emoji: '🎡', label: 'Taman Rekreasi', color: '#0f6e56', bg: '#e1f5ee', desc: 'Wahana, taman bermain, kolam renang' },
                { emoji: '🏞', label: 'Alam',           color: '#185fa5', bg: '#e6f1fb', desc: 'Pantai, gunung, air terjun, embung' },
                { emoji: '🏛', label: 'Sejarah',        color: '#854f0b', bg: '#faeeda', desc: 'Candi, keraton, benteng, museum' },
                { emoji: '🎭', label: 'Budaya',         color: '#993556', bg: '#fbeaf0', desc: 'Seni pertunjukan, desa wisata' },
              ].map(({ emoji, label, color, bg, desc }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-2">
                  <span className="text-3xl">{emoji}</span>
                  <div>
                    <p className="text-xs font-semibold" style={{ color }}>{label}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                  <span className="self-start text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: bg, color }}>
                    {wisataData.filter(d => d.jenis_wisata === label).length} tempat
                  </span>
                </div>
              ))}
            </div>

            {/* <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-800 mb-4"> Komponen penilaian skor rekomendasi</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Sentimen ulasan', pct: 35, color: '#1d9e75', desc: 'Analisis ulasan pengunjung (positif, netral, negatif)' },
                  { label: 'Rating Google Maps', pct: 25, color: '#378add', desc: 'Rating bintang dari Google Maps' },
                  { label: 'Kelengkapan fasilitas', pct: 20, color: '#ef9f27', desc: 'Toilet, parkir, mushola, CCTV, area makan, dll' },
                  { label: 'Kedekatan lokasi', pct: 20, color: '#d4537e', desc: 'Semakin dekat dari lokasimu, semakin tinggi skornya' },
                ].map(({ label, pct, color, desc }) => (
                  <div key={label} className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-gray-700">{label}</span>
                      <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                    </div>
                    <span className="text-[10px] text-gray-400">{desc}</span>
                  </div>
                ))}
              </div>
            </div> */}
          </div>
        )}
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-[#1a3a2a] text-[#7fbb99] mt-auto py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🗺</span>
            <div>
              <p className="text-sm font-semibold text-white">Wisata Jogja</p>
              <p className="text-[10px] text-[#7fbb99] mt-0.5">Sistem Rekomendasi Berbasis Anggaran, Fasilitas & Sentimen</p>
            </div>
          </div>
          <p className="text-xs text-center">Demo Skripsi · {wisataData.length} destinasi DIY</p>
        </div>
      </footer>
    </div>
  )
}