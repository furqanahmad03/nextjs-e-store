import { NextResponse } from 'next/server'
import itemsData from '../products/Items.json'
import { Product } from '@/types/Product'

export async function GET() {
  try {
    // This would typically get cart from session storage on the client side
    // For now, we'll return an empty cart structure
    return NextResponse.json({ items: [], total: 0 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { productId, quantity = 1 } = await request.json()
    
    // Find the product in the Items.json data
    const product = itemsData.products.find(p => p.id === productId)
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if product is active
    if (!product.isActive) {
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      )
    }

    // Return the product data to be added to cart
    return NextResponse.json({
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      image: product.image,
      stock: 10, // Default stock value for active products
      quantity: quantity,
      total: parseFloat(product.price) * quantity
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    )
  }
} 