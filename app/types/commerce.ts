export type StoreItem = {
  id: string;
  productId?: string;
  name: string;
  price: number;
  image: string;
  customDesignDataUrl?: string;
  customDesignFileName?: string;
  quantity: number;
  options?: Record<string, string>;
  size?: string;
  color?: string;
  stock?: number;
};

export type CustomerReview = {
  id: string;
  productId: string;
  orderId: string;
  customerName: string;
  message: string;
  rating: number;
  createdAt: string;
  moderationStatus: "pending" | "approved" | "rejected";
};

export type CatalogCategory = {
  id: string;
  name: string;
  image?: string;
  subcategories: string[];
};

export type PaymentMethod =
  | "bkash"
  | "nagad"
  | "rocket"
  | "bank-transfer"
  | "cash-on-delivery";

export type OrderStatus = "placed" | "approved" | "handed-over" | "rejected";

export type CustomerOrder = {
  id: string;
  createdAt: string;
  handedOverAt?: string;
  items: StoreItem[];
  subtotal: number;
  customer: {
    name: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    address: string;
  };
  payment: {
    method: PaymentMethod;
    advanceMethod?: Exclude<PaymentMethod, "cash-on-delivery">;
    transactionId: string;
    amountPaidUpfront: number;
    proofDataUrl?: string;
    proofFileName?: string;
  };
  deliveryFee: number;
  status: OrderStatus;
};
