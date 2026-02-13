import { useState, useMemo, useEffect, useRef } from "react"
import { Supplier, Rider, SupplierCategory } from "../components/types"
import { toast } from "sonner"
import { updateRiderDeliveryLocation } from "@/actions/delivery-locations"

const supplierMatchesSearch = (supplier: Supplier, search: string): boolean => {
  const s = search.toLowerCase()
  return (
    supplier.name.toLowerCase().includes(s) ||
    supplier.address.toLowerCase().includes(s) ||
    supplier.city.toLowerCase().includes(s) ||
    (supplier.pincode?.toString().toLowerCase().includes(s) ?? false)
  )
}

// Helper function to compare arrays by their IDs
const arraysEqual = (a: any[], b: any[]): boolean => {
  if (a.length !== b.length) return false
  const aIds = a.map(item => item.id).sort().join(',')
  const bIds = b.map(item => item.id).sort().join(',')
  return aIds === bIds
}

// Helper function to compare suppliers (including assignedRiders)
const suppliersEqual = (a: Supplier[], b: Supplier[]): boolean => {
  if (a.length !== b.length) return false
  
  for (let i = 0; i < a.length; i++) {
    const supA = a[i]
    const supB = b.find(sup => sup.id === supA.id)
    if (!supB) return false
    
    // Compare assignedRiders arrays
    const aRiders = (supA.assignedRiders || []).sort().join(',')
    const bRiders = (supB.assignedRiders || []).sort().join(',')
    if (aRiders !== bRiders) return false
  }
  
  return true
}

