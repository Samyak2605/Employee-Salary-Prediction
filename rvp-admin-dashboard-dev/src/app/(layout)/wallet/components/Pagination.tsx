"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState, useEffect } from "react"

type Props = {
  page: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
  onPageChange?: (page: number) => void
  rowsPerPage: number
  onRowsPerPageChange?: (value: number) => void
}

export default function Pagination({
  page,
  totalPages,
  onPrev,
  onNext,
  onPageChange,
  rowsPerPage,
  onRowsPerPageChange,
}: Props) {
  const [inputPage, setInputPage] = useState(page.toString())

  // Keep input in sync when external page changes
  useEffect(() => {
    setInputPage(page.toString())
  }, [page])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(inputPage)
    if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
      onPageChange?.(num)
    } else {
      setInputPage(page.toString()) // reset invalid input
    }
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 mt-6">
      {/* Left Side: Page Info + Row Selector */}
      <div className="flex items-center gap-3">
        <p className="text-sm text-muted-foreground">
          Page <span className="font-semibold text-foreground">{page}</span> of {totalPages}
        </p>

        {/* 🟢 Rows per page selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows:</span>
          <Select
            value={rowsPerPage.toString()}
            onValueChange={(v) => onRowsPerPageChange?.(Number(v))}
          >
            <SelectTrigger className="w-20 h-8 text-sm">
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
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <Input
            type="number"
            value={inputPage}
            onChange={(e) => setInputPage(e.target.value)}
            className="w-16 h-8 text-center text-sm"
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
          disabled={page === 1}
        >
          Prev
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-3 text-xs"
          onClick={onNext}
          disabled={page === totalPages}
        >
          Next
        </Button>
      </form>
    </div>
  )
}

