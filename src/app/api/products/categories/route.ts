import { NextResponse } from 'next/server'
import itemsData from '../Items.json'

export async function GET() {
  try {
    // Return categories from Items.json
    const categories = itemsData.catagories || []

    return NextResponse.json({
      success: true,
      categories: categories
    })
  } catch (error) {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch categories' 
      },
      { status: 500 }
    )
  }
}
