export interface Customer {
  id: string;
  name: string;
  customerId: string;
  societyName: string;
  city: string;
  mobileNumber: string;
}

export interface DeliveryQuantity {
  customerId: string;
  date: string; // ISO date string
  quantity: number | null;
}

export interface EditHistory {
  id: string;
  customerId: string;
  date: string;
  oldQuantity: number | null;
  newQuantity: number | null;
  comment: string;
  editedBy: {
    userId: string;
    role: string;
    name: string;
  };
  editedAt: string; // ISO timestamp
}

export interface DeliveryData {
  customers: Customer[];
  deliveries: DeliveryQuantity[];
  editHistory: EditHistory[];
}

export type UserRole = "Admin" | "Ops Manager" | "Viewer" | "Staff";

export interface Filters {
  city: string;
  society: string;
  customerSearch: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  showOnlyScheduled: boolean;
}


