export interface Product {
  id: number;
  name: string;
  category: string;
  stock: number;
  price: number;
}

/** Body of POST and PUT. The id always goes in the URL. */
export type ProductRequest = Omit<Product, 'id'>;
