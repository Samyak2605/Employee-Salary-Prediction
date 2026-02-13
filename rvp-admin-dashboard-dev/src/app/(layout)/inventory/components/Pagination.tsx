"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  page: number;
  totalPages: number;
  rowsPerPage: number;
};

export default function Pagination({ page, totalPages, rowsPerPage }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleRowsPerPageChange = (limit: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("limit", limit.toString());
    params.set("page", "1"); // Reset to first page when changing rows per page
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div
      className="mt-6 flex flex-col items-center justify-between gap-3
        md:flex-row"
    >
      {/* Left Side: Page Info + Row Selector */}
      <div className="flex items-center gap-3">
        <p className="text-muted-foreground text-sm">
          Page <span className="text-foreground font-semibold">{page}</span> of{" "}
          {totalPages}
        </p>

        {/* Rows per page selector */}
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-sm">Rows:</span>
          <Select
            value={rowsPerPage.toString()}
            onValueChange={(value) => handleRowsPerPageChange(Number(value))}
          >
            <SelectTrigger className="h-8 w-20 text-sm">
              <SelectValue placeholder={rowsPerPage.toString()} />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 30, 50, 100].map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Right Side: Page Navigation */}
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={1}
          max={totalPages}
          value={page}
          className="h-8 w-16 text-center text-sm"
          onChange={(e) => {
            const newPage = Number(e.target.value) || 1;
            if (newPage >= 1 && newPage <= totalPages) {
              handlePageChange(newPage);
            }
          }}
        />

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-3 text-xs"
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
        >
          Prev
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-3 text-xs"
          onClick={() => handlePageChange(page + 1)}
          disabled={page === totalPages || totalPages === 0}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

