"use client";

import Loading from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchSupplierFarms } from "@/lib/api/suppliers";
import { EditFarmForm, SupplierType } from "@/types/suppliers";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import AddFarmModal from "./AddFarmModel";
import EditFarmModal from "./EditFarmModel";
import { EditFarmFormData } from "@/form-schemas/supplier";

export default function SupplierFarmsTab({
  supplierId,
  supplierType,
}: {
  supplierId: number;
  supplierType: SupplierType;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState<EditFarmFormData | null>(
    null,
  );

  const {
    data: farms,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["supplier-farms", supplierId],
    queryFn: () => fetchSupplierFarms(supplierId),
  });

  const handleEdit = (farm: EditFarmFormData) => {
    setSelectedFarm(farm);
    setEditOpen(true);
  };

  const handleAdd = () => {
    setSelectedFarm(null);
    setAddOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loading />
      </div>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Farms</h3>

            <Button
              onClick={handleAdd}
              className="border border-green-600 bg-white text-green-600
                hover:bg-green-700 hover:text-white dark:bg-transparent"
            >
              <Plus className="h-4 w-4" /> Add New Farm
            </Button>
          </div>

          <div
            className="w-full overflow-x-auto rounded-lg border border-gray-200"
          >
            <table className="w-full border-collapse text-sm">
              <thead className="">
                <tr className="border-b">
                  <th className="px-4 py-3 text-left font-semibold">Farm Id</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Farm Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {farms && farms.length > 0 ? (
                  farms.map((farm) => (
                    <tr key={farm.id} className="border-b hover:">
                      <td className="px-4 py-3">{farm.id}</td>
                      <td className="px-4 py-3">{farm.farmName}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1
                            text-xs font-semibold ${
                              farm.status === 1
                                ? `border border-green-400 bg-green-100
                                  text-green-700`
                                : `border border-red-400 bg-red-100
                                  text-red-700`
                            }`}
                        >
                          {farm.status === 1 ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="outline"
                          className="mr-2 border-blue-500 text-blue-600"
                          onClick={() =>
                            handleEdit(farm as unknown as EditFarmFormData)
                          }
                        >
                          <Pencil className="mr-1 h-4 w-4" /> Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500">
                      No farms found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <AddFarmModal
        open={addOpen}
        onOpenChange={setAddOpen}
        supplierId={supplierId}
        supplierType={supplierType}
        onFarmAdded={refetch}
      />

      {selectedFarm && (
        <EditFarmModal
          open={editOpen}
          onOpenChange={setEditOpen}
          supplierId={supplierId}
          supplierType={supplierType}
          onFarmEdited={refetch}
          farmData={selectedFarm!}
        />
      )}
    </>
  );
}
