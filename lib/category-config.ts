// Category-specific configuration for recommendations and requests

export interface CategoryField {
  id: string
  label: string
  type: 'text' | 'number' | 'url' | 'tel' | 'email' | 'select' | 'textarea'
  required: boolean
  placeholder?: string
  options?: Array<{ value: string; label: string }> // For select type
  helpText?: string
}

export interface CategoryConfig {
  id: string
  name: string
  requiresCity: boolean
  requiresDistrict: boolean
  requiresSourceLink: boolean
  requiresLocation: boolean // For places - latitude/longitude or Google Maps link
  showPriceFilter: boolean
  showCityFilter: boolean
  showLocationPicker: boolean
  customFields?: CategoryField[] // Category-specific fields
}

export const categoryConfigs: Record<string, CategoryConfig> = {
  'products': {
    id: 'products',
    name: 'Ürünler',
    requiresCity: true,
    requiresDistrict: false,
    requiresSourceLink: false, // Optional but recommended
    requiresLocation: false,
    showPriceFilter: true,
    showCityFilter: true,
    showLocationPicker: false,
    customFields: [
      {
        id: 'brand',
        label: 'Marka',
        type: 'text',
        required: false,
        placeholder: 'Örn: Apple, Nike, Samsung',
      },
      {
        id: 'model',
        label: 'Model',
        type: 'text',
        required: false,
        placeholder: 'Örn: iPhone 15 Pro, Air Max 90',
      },
    ],
  },
  'books-media': {
    id: 'books-media',
    name: 'Kitap & Medya',
    requiresCity: false, // Online accessible
    requiresDistrict: false,
    requiresSourceLink: true, // Required for purchase/watch link
    requiresLocation: false,
    showPriceFilter: true,
    showCityFilter: false, // No city filter for online content
    showLocationPicker: false,
    customFields: [
      {
        id: 'author',
        label: 'Yazar / Yönetmen / Sanatçı',
        type: 'text',
        required: false,
        placeholder: 'Örn: J.K. Rowling, Christopher Nolan',
      },
      {
        id: 'platform',
        label: 'Platform',
        type: 'select',
        required: false,
        options: [
          { value: 'netflix', label: 'Netflix' },
          { value: 'amazon-prime', label: 'Amazon Prime' },
          { value: 'spotify', label: 'Spotify' },
          { value: 'apple-music', label: 'Apple Music' },
          { value: 'amazon', label: 'Amazon' },
          { value: 'd&r', label: 'D&R' },
          { value: 'other', label: 'Diğer' },
        ],
      },
      {
        id: 'year',
        label: 'Yayın Yılı',
        type: 'number',
        required: false,
        placeholder: 'Örn: 2023',
      },
      {
        id: 'duration',
        label: 'Süre (Film/Dizi için)',
        type: 'text',
        required: false,
        placeholder: 'Örn: 2 saat 30 dakika, 8 bölüm',
        helpText: 'Film veya dizi için toplam süre',
      },
    ],
  },
  'services': {
    id: 'services',
    name: 'Hizmetler',
    requiresCity: true, // Service location
    requiresDistrict: false,
    requiresSourceLink: false,
    requiresLocation: false,
    showPriceFilter: true,
    showCityFilter: true,
    showLocationPicker: false,
    customFields: [
      {
        id: 'phone',
        label: 'Telefon',
        type: 'tel',
        required: false,
        placeholder: 'Örn: 0555 123 45 67',
      },
      {
        id: 'website',
        label: 'Web Sitesi',
        type: 'url',
        required: false,
        placeholder: 'https://example.com',
      },
      {
        id: 'workingHours',
        label: 'Çalışma Saatleri',
        type: 'text',
        required: false,
        placeholder: 'Örn: Pazartesi-Cuma 09:00-18:00',
      },
    ],
  },
  'places': {
    id: 'places',
    name: 'Mekan',
    requiresCity: true,
    requiresDistrict: false,
    requiresSourceLink: false,
    requiresLocation: true, // Must have location
    showPriceFilter: true,
    showCityFilter: true,
    showLocationPicker: true,
    customFields: [
      {
        id: 'phone',
        label: 'Telefon',
        type: 'tel',
        required: false,
        placeholder: 'Örn: 0212 123 45 67',
      },
      {
        id: 'website',
        label: 'Web Sitesi',
        type: 'url',
        required: false,
        placeholder: 'https://example.com',
      },
      {
        id: 'workingHours',
        label: 'Çalışma Saatleri',
        type: 'text',
        required: false,
        placeholder: 'Örn: Her gün 10:00-22:00',
      },
      {
        id: 'rating',
        label: 'Puan (1-5)',
        type: 'number',
        required: false,
        placeholder: 'Örn: 4.5',
        helpText: 'Mekanı 1-5 arası puanlayın',
      },
    ],
  },
  'listing-recommendations': {
    id: 'listing-recommendations',
    name: 'İlan Önerileri',
    requiresCity: true,
    requiresDistrict: false,
    requiresSourceLink: false, // Optional but recommended
    requiresLocation: false,
    showPriceFilter: true,
    showCityFilter: true,
    showLocationPicker: false,
    customFields: [
      {
        id: 'listingType',
        label: 'İlan Tipi',
        type: 'select',
        required: false,
        options: [
          { value: 'sale', label: 'Satılık' },
          { value: 'rent', label: 'Kiralık' },
        ],
      },
      {
        id: 'rooms',
        label: 'Oda Sayısı (Emlak için)',
        type: 'number',
        required: false,
        placeholder: 'Örn: 3+1',
      },
      {
        id: 'year',
        label: 'Yıl (Araç için)',
        type: 'number',
        required: false,
        placeholder: 'Örn: 2020',
      },
      {
        id: 'mileage',
        label: 'Kilometre (Araç için)',
        type: 'number',
        required: false,
        placeholder: 'Örn: 50000',
      },
    ],
  },
  'other': {
    id: 'other',
    name: 'Diğer',
    requiresCity: false,
    requiresDistrict: false,
    requiresSourceLink: false,
    requiresLocation: false,
    showPriceFilter: true,
    showCityFilter: true, // Show filter but not required
    showLocationPicker: false,
  },
}

// Default config for categories not in the predefined list (e.g., admin-created categories)
const defaultCategoryConfig: CategoryConfig = {
  id: 'default',
  name: 'Kategori',
  requiresCity: false,
  requiresDistrict: false,
  requiresSourceLink: false,
  requiresLocation: false,
  showPriceFilter: true,
  showCityFilter: true,
  showLocationPicker: false,
}

export function getCategoryConfig(categoryId: string): CategoryConfig {
  // Return predefined config if exists, otherwise return default config
  if (categoryConfigs[categoryId]) {
    return categoryConfigs[categoryId]
  }
  
  // Return a default config for admin-created categories
  return {
    ...defaultCategoryConfig,
    id: categoryId,
    name: categoryId,
  }
}

export function requiresCity(categoryId: string): boolean {
  return categoryConfigs[categoryId]?.requiresCity ?? true
}

export function requiresSourceLink(categoryId: string): boolean {
  return categoryConfigs[categoryId]?.requiresSourceLink ?? false
}

export function requiresLocation(categoryId: string): boolean {
  return categoryConfigs[categoryId]?.requiresLocation ?? false
}

