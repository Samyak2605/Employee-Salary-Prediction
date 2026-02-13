import { useMemo } from "react"
import { Rider, Supplier } from "../components/types"

const riderMatchesSearch = (rider: Rider, search: string): boolean => {
  if (!search) return true
  const s = search.toLowerCase()
  return (
    (rider.name?.toLowerCase().includes(s) ?? false) ||
    (rider.phone?.includes(s) ?? false) ||
    (rider.city?.toLowerCase().includes(s) ?? false) ||
    (rider.pincode?.toString().toLowerCase().includes(s) ?? false)
  )
}

export const useRiderFilters = (
  riders: Rider[],
  suppliers: Supplier[],
  selectedSupplier: string | null,
  assignedSearch: string,
  availableSearch: string,
  assignedVehicleFilter: string,
  availableVehicleFilter: string
) => {
  const assignedRiders = useMemo(() => {
    if (!selectedSupplier) return []
    const assignedIds = suppliers.find((s) => s.id === selectedSupplier)?.assignedRiders || []
    return riders.filter(
      (rider) =>
        assignedIds.includes(rider.id) &&
        riderMatchesSearch(rider, assignedSearch) &&
        (assignedVehicleFilter === "all" || rider.vehicleType === assignedVehicleFilter)
    )
  }, [riders, suppliers, selectedSupplier, assignedSearch, assignedVehicleFilter])

  const availableRiders = useMemo(() => {
    if (!selectedSupplier) return []
    const assignedIds = suppliers.find((s) => s.id === selectedSupplier)?.assignedRiders || []
    return riders.filter(
      (rider) =>
        !assignedIds.includes(rider.id) &&
        riderMatchesSearch(rider, availableSearch) &&
        (availableVehicleFilter === "all" || rider.vehicleType === availableVehicleFilter)
    )
  }, [riders, suppliers, selectedSupplier, availableSearch, availableVehicleFilter])

  return { assignedRiders, availableRiders }
}