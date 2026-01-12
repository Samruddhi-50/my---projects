import { NextResponse } from 'next/server';
import { Product } from '@/types/product';

export async function GET() {
  try {
    // Fetch products from DummyJSON API
    const response = await fetch('https://dummyjson.com/products?limit=30');
    const data = await response.json();
    
    if (!data.products) {
      throw new Error('Failed to fetch products');
    }

    const products: Product[] = data.products;

    return NextResponse.json({ 
      products,
      total: data.total 
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
