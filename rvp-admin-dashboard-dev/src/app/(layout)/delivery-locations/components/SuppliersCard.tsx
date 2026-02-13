"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Package, Building2, CheckCircle, XCircle } from "lucide-react"
import { Supplier, SupplierCategory } from "./types"
import { cn } from "@/lib/utils"
import Loading from "@/components/loading"

interface SuppliersCardProps {
  filteredSuppliers: Supplier[]
  selectedSupplier: string | null
  selectedSuppliers: string[]
  handleSupplierSelect: (id: string) => void
  handleSupplierToggle: (id: string) => void
  handleSelectAllSuppliers: () => void
  handleDeselectAllSuppliers: () => void
  supplierSearch: string
  setSupplierSearch: (val: string) => void
  handleToggleVerification: (ids: string[], toVerified: boolean) => void
  selectedVerified: string[]
  selectedUnverified: string[]
  openModal: (action: "verify" | "unverify", payload: string[]) => void
  supplierCategory: SupplierCategory | "all"
  setSupplierCategory: (val: SupplierCategory | "all") => void
  isLoading?: boolean
}

export default function SuppliersCard({
  filteredSuppliers,
  selectedSupplier,
  selectedSuppliers,
  handleSupplierSelect,
  handleSupplierToggle,
  handleSelectAllSuppliers,
  handleDeselectAllSuppliers,
  supplierSearch,
  setSupplierSearch,
  openModal,
  supplierCategory,
  setSupplierCategory,
  isLoading = false,
}: SuppliersCardProps) {
  const selectedVerified = selectedSuppliers.filter((id) =>
    filteredSuppliers.find((sup) => sup.id === id && sup.verified)
  )

  const selectedUnverified = selectedSuppliers.filter((id) =>
    filteredSuppliers.find((sup) => sup.id === id && !sup.verified)
  )

  return (
    <Card>
<CardHeader className="pb-2 space-y-2 w-full">

  {/* ---------------- Row 1: Title + Category Filter ---------------- */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 w-full">

    {/* Title */}
    <CardTitle
      className="
        flex items-center gap-1
        text-[10px] sm:text-[11px] md:text-sm
        font-semibold whitespace-nowrap
      "
    >
      <Package className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      Suppliers
    </CardTitle>

    {/* Category Filter */}
    <Select value={supplierCategory} onValueChange={setSupplierCategory}>
      <SelectTrigger
        className="
          w-full sm:w-20 md:w-24
          text-[9px] sm:text-[10px] md:text-xs
          h-9 sm:h-9 md:h-9
        "
      >
        <SelectValue placeholder="Filter" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="all">All</SelectItem>
        <SelectItem value="Dairy">Dairy</SelectItem>
        <SelectItem value="Vegetable">Vegetable</SelectItem>
        <SelectItem value="Brand">Brand</SelectItem>
      </SelectContent>
    </Select>
  </div>

  {/* ---------------- Row 2: Search Input ---------------- */}
  <Input
    placeholder="Search suppliers..."
    value={supplierSearch}
    onChange={(e) => setSupplierSearch(e.target.value)}
    className="
      w-full
      text-[9px] sm:text-[10px] md:text-xs
      h-9 sm:h-9 md:h-9
    "
  />

  {/* ---------------- Row 3: Action Buttons ---------------- */}
  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full">

    {/* Select All */}
    <Button
      variant="ghost"
      size="sm"
      className="
        px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
        sm:px-2 md:px-3 lg:px-3
        sm:py-1 md:py-1.5 lg:py-2
        whitespace-nowrap border border-black
      "
      onClick={handleSelectAllSuppliers}
      disabled={selectedSuppliers.length === filteredSuppliers.length || isLoading}
    >
      Select All
    </Button>

    {/* Clear */}
    <Button
      variant="ghost"
      size="sm"
      className="
        px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
        sm:px-2 md:px-3 lg:px-3
        sm:py-1 md:py-1.5 lg:py-2
        whitespace-nowrap border border-red-800 text-red-800
      "
      onClick={handleDeselectAllSuppliers}
      disabled={selectedSuppliers.length === 0 || isLoading}
    >
      Clear
    </Button>

    {/* Mark as Unverified */}
    {selectedVerified.length > 0 && (
      <Button
        variant="outline"
        size="sm"
        className="
          px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
          sm:px-2 md:px-3 lg:px-3
          sm:py-1 md:py-1.5 lg:py-2
          whitespace-nowrap bg-red-200 border border-red-600 text-black hover:bg-red-400
        "
        onClick={() => openModal("unverify", selectedVerified)}
        disabled={isLoading}
      >
        Mark as Unverified
      </Button>
    )}

    {/* Mark as Verified */}
    {selectedUnverified.length > 0 && (
      <Button
        variant="default"
        size="sm"
        className="
          px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
          sm:px-2 md:px-3 lg:px-3
          sm:py-1 md:py-1.5 lg:py-2
          whitespace-nowrap bg-green-200 border border-green-600 text-black hover:bg-green-400
        "
        onClick={() => openModal("verify", selectedUnverified)}
        disabled={isLoading}
      >
        Mark as Verified
      </Button>
    )}
  </div>
</CardHeader>


      <CardContent className="space-y-2 max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loading/>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            No suppliers found
          </div>
        ) : (
          filteredSuppliers.map((supplier) => (
            <div
              key={supplier.id}
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50",
                selectedSupplier === supplier.id && "bg-primary/10 border-primary",
                selectedSuppliers.includes(supplier.id) && "ring-2 ring-primary/20"
              )}
              onClick={() => handleSupplierSelect(supplier.id)}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={selectedSuppliers.includes(supplier.id)}
                  onCheckedChange={() => handleSupplierToggle(supplier.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm truncate">{supplier.name}</h4>
                    {supplier.verified ? (
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{supplier.address}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Building2 className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{supplier.city}</span>
                    <Badge variant="outline" className="text-xs">
                      {supplier.category}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {supplier.ridersCount ?? supplier.assignedRiders?.length ?? 0} riders
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}