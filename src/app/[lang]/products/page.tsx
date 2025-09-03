"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import ProductCard from "@/components/ProductCard"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Product, Category } from "@/types"
import HeroSection from "@/components/HeroSection"
import Link from "next/link"
import { useEffect, Suspense } from "react"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"

function ProductsPageContent() {
  const searchParams = useSearchParams()
  const categoryId = searchParams.get('categoryId')
  const language = searchParams.get('language')
  const search = searchParams.get('search')
  const sort = searchParams.get('sort') || 'featured'
  const page = parseInt(searchParams.get('page') || '1')
  const productsPerPage = 20
  const t = useTranslations('products')
  const pathname = usePathname()
  
  const currentLang = pathname.split('/')[1] || 'en'
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)
  const [categoryName, setCategoryName] = React.useState<string>('')

  useEffect(() => {
    document.title = `${t('title')} | Eco-Site`;
  }, [t]);

  // Fetch category name if categoryId is provided
  React.useEffect(() => {
    const fetchCategoryName = async () => {
      if (categoryId) {
        try {
          const response = await fetch('/api/categories')
          const data = await response.json()
          if (data.success && data.data.categories) {
            const category = data.data.categories.find((cat: Category) => cat.id === parseInt(categoryId))
            if (category) {
              setCategoryName(category.name)
            }
          }
        } catch (error) {
          console.error('Error fetching category name:', error)
        }
      } else {
        setCategoryName('')
      }
    }

    fetchCategoryName()
  }, [categoryId])

  // Fetch products from API
  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (categoryId) params.set('categoryId', categoryId)
        if (language) params.set('language', language)
        if (search) params.set('search', search)
        
        const response = await fetch(`/api/products?${params.toString()}`)
        const data = await response.json()
        
        if (data.success && data.products) {
          setProducts(data.products)
        }
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [categoryId, language, search])

  // Filter and sort products
  const filteredProducts = React.useMemo(() => {
    const filtered = [...products]

    // Apply sorting
    switch (sort) {
      case 'price-low-high':
        filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
        break
      case 'price-high-low':
        filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
        break
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        break
      case 'featured':
      default:
        // Keep original order
        break
    }

    return filtered
  }, [products, sort])

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage)
  const startIndex = (page - 1) * productsPerPage
  const endIndex = startIndex + productsPerPage
  const currentProducts = filteredProducts.slice(startIndex, endIndex)

  // Generate pagination URL with current filters
  const generatePageUrl = (pageNumber: number) => {
    const params = new URLSearchParams()
    if (categoryId) params.set('categoryId', categoryId)
    if (language) params.set('language', language)
    if (search) params.set('search', search)
    if (sort && sort !== 'featured') params.set('sort', sort)
    if (pageNumber > 1) params.set('page', pageNumber.toString())
    return `/${currentLang}/products${params.toString() ? `?${params.toString()}` : ''}`
  }

  // Generate page title based on filters
  const getPageTitle = () => {
    if (search) {
      return `${t('searchResults')} "${search}"`
    } else if (categoryId) {
      return categoryName || `Category ${categoryId}`
    } else {
      return t('allProducts')
    }
  }

  // Generate sort URL
  const generateSortUrl = (sortValue: string) => {
    const params = new URLSearchParams()
    if (categoryId) params.set('categoryId', categoryId)
    if (language) params.set('language', language)
    if (search) params.set('search', search)
    if (sortValue !== 'featured') params.set('sort', sortValue)
    return `/${currentLang}/products${params.toString() ? `?${params.toString()}` : ''}`
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="mb-4">
          <HeroSection />
        </div>
        <div className="max-w-allowed mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <p>Loading products...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="mb-4">
        <HeroSection />
      </div>
      <div className="max-w-allowed mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 bg-red-500 rounded"></div>
            <div>
              <p className="text-sm text-red-600 font-medium">{t('title')}</p>
              <h1 className="text-3xl font-bold text-gray-900">{getPageTitle()}</h1>
            </div>
          </div>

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
              {categoryId && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{categoryName || `Category ${categoryId}`}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
              {search && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{t('searchResults')}: &quot;{search}&quot;</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <p className="text-gray-600">
              {t('showing')} {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} {t('of')} {filteredProducts.length} {filteredProducts.length !== 1 ? t('products') : t('product')}
              {categoryId && ` ${t('in')} ${categoryName || `Category ${categoryId}`}`}
            </p>
            
            {search && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{t('searchResultsFor')}</span>
                <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                  &quot;{search}&quot;
                </span>
                <Link 
                  href={`/${currentLang}/products${(() => {
                    const params = new URLSearchParams()
                    if (categoryId) params.set('categoryId', categoryId)
                    if (language) params.set('language', language)
                    if (sort && sort !== 'featured') params.set('sort', sort)
                    return params.toString() ? `?${params.toString()}` : ''
                  })()}`}
                  className="text-sm text-red-500 hover:text-red-600 hover:underline"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('clearSearch'))
                  }}
                >
                  {t('clearSearch')}
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-gray-600 text-sm">{t('sortBy')}</span>
            <Button 
              asChild
              variant={sort === 'featured' ? 'default' : 'outline'} 
              size="sm" 
              className="text-sm"
            >
              <Link href={generateSortUrl('featured')}>{t('featured')}</Link>
            </Button>
            <Button 
              asChild
              variant={sort === 'price-low-high' ? 'default' : 'outline'} 
              size="sm" 
              className="text-sm"
            >
              <Link href={generateSortUrl('price-low-high')}>{t('priceLowToHigh')}</Link>
            </Button>
            <Button 
              asChild
              variant={sort === 'price-high-low' ? 'default' : 'outline'} 
              size="sm" 
              className="text-sm"
            >
              <Link href={generateSortUrl('price-high-low')}>{t('priceHighToLow')}</Link>
            </Button>
            <Button 
              asChild
              variant={sort === 'newest' ? 'default' : 'outline'} 
              size="sm" 
              className="text-sm"
            >
              <Link href={generateSortUrl('newest')}>{t('newest')}</Link>
            </Button>
            <Button 
              asChild
              variant={sort === 'oldest' ? 'default' : 'outline'} 
              size="sm" 
              className="text-sm"
            >
              <Link href={generateSortUrl('oldest')}>{t('oldest')}</Link>
            </Button>
          </div>
        </div>

        {currentProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {currentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {search ? t('noSearchResults') : t('noProductsFound')}
            </h3>
            <p className="text-gray-600 mb-6">
              {search
                ? `${t('noSearchResultsMessage')} "${search}". ${t('tryDifferentKeywords')}`
                : categoryId
                  ? `${t('noProductsInCategory')} ${categoryName || `Category ${categoryId}`}`
                    : t('noProductsAvailable')
              }
            </p>
            <div className="flex gap-4 justify-center">
              {search && (
                <Button asChild className="bg-red-500 hover:bg-red-600 text-white">
                  <Link href={`/${currentLang}/products`}>{t('browseAllProducts')}</Link>
                </Button>
              )}
              <Button
                onClick={() => window.history.back()}
                variant="outline"
                className="border-gray-300"
              >
                {t('goBack')}
              </Button>
            </div>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center mt-12">
            <Pagination>
              <PaginationContent>
                {page > 1 && (
                  <PaginationItem>
                    <PaginationPrevious href={generatePageUrl(page - 1)} />
                  </PaginationItem>
                )}

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => {
                  const shouldShow =
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    Math.abs(pageNumber - page) <= 1

                  if (shouldShow) {
                    return (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          href={generatePageUrl(pageNumber)}
                          isActive={pageNumber === page}
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  } else if (
                    pageNumber === page - 2 ||
                    pageNumber === page + 2
                  ) {
                    return (
                      <PaginationItem key={pageNumber}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    )
                  }
                  return null
                })}

                {page < totalPages && (
                  <PaginationItem>
                    <PaginationNext href={generatePageUrl(page + 1)} />
                  </PaginationItem>
                )}
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsPageContent />
    </Suspense>
  )
}
