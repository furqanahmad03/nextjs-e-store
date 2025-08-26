"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { 
  Heart, 
  ShoppingCart, 
  Share2, 
  Star, 
  ChevronLeft, 
  ChevronRight,
  Minus,
  Plus,
  Truck,
  Shield,
  RotateCcw,
  CheckCircle,
  MessageCircle,
  Facebook,
  Twitter,
  Linkedin,
  Copy,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

import { Product } from "@/types/Product"
import ProductCard from "@/components/ProductCard"
import { useCart } from "@/contexts/CartContext"
import { toast } from "sonner"
import ProductDetailSkeleton from "@/components/skeletons/ProductDetailSkeleton"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"

// Extended product interface for detail page
interface ProductDetail extends Product {
  images: string[]
  specifications: Record<string, string>
  features: string[]
  reviews: {
    id: number
    user: string
    rating: number
    date: string
    comment: string
    helpful: number
  }[]
  relatedProducts: number[]
  warranty: string
  returnPolicy: string
  shippingInfo: string
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = parseInt(params.id as string)
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCart()
  const t = useTranslations('productDetail')
  const pathname = usePathname()
  
  const currentLang = pathname.split('/')[1] || 'en'
  
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [categoryName, setCategoryName] = useState<string>('')
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])

  useEffect(() => {
    document.title = `${product?.name} | Eco-Site`;
  }, [product]);

  // Fetch category name
  useEffect(() => {
    const fetchCategoryName = async () => {
      if (product?.categoryId) {
        try {
          const response = await fetch('/api/products/categories')
          const data = await response.json()
          if (data.success && data.categories) {
            const category = data.categories.find((cat: any) => cat.id === product.categoryId)
            if (category) {
              setCategoryName(category.name)
            }
          }
        } catch (error) {
          console.error('Error fetching category name:', error)
        }
      }
    }

    if (product) {
      fetchCategoryName()
    }
  }, [product])

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products/${productId}`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            // Create extended product data
            const extendedProduct: ProductDetail = {
              ...data.product,
              images: [data.product.image], // Use single image as array
              specifications: {
                [t('specificationLabels.category')]: `Category ${data.product.categoryId}`,
                [t('specificationLabels.language')]: data.product.language,
                [t('specificationLabels.material')]: t('specificationValues.premiumQuality'),
                [t('specificationLabels.color')]: t('specificationValues.multipleOptions'),
                [t('specificationLabels.size')]: t('specificationValues.standard'),
                [t('specificationLabels.weight')]: t('specificationValues.weightValue'),
                [t('specificationLabels.dimensions')]: t('specificationValues.dimensionsValue'),
                [t('specificationLabels.warranty')]: t('specificationValues.warrantyValue'),
                [t('specificationLabels.countryOfOrigin')]: t('specificationValues.unitedStates')
              },
              features: [
                t('features.highQualityMaterials'),
                t('features.durableConstruction'),
                t('features.comfortableDesign'),
                t('features.easyToMaintain'),
                t('features.versatileUsage'),
                t('features.modernStyling')
              ],
              reviews: [
                {
                  id: 1,
                  user: t('reviews.review1.user'),
                  rating: 5,
                  date: "2024-01-15",
                  comment: t('reviews.review1.comment'),
                  helpful: 12
                },
                {
                  id: 2,
                  user: t('reviews.review2.user'),
                  rating: 4,
                  date: "2024-01-10",
                  comment: t('reviews.review2.comment'),
                  helpful: 8
                },
                {
                  id: 3,
                  user: t('reviews.review3.user'),
                  rating: 5,
                  date: "2024-01-05",
                  comment: t('reviews.review3.comment'),
                  helpful: 15
                }
              ],
              relatedProducts: [2, 3, 4, 5],
              warranty: t('warrantyInfo'),
              returnPolicy: t('returnPolicyInfo'),
              shippingInfo: t('shippingInfo')
            }
            
            setProduct(extendedProduct)
          } else {
            console.error('Failed to fetch product:', data.error)
          }
        } else {
          console.error('Product not found')
        }
      } catch (error) {
        console.error('Error fetching product:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchProduct()
  }, [productId, t])

  // Fetch related products from same category
  useEffect(() => {
    const fetchRelatedProducts = async () => {
      if (product?.categoryId) {
        try {
          const response = await fetch(`/api/products?categoryId=${product.categoryId}&limit=4`)
          const data = await response.json()
          if (data.success && data.products) {
            // Filter out the current product and get up to 4 related products
            const filteredProducts = data.products
              .filter((p: Product) => p.id !== product.id)
              .slice(0, 4)
            setRelatedProducts(filteredProducts)
          }
        } catch (error) {
          console.error('Error fetching related products:', error)
        }
      }
    }

    if (product) {
      fetchRelatedProducts()
    }
  }, [product])

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1) {
      setQuantity(newQuantity)
    }
  }

  const addToCartHandler = async () => {
    if (!product) return
    
    try {
      setIsAddingToCart(true)
      await addToCart(product.id, quantity)
      toast.success(t('toast.addedItemsToCart', { quantity }))
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error(t('toast.failedToAddToCart'))
    } finally {
      setIsAddingToCart(false)
    }
  }

  const toggleWishlist = async () => {
    if (!product) return
    
    try {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id)
        toast.success(t('toast.removedFromWishlist'))
      } else {
        addToWishlist({
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          image: product.image,
          images: [product.image],
          category: categoryName || `Category ${product.categoryId}`,
          subcategory: product.language,
          brand: "Brand", // Default brand since not available in Items.json
          rating: 4.5, // Default rating since not available in Items.json
          stock: product.isActive ? 10 : 0, // Map isActive to stock
          isSale: false, // Default since not available in Items.json
          description: product.description
        })
        toast.success(t('toast.addedToWishlist'))
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error)
      toast.error(t('toast.failedToUpdateWishlist'))
    }
  }

  const shareProduct = async (platform: string) => {
    const url = window.location.href
    const text = `Check out this amazing product: ${product?.name}`
    
    try {
      switch (platform) {
        case 'facebook':
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
          break
        case 'twitter':
          window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`)
          break
        case 'linkedin':
          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`)
          break
        case 'copy':
          await navigator.clipboard.writeText(url)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
          break
      }
    } catch (error) {
      console.error('Error sharing product:', error)
    }
  }

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % product!.images.length)
  }

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + product!.images.length) % product!.images.length)
  }

  if (loading) {
    return <ProductDetailSkeleton />
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('productNotFound')}</h2>
          <Button onClick={() => router.push(`/${currentLang}/products`)}>
            {t('backToProducts')}
          </Button>
        </div>
      </div>
    )
  }

  const averageRating = product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/${currentLang}`}>{t('home')}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/${currentLang}/products`}>{t('products')}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/${currentLang}/products?categoryId=${product.categoryId}`}>
                    {categoryName || `Category ${product.categoryId}`}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{product.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-white rounded-lg overflow-hidden border border-gray-200">
              <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <div className="w-32 h-32 mx-auto mb-4">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-lg">Product Image</p>
                </div>
              </div>
              
              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Active Badge */}
              <div className="absolute top-4 right-4">
                <Badge className={product.isActive ? "bg-green-500" : "bg-red-500"}>
                  {product.isActive ? t('active') : t('inactive')}
                </Badge>
              </div>
            </div>

            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index ? 'border-red-500' : 'border-gray-200'
                    }`}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <div className="text-center text-gray-500">
                        <div className="w-8 h-8 mx-auto">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Product Header */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <p className="text-gray-600 mb-4">{categoryName || `Category ${product.categoryId}`}</p>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {averageRating.toFixed(1)} ({product.reviews.length} {product.reviews.length === 1 ? t('reviewsCountOne') : t('reviewsCount')})
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-gray-900">
                  ${parseFloat(product.price).toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {t('freeShippingOnOrders')}
              </p>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">{t('quantity')}</label>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="p-2 hover:bg-gray-100 transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                    className="w-16 text-center border-0 focus:ring-0"
                    min="1"
                  />
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="p-2 hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm text-gray-600">
                  {product.isActive ? t('available') : t('unavailable')}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={addToCartHandler}
                disabled={!product.isActive || isAddingToCart}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 text-lg font-semibold"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {isAddingToCart ? t('adding') : t('addToCart')}
              </Button>
              
              <Button
                onClick={toggleWishlist}
                variant="outline"
                className="px-6 border-gray-300 hover:bg-gray-50"
              >
                <Heart className={`w-5 h-5 mr-2 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                {isInWishlist(product.id) ? t('saved') : t('wishlist')}
              </Button>

              <div className="relative">
                <Button
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  variant="outline"
                  className="px-6 border-gray-300 hover:bg-gray-50"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  {t('share')}
                </Button>

                {/* Share Menu */}
                {showShareMenu && (
                  <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10">
                    <button
                      onClick={() => shareProduct('facebook')}
                      className="flex items-center w-full px-3 py-2 text-left hover:bg-gray-50 rounded"
                    >
                      <Facebook className="w-4 h-4 mr-2 text-blue-600" />
                      {t('facebook')}
                    </button>
                    <button
                      onClick={() => shareProduct('twitter')}
                      className="flex items-center w-full px-3 py-2 text-left hover:bg-gray-50 rounded"
                    >
                      <Twitter className="w-4 h-4 mr-2 text-blue-400" />
                      {t('twitter')}
                    </button>
                    <button
                      onClick={() => shareProduct('linkedin')}
                      className="flex items-center w-full px-3 py-2 text-left hover:bg-gray-50 rounded"
                    >
                      <Linkedin className="w-4 h-4 mr-2 text-blue-700" />
                      {t('linkedin')}
                    </button>
                    <button
                      onClick={() => shareProduct('copy')}
                      className="flex items-center w-full px-3 py-2 text-left hover:bg-gray-50 rounded"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copied ? t('copied') : t('copyLink')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Truck className="w-4 h-4" />
                {t('freeShipping')}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="w-4 h-4" />
                {t('securePayment')}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <RotateCcw className="w-4 h-4" />
                {t('easyReturns')}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4" />
                {t('qualityGuaranteed')}
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full h-fit grid-cols-4">
              <TabsTrigger className="py-3" value="description">{t('description')}</TabsTrigger>
              <TabsTrigger className="py-3" value="specifications">{t('specifications')}</TabsTrigger>
              <TabsTrigger className="py-3" value="reviews">{t('reviewsTab')} ({product.reviews.length})</TabsTrigger>
              <TabsTrigger className="py-3" value="shipping">{t('shippingReturns')}</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-6">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('productDescription')}</h3>
                <div 
                  className="text-gray-600 leading-relaxed mb-6 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
                
                <h4 className="text-lg font-semibold text-gray-900 mb-3">{t('keyFeatures')}</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="specifications" className="mt-6">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('productSpecifications')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">{key}</span>
                      <span className="text-gray-600">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">{t('customerReviews')}</h3>
                  <Button variant="outline">{t('writeReview')}</Button>
                </div>

                <div className="space-y-6">
                  {product.reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-b-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{review.user}</span>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">{review.date}</span>
                      </div>
                      <p className="text-gray-600 mb-2">{review.comment}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <button className="flex items-center gap-1 hover:text-gray-700">
                          <MessageCircle className="w-4 h-4" />
                          {t('helpful')} ({review.helpful})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="mt-6">
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Truck className="w-5 h-5" />
                      {t('shippingInformation')}
                    </h4>
                    <p className="text-gray-600">{product.shippingInfo}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <RotateCcw className="w-5 h-5" />
                      {t('returnPolicy')}
                    </h4>
                    <p className="text-gray-600">{product.returnPolicy}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      {t('warranty')}
                    </h4>
                    <p className="text-gray-600">{product.warranty}</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">{t('relatedProducts')}</h3>
          {relatedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No related products found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
