"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchSupplierProducts } from "@/lib/api/suppliers";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useCallback, useState } from "react";
import AddProductModal from "../products/components/add-product-modal";
import EditProductModal from "../products/components/edit-product-modal";
import ProductTable from "../products/components/ProductTable";
import Pagination from "./Pagination";

export default function SupplierProductsTab({
  supplierId,
}: {
  supplierId: number;
}) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<number | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["supplier-products", supplierId, page, rowsPerPage],
    queryFn: () => fetchSupplierProducts(supplierId, page, rowsPerPage),
  });

  const products = data?.data?.products || [];
  const totalPages = data?.data?.pagination?.totalPages || 1;

  const handleEditProduct = useCallback(
    (id: number) => {
      setEditProductId(id);
      setEditModalOpen(true);
    },
    [setEditProductId, setEditModalOpen],
  );

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Products</h3>

          <Button
            onClick={() => setAddModalOpen(true)}
            className="border border-green-600 bg-amber-50 px-3 py-1 text-xs
              text-green-600 shadow hover:bg-green-100 sm:text-sm lg:text-base
              dark:bg-transparent"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>

        <ProductTable
          products={products}
          isLoading={isLoading}
          handleEditProduct={handleEditProduct}
        />

        <EditProductModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          productId={editProductId!}
          onEdited={refetch}
        />

        <AddProductModal
          open={addModalOpen}
          onOpenChange={setAddModalOpen}
          supplierId={supplierId}
          onAdded={refetch}
        />

        {!isLoading && products.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
            onPageChange={setPage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(newRowsPerPage) => {
              setRowsPerPage(newRowsPerPage);
              setPage(1); // Reset to page 1 when rows per page changes
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
