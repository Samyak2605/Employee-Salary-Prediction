import { useState, useMemo, useEffect, useRef } from "react"
import { Supplier, DeliveryLocation } from "../components/types"
import { toast } from "sonner"
import { updateSupplierDeliveryLocation } from "@/actions/delivery-locations"

// Helper function to compare arrays by their IDs
const arraysEqual = (a: any[], b: any[]): boolean => {
  if (a.length !== b.length) return false
  const aIds = a.map(item => item.id).sort().join(',')
  const bIds = b.map(item => item.id).sort().join(',')
  return aIds === bIds
}

// Helper function to compare locations (including assignedSuppliers)
const locationsEqual = (a: DeliveryLocation[], b: DeliveryLocation[]): boolean => {
  if (a.length !== b.length) return false
  
  for (let i = 0; i < a.length; i++) {
    const locA = a[i]
    const locB = b.find(loc => loc.id === locA.id)
    if (!locB) return false
    
    // Compare assignedSuppliers arrays
    const aSuppliers = (locA.assignedSuppliers || []).sort().join(',')
    const bSuppliers = (locB.assignedSuppliers || []).sort().join(',')
    if (aSuppliers !== bSuppliers) return false
    
    // Compare other important properties
    if (locA.verified !== locB.verified) return false
    if (locA.supplierCount !== locB.supplierCount) return false
  }
  
  return true
}