export const useRiderManagement = (
  initialSuppliers: Supplier[],
  initialRiders: Rider[],
) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers)
  const [riders, setRiders] = useState<Rider[]>(initialRiders)
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null)
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([])
  const [selectedRiders, setSelectedRiders] = useState<string[]>([])

  // Use refs to track previous values
  const prevSuppliersRef = useRef<Supplier[]>(initialSuppliers)
  const prevRidersRef = useRef<Rider[]>(initialRiders)

  // Sync suppliers when initialSuppliers changes (only if content actually changed)
  useEffect(() => {
    if (!suppliersEqual(prevSuppliersRef.current, initialSuppliers)) {
      setSuppliers(initialSuppliers)
      prevSuppliersRef.current = initialSuppliers
    }
  }, [initialSuppliers])

  // Sync riders when initialRiders changes (only if content actually changed)
  useEffect(() => {
    if (!arraysEqual(prevRidersRef.current, initialRiders)) {
      setRiders(initialRiders)
      prevRidersRef.current = initialRiders
    }
  }, [initialRiders])

  const selectedVerified = useMemo(() => {
    return selectedSuppliers.filter((id) =>
      suppliers.find((sup) => sup.id === id && sup.verified)
    )
  }, [selectedSuppliers, suppliers])

  const selectedUnverified = useMemo(() => {
    return selectedSuppliers.filter((id) =>
      suppliers.find((sup) => sup.id === id && !sup.verified)
    )
  }, [selectedSuppliers, suppliers])

  const filteredSuppliers = (
    search: string,
    category: SupplierCategory | "all",
    showVerifiedOnly: boolean | null
  ) => {
    return suppliers.filter(
      (supplier) =>
        (showVerifiedOnly === null || supplier.verified === showVerifiedOnly) &&
        supplierMatchesSearch(supplier, search) &&
        (category === "all" || supplier.category === category)
    )
  }

  const handleToggleVerification = async (ids: string[], toVerified: boolean) => {
    // TODO: Implement API call to update supplier verification
    // For now, just update local state
    setSuppliers((prev) =>
      prev.map((sup) =>
        ids.includes(sup.id) ? { ...sup, verified: toVerified } : sup
      )
    )
    toast.success(`Supplier status updated to ${toVerified ? "verified" : "unverified"}`)
  }

  const handleAddRiders = async () => {
    if (!selectedSupplier || selectedRiders.length === 0) return false

    const supplier = suppliers.find((sup) => sup.id === selectedSupplier)
    if (!supplier?.verified) {
      toast.error("Cannot add riders: supplier is not verified.")
      return false
    }

    try {
      // Call API for each rider with better error handling
      const results = await Promise.allSettled(
        selectedRiders.map((riderId) =>
          updateRiderDeliveryLocation(Number(selectedSupplier), Number(riderId), "add")
        )
      )
      
      // Check results
      const failedResults = results.filter((result) => {
        if (result.status === "rejected") return true
        return result.value?.success === false
      })
      
      if (failedResults.length > 0) {
        console.error("Some riders failed to add:", failedResults)
        const errorMessages = failedResults
          .map((r) => r.status === "fulfilled" ? r.value?.message : "Network error")
          .filter(Boolean)
          .join(", ")
        toast.error(`Some riders failed to add. ${errorMessages || "Please try again."}`)
        return false
      }
      
      // Update local state optimistically
      setSuppliers((prev) =>
        prev.map((sup) =>
          sup.id === selectedSupplier
            ? {
                ...sup,
                assignedRiders: Array.from(
                  new Set([...(sup.assignedRiders || []), ...selectedRiders])
                ),
              }
            : sup
        )
      )
      
      setSelectedRiders([])
      toast.success(`Successfully added ${selectedRiders.length} rider(s)`)
      
      // Return true to indicate success, so parent can refetch
      return true
    } catch (error) {
      console.error("Error adding riders:", error)
      toast.error("Failed to add riders. Please try again.")
      return false
    }
  }

  const handleRemoveRiders = async () => {
    if (!selectedSupplier || selectedRiders.length === 0) return false

    try {
      // Call API for each rider with better error handling
      const results = await Promise.allSettled(
        selectedRiders.map((riderId) =>
          updateRiderDeliveryLocation(Number(selectedSupplier), Number(riderId), "remove")
        )
      )
      
      // Check results
      const failedResults = results.filter((result) => {
        if (result.status === "rejected") return true
        return result.value?.success === false
      })
      
      if (failedResults.length > 0) {
        console.error("Some riders failed to remove:", failedResults)
        const errorMessages = failedResults
          .map((r) => r.status === "fulfilled" ? r.value?.message : "Network error")
          .filter(Boolean)
          .join(", ")
        toast.error(`Some riders failed to remove. ${errorMessages || "Please try again."}`)
        return false
      }
      
      // Update local state optimistically
      setSuppliers((prev) =>
        prev.map((sup) =>
          sup.id === selectedSupplier
            ? {
                ...sup,
                assignedRiders: (sup.assignedRiders || []).filter(
                  (id) => !selectedRiders.includes(id)
                ),
              }
            : sup
        )
      )
      
      setSelectedRiders([])
      toast.success(`Successfully removed ${selectedRiders.length} rider(s)`)
      
      // Return true to indicate success, so parent can refetch
      return true
    } catch (error) {
      console.error("Error removing riders:", error)
      toast.error("Failed to remove riders. Please try again.")
      return false
    }
  }

  const handleSupplierSelect = (id: string) => {
    setSelectedSupplier(id)
    setSelectedRiders([])
  }

  const handleSupplierToggle = (id: string) => {
    setSelectedSuppliers((prev) =>
      prev.includes(id) ? prev.filter((supId) => supId !== id) : [...prev, id]
    )
  }

  const handleSelectAllSuppliers = (filteredList: Supplier[]) => {
    setSelectedSuppliers(filteredList.map((sup) => sup.id))
  }

  const handleDeselectAllSuppliers = () => {
    setSelectedSuppliers([])
  }

  const handleRiderToggle = (id: string) => {
    setSelectedRiders((prev) =>
      prev.includes(id) ? prev.filter((riderId) => riderId !== id) : [...prev, id]
    )
  }

  const handleSelectAllRiders = (list: Rider[]) => {
    setSelectedRiders(list.map((rider) => rider.id))
  }

  const handleDeselectAllRiders = () => {
    setSelectedRiders([])
  }

  return {
    suppliers,
    riders,
    selectedSupplier,
    selectedSuppliers,
    selectedRiders,
    selectedVerified,
    selectedUnverified,
    filteredSuppliers,
    handleToggleVerification,
    handleAddRiders,
    handleRemoveRiders,
    handleSupplierSelect,
    handleSupplierToggle,
    handleSelectAllSuppliers,
    handleDeselectAllSuppliers,
    handleRiderToggle,
    handleSelectAllRiders,
    handleDeselectAllRiders,
  }
}