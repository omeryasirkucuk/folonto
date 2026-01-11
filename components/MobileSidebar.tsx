'use client'

import Link from 'next/link'
import { useEffect } from 'react'

interface Category {
  name: string
  slug: string
  count: number
  icon?: string
  subcategories?: Category[]
}

const categories: Category[] = [
  {
    name: 'Ürünler',
    slug: 'products',
    count: 45231,
    icon: '🛍️',
    subcategories: [
      { name: 'Elektronik', slug: 'electronics', count: 15234 },
      { name: 'Giyim & Aksesuar', slug: 'clothing', count: 12345 },
      { name: 'Ev & Yaşam', slug: 'home-living', count: 8765 },
      { name: 'Kozmetik', slug: 'cosmetics', count: 5432 },
      { name: 'Spor & Outdoor', slug: 'sports', count: 3455 },
    ],
  },
  {
    name: 'Kitap & Medya',
    slug: 'books-media',
    count: 23456,
    icon: '📚',
    subcategories: [
      { name: 'Kitaplar', slug: 'books', count: 12345 },
      { name: 'Film & Dizi', slug: 'movies-shows', count: 6789 },
      { name: 'Müzik', slug: 'music', count: 2345 },
      { name: 'Podcast', slug: 'podcast', count: 1977 },
    ],
  },
  {
    name: 'Hizmetler',
    slug: 'services',
    count: 18923,
    icon: '🔧',
    subcategories: [
      { name: 'Eğitim', slug: 'education', count: 5432 },
      { name: 'Sağlık & Fitness', slug: 'health-fitness', count: 4321 },
      { name: 'Yazılım & Teknoloji', slug: 'software-tech', count: 3456 },
      { name: 'Danışmanlık', slug: 'consulting', count: 2714 },
    ],
  },
  {
    name: 'Mekan',
    slug: 'places',
    count: 12345,
    icon: '📍',
    subcategories: [
      { name: 'Restoran & Kafe', slug: 'restaurants', count: 5432 },
      { name: 'Tatil Yerleri', slug: 'vacation', count: 3456 },
      { name: 'Etkinlikler', slug: 'events', count: 2345 },
      { name: 'Mağazalar', slug: 'stores', count: 1112 },
    ],
  },
  {
    name: 'İlan Önerileri',
    slug: 'listing-recommendations',
    count: 34567,
    icon: '🚗',
    subcategories: [
      { name: 'Araç İlanları', slug: 'vehicle-listings', count: 12345 },
      { name: 'Emlak İlanları', slug: 'real-estate-listings', count: 11234 },
      { name: 'İş İlanları', slug: 'job-listings', count: 6789 },
      { name: 'Diğer İlanlar', slug: 'other-listings', count: 4199 },
    ],
  },
  {
    name: 'Diğer',
    slug: 'other',
    count: 8765,
    icon: '💡',
  },
]

interface MobileSidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
        onClick={onClose}
      />
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white z-50 md:hidden overflow-y-auto shadow-xl">
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text">Kategoriler</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-1">
            {categories.map((category) => (
              <div key={category.slug} className="mb-1">
                <Link
                  href={`/category/${category.slug}`}
                  onClick={onClose}
                  className="flex items-center space-x-2 py-2 px-2 rounded hover:bg-secondary text-gray-800"
                >
                  {category.icon && <span>{category.icon}</span>}
                  <span className="font-medium text-sm">{category.name}</span>
                  <span className="text-xs text-gray-500">
                    ({category.count.toLocaleString()})
                  </span>
                </Link>
                {category.subcategories && (
                  <div className="ml-6 mt-1 space-y-1">
                    {category.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/category/${category.slug}/${sub.slug}`}
                        onClick={onClose}
                        className="block py-1.5 px-2 text-sm text-gray-600 hover:bg-secondary hover:text-text rounded"
                      >
                        <span>{sub.name}</span>
                        <span className="text-xs text-gray-400 ml-2">
                          ({sub.count.toLocaleString()})
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  )
}

