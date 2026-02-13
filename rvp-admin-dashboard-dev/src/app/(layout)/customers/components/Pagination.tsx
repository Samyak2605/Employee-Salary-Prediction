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
import { useState, useEffect } from "react";

type Props = {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  onPageChange?: (page: number) => void;
  rowsPerPage: number;
  onRowsPerPageChange?: (value: number) => void;
};

export default function Pagination({
  page,
  totalPages,
  onPrev,
  onNext,
  onPageChange,
  rowsPerPage,
  onRowsPerPageChange,
}: Props) {
  const [inputPage, setInputPage] = useState(page.toString());

  // Keep input in sync when external page changes
  useEffect(() => {
    setInputPage(page.toString());
  }, [page]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputPage(e.target.value);
  };

  const handleGoToPage = () => {
    const num = parseInt(inputPage, 10);

    console.log("Going to page:", num, "Current page:", page);

    if (Number.isNaN(num)) {
      setInputPage(page.toString());
      return;
    }

    if (num < 1) {
      setInputPage("1");
      if (page !== 1) {
        onPageChange?.(1);
      }
      return;
    }

    if (num > totalPages) {
      setInputPage(totalPages.toString());
      if (page !== totalPages) {
        onPageChange?.(totalPages);
      }
      return;
    }

    if (num !== page) {
      onPageChange?.(num);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleGoToPage();
    }
  };

  const handleBlur = () => {
    // Reset to current page if input is empty or invalid
    if (!inputPage.trim() || Number.isNaN(parseInt(inputPage, 10))) {
      setInputPage(page.toString());
    }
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

        {/*Rows per page selector */}
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-sm">Rows:</span>
          <Select
            value={rowsPerPage.toString()}
            onValueChange={(v) => onRowsPerPageChange?.(Number(v))}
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
        <div className="flex items-center gap-1">
          <Input
            type="number"
            value={inputPage}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className="h-8 w-16 text-center text-sm"
            min={1}
            max={totalPages}
          />
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-3 text-xs"
          onClick={onPrev}
          disabled={page <= 1}
        >
          Prev
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-3 text-xs"
          onClick={onNext}
          disabled={page >= totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
