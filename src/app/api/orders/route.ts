import { NextRequest, NextResponse } from 'next/server'
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

interface Order {
  id: string
  customerName: string
  customerEmail: string
  products: Array<{
    productId: number
    name: string
    quantity: number
    price: number
  }>
  totalAmount: number
  orderDate: string
  status: 'pending' | 'dispatched' | 'delivered' | 'returned' | 'cancelled'
  shippingAddress: string
  paymentMethod: string
  customerPhone: string
  billingAddress: string
  subtotal: number
  shipping: number
  tax: number
  codFee: number
}

async function fetchOrdersFromS3() {
  const key = 'orders/orders.json';
  const getParams = {
    Bucket: BUCKET_NAME,
    Key: key,
  };
  
  try {
    const command = new GetObjectCommand(getParams);
    const result = await s3Client.send(command);
    const bodyString = await result.Body?.transformToString() || '';
    return JSON.parse(bodyString);
  } catch (error) {
    // If file doesn't exist, return empty array
    return { orders: [] };
  }
}

async function saveOrdersToS3(orders: Order[]) {
  const key = 'orders/orders.json';
  const uploadParams = {
    Bucket: BUCKET_NAME,
    Key: key,
    Body: JSON.stringify({
      orders: orders,
      totalCount: orders.length,
      lastUpdated: new Date().toISOString(),
      metadata: {
        source: 'API',
        version: '1.0'
      }
    }, null, 2),
    ContentType: 'application/json',
  };
  const command = new PutObjectCommand(uploadParams);
  await s3Client.send(command);
}

export async function POST(request: NextRequest) {
  try {
    const orderData: Order = await request.json()
    
    // Fetch existing orders from S3
    const data = await fetchOrdersFromS3();
    const orders: Order[] = data.orders || [];
    
    // Add new order
    orders.push(orderData)
    
    // Save back to S3
    await saveOrdersToS3(orders);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Order saved successfully',
      orderId: orderData.id 
    })
    
  } catch (error) {
    console.error('Error saving order:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to save order' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Fetch orders from S3
    const data = await fetchOrdersFromS3();
    const orders: Order[] = data.orders || [];
    
    return NextResponse.json({ 
      success: true, 
      orders 
    })
    
  } catch (error) {
    console.error('Error reading orders:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to read orders' },
      { status: 500 }
    )
  }
} 