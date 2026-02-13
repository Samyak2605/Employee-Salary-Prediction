"use client";

import { InventoryItem, InventoryVariant } from "@/types/inventory";
import { resolveImageURL } from "@/lib/utils";
import Image from "next/image";

function StockBadge({ stock }: { stock: number }) {
  const getStockStyle = (quantity: number) => {
    if (quantity <= 0) {
      return "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300";
    } else if (quantity < 10) {
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300";
    }
    return "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300";
  };

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[32px] rounded px-1.5 py-0.5 text-xs font-bold ${getStockStyle(stock)}`}
    >
      {stock}
    </span>
  );
}

function VariantChip({ variant }: { variant: InventoryVariant }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1 dark:border-gray-700 dark:bg-gray-800">
      <span className="text-xs font-medium ">
        {variant.variantName}
      </span>
      <StockBadge stock={variant.stock} />
    </div>
  );
}

function TotalStockBadge({ total }: { total: number }) {
  const getStyle = (quantity: number) => {
    if (quantity <= 0) {
      return "bg-white border border-red-500 text-red-500";
    } else if (quantity < 20) {
      return "bg-white border border-amber-500 text-amber-500";
    }
    return "bg-white border border-green-500 text-green-500";
  };

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[48px] rounded-full px-3 py-1.5 text-sm font-bold ${getStyle(total)}`}
    >
      {total}
    </span>
  );
}

export default function InventoryRow({ item }: { item: InventoryItem }) {
  const totalStock = item.variants.reduce((sum, v) => sum + v.stock, 0);

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-800  dark:hover:bg-gray-800/50 transition-colors">
      {/* ID */}
      <td className="px-4 py-4 text-center">
        <span className="font-medium ">
          {item.id}
        </span>
      </td>

      {/* Product Image */}
      <td className="px-4 py-4">
        <div className="flex justify-center">
          <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-gray-200  dark:border-gray-700 ">
            <Image
              src={resolveImageURL(item.productImage)}
              alt={item.productName}
              fill
              className="object-contain p-1"
              sizes="40px"
            />
          </div>
        </div>
      </td>

      {/* Product Name */}
      <td className="px-4 py-4">
        <span
          className="font-medium  line-clamp-2"
          title={item.productName}
        >
          {item.productName}
        </span>
      </td>

      {/* Variants & Stock */}
      <td className="px-4 py-4">
        <div className="flex flex-wrap gap-1.5">
          {item.variants.map((variant, idx) => (
            <VariantChip key={idx} variant={variant} />
          ))}
        </div>
      </td>

      {/* Supplier */}
      <td className="px-4 py-4">
        <span
          className="line-clamp-1"
          title={item.supplier}
        >
          {item.supplier}
        </span>
      </td>

      {/* Total Stock */}
      <td className="px-4 py-4">
        <div className="flex justify-center">
          <TotalStockBadge total={totalStock} />
        </div>
      </td>
    </tr>
  );
}
