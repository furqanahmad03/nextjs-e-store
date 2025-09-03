import { NextResponse } from 'next/server'
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { Product } from '@/types/Product'

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

async function fetchProductsFromS3() {
  const key = 'products/products.json';
  const getParams = {
    Bucket: BUCKET_NAME,
    Key: key,
  };
  const command = new GetObjectCommand(getParams);
  const result = await s3Client.send(command);
  const bodyString = await result.Body?.transformToString() || '';
  return JSON.parse(bodyString);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { quantity } = await request.json()
    const productId = parseInt((await params).id)
    
    console.log('Updating cart item:', { productId, quantity })
    
    if (quantity <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be greater than 0' },
        { status: 400 }
      )
    }

    // Fetch products from S3
    const data = await fetchProductsFromS3();
    const product = data.products.find((p: Product) => p.id === productId)
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    console.log('Product found:', { id: product.id, isActive: product.isActive })

    if (!product.isActive) {
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      )
    }

    const defaultStock = 10

    if (quantity > defaultStock) {
      return NextResponse.json(
        { error: `Only ${defaultStock} items available in stock` },
        { status: 400 }
      )
    }

    console.log('Validation passed, updating quantity')

    return NextResponse.json({
      id: productId,
      quantity: quantity,
      stock: defaultStock
    })
  } catch (error) {
    console.error('Error in PUT /api/cart/[id]:', error)
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const productId = parseInt((await params).id)
    
    return NextResponse.json({
      id: productId,
      message: 'Item removed from cart'
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    )
  }
} 