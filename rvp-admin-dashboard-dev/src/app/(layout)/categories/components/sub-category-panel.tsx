"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubCategory } from "@/types/categories";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { deleteSubCategory } from "../../../../actions/categories";
import { CategoryCard } from "./category-card";
import { DeleteCategoryDialog } from "./delete-category-dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SubCategoryPanelProps {
  categories: SubCategory[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onEdit: (category: SubCategory, level: "super" | "sub" | "child") => void;
  onAdd: () => void;
  refetch?: () => void;
}

export function SubCategoryPanel({
  categories,
  selectedId,
  onSelect,
  onEdit,
  onAdd,
  refetch,
}: SubCategoryPanelProps) {
  const [titleFilter, setTitleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<SubCategory | null>(
    null,
  );

  const filteredCategories = categories.filter((cat) => {
    const matchesTitle = cat.title
      .toLowerCase()
      .includes(titleFilter.toLowerCase());
    const catStatus = cat.status === 1 ? "active" : "inactive";
    const matchesStatus = statusFilter === "all" || statusFilter === catStatus;
    return matchesTitle && matchesStatus;
  });

  return (
    <>
      <Card
        className="flex h-[650px] w-full flex-col overflow-hidden rounded-lg
          border shadow-sm"
      >
        <CardHeader className="space-y-3 border-b px-3 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold sm:text-lg">
              Sub Categories
            </CardTitle>

            <Button
              size="sm"
              variant="outline"
              onClick={onAdd}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              placeholder="Filter by title..."
              value={titleFilter}
              onChange={(e) => setTitleFilter(e.target.value)}
              className="h-10 flex-1 rounded-md text-sm md:h-9 lg:h-9"
            />

            <div className="w-full sm:w-40">
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as "all" | "active" | "inactive")
                }
              >
                <SelectTrigger className="h-10 rounded-md border px-3 text-sm">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <div
                key={category.id}
                onClick={() => onSelect(category.id)}
                className={`cursor-pointer rounded-lg border-2 transition-all ${
                  selectedId === category.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                  }`}
              >
                <CategoryCard
                  category={category}
                  isSelected={selectedId === category.id}
                  onEdit={() => onEdit(category, "sub")}
                  onDelete={() => {
                    setCategoryToDelete(category);
                    setDeleteOpen(true);
                  }}
                />
              </div>
            ))
          ) : (
            <div className="text-muted-foreground py-8 text-center">
              <Plus className="mx-auto mb-2 h-8 w-8 opacity-50" />
              <p className="text-sm">No categories found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* DELETE DIALOG */}
      <DeleteCategoryDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        title="Delete Sub Category"
        description="This will permanently delete the selected subcategory and all related child categories."
        onConfirm={async () => {
          if (!categoryToDelete) return;

          const res = await deleteSubCategory(categoryToDelete.id);

          if (res.success) {
            toast.success(res.message);

            onSelect(0);
            onSelect(0);

            if (refetch) refetch();
          } else {
            toast.error(res.message);
          }

          setDeleteOpen(false);
          setCategoryToDelete(null);
        }}
      />
    </>
  );
}
