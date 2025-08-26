import { Product } from '@/types/Product';
import { NextRequest, NextResponse } from 'next/server';
import itemsData from './Items.json';
import { writeFile } from 'fs/promises';
import { join } from 'path';

// Use products from Items.json and make it mutable for operations
const products: Product[] = itemsData.products as Product[];

// Helper function to save products to Items.json file
const saveProductsToFile = async () => {
  try {
    const filePath = join(process.cwd(), 'src', 'app', 'api', 'products', 'Items.json');
    const updatedData = { ...itemsData, products };
    await writeFile(filePath, JSON.stringify(updatedData, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving products to file:', error);
    throw new Error('Failed to save products to file');
  }
};

// GET - Fetch all products with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const language = searchParams.get('language');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');
    let filteredProducts = [...products];
    
    // Filter by category ID
    if (categoryId) {
      filteredProducts = filteredProducts.filter(
        (product) => product.categoryId === parseInt(categoryId)
      );
    }
    
    // Filter by language
    if (language) {
      filteredProducts = filteredProducts.filter(
        (product) => product.language === language
      );
    }
    
    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase();
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower)
      );
    }
    
    // Filter only active products by default
    filteredProducts = filteredProducts.filter((product) => product.isActive);
    
    // Filter by limit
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

// POST - Create new product
export async function POST(request: NextRequest) {
  try {
    const productData = await request.json();
    
    // Generate new ID
    const newId = Math.max(...products.map((p: Product) => p.id), 0) + 1;
    
    // Create new product with generated ID and required fields
    const newProduct: Product = {
      id: newId,
      name: productData.name || '',
      description: productData.description || '',
      image: productData.image || '',
      price: productData.price?.toString() || '0',
      isActive: productData.isActive !== undefined ? productData.isActive : true,
      categoryId: productData.categoryId || 198, // Default category
      language: productData.language || 'en',
      lan_reference_id: productData.lan_reference_id || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Add to products array
    products.push(newProduct);
    
    // Save to Items.json file
    await saveProductsToFile();
    
    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 });
  }
}

// PUT - Update existing product
export async function PUT(request: NextRequest) {
  try {
    const { id, ...updateData } = await request.json();
    
    // Find and update product
    const productIndex = products.findIndex((p: Product) => p.id === id);
    if (productIndex === -1) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    
    // Update product with new updatedAt timestamp
    const updatedProduct = { 
      ...products[productIndex], 
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    products[productIndex] = updatedProduct;
    
    // Save to Items.json file
    await saveProductsToFile();
    
    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}

// DELETE - Delete product (soft delete by setting isActive to false)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }
    
    // Find the product to soft delete
    const productIndex = products.findIndex((p: Product) => p.id === parseInt(id));
    if (productIndex === -1) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    
    // Soft delete by setting isActive to false
    products[productIndex] = {
      ...products[productIndex],
      isActive: false,
      updatedAt: new Date().toISOString()
    };
    
    // Save to Items.json file
    await saveProductsToFile();
    
    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete product' }, { status: 500 });
  }
} 