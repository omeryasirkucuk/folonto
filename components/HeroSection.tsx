'use client'

import Link from 'next/link'

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Find Everything You Need
          </h1>
          <p className="text-xl mb-8 text-primary-100">
            Buy and sell items in your local area. Discover great deals on
            real estate, vehicles, electronics, and more.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/listings"
              className="bg-background-light text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-secondary transition"
            >
              Browse Listings
            </Link>
            <Link
              href="/post"
              className="bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-900 transition border-2 border-white"
            >
              Post Your Ad
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

