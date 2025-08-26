import { NextResponse } from 'next/server'
import itemsData from '../Items.json'
import { Product } from '@/types/Product'

export async function GET() {
  try {
    // Get 8 featured products (first 8 active products from the dataset)
    const featuredProducts = itemsData.products
      .filter(product => product.isActive)
      .slice(0, 8)
      .map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        image: product.image,
        price: product.price,
        isActive: product.isActive,
        categoryId: product.categoryId,
        language: product.language,
        lan_reference_id: product.lan_reference_id,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      } as Product))

    return NextResponse.json({
      success: true,
      products: featuredProducts
    })
  } catch (error) {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch featured products' 
      },
      { status: 500 }
    )
  }
} 