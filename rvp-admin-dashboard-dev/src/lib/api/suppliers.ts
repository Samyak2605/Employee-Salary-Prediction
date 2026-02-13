import {
  EditFarmForm,
  Supplier,
  SupplierAttribute,
  SupplierDetail,
  SuppliersResponse,
  SupplierOrdersResponse,
} from "@/types/suppliers";

export async function fetchSuppliers(
  page: number = 1,
  limit: number = 20,
  search?: string,
  status?: "all" | "active" | "inactive",
  sortBy?: "id" | "name" | "createdAt",
  sort?: "asc" | "desc",
): Promise<SuppliersResponse> {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", limit.toString());
  
  if (search) {
    params.set("search", search);
  }
  if (status && status !== "all") {
    params.set("status", status);
  }
  if (sortBy) {
    params.set("sortKey", sortBy);
  }
  if (sort) {
    params.set("sortDir", sort);
  }
  
  const response = await fetch(`/api/suppliers?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch suppliers");
  }
  return response.json();
}

export async function fetchSupplierById(id: number): Promise<Supplier> {
  const response = await fetch(`/api/suppliers/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier");
  }
  const data = await response.json();
  return data.data;
}

export async function fetchSupplierDetail(id: number): Promise<SupplierDetail> {
  const response = await fetch(`/api/suppliers/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier detail");
  }
  const data = await response.json();
  return data.data;
}

export async function fetchSupplierAttributes(
  id: number,
): Promise<SupplierAttribute[]> {
  const response = await fetch(`/api/suppliers/${id}/attributes`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier attributes");
  }
  const data = await response.json();
  return data.data;
}

export async function fetchSupplierFarms(id: number): Promise<EditFarmForm[]> {
  const response = await fetch(`/api/suppliers/${id}/farms`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier farms");
  }
  const data = await response.json();
  return data.data;
}

export async function fetchSupplierProducts(
  supplierId: number,
  page: number = 1,
  limit: number = 20,
) {
  const params = new URLSearchParams();
  params.set("supplier_id", supplierId.toString());
  params.set("page", page.toString());
  params.set("limit", limit.toString());
  
  const response = await fetch(`/api/products?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier products");
  }
  return response.json();
}

export async function fetchSupplierOrders(
  supplierId: number,
  from: string,
  to: string,
  page: number = 1,
  limit: number = 20,
): Promise<{ data: SupplierOrdersResponse; success: boolean }> {
  const params = new URLSearchParams();
  params.append("from", from);
  params.append("to", to);
  params.append("page", String(page));
  params.append("limit", String(limit));

  const response = await fetch(`/api/suppliers/${supplierId}/orders?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch supplier orders");
  }
  return response.json();
}
