"use client";

import { Button } from "@/components/ui/button";
import { cn, resolveImageURL } from "@/lib/utils";
import { Category } from "@/types/categories";
import { Edit2, Trash2 } from "lucide-react";
import Image from "next/image";

interface CategoryCardProps {
  category: Category;
  isSelected: boolean;
  onEdit: () => void;
  onDelete: () => void;
  isLarge?: boolean;
}

export function CategoryCard({
  category,
  isSelected,
  onEdit,
  onDelete,
  isLarge = false,
}: CategoryCardProps) {
  return (
    <div
      className={cn(
        `bg-card group flex w-full cursor-pointer items-center gap-3 rounded-xl
        border p-3 shadow-sm transition-all hover:shadow-md`,
        isSelected && "bg-primary/10 ring-primary/30 ring-2",
      )}
    >
      {/* LEFT: IMAGE */}
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl",
          isLarge ? "h-24 w-24" : "h-20 w-20",
          "xs:h-16 xs:w-16 sm:h-20 sm:w-20",
        )}
      >
        <Image
          src={
            category.img === null
              ? "/placeholder.svg"
              : resolveImageURL(category.img)
          }
          alt={category.title}
          fill
          className="rounded-xl object-cover"
        />
      </div>

      {/* RIGHT SIDE CONTENT */}
      <div className="flex min-w-0 flex-1 items-start justify-between">
        {/* TITLE + STATUS */}
        <div className="flex min-w-0 flex-col">
          <h3
            className={cn(
              "line-clamp-2 font-semibold wrap-break-word",
              isLarge ? "text-base" : "text-sm",
              "xs:text-[13px] sm:text-sm",
            )}
          >
            {category.title}
          </h3>

          <span className="xs:text-[11px] mt-1 text-xs font-semibold">
            ID: {category.id}
          </span>

          <span
            className={cn(
              "mt-2 w-fit rounded-full px-2 py-1 text-[10px] sm:text-[11px]",
              category.status === 1
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700",
            )}
          >
            {category.status === 1 ? "Active" : "Inactive"}
          </span>
        </div>

        {/* RIGHT SIDE ICON BUTTONS */}
        <div className="ml-3 flex flex-col items-end gap-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="h-7 w-7 p-0"
            >
              <Edit2 className="h-4 w-4" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
