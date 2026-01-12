export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  brand?: string;
  category: string;
  thumbnail?: string;
  images?: string[];
}

export interface ProductRecommendation {
  product: Product;
  reason: string;
  score: number;
}

export interface RecommendationRequest {
  preference: string;
  products: Product[];
}

export interface RecommendationResponse {
  recommendations: ProductRecommendation[];
  query: string;
}
