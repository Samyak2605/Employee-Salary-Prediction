type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "failed";
  

type OrderType = "normal" | "subscription";

export type SortKey =
  | "id"
  | "name"
  | "mobile"
  | "orderTotal"
  | "orderDate"
  | "delivery"
  | "actions"
  | "address"
  | "deliveryDate"
  | "status";

export type SortDir = "asc" | "desc";

type ApiOrderProduct = {
  id: number;
  orderId: number;
  productQuantity: number;
  productTitle: string;
  productDiscount?: number;
  producDiscount?: number;
  productImg: string;
  productPrice: number;
  productType: string;
  productId: number;
  status: string;
  // Subscription-specific
  startDate?: string;
  endDate?: string;
  totalDelivery?: number;
  selectDays?: string;
  preferredTiming?: string;
};

export type FetchOrdersResponse = {
  success: boolean;
  data: {
    orders: Order[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
};

type ApiOrderResponse = {
  data: {
    orders: ApiOrder[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  success: boolean;
};

//Frontend types
type OrderItem = {
  id: number;
  name: string;
  qty: number;
  unitPrice: number;
  img: string;
  discount: number;
  productType: string;
  preferredTiming?: string;
  selectDays?: string;
  startDate?: string;
  endDate?: string;
};

type Customer = {
  name: string;
  mobile?: string | null;
  address?: string;
};

export type OrderDelivery = {
  status: string;
  updatedAt: string | null;
  date: string;
};

type Order = {
  id: number;
  type: OrderType;
  status: OrderStatus;
  orderDate: string;

  deliveryDate?: string;
  nextDeliveryDate?: string;

  deliveryDates?: string[];
  deliveries: OrderDelivery[];
  deliveryCount?: number;

  customer: Customer;
  items: OrderItem[];
  total: number;
  numberOfProducts: number;
  deliveryCharges?: number;
  couponDiscount?: number;
  couponId?: number;
  couponAmount?: number;
  paymentMethod?: string;
  transactionId?: string;
  comments?: string;
  reason?: string | null;
};


type ApiOrderProduct = {
  id: number;
  orderId: number;
  productQuantity: number;
  productTitle: string;
  productDiscount?: number;
  producDiscount?: number;
  productImg: string;
  productPrice: number;
  productType: string;
  productId: number;
  status: string;
  startDate?: string;
  endDate?: string;
  totalDelivery?: number;
  selectDays?: string;
  preferredTiming?: string;
};

type ApiOrderDelivery = {
  status: string;
  updatedAt: string | null;
  deliveryDate: string;
};

type ApiOrder = {
  id: number;
  name: string;
  mobile: string;
  status: OrderStatus;
  address?: string;
  orderDate: string;
  orderTotal: number;
  numberOfProducts: number;
  products: ApiOrderProduct[];

  // normal
  deliveryDate?: string | null;

  // old
  deliveryDates?: string[];

  // NEW
  deliveries?: ApiOrderDelivery[];
  deliveryCount?: number;

  deliveryCharges?: number;
  couponDiscount?: number;
  couponId?: number;
  couponAmount?: number;
  paymentMethod?: string;
  transactionId?: string;
  comments?: string;
  commentReject?: string | null;
};


export type FetchOrdersParams = {
  page: number;
  limit: number;
  search?: string;
  status?: OrderStatus | "all";
  type: OrderType;
  sort_by?: string;
  sort?: string;
};

type OrderSortOptions =
  | "id"
  | "name"
  | "orderTotal"
  | "orderDate"
  | "deliveryDate";

type SortingOrder = "asc" | "desc";
