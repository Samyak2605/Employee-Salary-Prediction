export interface CouponForm {
  img?: File | null;
  title: string;
  code: string;
  description: string;
  status: "0" | "1";
  startDate: string;
  endDate: string;
  amountType: "fixed" | "percent";
  amount: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  limitPerCustomer: string;
}

export interface ApiCoupon {
  id: number;
  image: string;
  status: number;
  description: string;
  value: string;
  code: string;
  title: string;
  minAmount: number;
  type: "fixed" | "percent"; // FIXED according to backend
  maxDiscount: string | null;
  startDate: string | null;
  endDate: string | null;
  limitPerUser: number | null;
  catId: number | null;
}

export interface Filters {
  status: "ALL" | "0" | "1";
  amountType: "ALL" | "fixed" | "percent";
}

export interface Coupon {
  id: number;
  title: string;
  code: string;
  description: string;
  image: string | null;
  status: 0 | 1;

  type: string; // "FIXED" | "PERCENT"
  amount: number; // from value
  minOrderAmount: number; // from minAmount
  maxDiscountAmount: number; // from maxDiscount
  limitPerCustomer: number; // from limitPerUser

  startDate: string;
  endDate: string;
  amountType: "percent" | "flat"; // for filters
  usageCount: number;
}
