import { NextResponse } from 'next/server'
import itemsData from '../Items.json'
import { Product } from '@/types/Product'

export async function GET() {
  try {
    // Sort products by createdAt (newest first) and get first 4
    const newArrivalProducts = itemsData.products
      .filter(product => product.isActive)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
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
      products: newArrivalProducts
    })
  } catch (error) {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch new arrival products' 
      },
      { status: 500 }
    )
  }
} 