export const useSupplierManagement = (
  initialSuppliers: Supplier[],
  initialLocations: DeliveryLocation[]
) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers)
  const [locations, setLocations] = useState<DeliveryLocation[]>(initialLocations)
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [selectedLocations, setSelectedLocations] = useState<string[]>([])
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([])

  // Use refs to track previous values
  const prevSuppliersRef = useRef<Supplier[]>(initialSuppliers)
  const prevLocationsRef = useRef<DeliveryLocation[]>(initialLocations)

  // Sync suppliers when initialSuppliers changes (only if content actually changed)
  useEffect(() => {
    if (!arraysEqual(prevSuppliersRef.current, initialSuppliers)) {
      setSuppliers(initialSuppliers)
      prevSuppliersRef.current = initialSuppliers
    }
  }, [initialSuppliers])

  // Sync locations when initialLocations changes (only if content actually changed)
  // But preserve optimistic updates: if a location in our state has different assignedSuppliers
  // than initialLocations, it means we made an optimistic update, so preserve it
  useEffect(() => {
    if (!locationsEqual(prevLocationsRef.current, initialLocations)) {
      setLocations((prev) => {
        // Create a map of existing locations for quick lookup
        const prevLocationsMap = new Map(prev.map(loc => [loc.id, loc]))
        
        // Process all locations from initialLocations
        return initialLocations.map((initialLoc) => {
          const prevLoc = prevLocationsMap.get(initialLoc.id)
          
          // If this location exists in prev, check for optimistic updates
          if (prevLoc) {
            // Compare assignedSuppliers arrays to detect optimistic updates
            const prevSuppliers = (prevLoc.assignedSuppliers || []).sort().join(',')
            const initialSuppliers = (initialLoc.assignedSuppliers || []).sort().join(',')
            
            // If our location has different assignedSuppliers, it's an optimistic update
            // Keep the assignedSuppliers array but ALWAYS use API count - single source of truth
            if (prevSuppliers !== initialSuppliers) {
              return {
                ...initialLoc,
                assignedSuppliers: prevLoc.assignedSuppliers,
                // ALWAYS use API count from initialLoc - do NOT recalculate locally
                supplierCount: initialLoc.supplierCount ?? 0,
              }
            }
            
            // No optimistic update - use initialLoc as-is (includes API count)
            return {
              ...initialLoc,
              // Use API count - single source of truth
              supplierCount: initialLoc.supplierCount ?? 0,
            }
          }
          
          // New location, add it
          return initialLoc
        })
      })
      prevLocationsRef.current = initialLocations
    }
  }, [initialLocations])

  const selectedVerified = useMemo(() => {
    return selectedLocations.filter((id) =>
      locations.find((loc) => loc.id === id && loc.verified)
    )
  }, [selectedLocations, locations])

  const selectedUnverified = useMemo(() => {
    return selectedLocations.filter((id) =>
      locations.find((loc) => loc.id === id && !loc.verified)
    )
  }, [selectedLocations, locations])

  const handleToggleVerification = async (ids: string[], toVerified: boolean) => {
    // TODO: Implement API call to update location status
    // For now, just update local state
    setLocations((prev) =>
      prev.map((loc) =>
        ids.includes(loc.id) ? { ...loc, verified: toVerified } : loc
      )
    )
    toast.success(`Location status updated to ${toVerified ? "verified" : "unverified"}`)
  }

  const handleAddSuppliers = async () => {
    if (!selectedLocation || selectedSuppliers.length === 0) return false

    const location = locations.find((loc) => loc.id === selectedLocation)
    if (!location?.verified) {
      toast.error("Cannot add suppliers: location is not verified.")
      return false
    }

    try {
      // Call API for each supplier
      const results = await Promise.all(
        selectedSuppliers.map((supplierId) =>
          updateSupplierDeliveryLocation(Number(selectedLocation), Number(supplierId), "add")
        )
      )
      
      // Check if all operations succeeded
      const allSucceeded = results.every((result) => result?.success !== false)
      
      if (!allSucceeded) {
        toast.error("Some suppliers failed to add. Please try again.")
        return false
      }
      
      // Update local state optimistically - only update assignedSuppliers array
      // Do NOT recalculate count - API is the single source of truth for counts
      setLocations((prev) =>
        prev.map((loc) => {
          if (loc.id === selectedLocation) {
            const currentAssigned = loc.assignedSuppliers || []
            const newAssigned = Array.from(
              new Set([...currentAssigned, ...selectedSuppliers])
            )
            // Only update assignedSuppliers, keep existing supplierCount from API
            // Count will be updated when locations are refetched from API
            return {
              ...loc,
              assignedSuppliers: newAssigned,
              // Keep existing supplierCount - API will update it on refetch
            }
          }
          return loc
        })
      )
      
      setSelectedSuppliers([])
      toast.success(`Successfully added ${selectedSuppliers.length} supplier(s)`)
      
      // Return true to indicate success, so parent can refetch
      return true
    } catch (error) {
      console.error("Error adding suppliers:", error)
      toast.error("Failed to add suppliers. Please try again.")
      return false
    }
  }

  const handleRemoveSuppliers = async () => {
    if (!selectedLocation || selectedSuppliers.length === 0) return false

    try {
      // Call API for each supplier
      const results = await Promise.all(
        selectedSuppliers.map((supplierId) =>
          updateSupplierDeliveryLocation(Number(selectedLocation), Number(supplierId), "remove")
        )
      )
      
      // Check if all operations succeeded
      const allSucceeded = results.every((result) => result?.success !== false)
      
      if (!allSucceeded) {
        toast.error("Some suppliers failed to remove. Please try again.")
        return false
      }
      
      // Update local state optimistically - only update assignedSuppliers array
      // Do NOT recalculate count - API is the single source of truth for counts
      setLocations((prev) =>
        prev.map((loc) => {
          if (loc.id === selectedLocation) {
            const currentAssigned = loc.assignedSuppliers || []
            const newAssigned = currentAssigned.filter(
              (id) => !selectedSuppliers.includes(id)
            )
            // Only update assignedSuppliers, keep existing supplierCount from API
            // Count will be updated when locations are refetched from API
            return {
              ...loc,
              assignedSuppliers: newAssigned,
              // Keep existing supplierCount - API will update it on refetch
            }
          }
          return loc
        })
      )
      
      setSelectedSuppliers([])
      toast.success(`Successfully removed ${selectedSuppliers.length} supplier(s)`)
      
      // Return true to indicate success, so parent can refetch
      return true
    } catch (error) {
      console.error("Error removing suppliers:", error)
      toast.error("Failed to remove suppliers. Please try again.")
      return false
    }
  }

  const handleLocationSelect = (id: string) => {
    setSelectedLocation(id)
    setSelectedSuppliers([])
  }

  const handleLocationToggle = (id: string) => {
    setSelectedLocations((prev) =>
      prev.includes(id) ? prev.filter((locId) => locId !== id) : [...prev, id]
    )
  }

  const handleSelectAllLocations = (filteredLocations: DeliveryLocation[]) => {
    setSelectedLocations(filteredLocations.map((loc) => loc.id))
  }

  const handleDeselectAllLocations = () => {
    setSelectedLocations([])
  }

  const handleSupplierToggle = (id: string) => {
    setSelectedSuppliers((prev) =>
      prev.includes(id) ? prev.filter((supId) => supId !== id) : [...prev, id]
    )
  }

  const handleSelectAllSuppliers = (list: Supplier[]) => {
    setSelectedSuppliers(list.map((sup) => sup.id))
  }

  const handleDeselectAllSuppliers = () => {
    setSelectedSuppliers([])
  }

  return {
    suppliers,
    locations,
    selectedLocation,
    selectedLocations,
    selectedSuppliers,
    selectedVerified,
    selectedUnverified,
    handleToggleVerification,
    handleAddSuppliers,
    handleRemoveSuppliers,
    handleLocationSelect,
    handleLocationToggle,
    handleSelectAllLocations,
    handleDeselectAllLocations,
    handleSupplierToggle,
    handleSelectAllSuppliers,
    handleDeselectAllSuppliers,
  }
}