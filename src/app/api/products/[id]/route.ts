import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Product } from "@/types/Product";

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

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ) {
    try {
      const { id } = await params;
      const productId = parseInt(id);
      
      const data = await fetchProductsFromS3();
      const product = data.products.find((p: Product) => p.id === productId);
      
      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' }, 
          { status: 404 }
        );
      }
      
      const productData: Product = {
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
      };
      
      return NextResponse.json({ success: true, product: productData });
    } catch (error) {
      console.error('Error fetching product:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch product' }, 
        { status: 500 }
      );
    }
  }