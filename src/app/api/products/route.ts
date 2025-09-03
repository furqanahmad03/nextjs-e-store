import { Product } from '@/types/Product';
import { NextRequest, NextResponse } from 'next/server';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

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

async function saveProductsToS3(products: Product[]) {
  const key = 'products/products.json';
  const uploadParams = {
    Bucket: BUCKET_NAME,
    Key: key,
    Body: JSON.stringify({
      products: products,
      totalCount: products.length,
      uploadTimestamp: new Date().toISOString(),
      metadata: {
        source: 'API',
        s3ImageUrls: true
      }
    }, null, 2),
    ContentType: 'application/json',
  };
  const command = new PutObjectCommand(uploadParams);
  await s3Client.send(command);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const language = searchParams.get('language');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');
    
    const data = await fetchProductsFromS3();
    let filteredProducts = [...data.products];
    
    if (categoryId) {
      filteredProducts = filteredProducts.filter(
        (product) => product.categoryId === parseInt(categoryId)
      );
    }
    
    if (language) {
      filteredProducts = filteredProducts.filter(
        (product) => product.language === language
      );
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower)
      );
    }
    
    filteredProducts = filteredProducts.filter((product) => product.isActive);
    
    if (limit) {
      filteredProducts = filteredProducts.slice(0, parseInt(limit));
    }
    
    return NextResponse.json({ 
      success: true, 
      products: filteredProducts,
      total: filteredProducts.length,
      limit: limit ? parseInt(limit) : null,
      filters: {
        categoryId: categoryId ? parseInt(categoryId) : null,
        language: language || null,
        search: search || null,
        limit: limit ? parseInt(limit) : null
      }
    });
  } catch (error) {
    console.error('Error reading products:', error);
    return NextResponse.json({ success: false, products: [] }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json();
    const data = await fetchProductsFromS3();
    const products = data.products;
    
    const newId = Math.max(...products.map((p: Product) => p.id), 0) + 1;
    
    const newProduct: Product = {
      id: newId,
      name: productData.name || '',
      description: productData.description || '',
      image: productData.image || '',
      price: productData.price?.toString() || '0',
      isActive: productData.isActive !== undefined ? productData.isActive : true,
      categoryId: productData.categoryId || 198,
      language: productData.language || 'en',
      lan_reference_id: productData.lan_reference_id || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    products.push(newProduct);
    await saveProductsToS3(products);
    
    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, ...updateData } = await request.json();
    const data = await fetchProductsFromS3();
    const products = data.products;
    
    const productIndex = products.findIndex((p: Product) => p.id === id);
    if (productIndex === -1) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    
    const updatedProduct = { 
      ...products[productIndex], 
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    products[productIndex] = updatedProduct;
    await saveProductsToS3(products);
    
    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }
    
    const data = await fetchProductsFromS3();
    const products = data.products;
    
    const productIndex = products.findIndex((p: Product) => p.id === parseInt(id));
    if (productIndex === -1) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    
    products[productIndex] = {
      ...products[productIndex],
      isActive: false,
      updatedAt: new Date().toISOString()
    };
    
    await saveProductsToS3(products);
    
    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete product' }, { status: 500 });
  }
} 