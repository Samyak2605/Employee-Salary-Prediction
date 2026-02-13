// types.ts

export type SupplierCategory = "Dairy" | "Vegetable" | "Brand";
export type ViewMode = "location-supplier" | "supplier-rider";

/** ========================
 *  DELIVERY LOCATIONS
 *  ======================== */
export interface DeliveryLocation {
  id: string;
  name: string; // aptName in API
  address: string; // can combine city + pincode for display
  city: string;
  pincode: string;
  verified: boolean; // status === "confirmed"
  assignedSuppliers: string[]; // supplier IDs (populated locally)
  supplierCount?: number; // from confirmed API (optional)
}

/** ========================
 *  SUPPLIERS
 *  ======================== */
export interface Supplier {
  id: string;
  name: string; // supplierName
  category: SupplierCategory; // maps from "type" in API
  verified: boolean; // always true for now, can extend later
  address: string; // can combine city + pincode
  city: string;
  pincode: string;
  assignedRiders?: string[]; // rider IDs (populated locally)
  ridersCount?: number; // rider count from API (for display)
}

/** ========================
 *  RIDERS
 *  ======================== */
export interface Rider {
  id: string;
  name: string; // riderName
  verified: boolean; // always true for now
  phone: string;
  vehicleType: "Bike" | "Scooter" | "Bicycle"; // placeholder, since API doesn't specify
  city: string;
  pincode: string;
}
