import { Supplier } from "../components/types"

export const supplierMatchesSearch = (supplier: Supplier, search: string): boolean => {
  if (!search) return true
  const s = search.toLowerCase()
  return (
    (supplier.name?.toLowerCase().includes(s) ?? false) ||
    (supplier.address?.toLowerCase().includes(s) ?? false) ||
    (supplier.city?.toLowerCase().includes(s) ?? false) ||
    (supplier.pincode?.toString().toLowerCase().includes(s) ?? false)
  )
}

export const filterSuppliers = (
  suppliers: Supplier[],
  searchTerm: string,
  category: string
): Supplier[] => {
  return suppliers.filter(
    (supplier) =>
      supplierMatchesSearch(supplier, searchTerm) &&
      (category === "all" || supplier.category === category)
  )
}