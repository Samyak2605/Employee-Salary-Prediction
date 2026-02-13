"use client";

import Image from "next/image";
import { Banner } from "@/types/banner";
import { Switch } from "@/components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";

type Props = {
  banner: Banner;
  onStatusToggle?: (id: number, newStatus: "ACTIVE" | "INACTIVE") => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function BannerRow({
  banner,
  onStatusToggle,
  onEdit,
  onDelete,
}: Props) {
  const statusLabel = banner.status;
  const imageSrc = banner.img || "/images/fallback-banner.png";

  return (
    <tr
      className="border-b border-gray-200 text-center hover:bg-gray-50
        dark:border-gray-700 dark:hover:bg-gray-800"
    >
      <td className="px-3 py-4 whitespace-nowrap">{banner.id}</td>
      <td className="px-3 py-3 whitespace-nowrap">
        <div
          className="flex h-14 max-w-full items-center justify-center
            overflow-hidden rounded-lg border border-gray-300
            dark:border-gray-600"
        >
          <Image
            src={imageSrc}
            alt="Banner Image"
            width={144}
            height={56}
            className="h-full w-full max-w-full object-cover"
          />
        </div>
      </td>

      <td className="px-3 py-3 whitespace-nowrap">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold
            whitespace-nowrap ${
              statusLabel === "ACTIVE"
                ? `border border-green-400 bg-green-100 text-green-700
                  dark:border-green-600 dark:bg-green-900 dark:text-green-300`
                : `border border-red-400 bg-red-100 text-red-700
                  dark:border-red-600 dark:bg-red-900 dark:text-red-300`
            }`}
        >
          {statusLabel}
        </span>
      </td>

      <td className="px-3 py-3 whitespace-nowrap">{banner.type}</td>

      <td
        className="mt-3 flex items-center justify-center gap-2 px-3 py-3
          whitespace-nowrap"
      >
        <Switch
          checked={banner.status === "ACTIVE"}
          onCheckedChange={(checked) =>
            onStatusToggle?.(banner.id, checked ? "ACTIVE" : "INACTIVE")
          }
          className={`${
            statusLabel === "ACTIVE" ? "bg-green-600" : "bg-gray-500"
          }`}
        />
        <button
          onClick={onEdit}
          className="rounded-full p-2 text-blue-600 hover:bg-blue-100"
        >
          <Pencil className="h-4 w-4" />
        </button>

        <button
          onClick={onDelete}
          className="rounded-full p-2 text-red-600 hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}
