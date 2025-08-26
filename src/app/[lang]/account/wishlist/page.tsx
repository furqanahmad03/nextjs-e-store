"use client"

import React from "react"
import { useCart, WishlistItem } from "@/contexts/CartContext"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  Star,
  Package
} from "lucide-react"

import Link from "next/link"
import AccountLayout from "@/components/AccountLayout"
import ProductCard from "@/components/ProductCard"
import { Product } from "@/types/Product"
import { toast } from "sonner"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, addToCart } = useCart()
  const t = useTranslations('accountPages.wishlist')
  const pathname = usePathname()
  
  // Extract current language from pathname
  const currentLang = pathname.split('/')[1] || 'en'

  // Convert WishlistItem to Product type for ProductCard
  const convertWishlistItemToProduct = (item: WishlistItem): Product => ({
    id: item.id,
    name: item.name,
    description: item.description || '',
    image: item.image,
    price: item.price.toString(),
    isActive: true, // Assume active since it's in wishlist
    categoryId: 1, // Default category ID
    language: currentLang,
    lan_reference_id: item.id.toString(),
    createdAt: item.dateAdded,
    updatedAt: item.dateAdded
  })

  const handleAddToCart = async (item: WishlistItem) => {
    try {
      await addToCart(item.id, 1)
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error(t('toast.failedToAddToCart'))
    }
  }

  const handleRemoveFromWishlist = (item: WishlistItem) => {
    removeFromWishlist(item.id)
  }

  if (wishlist.length === 0) {
    return (
      <AccountLayout 
        title={t('title')}
        breadcrumbItems={[
          { label: t('title'), isCurrent: true }
        ]}
      >
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noWishlistItems')}</h3>
          <p className="text-gray-600 mb-6">{t('noWishlistItems')}</p>
          <Button asChild className="bg-red-500 hover:bg-red-600 text-white">
            <Link href={`/${currentLang}/products`}>{t('browseProducts')}</Link>
          </Button>
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout 
      title={t('title')}
      breadcrumbItems={[
        { label: t('title'), isCurrent: true }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{t('title')}</h2>
            <p className="text-gray-600 mt-1">
              {wishlist.length} {wishlist.length === 1 ? t('item') : t('items')} {t('inWishlist')}
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={`/${currentLang}/products`}>
              <Package className="w-4 h-4 mr-2" />
              {t('continueShopping')}
            </Link>
          </Button>
        </div>

        {/* Wishlist Grid using ProductCard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => (
            <div key={item.id} className="relative group">
              <ProductCard product={convertWishlistItemToProduct(item)} />
              
              {/* Remove from wishlist button overlay */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleRemoveFromWishlist(item)}
                  className="bg-white text-red-600 hover:bg-red-50 border border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State for Mobile */}
        {wishlist.length === 0 && (
          <div className="text-center py-8 md:hidden">
            <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-600 mb-4">Start adding products you love!</p>
            <Button asChild className="bg-red-500 hover:bg-red-600 text-white">
              <Link href={`/${currentLang}/products`}>Browse Products</Link>
            </Button>
          </div>
        )}
      </div>
    </AccountLayout>
  )
} 