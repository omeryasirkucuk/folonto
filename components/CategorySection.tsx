import Link from 'next/link'

const categories = [
  {
    name: 'Real Estate',
    slug: 'real-estate',
    icon: '🏠',
    count: 1245,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    name: 'Vehicles',
    slug: 'vehicles',
    icon: '🚗',
    count: 856,
    color: 'bg-red-100 text-red-600',
  },
  {
    name: 'Electronics',
    slug: 'electronics',
    icon: '📱',
    count: 2341,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    name: 'Furniture',
    slug: 'furniture',
    icon: '🪑',
    count: 567,
    color: 'bg-green-100 text-green-600',
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    icon: '👕',
    count: 1890,
    color: 'bg-pink-100 text-pink-600',
  },
  {
    name: 'Services',
    slug: 'services',
    icon: '🔧',
    count: 432,
    color: 'bg-yellow-100 text-yellow-600',
  },
]

export default function CategorySection() {
  return (
    <section className="py-12 bg-background-light">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-text mb-8 text-center">
          Browse by Category
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="bg-background-light border-2 border-gray-200 rounded-lg p-6 text-center hover:border-primary-500 hover:shadow-lg transition-all duration-300"
            >
              <div className="text-4xl mb-3">{category.icon}</div>
              <h3 className="font-semibold text-text mb-1">
                {category.name}
              </h3>
              <p className="text-sm text-gray-500">{category.count} listings</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

