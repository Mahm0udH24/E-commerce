


export interface Cart {
  _id:            string;
  cartOwner:      string;
  products:       ProductElement[];
  createdAt:      Date;
  updatedAt:      Date;
  __v:            number;
  totalCartPrice: number;
}

export interface ProductElement {
  count:   number;
  _id:     string;
  product: ProductProduct;
  price:   number;
}

export interface ProductProduct {
  subcategory:    Brand[];
  _id:            string;
  slug?:          string;
  title:          string;
  quantity:       number;
  imageCover:     string;
  category:       Brand;
  brand:          Brand;
  ratingsAverage: number;
  id:             string;
}

export interface Brand {
  _id:       string;
  name:      string;
  slug:      string;
  image?:    string;
  category?: string;
}

export interface CartResponse {
  data: Cart;
  session_url?: string;
  status?: string;
}

export interface CheckoutResponse {
  session_url: string;
  status: string;
}