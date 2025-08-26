"use client"

import * as React from "react"
import ProductCard from "./ProductCard"
import { Product } from "@/types/Product"
import Link from "next/link"
import OurProductsSkeleton from "./skeletons/OurProductsSkeleton"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"

export default function OurProducts() {
  const [ourProducts, setOurProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)
  const t = useTranslations('products')
  const pathname = usePathname()
  
  const currentLang = pathname.split('/')[1] || 'en'

  React.useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await fetch('/api/products/featured')
        const data = await response.json()
        
        if (data.success && data.products) {
          setOurProducts(data.products)
        }
      } catch (error) {
        console.error('Error fetching featured products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedProducts()
  }, [])

  if (loading) {
    return <OurProductsSkeleton />
  }

  return (
    <section className="w-full bg-white py-8">
      <div className="max-w-allowed mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-red-500 rounded"></div>
            <div>
              <p className="text-sm text-red-600 font-medium">{t('our_products')}</p>
              <h2 className="text-2xl font-bold text-gray-900">{t('explore_products')}</h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ourProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <Link href={`/${currentLang}/products`} className="text-sm border border-gray-600 text-black hover:text-white hover:bg-black transition-colors duration-300 px-4 py-2 rounded-sm">
            {t('viewMore')}
          </Link>
        </div>
      </div>
    </section>
  )
} 