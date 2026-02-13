export type Supplier = {
  id: number;
  name: string;
  status: 0 | 1;
  phone: string;
  image: string;
  moreImages: string[];
  createdAt: string;

  verificationStatus: "pending" | "verified" | "rejected";
  supplierType: "dairy" | "vegetable" | "brand";
  businessType: "local_farmer" | "local_business";

  description?: string;
  averageRating?: string;
  verificationComments?: string;
  otherDetails?: string;

  documentType?: string;
  documentProof?: string[]; 

  addressType?: string;
  address?: string;
  houseNumber?: string;
  floor?: string;
  building?: string;
  landmark?: string;
  regionId?: string;
  city?: string;
  pincode?: string;

  // SEO Fields
  slugUrl?: string;
  canonicalUrl?: string;
  focusKeywords?: string;
  metaDescription?: string;
  ogDescription?: string;
  ogTitle?: string;
  altName?: string;
  structureData?: string;
  ogImage?: string;
};

export interface SupplierFormData {
  name: string;
  description: string;
  images: File[];
  status: "0" | "1";
  rating?: string;
  verificationStatus: "pending" | "verified" | "rejected";
  verificationComments?: string;
  otherDetails?: string;
  supplierType: "dairy" | "vegetable" | "brand";
  businessType: "local_farmer" | "local_business";
  documentType?: string;
  documentProof?: File[];

  addressType?: string;
  address?: string;
  houseNumber?: string;
  floor?: string;
  building?: string;
  landmark?: string;
  regionId?: string;
  city?: string;
  pincode?: string;
}


export interface SuppliersResponse {
  data: {
    suppliers: Supplier[];
    pagination: {
      totalPages: number;
      currentPage: number;
      totalItems: number;
      hasMore: boolean;
    };
  };
  success: boolean;
}

export interface SupplierDetail {
  id: number;
  name: string;
  description: string;
  image: string;
  countryCode: string;
  phone: string;
  supplierType: "dairy" | "vegetable" | "brand";
  businessType: "local_farmer" | "local_business";
  contactPersonName: string | null;
  isFarmVisitSupported: number | null;
  isFarmVisitActive: number | null;
  farmVisitHours: string | null;
  yearsInBusiness: number | null;
  totalCattleCount: number | null;
  milkProductionCapacity: number | null;
  milkQualityCertification: string | null;
  cattleBreeds: string | null;
  numberOfFarms: number | null;
  isMorningDeliverySupported: number | null;
  morningDeliveryHours: string | null;
  isEveningDeliverySupported: number | null;
  eveningDeliveryHours: string | null;
  averageRating: number | null;
  verificationStatus: string | null;
  verificationComments: string | null;
  otherDetails: string | null;
  documentType: string | null;
  documentProof: string | null;
  status: number;
  createdAt: string;
  modifiedAt: string;
}

export interface SupplierAttribute {
  attributeId: number;
  attributeName: string;
  attributeValue: string;
}



export interface SupplierFarm {
  id: number;
  supplierId: number;
  farmName: string;
  totalCattleCount: number;
  milkProductionCapacity: number;
  cattleBreeds: string;
  farmVisitSupported: number; 
  farmVisitActive: number; 
  farmVisitHours: string;
  status: number; 
  createdAt: string;
  modifiedAt: string;
}

export interface FarmFormData {
  farmName: string;
  totalCattleCount: string;
  cattleBreeds: string[];
  milkProductionCapacity: string;
  supplierType: SupplierType;
  category: string;
  status: 1 | 0;
  farmVisitActive: 1 | 0;
  farmVisitSupported: 1 | 0;
  farmVisitStartHours?: string;
  farmVisitEndHours?: string;
  addressType: string;
  address: string;
  houseNumber?: string;
  floor?: string;
  building?: string;
  landmark?: string;
  regionId?: string;
  city: string;
  pincode: string;
  images?: File[];
}

export interface AttributeFormData {
  aadharVerified: string;
  cowQuantity: string;
  buffaloQuantity: string;
  chickenQuantity: string;
  roosterQuantity: string;
  goatQuantity: string;
}

export interface EditFarmForm extends FarmFormData {
  id: number;
  farmVisitHours: string;
}

export type SupplierType = "dairy" | "vegetable" | "brand";
export type SupplierSortOptions = "id" | "name" | "createdAt";

// Data access parameter types
export interface GetAllSuppliersParams {
  limit?: number;
  page?: number;
  search?: string;
  status?: 0 | 1 | null;
  sortBy?: "id" | "name" | "createdAt";
  sort?: "asc" | "desc";
}

export interface GetSupplierOrdersParams {
  supplierId: number;
  page: number;
  limit: number;
  from: Date;
  to: Date;
}

// Supplier Orders Response types
export interface SupplierOrder {
  orderId: number;
  orderDate: Date;
  subTotal: number;
  total: number;
  status: string;
  discount: number;
}

export interface SupplierOrderSummary {
  subTotal: number;
  discount: number;
  total: number;
}

export interface SupplierOrdersResponse {
  orders: SupplierOrder[];
  summary: {
    all: SupplierOrderSummary;
    cancelled: SupplierOrderSummary;
    pending: SupplierOrderSummary;
    processing: SupplierOrderSummary;
    completed: SupplierOrderSummary;
    failed: SupplierOrderSummary;
    shipped: SupplierOrderSummary;
    [key: string]: SupplierOrderSummary;
  };
  pagination: {
    totalPages: number;
    currentPage: number;
    totalItems: number;
    hasMore: boolean;
  };
}
