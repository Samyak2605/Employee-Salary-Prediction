import { OrderStatus } from "./order";

export interface CustomerBreakdown {
  total: number;
  active: number;
  inactive: number;
}

export interface DeltaIndicators {
  totalCustomers: number | null;
  totalSales: number | null;
  totalOrders: number | null;
  totalNormalOrder: number | null;
  totalSubscriptionOrder: number | null;
  aovNormal: number | null;
  aovSubscription: number | null;
}

export interface SummaryCards {
  totalCustomers: number;
  customerBreakdown?: CustomerBreakdown;
  totalSales: number;
  totalNormalOrder: number;
  totalSubscriptionOrder: number;
  aovNormal: number;
  aovSubscription: number;
  deltas: DeltaIndicators;
}

export interface Delivery {
  id: number;
  name: string;
  mobile: string;
  orderTotal: number;
  deliveryDate: string;
  status: OrderStatus;
  type:string;
  address:string;
  orderDate:string;
}

export interface VacationHistory {
  id: number;
  name: string;
  mobile: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: string;
  vacationDates:string;
  isEnd:number;
}

export interface FarmVisit {
  id: number;
  supplier: string;
  customer: string;
  farmName: string;
  visitDatetime: string;
  visitPurpose: string;
  comments: string | null;
  rating: string | null;
  status: string;
}

export interface MilkTestRequest {
  id: number;
  scheduledDate: string;
  name: string;
  mobile: string;
  requestDetails: string;
  requestStatus: string;
}