"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { resolveImageURL } from "@/lib/utils";
import { Pencil } from "lucide-react";
import Image from "next/image";

export default function ProductRow({
  product,
  handleEditProduct,
  isSelected,
  onSelect,
}: {
  product: {
    id: number;
    img: string;
    title: string;
    subCategory: string;
    supplier: string;
    status: number;
    isOutOfStock?: boolean;
    hasActiveSale?: number;
    saleType?: string | null;
    saleVariantsCount?: number;
  };
  handleEditProduct: (id: number) => void;
  isSelected?: boolean;
  onSelect?: (checked: boolean) => void;
}) {
  const showCheckbox = onSelect !== undefined;
  
  return (
    <tr
      className={`border-b border-gray-200 hover:bg-gray-50 dark:border-gray-700
        dark:hover:bg-gray-800 ${isSelected ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
    >
      {showCheckbox && (
        <td className="w-12 px-3 py-4">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onSelect}
            aria-label={`Select product ${product.id}`}
          />
        </td>
      )}
      <td className="text-center py-4 whitespace-nowrap">{product.id}</td>

      <td className="px-3 whitespace-nowrap">
        <div
          className="relative flex h-12 w-12 items-center justify-center
            overflow-hidden rounded-md border bg-white dark:bg-gray-900"
        >
          <Image
            src={resolveImageURL(product.img)}
            alt={product.title}
            fill
            className="m-0 object-contain p-0"
            sizes="48px"
          />
        </div>
      </td>

      <td className="max-w-[200px] truncate px-3" title={product.title}>
        <span className="truncate">{product.title}</span>
      </td>

      <td className="px-3 whitespace-nowrap">{product.subCategory}</td>

      <td className="max-w-[150px] truncate px-3" title={product.supplier}>
        {product.supplier}
      </td>

      <td className="text- center whitespace-nowrap">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold
            whitespace-nowrap ${
              product.status === 0
                ? `border border-red-400 bg-red-100 text-red-700
                  dark:border-red-600 dark:bg-red-900 dark:text-red-300`
                : product.isOutOfStock && product.status === 1
                ? `border border-orange-400 bg-orange-100 text-orange-700
                  dark:border-orange-600 dark:bg-orange-900 dark:text-orange-300`
                : `border border-green-400 bg-green-100 text-green-700
                  dark:border-green-600 dark:bg-green-900 dark:text-green-300`
            }`}
        >
          {product.status === 0
            ? "Inactive"
            : product.isOutOfStock && product.status === 1
            ? "Out of stock"
            : "Active"}
        </span>
      </td>

      <td className="text-center px-3 py-4 whitespace-nowrap">
        {product.hasActiveSale === 1 && product.saleType && product.saleVariantsCount ? (
          <span
            className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap shadow-sm ${
              product.saleType === "PERCENT"
                ? "bg-linear-to-r from-purple-500 to-purple-600 text-white border border-purple-700 dark:from-purple-600 dark:to-purple-700 dark:border-purple-800"
                : "bg-linear-to-r from-pink-500 to-rose-500 text-white border border-pink-700 dark:from-pink-600 dark:to-rose-600 dark:border-pink-800"
            }`}
            title={
              product.saleType === "PERCENT"
                ? `${product.saleVariantsCount} variant${product.saleVariantsCount > 1 ? 's' : ''} on percentage discount sale`
                : `${product.saleVariantsCount} variant${product.saleVariantsCount > 1 ? 's' : ''} on fixed price sale`
            }
          >
            {product.saleType === "PERCENT" ? `⚡ ${product.saleVariantsCount} OFF` : `${product.saleVariantsCount} SALE`}
          </span>
        ) : (
          <span className="text-gray-400 dark:text-gray-600">—</span>
        )}
      </td>

      <td className="text-center whitespace-nowrap">
           <button
         onClick={() => handleEditProduct(product.id)}
          className="rounded-full p-2 text-blue-600 hover:bg-blue-100"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}
