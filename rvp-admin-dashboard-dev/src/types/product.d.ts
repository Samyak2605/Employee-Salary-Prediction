import z from "zod";
import {
  addProductSchema,
  productUnitsSchema,
  productVariantSchema,
} from "@/form-schemas/product";
import { getProducts, getSingleProduct } from "@/data-access/product";

type AddProductForm = z.input<typeof addProductSchema>;
type ProductUnit = z.infer<typeof productUnitsSchema>;
type ProductVariant = z.infer<typeof productVariantSchema>;

// Core Product Types
export type Product = {
  id: number;
  title: string;
  city: string;
  supplier: string;
  quantity: number;
  description: string;
  price?: number;
  discount: number;
  status: 0 | 1;
  img: string;
  superCategory?: string;
  subCategory?: string;
  childCategory?: string;
  cityId: string;
  unit: ProductUnit;
  minOrderQty: number;
  variants: ProductVariant[];
  tax: number;
  inventoryWithFarmlokal: number;
  inventoryWithRider: number;
  inventoryWithBrand: number;
  isExpressDelivery: boolean;
};

// API Response Product
export type ApiProduct = {
  id: number;
  title: string;
  img: string;
  price?: number;
  status: number;
  city?: string;
  supplier?: string;
  superCategory?: string | null;
  subCategory?: string | null;
  childCategory?: string | null;
  inventoryWithFarmlokal?: number;
  inventoryWithRider?: number;
  inventoryWithBrand?: number;
  isExpressDelivery?: boolean;
  rating?: {
    rate: number | null;
    count: number | null;
  };
};

// Filters for UI / API queries
export type Filters = {
  status: "0" | "1" | "";
};

// Params used when fetching products
export type FetchParams = {
  page?: number;
  limit?: number;
  status?: Status;
  search?: string;
  subCategory?: string;
};

export type ProductsFetchParams = {
  page?: number;
  limit?: number;
  status?: Status;
  search?: string;
  onSale?: boolean;
  subCatId?: number;
  superCatId?: number;
  childCatId?: number;
  sort: SortingOrder;
  sortBy: ProductSortOptions;
};

export type ProductSortOptions = "id" | "title" | "supplier";
export type AllProductsAPIRespone = Awaited<ReturnType<typeof getProducts>>;
export type AllProducts = AllProductsAPIRespone["products"];
export type ProductsPagination = AllProductsAPIRespone["pagination"];
export type SingleProduct = Awaited<ReturnType<typeof getSingleProduct>>;
