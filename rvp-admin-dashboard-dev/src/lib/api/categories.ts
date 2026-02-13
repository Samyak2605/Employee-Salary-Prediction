import { ChildCategory, SubCategory, SuperCategory } from "@/types/categories";

export async function fetchSuperCategories(): Promise<SuperCategory[]> {
  const response = await fetch("/api/products/categories/super");
  if (!response.ok) {
    throw new Error("Failed to fetch super categories");
  }
  const result = await response.json();
  return result.data;
}

export async function fetchSubCategories(): Promise<SubCategory[]> {
  const response = await fetch("/api/products/categories/sub");
  if (!response.ok) {
    throw new Error("Failed to fetch sub categories");
  }
  const result = await response.json();
  return result.data;
}

export async function fetchChildCategories(): Promise<ChildCategory[]> {
  const response = await fetch("/api/products/categories/child");
  if (!response.ok) {
    throw new Error("Failed to fetch child categories");
  }
  const result = await response.json();
  return result.data;
}