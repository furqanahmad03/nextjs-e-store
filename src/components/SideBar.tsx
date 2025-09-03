"use client"

import * as React from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { usePathname } from "next/navigation"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

// Define the category type based on the JSON structure
interface Category {
  id: number
  name: string
  organizationId: number
  createdAt: string
  updatedAt: string
  language: string
  lan_reference_id: string
}

export default function SideBar() {
  const t = useTranslations('sidebar')
  const pathname = usePathname()
  
  const currentLang = pathname.split('/')[1] || 'en'

  const [categories, setCategories] = React.useState<Category[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/categories')
        const data = await response.json()
        
        if (data.success) {
          setCategories(data.data.categories || [])
        } else {
          setError(data.error || 'Failed to fetch categories')
        }
      } catch (err) {
        setError('Failed to fetch categories')
        console.error('Error fetching categories:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="max-w-[200px] overflow-x-auto max-h-[500px] overflow-y-auto hidden md:block bg-white border-r border-gray-200 shadow-sm relative">
      <div className="p-3">
        <h2 className="text-base font-semibold text-gray-900 mb-3">{t('categories')}</h2>
        
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        )}
        
        {error && (
          <div className="text-sm text-red-500">Error: {error}</div>
        )}
        
        {!loading && !error && (
          <NavigationMenu orientation="vertical" className="w-full" viewport={false}>
            <NavigationMenuList className="flex-col items-start">
              {/* Map through categories array from S3 */}
              {categories.map((category: Category) => (
                <NavigationMenuItem key={category.id} className="w-full">
                  <NavigationMenuLink asChild>
                    <Link 
                      href={`/${currentLang}/products?categoryId=${category.id}`}
                      className="block w-full px-2 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <span>{category.name.substring(0,1).toUpperCase() + category.name.substring(1).toLocaleLowerCase()}</span>
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        )}
      </div>
    </div>
  )
} 