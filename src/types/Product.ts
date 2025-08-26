export interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  price: string; // Changed from number to string to match Items.json
  isActive: boolean;
  categoryId: number;
  language: string;
  lan_reference_id: string;
  createdAt: string; // Changed from Date to string to match Items.json
  updatedAt: string; // Changed from Date to string to match Items.json
}

export interface ProductCardProps {
  id: number;
  name: string;
  image: string;
  price: number;
  isActive: boolean;
  categoryId: number;
  language: string;
  lan_reference_id: string;
  createdAt: string;
  updatedAt: string;
}
