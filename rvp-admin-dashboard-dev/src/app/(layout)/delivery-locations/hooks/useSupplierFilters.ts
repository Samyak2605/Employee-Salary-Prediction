import { useMemo, useEffect, useRef } from "react"
import { Supplier, DeliveryLocation, SupplierCategory } from "../components/types"
import { filterSuppliers } from "../utils/supplierHelpers"

export const useSupplierFilters = (
  suppliers: Supplier[],
  locations: DeliveryLocation[],
  selectedLocation: string | null,
  assignedSearch: string,
  availableSearch: string,
  assignedCategory: SupplierCategory | "all",
  availableCategory: SupplierCategory | "all",
  onFirstAssignedSupplierFound?: (supplierId: string) => void // Callback to auto-select first supplier
) => {

  // Filter assigned suppliers for selected location
  const assignedSuppliers = useMemo(() => {
    if (!selectedLocation) return []
    const selectedLoc = locations.find((loc) => loc.id === selectedLocation)
    if (!selectedLoc) return []

    const assignedIds = selectedLoc.assignedSuppliers || []
    const assigned = suppliers.filter((supplier) => assignedIds.includes(supplier.id))
    return filterSuppliers(assigned, assignedSearch, assignedCategory)
  }, [suppliers, locations, selectedLocation, assignedSearch, assignedCategory])

  // Filter available suppliers (not assigned to current location)
  const availableSuppliers = useMemo(() => {
    if (!selectedLocation) return []
    const selectedLoc = locations.find((loc) => loc.id === selectedLocation)
    if (!selectedLoc) return []

    const assignedIds = selectedLoc.assignedSuppliers || []
    const available = suppliers.filter((supplier) => !assignedIds.includes(supplier.id))
    return filterSuppliers(available, availableSearch, availableCategory)
  }, [suppliers, locations, selectedLocation, availableSearch, availableCategory])

  // Prevent infinite loops by remembering the last triggered supplier ID
  const lastTriggeredSupplierId = useRef<string | null>(null)

  // Auto-select the first assigned supplier when location changes
  useEffect(() => {
    if (
      selectedLocation &&
      assignedSuppliers.length > 0 &&
      onFirstAssignedSupplierFound
    ) {
      const firstSupplierId = assignedSuppliers[0].id
      if (lastTriggeredSupplierId.current !== firstSupplierId) {
        lastTriggeredSupplierId.current = firstSupplierId
        onFirstAssignedSupplierFound(firstSupplierId)
      }
    }
  }, [selectedLocation, assignedSuppliers, onFirstAssignedSupplierFound])

  return { assignedSuppliers, availableSuppliers }
}
