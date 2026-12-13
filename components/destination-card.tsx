'use client'

import {
  type ProcessedDestination,
  type Fasilitas,
  facilityLabels,
} from '@/lib/destination-utils'
import { Navigation, Clock, Phone, Globe, Instagram, Youtube } from 'lucide-react'

interface DestinationCardProps {
  destination: ProcessedDestination
  index: number
}

const JENIS_META: Record<string, { emoji: string; color: string; bg: string }> = {
  'Taman Rekreasi': { emoji: '🎡', color: '#0f6e56', bg: '#e1f5ee' },
  'Alam':           { emoji: '🏞', color: '#185fa5', bg: '#e6f1fb' },
  'Sejarah':        { emoji: '🏛', color: '#854f0b', bg: '#faeeda' },
  'Budaya':         { emoji: '🎭', color: '#993556', bg: '#fbeaf0' },
}

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating)
  const empty = 5 - full
  return (
    <span>
      <span className="text-amber-400 text-xs">{'★'.repeat(full)}{'☆'.repeat(empty)}</span>
      <span className="text-gray-500 text-xs ml-1 font-medium">{rating.toFixed(1)}</span>
    </span>
  )
}

function SentimenBar({ positif, netral, negatif }: { positif: number; netral: number; negatif: number }) {
  const total = positif + netral + negatif || 1
  const p = (v: number) => Math.round((v / total) * 100)
  return (
    <div>
      <p className="text-[10px] text-gray-400 mb-1.5">Ulasan pengunjung</p>
      <div className="flex h-1.5 rounded-full overflow-hidden">
        <div className="bg-emerald-500" style={{ width: `${p(positif)}%` }} />
        <div className="bg-amber-400" style={{ width: `${p(netral)}%` }} />
        <div className="bg-red-400" style={{ width: `${p(negatif)}%` }} />
      </div>
      <div className="flex gap-3 mt-1.5 text-[10px]">
        <span className="text-emerald-600">✓ {p(positif)}% positif</span>
        <span className="text-amber-500">○ {p(netral)}% netral</span>
        <span className="text-red-400">✗ {p(negatif)}% negatif</span>
      </div>
    </div>
  )
}

export function DestinationCard({ destination, index }: DestinationCardProps) {
  const fmt = (v: number) => new Intl.NumberFormat('id-ID').format(v)
  const meta = JENIS_META[destination.jenis_wisata] ?? JENIS_META['Alam']
  const facilityKeys = Object.keys(destination.fasilitas) as (keyof Fasilitas)[]
  const alamat = [destination.alamat.kapanewon, destination.alamat.kabupaten_kota].filter(Boolean).join(', ')

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 flex flex-col">

      {/* Header strip */}
      <div className="px-4 py-3 flex items-start justify-between gap-2"
        style={{ background: meta.bg, borderBottom: `2px solid ${meta.color}20` }}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-[#1a3a2a] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {index + 1}
          </div>
          <h3 className="font-bold text-gray-800 text-sm leading-tight truncate">{destination.nama}</h3>
        </div>
        <div className="text-right shrink-0">
          <div className="text-lg font-bold" style={{ color: meta.color }}>
            {destination.skor.final_score.toFixed(3)}
          </div>
          <div className="text-[9px] text-gray-400">skor akhir</div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">

        {/* Badges & rating */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: meta.bg, color: meta.color }}>
            {meta.emoji} {destination.jenis_wisata}
          </span>
          <StarRating rating={destination.rating_maps} />
          {alamat && <span className="text-[10px] text-gray-400">📍 {alamat}</span>}
        </div>

        {/* Deskripsi */}
        {destination.daya_tarik_utama && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{destination.daya_tarik_utama}</p>
        )}

        {/* Info row */}
        <div className="flex flex-wrap gap-3 text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <Navigation className="h-3 w-3 text-gray-400" /> {destination.distance} km dari lokasimu
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-gray-400" /> {destination.jam_buka}
          </span>
        </div>

        {/* Fasilitas */}
        <div>
          <p className="text-[10px] text-gray-400 mb-1.5">Fasilitas</p>
          <div className="flex flex-wrap gap-1">
            {facilityKeys.map(key => {
              const ada = destination.fasilitas[key] === 'Ada'
              return (
                <span key={key} className={`text-[10px] px-2 py-0.5 rounded-full ${
                  ada ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-300 line-through'
                }`}>
                  {facilityLabels[key]}
                </span>
              )
            })}
          </div>
        </div>

        {/* Sentimen */}
        <SentimenBar
          positif={destination.sentimen_ulasan.positif}
          netral={destination.sentimen_ulasan.netral}
          negatif={destination.sentimen_ulasan.negatif}
        />

        {/* Kontak & sosmed */}
        {(destination.kontak.pengelola_1 || destination.website || destination.media_sosial) && (
          <div className="flex flex-wrap gap-3 text-[10px] text-gray-400 pt-1 border-t border-gray-100">
            {destination.kontak.pengelola_1 && (
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{destination.kontak.pengelola_1}</span>
            )}
            {destination.website && (
              <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{destination.website}</span>
            )}
            {destination.media_sosial?.instagram && (
              <span className="flex items-center gap-1 text-pink-400"><Instagram className="h-3 w-3" />{destination.media_sosial.instagram}</span>
            )}
            {destination.media_sosial?.youtube && (
              <span className="flex items-center gap-1 text-red-400"><Youtube className="h-3 w-3" />{destination.media_sosial.youtube}</span>
            )}
          </div>
        )}

        {/* Biaya */}
        <div className="mt-auto pt-3 border-t border-gray-100">
          <div className="grid grid-cols-3 gap-2 text-xs mb-2">
            <div>
              <p className="text-[10px] text-gray-400">🎟 Tiket masuk</p>
              <p className="font-semibold text-gray-700 mt-0.5">Rp {fmt(destination.tiket)}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400">🅿 Parkir</p>
              <p className="font-semibold text-gray-700 mt-0.5">Rp {fmt(destination.parkir_cost)}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400">⛽ Estimasi BBM</p>
              <p className="font-semibold text-gray-700 mt-0.5">Rp {fmt(destination.transportCost)}</p>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl px-4 py-2.5"
            style={{ background: meta.bg }}>
            <span className="text-xs font-semibold" style={{ color: meta.color }}>Total perkiraan</span>
            <span className="text-lg font-bold" style={{ color: meta.color }}>Rp {fmt(destination.totalCost)}</span>
          </div>
        </div>

      </div>
    </div>
  )
}