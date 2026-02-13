"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Plus, CheckCircle, XCircle } from "lucide-react"
import { Supplier, SupplierCategory } from "./types"
import { cn } from "@/lib/utils"
import Loading from "@/components/loading"

interface AvailableSuppliersCardProps {
  availableSuppliers: Supplier[]
  selectedSuppliers: string[]
  selectedLocation: string | null
  handleSupplierToggle: (id: string) => void
  handleSelectAllSuppliers: (list: Supplier[]) => void
  handleDeselectAllSuppliers: () => void
  availableSearch: string
  setAvailableSearch: (val: string) => void
  availableCategory: SupplierCategory | "all"
  setAvailableCategory: (val: SupplierCategory | "all") => void
  openModal: (action: "add") => void
  isLoading?: boolean
}

export default function AvailableSuppliersCard({
  availableSuppliers,
  selectedSuppliers,
  selectedLocation,
  handleSupplierToggle,
  handleSelectAllSuppliers,
  handleDeselectAllSuppliers,
  availableSearch,
  setAvailableSearch,
  availableCategory,
  setAvailableCategory,
  openModal,
  isLoading = false,
}: AvailableSuppliersCardProps) {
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
      <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      Available Suppliers
    </CardTitle>

    {/* Category Filter */}
    <Select value={availableCategory} onValueChange={setAvailableCategory}>
      <SelectTrigger
        className="
          w-full sm:w-20 md:w-24
          text-[9px] sm:text-[10px] md:text-xs
          h-9 sm:h-9 md:h-9
        "
      >
        <SelectValue placeholder="Category" />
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
    placeholder="Search suppliers"
    value={availableSearch}
    onChange={(e) => setAvailableSearch(e.target.value)}
    className="
      w-full
      text-[9px] sm:text-[10px] md:text-xs
      h-9 sm:h-9 md:h-9
    "
  />

  {/* ---------------- Row 3: Action Buttons ---------------- */}
  {selectedLocation && (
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
        onClick={() => handleSelectAllSuppliers(availableSuppliers)}
        disabled={selectedSuppliers.length === availableSuppliers.length || isLoading}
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

      {/* Add */}
      <Button
        size="sm"
        onClick={() => openModal('add')}
        disabled={selectedSuppliers.length === 0 || isLoading}
        className="
          px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
          sm:px-2 md:px-3 lg:px-3
          sm:py-1 md:py-1.5 lg:py-2
          whitespace-nowrap gap-1
          bg-green-600 text-white
        "
      >
        <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        Add
      </Button>

    </div>
  )}

</CardHeader>



      <CardContent className="space-y-2 max-h-96 overflow-y-auto">
        {!selectedLocation ? (
          <div className="text-center py-8 text-muted-foreground">
            <Plus className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Select a delivery location to view available suppliers</p>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loading/>
          </div>
        ) : availableSuppliers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Plus className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No available suppliers for this location</p>
          </div>
        ) : (
          availableSuppliers.map((supplier) => (
            <div
              key={supplier.id}
              className={cn(
                "p-3 rounded-lg border transition-colors",
                selectedSuppliers.includes(supplier.id) && "bg-primary/10 border-primary",
              )}
            >
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedSuppliers.includes(supplier.id)}
                  onCheckedChange={() => handleSupplierToggle(supplier.id)}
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