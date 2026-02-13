"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchSupplierAttributes } from "@/lib/api/suppliers";
import Loading from "@/components/loading";
import {
  addSupplierAttributes,
  editSupplierAttributes,
} from "@/actions/suppliers";
import { SupplierAttributesFormType } from "@/form-schemas/supplier";
import { toast } from "sonner";

export default function SupplierAttributesTab({
  supplierId,
}: {
  supplierId: number;
}) {
  const { data: attributes, isLoading } = useQuery({
    queryKey: ["supplier-attributes", supplierId],
    queryFn: () => fetchSupplierAttributes(supplierId),
    enabled: !!supplierId,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<SupplierAttributesFormType>({
    aadharVerified: "0",
    cowQuantity: "",
    buffaloQuantity: "",
    chickenQuantity: "",
    roosterQuantity: "",
    goatQuantity: "",
  });

  useEffect(() => {
    if (attributes) {
      const attrMap: Record<string, string> = {};
      attributes.forEach((attr) => {
        attrMap[attr.attributeName] = attr.attributeValue;
      });

      setFormData({
        aadharVerified: (attrMap["Aadhaar Verified"] as Status) || "0",
        cowQuantity: attrMap["Cow Quantity"] || "",
        buffaloQuantity: attrMap["Buffalo Quantity"] || "",
        chickenQuantity: attrMap["Chicken Quantity"] || "",
        roosterQuantity: attrMap["Rooster Quantity"] || "",
        goatQuantity: attrMap["Goat Quantity"] || "",
      });
    }
  }, [attributes]);

  const handleSave = async () => {
    if (attributes?.length && attributes.length > 0) {
      const result = await editSupplierAttributes(supplierId, formData);
      result.success
        ? toast.success(result.message)
        : toast.error(result.message);
    } else {
      const result = await addSupplierAttributes(supplierId, formData);
      result.success
        ? toast.success(result.message)
        : toast.error(result.message);
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loading />
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Supplier Attributes</h3>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              Edit
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Aadhar Verified */}
          <div className="space-y-2">
            <Label className="flex items-center gap-1">
              Aadhar Verified <span className="text-red-500">*</span>
            </Label>
            {isEditing ? (
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="aadharVerified"
                    value="1"
                    checked={formData.aadharVerified === "1"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        aadharVerified: e.target.value as Status,
                      }))
                    }
                    className="accent-black"
                  />
                  Yes
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="aadharVerified"
                    value="0"
                    checked={formData.aadharVerified === "0"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        aadharVerified: e.target.value as Status,
                      }))
                    }
                    className="accent-black"
                  />
                  No
                </label>
              </div>
            ) : (
              <p
                className="rounded-md border  px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.aadharVerified === "0" ? "No" : "Yes"}
              </p>
            )}
          </div>

          {/* Buffalo Quantity */}
          <div className="space-y-2">
            <Label>Buffalo Quantity</Label>
            {isEditing ? (
              <Input
                type="number"
                value={formData.buffaloQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    buffaloQuantity: e.target.value,
                  }))
                }
              />
            ) : (
              <p
                className="rounded-md border px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.buffaloQuantity || "Not provided"}
              </p>
            )}
          </div>

          {/* Cow Quantity */}
          <div className="space-y-2">
            <Label>Cow Quantity</Label>
            {isEditing ? (
              <Input
                type="number"
                value={formData.cowQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    cowQuantity: e.target.value,
                  }))
                }
              />
            ) : (
              <p
                className="rounded-md border  px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.cowQuantity || "Not provided"}
              </p>
            )}
          </div>

          {/* Chicken Quantity */}
          <div className="space-y-2">
            <Label>Chicken Quantity</Label>
            {isEditing ? (
              <Input
                type="number"
                value={formData.chickenQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    chickenQuantity: e.target.value,
                  }))
                }
              />
            ) : (
              <p
                className="rounded-md border  px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.chickenQuantity || "Not provided"}
              </p>
            )}
          </div>

          {/* Rooster Quantity */}
          <div className="space-y-2">
            <Label>Rooster Quantity</Label>
            {isEditing ? (
              <Input
                type="number"
                value={formData.roosterQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    roosterQuantity: e.target.value,
                  }))
                }
              />
            ) : (
              <p
                className="rounded-md border  px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.roosterQuantity || "Not provided"}
              </p>
            )}
          </div>

          {/* Goat Quantity */}
          <div className="space-y-2">
            <Label>Goat Quantity</Label>
            {isEditing ? (
              <Input
                type="number"
                value={formData.goatQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    goatQuantity: e.target.value,
                  }))
                }
              />
            ) : (
              <p
                className="rounded-md border  px-3 py-2 text-sm
                  text-gray-700"
              >
                {formData.goatQuantity || "Not provided"}
              </p>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="mt-6 flex justify-end gap-3 border-t pt-4">
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
