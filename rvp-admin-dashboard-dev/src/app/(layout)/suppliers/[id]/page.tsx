"use client";

import Loading from "@/components/loading";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchSupplierDetail } from "@/lib/api/suppliers";
import { resolveImageURL } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Calendar, CheckCircle, Phone, Star, XCircle } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import SupplierAttributesTab from "../SupplierAttributesTab";
import SupplierFarmsTab from "../SupplierFarmsTab";
import SupplierOrdersTab from "../SupplierOrdersTab";
import SupplierProductsTab from "../SupplierProductsTab";

export default function SupplierDetailPage() {
  const params = useParams();
  const supplierId = Number(params.id);

  const { data: supplier, isLoading: supplierLoading } = useQuery({
    queryKey: ["supplier", supplierId],
    queryFn: () => fetchSupplierDetail(supplierId),
  });

  if (supplierLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loading />
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="py-20 text-center">
        <p className="">Supplier not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Supplier Header Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 md:flex-row">
            {/* Image */}
            <div className="shrink-0">
              <div
                className="h-40 w-40 overflow-hidden rounded-lg border-2
                  border-gray-200 shadow-md"
              >
                <Image
                  width={160}
                  height={160}
                  loading="eager"
                  alt={supplier.name}
                  src={resolveImageURL(supplier.image)}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Basic Info */}
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold ">
                    {supplier.name}
                  </h1>
                  {/* <p className="mt-1 text-sm ">
                    Contact: {supplier.contactPersonName || "Not provided"}
                  </p> */}
                </div>

                <div>
                  <span
                    className={`inline-block rounded-full px-4 py-1.5 text-sm
                      font-semibold ${
                        supplier.status === 1
                          ? `border border-green-400 bg-green-100
                            text-green-700`
                          : "border border-red-400 bg-red-100 text-red-700"
                      }`}
                  >
                    {supplier.status === 1 ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 ">
                  <Phone className="h-4 w-4" />
                  <span>
                    {supplier.countryCode && supplier.phone
                      ? `+${supplier.countryCode} ${supplier.phone}`
                      : "Not provided"}
                  </span>
                </div>

                <div className="flex items-center gap-2 ">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Joined:{" "}
                    {format(new Date(supplier.createdAt), "dd MMM yyyy")}
                  </span>
                </div>

                <div className="flex items-center gap-2 ">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>
                    {supplier.averageRating
                      ? `${Number(supplier.averageRating).toFixed(1)} / 5.0`
                      : "Not provided"}
                  </span>
                </div>
              </div>

              {supplier.verificationStatus && (
                <div className="flex items-center gap-2">
                  {supplier.verificationStatus === "verified" ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-medium">Verified Supplier</span>
                    </div>
                  ) : supplier.verificationStatus === "rejected" ? (
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-5 w-5" />
                      <span className="font-medium">Verification Rejected</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-yellow-600">
                      <span className="font-medium">Verification Pending</span>
                    </div>
                  )}
                </div>
              )}

              <p className="mt-2 text-sm ">
                {supplier.description || "Not provided"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Details Card */}
      <Card>
        <CardContent className="rounded-lg p-6 md:p-8">
          <h3 className="mb-6 border-b pb-2 text-xl font-semibold ">
            Business Details
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Type of Supplier",
                value: supplier.supplierType || "Not Provided",
              },
              {
                label: "Type of Business",
                value: supplier.businessType || "Not Provided",
              },
              {
                label: "Years in Business",
                value: supplier.yearsInBusiness || "Not Provided",
              },
              {
                label: "Number of Farms",
                value: supplier.numberOfFarms || "Not Provided",
              },
              {
                label: "Total Cattle Count",
                value: supplier.totalCattleCount || "Not Provided",
              },
              {
                label: "Milk Production Capacity",
                value: supplier.milkProductionCapacity
                  ? `${supplier.milkProductionCapacity} Liters`
                  : "Not Provided",
              },
              {
                label: "Milk Quality Certification",
                value: supplier.milkQualityCertification || "Not Provided",
              },
              {
                label: "Cattle Breeds",
                value: supplier.cattleBreeds || "Not Provided",
              },
              {
                label: "Farm Visit Supported",
                value: supplier.isFarmVisitSupported === 1 ? "Yes" : "No",
              },
              {
                label: "Farm Visit Active",
                value: supplier.isFarmVisitActive === 1 ? "Yes" : "No",
              },
              {
                label: "Farm Visit Hours",
                value: supplier.farmVisitHours || "Not Provided",
              },
              {
                label: "Morning Delivery Supported",
                value: supplier.isMorningDeliverySupported === 1 ? "Yes" : "No",
              },
              {
                label: "Morning Delivery Hours",
                value: supplier.morningDeliveryHours || "Not Provided",
              },
              {
                label: "Evening Delivery Supported",
                value: supplier.isEveningDeliverySupported === 1 ? "Yes" : "No",
              },
              {
                label: "Evening Delivery Hours",
                value: supplier.eveningDeliveryHours || "Not Provided",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex flex-col justify-between rounded-md border
                  border-gray-200 p-4 shadow-sm"
              >
                <span className="text-sm font-medium ">
                  {item.label}
                </span>
                <span className="mt-1 text-base font-semibold ">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="mb-4 border-b pb-2 text-xl font-semibold">
            Additional Information
          </h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Document Image */}
            <div>
              <h4 className="mb-2 font-semibold ">
                Document Image:
              </h4>
              {supplier.documentProof ? (
                <div
                  className="h-40 w-40 overflow-hidden rounded-lg border-2
                    border-gray-200 shadow-md"
                >
                  <Image
                    src={resolveImageURL(supplier.documentProof)}
                    alt={"Document proof"}
                    width={160}
                    height={160}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement
                      target.src = "/placeholder.svg"
                    }}
                  />
                </div>
              ) : (
                <p className=" italic">Not provided</p>
              )}
            </div>

            {/* Document Type */}
            <div>
              <h4 className="mb-2 font-semibold ">
                Document Type:
              </h4>
              <p className="rounded-md  p-3 ">
                {supplier.documentType || (
                  <span className=" italic">Not provided</span>
                )}
              </p>
            </div>

            {/* Verification Comments */}
            <div>
              <h4 className="mb-2 font-semibold ">
                Verification Comments:
              </h4>
              <p className="rounded-md  p-3 ">
                {supplier.verificationComments || (
                  <span className=" italic">Not provided</span>
                )}
              </p>
            </div>

            {/* Other Details */}
            <div>
              <h4 className="mb-2 font-semibold ">
                Other Details:
              </h4>
              <p className="rounded-md  p-3 ">
                {supplier.otherDetails || (
                  <span className=" italic">Not provided</span>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="attributes" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="attributes">Attributes</TabsTrigger>
          <TabsTrigger value="farms">Farms</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="attributes">
          <SupplierAttributesTab supplierId={supplierId} />
        </TabsContent>

        <TabsContent value="farms">
          <SupplierFarmsTab
            supplierId={supplierId}
            supplierType={supplier.supplierType}
          />
        </TabsContent>

        <TabsContent value="products">
          <SupplierProductsTab supplierId={supplierId} />
        </TabsContent>

        <TabsContent value="orders">
          <SupplierOrdersTab supplierId={supplierId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
