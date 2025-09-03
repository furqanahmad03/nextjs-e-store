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

export async function GET() {
  try {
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
    
    // Fetch products from S3
    const data = await fetchProductsFromS3();
    const product = data.products.find((p: Product) => p.id === productId)
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    if (!product.isActive) {
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      image: product.image,
      stock: 10,
      quantity: quantity,
      total: parseFloat(product.price) * quantity
    })
  } catch (error) {
    console.error('Error in POST /api/cart:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    )
  }
} 