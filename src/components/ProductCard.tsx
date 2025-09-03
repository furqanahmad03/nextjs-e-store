"use client"

import React from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"
import { Product, Category } from "@/types"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/contexts/CartContext"
import { toast } from "sonner"

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const t = useTranslations('products')
  const pathname = usePathname()
  const { addToCart } = useCart()
  
  const currentLang = pathname.split('/')[1] || 'en'
  const [categoryName, setCategoryName] = React.useState<string>('')
  const [isAddingToCart, setIsAddingToCart] = React.useState(false)
  const [imageLoaded, setImageLoaded] = React.useState(false)
  const [imageError, setImageError] = React.useState(false)

  // Fetch category name
  React.useEffect(() => {
    const fetchCategoryName = async () => {
      try {
        const response = await fetch('/api/categories')
        const data = await response.json()
        if (data.success && data.data.categories) {
          const category = data.data.categories.find((cat: Category) => cat.id === product.categoryId)
          if (category) {
            setCategoryName(category.name)
          }
        }
      } catch (error) {
        console.error('Error fetching category name:', error)
      }
    }

    fetchCategoryName()
  }, [product.categoryId])

  // Reset image states when product changes
  React.useEffect(() => {
    setImageLoaded(false)
    setImageError(false)
  }, [product.id, product.image])

  // Truncate category name to 10 characters
  const displayCategoryName = categoryName 
    ? (categoryName.length > 15 ? `${categoryName.substring(0, 15)}...` : categoryName)
    : `Category ${product.categoryId}`

  // Helper function to ensure consistent image paths
  const getImagePath = (imagePath: string) => {
    if (!imagePath) return "/productImages/default.jpg";
    
    // If the path already starts with /productImages/, return as is
    if (imagePath.startsWith("/productImages/")) {
      return imagePath;
    }
    
    // If it's just a filename, add the /productImages/ prefix
    if (!imagePath.includes("/")) {
      return `/productImages/${imagePath}`;
    }
    
    // If it's a relative path without /productImages/, add it
    if (imagePath.startsWith("/") && !imagePath.startsWith("/productImages/")) {
      return `/productImages${imagePath}`;
    }
    
    return imagePath;
  };

  const handleAddToCart = async () => {
    if (!product.isActive) return
    
    try {
      setIsAddingToCart(true)
      await addToCart(product.id, 1)
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  return (
    <div className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="aspect-square bg-gray-200 p-3 relative overflow-hidden">
        <img
          src={getImagePath(product.image)}
          alt={product.name}
          className={`w-full h-full object-contain transition-all duration-300 group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
        />
        
        {/* Loading state */}
        {!imageLoaded && !imageError && (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <div className="text-gray-400 text-center">
              <div className="w-8 h-8 mx-auto mb-2 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600"></div>
              <p className="text-xs">Loading...</p>
            </div>
          </div>
        )}
        
        {/* Fallback placeholder image */}
        {imageError && (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <div className="text-gray-400 text-center">
              <div className="w-16 h-16 mx-auto mb-2">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-xs">Image Unavailable</p>
            </div>
          </div>
        )}
        
        {product.isActive && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
            {t('active')}
          </div>
        )}

        {/* Hover Add to Cart Button */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <Button
            onClick={handleAddToCart}
            disabled={!product.isActive || isAddingToCart}
            className="w-full rounded-none bg-black text-white text-sm py-2 flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            {isAddingToCart ? t('adding') : t('addToCart')}
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{displayCategoryName}</span>
            <span className="text-xs text-gray-400">{product.language}</span>
          </div>

          <Link href={`/${currentLang}/products/${product.id}`}>
            <h3 className="font-medium text-gray-900 line-clamp-2 min-h-[2.5rem] hover:text-red-500 transition-colors duration-200">
              {product.name}
            </h3>
          </Link>

          <div className="text-xs text-gray-600 line-clamp-2">
            {product.description.replace(/<[^>]*>/g, '').substring(0, 100)}...
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-gray-900">
                ${parseFloat(product.price).toFixed(2)}
              </span>
            </div>
            <span className="text-xs text-gray-500">
              {product.isActive ? t('available') : t('unavailable')}
            </span>
          </div>

          <div className="text-xs text-gray-400">
            Added: {new Date(product.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  )
} 