import ListingCard from './ListingCard'

// Mock data - in a real app, this would come from an API
const featuredListings = [
  {
    id: '1',
    title: 'Modern 3-Bedroom Apartment in Downtown',
    price: 250000,
    location: 'Istanbul, Turkey',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
    category: 'Real Estate',
    date: '2 days ago',
  },
  {
    id: '2',
    title: '2022 Tesla Model 3 - Excellent Condition',
    price: 35000,
    location: 'Ankara, Turkey',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
    category: 'Vehicles',
    date: '1 day ago',
  },
  {
    id: '3',
    title: 'iPhone 15 Pro Max 256GB - Brand New',
    price: 1200,
    location: 'Izmir, Turkey',
    image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800',
    category: 'Electronics',
    date: '3 hours ago',
  },
  {
    id: '4',
    title: 'Vintage Leather Sofa Set',
    price: 850,
    location: 'Bursa, Turkey',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    category: 'Furniture',
    date: '5 days ago',
  },
  {
    id: '5',
    title: 'Designer Winter Jacket Collection',
    price: 150,
    location: 'Antalya, Turkey',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
    category: 'Clothing',
    date: '1 week ago',
  },
  {
    id: '6',
    title: 'Professional Home Cleaning Service',
    price: 50,
    location: 'Istanbul, Turkey',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
    category: 'Services',
    date: '2 days ago',
  },
]

export default function FeaturedListings() {
  return (
    <section className="py-12 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-text">Featured Listings</h2>
          <a
            href="/listings"
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            View All →
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} {...listing} />
          ))}
        </div>
      </div>
    </section>
  )
}

