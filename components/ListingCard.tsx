import Link from 'next/link'
import Image from 'next/image'

interface RecommendationCardProps {
  id: string
  title: string
  isPaid: boolean
  isPurchased?: boolean
  price?: number | null
  location?: string
  city?: string
  district?: string | null
  image?: string
  images?: string[]
  category: string
  subcategory?: string | null
  date: string
  user?: {
    name: string
    photo: string
    score: number
  }
  recommender?: {
    id?: string
    name: string
    photo: string
    score: number
  }
  recommenderName?: string
  recommenderPhoto?: string
  recommenderScore?: number
}

export default function RecommendationCard({
  id,
  title,
  isPaid,
  isPurchased = false,
  price,
  location,
  city,
  district,
  image,
  images,
  category,
  subcategory,
  date,
  user,
  recommender,
  recommenderName,
  recommenderPhoto,
  recommenderScore,
}: RecommendationCardProps) {
  // Normalize user data from different prop formats
  const userData = user || recommender || {
    name: recommenderName || 'Anonim',
    photo: recommenderPhoto || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    score: recommenderScore || 4.5,
  }
  
  // Normalize location
  const displayLocation = location || (district ? `${district} / ${city}` : city) || ''
  
  // Normalize image
  const displayImage = image || (images && images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800')
  return (
    <article>
      <Link href={`/listing/${id}`}>
        <div className="bg-white rounded border border-gray-200 hover:shadow-lg transition-shadow duration-200 overflow-hidden cursor-pointer relative">
        {isPaid && !isPurchased && (
          <div className="absolute top-2 right-2 bg-accent text-white px-2 py-1 rounded text-xs font-bold z-10 shadow-md">
            ÜCRETLİ
          </div>
        )}
        {isPurchased && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold z-10 flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            SATIN ALINDI
          </div>
        )}
        <div className="relative h-40 w-full bg-gray-200">
          <Image
            src={displayImage}
            alt={title}
            fill
            className={`object-cover ${isPaid && !isPurchased ? 'blur-md' : ''}`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          {isPaid && !isPurchased && (
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
              <div className="text-white text-center">
                <svg className="w-12 h-12 mx-auto mb-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="text-sm font-semibold">Ücretli İçerik</p>
              </div>
            </div>
          )}
        </div>
        <div className="p-3">
          <div className="mb-2 flex items-center gap-2 flex-wrap">
            <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
              {category}
            </span>
            {subcategory && (
              <span className="inline-block px-2 py-0.5 bg-gray-50 text-gray-600 text-xs rounded">
              {subcategory}
            </span>
            )}
          </div>
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2 min-h-[2.5rem]">
            {title}
          </h3>
          {isPaid && price && (
            <p className="text-base font-bold text-accent mb-1">
              ₺{price.toLocaleString()}
            </p>
          )}
          {!isPaid && (
            <p className="text-sm text-green-600 font-semibold mb-2">
              Ücretsiz Öneri
            </p>
          )}
          {/* User Info */}
          <div className="flex items-center space-x-2 mb-2 pt-2 border-t border-gray-100">
            <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-200">
              <Image
                src={userData.photo}
                alt={userData.name}
                fill
                className="object-cover"
                sizes="32px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">
                {userData.name}
              </p>
              <div className="flex items-center space-x-1">
                <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">
                  {userData.score.toFixed(1)}/5
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="truncate">{displayLocation}</span>
            <span className="ml-2 whitespace-nowrap">{date}</span>
          </div>
        </div>
        </div>
      </Link>
    </article>
  )
}

