'use client'

import { useEffect, useState } from 'react'
import { MapPin, Search, Calculator, Filter, Sparkles, FileSpreadsheet } from 'lucide-react'

const loadingSteps = [
  { icon: FileSpreadsheet, text: 'Membaca data Excel...' },
  { icon: Filter, text: 'Memfilter kategori wisata...' },
  { icon: MapPin, text: 'Menghitung jarak (Haversine)...' },
  { icon: Calculator, text: 'Mengestimasi biaya perjalanan...' },
  { icon: Sparkles, text: 'Mengoptimasi rekomendasi...' },
]

export function LoadingOverlay() {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % loadingSteps.length)
    }, 400)

    return () => clearInterval(interval)
  }, [])

  const CurrentIcon = loadingSteps[currentStep].icon

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-card p-8 rounded-2xl shadow-2xl border-2 border-primary/20 max-w-sm w-full mx-4">
        <div className="flex flex-col items-center text-center">
          {/* Animated Icon Container */}
          <div className="relative mb-6">
            {/* Outer ring */}
            <div className="absolute inset-0 w-20 h-20 border-4 border-primary/20 rounded-full" />
            {/* Spinning ring */}
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-primary rounded-full animate-spin" />
            {/* Center icon */}
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <CurrentIcon className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>

          {/* Loading text */}
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Memproses Rekomendasi
          </h3>
          <p className="text-sm text-muted-foreground mb-4 h-5">
            {loadingSteps[currentStep].text}
          </p>

          {/* Progress dots */}
          <div className="flex gap-2">
            {loadingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? 'bg-primary w-6'
                    : index < currentStep
                    ? 'bg-primary/60'
                    : 'bg-primary/20'
                }`}
              />
            ))}
          </div>

          {/* Floating icons animation */}
          <div className="absolute top-4 left-4 text-primary/20 animate-bounce">
            <MapPin className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-4 text-primary/20 animate-bounce" style={{ animationDelay: '300ms' }}>
            <Search className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  )
}
