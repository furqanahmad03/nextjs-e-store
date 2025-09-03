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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { status } = await request.json()
    const orderId = (await params).id
    
    // Validate status
    const validStatuses = ['pending', 'dispatched', 'delivered', 'returned', 'cancelled']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid status provided' },
        { status: 400 }
      )
    }
    
    // Fetch existing orders from S3
    const data = await fetchOrdersFromS3();
    const orders: Order[] = data.orders || [];
    
    // Find and update the order
    const orderIndex = orders.findIndex(order => order.id === orderId)
    if (orderIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      )
    }
    
    const currentOrder = orders[orderIndex]
    
    // Validate status transition
    if (!isValidStatusTransition(currentOrder.status, status)) {
      return NextResponse.json(
        { success: false, message: `Cannot transition from ${currentOrder.status} to ${status}` },
        { status: 400 }
      )
    }
    
    // Update order status
    orders[orderIndex].status = status
    
    // Save back to S3
    await saveOrdersToS3(orders);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Order status updated successfully',
      orderId: orderId,
      newStatus: status
    })
    
  } catch (error) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to update order status' },
      { status: 500 }
    )
  }
}

// Helper function to validate status transitions
function isValidStatusTransition(currentStatus: string, newStatus: string): boolean {
  const validTransitions: Record<string, string[]> = {
    'pending': ['dispatched', 'cancelled'],
    'dispatched': ['delivered'],
    'delivered': ['returned'],
    'returned': [], // Final status
    'cancelled': [] // Final status
  }
  
  return validTransitions[currentStatus]?.includes(newStatus) || false
} 