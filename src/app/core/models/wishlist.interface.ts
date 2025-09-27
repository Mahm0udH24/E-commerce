export interface WishlistItem {
  _id?: string;
  product: {
    _id: string;
    title: string;
    imageCover: string;
    price: number;
    priceAfterDiscount?: number;
    category: {
      _id: string;
      name: string;
    };
    brand: {
      _id: string;
      name: string;
    };
    ratingsAverage: number;
    slug: string;
  };
  addedAt: Date;
}

export interface WishlistResponse {
  status: string;
  count: number;
  data: WishlistItem[];
}

export interface WishlistActionResponse {
  status: string;
  message: string;
  data?: WishlistItem[];
}
