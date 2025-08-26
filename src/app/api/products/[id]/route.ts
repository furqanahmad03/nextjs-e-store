import { NextRequest, NextResponse } from "next/server";
import itemsData from "../Items.json";
import { Product } from "@/types/Product";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ) {
    try {
      const { id } = await params;
      const productId = parseInt(id);
      const product = itemsData.products.find(p => p.id === productId);
      
      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' }, 
          { status: 404 }
        );
      }
      
      // Return product with proper Product type structure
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
      return NextResponse.json(
        { success: false, error: 'Failed to fetch product' }, 
        { status: 500 }
      );
    }
  }