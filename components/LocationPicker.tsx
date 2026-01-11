'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icon in Next.js - only run on client
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  })
}

interface LocationPickerProps {
  latitude?: number | null
  longitude?: number | null
  onLocationChange: (lat: number, lng: number) => void
}

function LocationMarker({ onLocationChange, initialLat, initialLng }: { onLocationChange: (lat: number, lng: number) => void, initialLat?: number | null, initialLng?: number | null }) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialLat && initialLng ? [initialLat, initialLng] : null
  )

  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng
      setPosition([lat, lng])
      onLocationChange(lat, lng)
    },
  })

  useEffect(() => {
    if (initialLat && initialLng && !position) {
      setPosition([initialLat, initialLng])
      map.setView([initialLat, initialLng], 15)
    }
  }, [initialLat, initialLng, map, position])

  return position ? <Marker position={position} /> : null
}

export default function LocationPicker({ latitude, longitude, onLocationChange }: LocationPickerProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Default to Istanbul if no location provided
  const defaultLat = latitude || 41.0082
  const defaultLng = longitude || 28.9784

  if (!mounted) {
    return (
      <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Harita yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <MapContainer
        center={[defaultLat, defaultLng]}
        zoom={latitude && longitude ? 15 : 10}
        style={{ height: '400px', width: '100%', borderRadius: '8px' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker
          onLocationChange={onLocationChange}
          initialLat={latitude}
          initialLng={longitude}
        />
      </MapContainer>
      <p className="text-xs text-gray-500 mt-2">
        Haritaya tıklayarak mekanın konumunu seçin
      </p>
      {latitude && longitude && (
        <p className="text-xs text-gray-600 mt-1">
          Konum: {latitude.toFixed(6)}, {longitude.toFixed(6)}
        </p>
      )}
    </div>
  )
}

