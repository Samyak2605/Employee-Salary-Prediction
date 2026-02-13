"use client";

import {
  addChildCategory,
  addSubCategory,
  addSuperCategory,
  editChildCategory,
  editSubCategory,
  editSuperCategory,
} from "@/actions/categories";
import Loading from "@/components/loading";
import {
  CategoryFormOutput,
  EditCategoryFormOutput,
  EditCategoryFormType,
} from "@/form-schemas/categories";
import { Category, CategoryLevel } from "@/types/categories";
import { useState } from "react";
import { toast } from "sonner";
import { useFetchCategories } from "../control";
import AddCategoryModal from "./add-category-modal";
import { ChildCategoryPanel } from "./child-category-panel";
import { EditCategoryModal } from "./edit-category-modal";
import { SubCategoryPanel } from "./sub-category-panel";
import { SuperCategoryPanel } from "./super-category-panel";

export function CategoryManager() {
  const {
    superCategories,
    subCategories,
    childCategories,
    loading,
    error,
    refetch,
  } = useFetchCategories();

  const [selectedSuperCategory, setSelectedSuperCategory] = useState<
    number | null
  >(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<number | null>(
    null,
  );
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [level, setLevel] = useState<CategoryLevel | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Loading />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error.message}</p>
        </div>
      </div>
    );
  }

  const filteredSubCategories = selectedSuperCategory
    ? subCategories.filter(
        (sub) => sub.superCategoryId === selectedSuperCategory,
      )
    : [];

  const filteredChildCategories = selectedSubCategory
    ? childCategories.filter(
        (child) => child.subCategoryId === selectedSubCategory,
      )
    : [];

  const handleAddCategory = (level: "super" | "sub" | "child") => {
    setLevel(level);
    setIsAddingCategory(true);
  };

  const handleSaveNewCategory = async (newCategory: CategoryFormOutput) => {
    let result;

    try {
      if (level === "super") {
        result = await addSuperCategory(newCategory);
      } else if (level === "sub") {
        result = await addSubCategory(
          newCategory,
          Number(selectedSuperCategory),
        );
      } else if (level === "child") {
        result = await addChildCategory(
          newCategory,
          Number(selectedSubCategory),
        );
      }

      // show message and refetch
      if (result?.success) {
        toast.success(result?.message);
        refetch();
      } else {
        toast.error(result?.message);
      }
    } catch (err) {
      console.error(`Failed to add ${level} category: `, err);
      toast.error(`Failed to add ${level} category`);
    } finally {
      setIsAddingCategory(false);
      setLevel(null);
    }
  };

  const handleEditCategory = (
    category: Category,
    level: "super" | "sub" | "child",
  ) => {
    setLevel(level);
    setIsEditingCategory(true);
    setEditingCategory(category);
  };

  const handleSaveEditingCategory = async (
    formData: EditCategoryFormOutput,
  ) => {
    let result;

    try {
      if (level === "super") {
        result = await editSuperCategory(formData, Number(editingCategory?.id));
      } else if (level === "sub") {
        result = await editSubCategory(formData, Number(editingCategory?.id));
      } else {
        result = await editChildCategory(formData, Number(editingCategory?.id));
      }

      // show message and refetch
      if (result.success) {
        toast.success(result?.message);
        refetch();
      } else {
        toast.error(result?.message);
      }
    } catch (err) {
      console.error(`Failed to edit ${level} category: `, err);
      toast.error(`Failed to edit ${level} category`);
    } finally {
      setIsEditingCategory(false);
      setEditingCategory(null);
      setLevel(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="flex w-full flex-col overflow-hidden">
          <SuperCategoryPanel
            categories={superCategories}
            selectedId={selectedSuperCategory}
            onSelect={(id) => {
              setSelectedSuperCategory(id);
              setSelectedSubCategory(null);
            }}
            onEdit={handleEditCategory}
            onAdd={() => handleAddCategory("super")}
            refetch={refetch}
          />
        </div>

        <div className="flex w-full flex-col overflow-hidden">
          {selectedSuperCategory ? (
            <SubCategoryPanel
              categories={filteredSubCategories}
              selectedId={selectedSubCategory}
              onSelect={setSelectedSubCategory}
              onEdit={handleEditCategory}
              onAdd={() => handleAddCategory("sub")}
              refetch={refetch}
            />
          ) : (
            <div
              className="text-muted-foreground flex h-full items-center
                justify-center text-sm"
            >
              Select a super category
            </div>
          )}
        </div>

        <div className="flex w-full flex-col overflow-hidden">
          {selectedSubCategory ? (
            <ChildCategoryPanel
              categories={filteredChildCategories}
              onEdit={handleEditCategory}
              onAdd={() => handleAddCategory("child")}
              refetch={refetch}
            />
          ) : (
            <div
              className="text-muted-foreground flex h-full items-center
                justify-center text-sm"
            >
              Select a sub category
            </div>
          )}
        </div>
      </div>

      {isAddingCategory && level && (
        <AddCategoryModal
          open={isAddingCategory}
          onOpenChange={setIsAddingCategory}
          level={level}
          onSave={handleSaveNewCategory}
        />
      )}

      {isEditingCategory && editingCategory && (
        <EditCategoryModal
          open={isEditingCategory}
          onOpenChange={setIsEditingCategory}
          level={level as string}
          category={
            {
              ...editingCategory,
              status: editingCategory.status.toString() as Status,
            } as EditCategoryFormType
          }
          onEdit={handleSaveEditingCategory}
        />
      )}
    </div>
  );
}
