export type Category = 'Taman Rekreasi' | 'Alam' | 'Sejarah' | 'Budaya'
export type TransportMode = 'motor' | 'mobil'
export type TimeType = 'weekday' | 'weekend'

export interface Alamat {
  detail: string | null
  kalurahan: string | null
  kapanewon: string | null
  kabupaten_kota: string | null
}

export interface Koordinat {
  raw: string | null
  latitude: number
  longitude: number
}

export interface Kontak {
  pengelola_1: string | null
  pengelola_2: string | null
}

export interface MediaSosial {
  facebook?: string | null
  instagram?: string | null
  youtube?: string | null
  tiktok?: string | null
}

export interface HargaTiket {
  weekday: number | null
  weekend_libur: number | null
}

export interface Parkir {
  motor: number | null
  mobil: number | null
}

export interface JamBuka {
  weekday: string | null
  weekend_libur: string | null
}

export interface Fasilitas {
  toilet: 'Ada' | null
  tempat_sampah: 'Ada' | null
  cctv: 'Ada' | null
  area_parkir: 'Ada' | null
  area_makanan: 'Ada' | null
  ruang_ibadah: 'Ada' | null
  area_istirahat: 'Ada' | null
}

export interface SentimenUlasan {
  negatif: number
  netral: number
  positif: number
  skor: number
}

export interface Skor {
  similarity: number
  final_score: number
}

export interface RawDestination {
  nama: string
  alamat: Alamat
  koordinat: Koordinat
  status_lahan: string | null
  kontak: Kontak
  website: string | null
  media_sosial: MediaSosial | null
  perizinan_risiko: string | null
  jenis_wisata: string
  rating_maps: number
  daya_tarik_utama: string | null
  harga_tiket: HargaTiket
  parkir: Parkir
  jam_buka: JamBuka
  fasilitas: Fasilitas
  sentimen_ulasan: SentimenUlasan
  skor: Skor
}

export interface WisataJson {
  metadata: {
    total_destinasi: number
    sumber: string
    versi: string
  }
  destinasi: RawDestination[]
}

export interface ProcessedDestination {
  id: string
  nama: string
  alamat: Alamat
  koordinat: Koordinat
  kontak: Kontak
  website: string | null
  media_sosial: MediaSosial | null
  status_lahan: string | null
  perizinan_risiko: string | null
  kategori: Category
  jenis_wisata: string
  rating_maps: number
  daya_tarik_utama: string | null
  tiket: number
  parkir_cost: number
  jam_buka: string
  fasilitas: Fasilitas
  fasilitasScore: number
  sentimen_ulasan: SentimenUlasan
  skor: Skor
  distance: number
  transportCost: number
  totalCost: number
  recommendationScore: number
}

// Transport costs per km
export const TRANSPORT_COSTS: Record<TransportMode, number> = {
  motor: 500,
  mobil: 1500,
}

// Haversine formula for distance calculation
export function calculateHaversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Calculate facilities score — nilai 'Ada' = 1, null = 0
export function calculateFacilitiesScore(fasilitas: Fasilitas): number {
  return (
    (fasilitas.toilet === 'Ada' ? 1 : 0) +
    (fasilitas.tempat_sampah === 'Ada' ? 1 : 0) +
    (fasilitas.cctv === 'Ada' ? 1 : 0) +
    (fasilitas.area_parkir === 'Ada' ? 1 : 0) +
    (fasilitas.area_makanan === 'Ada' ? 1 : 0) +
    (fasilitas.ruang_ibadah === 'Ada' ? 1 : 0) +
    (fasilitas.area_istirahat === 'Ada' ? 1 : 0)
  )
}

// Map raw jenis_wisata to Category type
export function mapCategory(rawCategory: string): Category {
  const normalized = rawCategory.toLowerCase().trim()
  if (normalized.includes('taman') || normalized.includes('rekreasi')) return 'Taman Rekreasi'
  if (normalized.includes('alam') || normalized.includes('pantai')) return 'Alam'
  if (normalized.includes('sejarah')) return 'Sejarah'
  if (normalized.includes('budaya')) return 'Budaya'
  return 'Alam'
}

// Process destinations with user location, transport mode, and time type
export function processDestinations(
  rawData: RawDestination[],
  userLat: number,
  userLng: number,
  transportMode: TransportMode,
  timeType: TimeType
): ProcessedDestination[] {
  const transportCostPerKm = TRANSPORT_COSTS[transportMode]

  return rawData.map((raw, index) => {
    const category = mapCategory(raw.jenis_wisata)
    const distance = calculateHaversineDistance(
      userLat,
      userLng,
      raw.koordinat.latitude,
      raw.koordinat.longitude
    )
    const transportCost = Math.round(distance * transportCostPerKm)

    const tiket =
      timeType === 'weekend'
        ? (raw.harga_tiket.weekend_libur ?? raw.harga_tiket.weekday ?? 0)
        : (raw.harga_tiket.weekday ?? 0)

    const parkir_cost =
      transportMode === 'mobil'
        ? (raw.parkir.mobil ?? 0)
        : (raw.parkir.motor ?? 0)

    const jamBuka =
      timeType === 'weekend'
        ? (raw.jam_buka.weekend_libur ?? raw.jam_buka.weekday ?? '-')
        : (raw.jam_buka.weekday ?? '-')

    const fasilitasScore = calculateFacilitiesScore(raw.fasilitas)
    const totalCost = tiket + parkir_cost + transportCost

    // Gunakan skor.final_score dari data langsung
    const recommendationScore = raw.skor.final_score

    return {
      id: `dest-${index}`,
      nama: raw.nama,
      alamat: raw.alamat,
      koordinat: raw.koordinat,
      kontak: raw.kontak,
      website: raw.website,
      media_sosial: raw.media_sosial,
      status_lahan: raw.status_lahan,
      perizinan_risiko: raw.perizinan_risiko,
      kategori: category,
      jenis_wisata: raw.jenis_wisata,
      rating_maps: raw.rating_maps,
      daya_tarik_utama: raw.daya_tarik_utama,
      tiket,
      parkir_cost,
      jam_buka: jamBuka,
      fasilitas: raw.fasilitas,
      fasilitasScore,
      sentimen_ulasan: raw.sentimen_ulasan,
      skor: raw.skor,
      distance: Math.round(distance * 10) / 10,
      transportCost,
      totalCost,
      recommendationScore,
    }
  })
}

// Generate recommendations using greedy approach
export function generateRecommendations(
  destinations: ProcessedDestination[],
  budget: number,
  categories: Category[],
  maxDestinations: number
): ProcessedDestination[] {
  let filtered = destinations.filter((d) => categories.includes(d.kategori))
  filtered = filtered.filter((d) => d.totalCost <= budget)
  filtered.sort((a, b) => b.recommendationScore - a.recommendationScore)

  const selected: ProcessedDestination[] = []
  let totalCost = 0

  for (const dest of filtered) {
    if (selected.length >= maxDestinations) break
    if (totalCost + dest.totalCost <= budget) {
      selected.push(dest)
      totalCost += dest.totalCost
    }
  }

  return selected
}

export const allCategories: Category[] = ['Taman Rekreasi', 'Alam', 'Sejarah', 'Budaya']

// Facility labels for display
export const facilityLabels: Record<keyof Fasilitas, string> = {
  toilet: 'Toilet',
  tempat_sampah: 'Tempat Sampah',
  cctv: 'CCTV',
  area_parkir: 'Area Parkir',
  area_makanan: 'Area Makan',
  ruang_ibadah: 'Ruang Ibadah',
  area_istirahat: 'Area Istirahat',
}
