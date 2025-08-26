import { NextResponse } from 'next/server'
import itemsData from '../Items.json'
import { Product } from '@/types/Product'

export async function GET() {
  try {
    // Get 4 active products as bestsellers (since no ratings in Items.json)
    const bestSellers = itemsData.products
      .filter(product => product.isActive)
      .slice(0, 4)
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
      products: bestSellers
    })
  } catch (error) {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch best sellers' 
      },
      { status: 500 }
    )
  }
} 