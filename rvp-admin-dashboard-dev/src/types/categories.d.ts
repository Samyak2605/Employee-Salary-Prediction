import {
  getChildCategories,
  getSubCategories,
  getSuperCategories,
} from "@/data-access/categories";

export type SuperCategory = Awaited<
  ReturnType<typeof getSuperCategories>
>[number];
export type SubCategory = Awaited<ReturnType<typeof getSubCategories>>[number];
export type ChildCategory = Awaited<
  ReturnType<typeof getChildCategories>
>[number];
export type Category = SuperCategory | SubCategory | ChildCategory;

type CategoryLevel = "super" | "sub" | "child";
