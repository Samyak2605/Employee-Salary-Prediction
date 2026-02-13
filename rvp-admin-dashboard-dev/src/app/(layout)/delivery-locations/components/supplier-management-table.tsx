"use client";

import { Button } from "@/components/ui/button";
import { Package, Plus, Users } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useLocationFilters } from "../hooks/useLocationFilters";
import { useModalActions } from "../hooks/useModalActions";
import { useRiderFilters } from "../hooks/useRiderFilters";
import { useRiderManagement } from "../hooks/useRiderManagement";
import { useSupplierFilters } from "../hooks/useSupplierFilters";
import { useSupplierManagement } from "../hooks/useSupplierManagement";
import AssignedRidersCard from "./AssignedRiders";
import AssignedSuppliersCard from "./AssignedSuppliersCard";
import AvailableRidersCard from "./AvailableRiders";
import AvailableSuppliersCard from "./AvailableSuppliersCard";
import ConfirmationModal from "./ConfirmationModal";
import Controls from "./Controls";
import LocationsCard from "./LocationsCard";
import SuppliersCard from "./SuppliersCard";
import { SupplierCategory, Supplier, Rider } from "./types";

import {
  fetchDeliveryLocations,
  fetchRidersBySupplier,
  fetchSuppliersByLocation,
} from "@/lib/api/delivery-locations";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Loading from "@/components/loading";
import { filterSuppliers } from "../utils/supplierHelpers";

export default function SupplierManagementTable() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<
    "available-suppliers" | "assigned-riders" | "available-riders"
  >("available-suppliers");
  const [showVerifiedOnly, setShowVerifiedOnly] = useState<boolean | null>(
    true,
  );

  // Location-Supplier View States
  const [locationSearch, setLocationSearch] = useState("");
  const [assignedSupplierSearch, setAssignedSupplierSearch] = useState("");
  const [availableSupplierSearch, setAvailableSupplierSearch] = useState("");
  const [assignedSupplierCategory, setAssignedSupplierCategory] = useState<
    SupplierCategory | "all"
  >("all");
  const [availableSupplierCategory, setAvailableSupplierCategory] = useState<
    SupplierCategory | "all"
  >("all");

  // Supplier-Rider View States
  const [supplierSearch, setSupplierSearch] = useState("");
  const [supplierCategory, setSupplierCategory] = useState<
    SupplierCategory | "all"
  >("all");
  const [assignedRiderSearch, setAssignedRiderSearch] = useState("");
  const [availableRiderSearch, setAvailableRiderSearch] = useState("");
  const [assignedVehicleFilter, setAssignedVehicleFilter] = useState("all");
  const [availableVehicleFilter, setAvailableVehicleFilter] = useState("all");

  //Fetch locations (verified + pending)
  const { 
    data: verifiedLocations = [], 
    isLoading: loadingVerified,
    refetch: refetchVerifiedLocations 
  } = useQuery({
      queryKey: ["delivery-locations", "confirmed"],
      queryFn: () => fetchDeliveryLocations("confirmed"),
    },
  );

  const { 
    data: unverifiedLocations = [], 
    isLoading: loadingUnverified,
    refetch: refetchUnverifiedLocations 
  } = useQuery({
      queryKey: ["delivery-locations", "pending_review"],
      queryFn: () => fetchDeliveryLocations("pending_review"),
    });

  //Initialize empty supplier + rider data
  const emptySuppliers = { assigned: [], available: [] };
  const emptyRiders = { assigned: [], available: [] };

  // Fetch supplier data for selected location
  // We need to track selected location in component state first
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);

  // Combine all locations - use API counts directly, no local overrides
  // API is the single source of truth for supplier counts
  const allLocations = useMemo(() => {
    return [...verifiedLocations, ...unverifiedLocations];
  }, [verifiedLocations, unverifiedLocations]);

  const { 
    data: suppliersData = emptySuppliers, 
    refetch: refetchSuppliers,
    isLoading: loadingSuppliers 
  } = useQuery({
      queryKey: ["suppliers-by-location", selectedLocationId],
      queryFn: () =>
        selectedLocationId
          ? fetchSuppliersByLocation(Number(selectedLocationId))
          : Promise.resolve(emptySuppliers),
      enabled: !!selectedLocationId,
    });

  //  Combine all suppliers for the hook
  const allSuppliers = useMemo(() => {
    return [
      ...suppliersData.assigned,
      ...suppliersData.available,
    ];
  }, [suppliersData.assigned, suppliersData.available]);

  //  Build locations with assignedSuppliers arrays
  // Always use API supplierCount - it's the single source of truth
  // Do NOT recalculate or override counts locally
  const locationsWithSuppliers = useMemo(() => {
    if (!selectedLocationId) {
      return allLocations.map(loc => {
        return {
          ...loc,
          assignedSuppliers: loc.assignedSuppliers || [],
          // Always use API count - single source of truth
          supplierCount: loc.supplierCount ?? 0,
        };
      });
    }

    const assignedSupplierIds = suppliersData.assigned.map((s: Supplier) => s.id);

    return allLocations.map((loc) => {
      if (loc.id === selectedLocationId) {
        // For selected location, use API count (single source of truth)
        // Note: If API count doesn't match suppliersData.assigned.length,
        // it indicates a data inconsistency that needs to be fixed in the database
        // Frontend should NOT recalculate - API is the source of truth
        return {
          ...loc,
          assignedSuppliers: assignedSupplierIds,
          supplierCount: loc.supplierCount ?? 0,
        };
      }
      // For non-selected locations, use API count
      return {
        ...loc,
        assignedSuppliers: loc.assignedSuppliers || [],
        supplierCount: loc.supplierCount ?? 0,
      };
    });
  }, [allLocations, selectedLocationId, suppliersData.assigned]);

  //  Setup hooks with proper data
  const locationSupplierManagement = useSupplierManagement(
    allSuppliers,
    locationsWithSuppliers,
  );

  //  Sync selected location from hook to component state
  useEffect(() => {
    setSelectedLocationId(locationSupplierManagement.selectedLocation);
  }, [locationSupplierManagement.selectedLocation]);

  // Fetch rider data for selected supplier
  const { 
    data: ridersData = emptyRiders, 
    refetch: refetchRiders,
    isLoading: loadingRiders 
  } = useQuery({
    queryKey: ["riders-by-supplier", selectedSupplierId],
    queryFn: () =>
      selectedSupplierId
        ? fetchRidersBySupplier(Number(selectedSupplierId))
        : Promise.resolve(emptyRiders),
    enabled: !!selectedSupplierId,
  });

  //  Build suppliers with assignedRiders arrays (same pattern as locationsWithSuppliers)
  const suppliersWithRiders = useMemo(() => {
    if (!selectedSupplierId) {
      return allSuppliers.map(sup => ({
        ...sup,
        assignedRiders: sup.assignedRiders || [],
        ridersCount: sup.ridersCount ?? sup.assignedRiders?.length ?? 0,
      }));
    }

    const assignedRiderIds = ridersData.assigned.map((r: Rider) => r.id);

    return allSuppliers.map((sup) => {
      if (sup.id === selectedSupplierId) {
        return {
          ...sup,
          assignedRiders: assignedRiderIds,
          ridersCount: sup.ridersCount ?? assignedRiderIds.length,
        };
      }
      return {
        ...sup,
        assignedRiders: sup.assignedRiders || [],
        ridersCount: sup.ridersCount ?? sup.assignedRiders?.length ?? 0,
      };
    });
  }, [allSuppliers, selectedSupplierId, ridersData.assigned]);

  // Setup rider management hook
  const riderManagement = useRiderManagement(
    suppliersWithRiders,
    [...ridersData.assigned, ...ridersData.available],
  );

  //  Sync selected supplier from hook to component state
  useEffect(() => {
    setSelectedSupplierId(riderManagement.selectedSupplier);
  }, [riderManagement.selectedSupplier]);

  //  Filters
  const { filteredLocations } = useLocationFilters(
    locationSupplierManagement.locations,
    locationSearch,
    showVerifiedOnly,
  );

  // Use suppliersData directly when location is selected, otherwise use the hook's suppliers
  const { assignedSuppliers: filteredAssignedSuppliers, availableSuppliers: filteredAvailableSuppliers } = useSupplierFilters(
    locationSupplierManagement.suppliers,
    locationSupplierManagement.locations,
    locationSupplierManagement.selectedLocation,
    assignedSupplierSearch,
    availableSupplierSearch,
    assignedSupplierCategory,
    availableSupplierCategory,
  );

  // When a location is selected, use suppliersData directly for better accuracy
  // This ensures we use the actual API data instead of filtering from the combined list
  const assignedSuppliers = useMemo(() => {
    if (selectedLocationId) {
      // Always use the API data when a location is selected (even if empty)
      // This ensures consistency with the supplier count displayed
      return filterSuppliers(suppliersData.assigned, assignedSupplierSearch, assignedSupplierCategory);
    }
    return filteredAssignedSuppliers;
  }, [selectedLocationId, suppliersData.assigned, assignedSupplierSearch, assignedSupplierCategory, filteredAssignedSuppliers]);

  const availableSuppliers = useMemo(() => {
    if (selectedLocationId) {
      // Always use the API data when a location is selected (even if empty)
      return filterSuppliers(suppliersData.available, availableSupplierSearch, availableSupplierCategory);
    }
    return filteredAvailableSuppliers;
  }, [selectedLocationId, suppliersData.available, availableSupplierSearch, availableSupplierCategory, filteredAvailableSuppliers]);

  const filteredSuppliersForRider = riderManagement.filteredSuppliers(
    supplierSearch,
    supplierCategory,
    showVerifiedOnly,
  );

  // Get all riders for the selected supplier
  const allRidersForSupplier = useMemo(() => {
    if (!selectedSupplierId) return [];
    return [...ridersData.assigned, ...ridersData.available];
  }, [selectedSupplierId, ridersData.assigned, ridersData.available]);

  const { assignedRiders, availableRiders } = useRiderFilters(
    allRidersForSupplier,
    riderManagement.suppliers,
    riderManagement.selectedSupplier,
    assignedRiderSearch,
    availableRiderSearch,
    assignedVehicleFilter,
    availableVehicleFilter,
  );

  // Modal actions
  const {
    modalOpen,
    modalAction,
    modalPayload,
    openModal,
    closeModal,
    setModalOpen,
  } = useModalActions();

  const handleConfirm = async () => {
    let shouldRefetch = false;

    if (activeTab === "available-suppliers") {
      if (modalAction === "add") {
        const result = await locationSupplierManagement.handleAddSuppliers();
        shouldRefetch = result === true;
      } else if (modalAction === "remove") {
        const result = await locationSupplierManagement.handleRemoveSuppliers();
        shouldRefetch = result === true;
      } else if (modalAction === "verify") {
        await locationSupplierManagement.handleToggleVerification(modalPayload, true);
      } else if (modalAction === "unverify") {
        await locationSupplierManagement.handleToggleVerification(
          modalPayload,
          false,
        );
      }
    } else {
      if (modalAction === "add") {
        const result = await riderManagement.handleAddRiders();
        shouldRefetch = result === true;
      } else if (modalAction === "remove") {
        const result = await riderManagement.handleRemoveRiders();
        shouldRefetch = result === true;
      } else if (modalAction === "verify") {
        await riderManagement.handleToggleVerification(modalPayload, true);
      } else if (modalAction === "unverify") {
        await riderManagement.handleToggleVerification(modalPayload, false);
      }
    }

    closeModal();

    // Refetch data after mutations
    if (shouldRefetch) {
      // Invalidate and refetch locations queries to update supplier counts
      queryClient.invalidateQueries({ queryKey: ["delivery-locations"] });
      refetchVerifiedLocations();
      refetchUnverifiedLocations();
      
      if (activeTab === "available-suppliers") {
        // Refetch suppliers for the current location
        refetchSuppliers();
      } else {
        // Refetch suppliers to get updated rider counts from API (same pattern as location-supplier)
        refetchSuppliers();
        // Also refetch riders for the selected supplier to update assignedRiders array
        if (selectedSupplierId) {
          refetchRiders();
        }
      }
    }
  };

  // Loading state for initial locations
  if (loadingVerified || loadingUnverified) {
    return (
      <div className="flex items-center justify-center mt-55">
        <Loading />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div
        className="flex flex-col flex-wrap items-start justify-between gap-4
          lg:flex-row lg:items-center"
      >
        {/* Controls */}
        <div
          className="flex w-full flex-wrap items-center gap-2 sm:gap-3
            lg:w-auto"
        >
          <Controls
            showVerifiedOnly={showVerifiedOnly}
            setShowVerifiedOnly={setShowVerifiedOnly}
          />
        </div>

        {/* Tabs */}
        <div className="flex w-full flex-wrap gap-2 lg:w-auto">
          <Button
            variant="outline"
            onClick={() => setActiveTab("available-suppliers")}
            className={`flex-1 text-xs sm:flex-none sm:text-sm lg:text-base ${
              activeTab === "available-suppliers"
                ? "border-green-600 bg-white text-green-600"
                : ""
              }`}
          >
            <Package className="mr-2 h-3 w-3" />
            Available Suppliers
          </Button>

          <Button
            variant="outline"
            onClick={() => setActiveTab("assigned-riders")}
            className={`flex-1 text-xs sm:flex-none sm:text-sm lg:text-base ${
              activeTab === "assigned-riders"
                ? "border-green-600 bg-white text-green-600"
                : ""
              }`}
          >
            <Users className="mr-2 h-3 w-3" />
            Assigned Riders
          </Button>

          <Button
            variant="outline"
            onClick={() => setActiveTab("available-riders")}
            className={`flex-1 text-xs sm:flex-none sm:text-sm lg:text-base ${
              activeTab === "available-riders"
                ? "border-green-600 bg-white text-green-600"
                : ""
              }`}
          >
            <Plus className="mr-2 h-3 w-3" />
            Available Riders
          </Button>
        </div>
      </div>

      {/* Grid with cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {activeTab === "available-suppliers" ? (
          <>
            <LocationsCard
              filteredLocations={filteredLocations}
              selectedLocation={locationSupplierManagement.selectedLocation}
              selectedLocations={locationSupplierManagement.selectedLocations}
              handleLocationSelect={
                locationSupplierManagement.handleLocationSelect
              }
              handleLocationToggle={
                locationSupplierManagement.handleLocationToggle
              }
              handleSelectAllLocations={() =>
                locationSupplierManagement.handleSelectAllLocations(
                  filteredLocations,
                )
              }
              handleDeselectAllLocations={
                locationSupplierManagement.handleDeselectAllLocations
              }
              locationSearch={locationSearch}
              setLocationSearch={setLocationSearch}
              handleToggleVerification={
                locationSupplierManagement.handleToggleVerification
              }
              selectedVerified={locationSupplierManagement.selectedVerified}
              selectedUnverified={locationSupplierManagement.selectedUnverified}
              openModal={openModal}
              isLoading={false}
            />
            <AssignedSuppliersCard
              assignedSuppliers={assignedSuppliers}
              selectedSuppliers={locationSupplierManagement.selectedSuppliers}
              selectedLocation={locationSupplierManagement.selectedLocation}
              handleSupplierToggle={
                locationSupplierManagement.handleSupplierToggle
              }
              handleSelectAllSuppliers={
                locationSupplierManagement.handleSelectAllSuppliers
              }
              handleDeselectAllSuppliers={
                locationSupplierManagement.handleDeselectAllSuppliers
              }
              openModal={(action) =>
                openModal(action, locationSupplierManagement.selectedSuppliers)
              }
              assignedSearch={assignedSupplierSearch}
              setAssignedSearch={setAssignedSupplierSearch}
              assignedCategory={assignedSupplierCategory}
              setAssignedCategory={setAssignedSupplierCategory}
              isLoading={loadingSuppliers}
            />
            <AvailableSuppliersCard
              availableSuppliers={availableSuppliers}
              selectedSuppliers={locationSupplierManagement.selectedSuppliers}
              selectedLocation={locationSupplierManagement.selectedLocation}
              handleSupplierToggle={
                locationSupplierManagement.handleSupplierToggle
              }
              handleSelectAllSuppliers={
                locationSupplierManagement.handleSelectAllSuppliers
              }
              handleDeselectAllSuppliers={
                locationSupplierManagement.handleDeselectAllSuppliers
              }
              openModal={(action) =>
                openModal(action, locationSupplierManagement.selectedSuppliers)
              }
              availableSearch={availableSupplierSearch}
              setAvailableSearch={setAvailableSupplierSearch}
              availableCategory={availableSupplierCategory}
              setAvailableCategory={setAvailableSupplierCategory}
              isLoading={loadingSuppliers}
            />
          </>
        ) : activeTab === "assigned-riders" ? (
          <>
            <LocationsCard
              filteredLocations={filteredLocations}
              selectedLocation={locationSupplierManagement.selectedLocation}
              selectedLocations={locationSupplierManagement.selectedLocations}
              handleLocationSelect={
                locationSupplierManagement.handleLocationSelect
              }
              handleLocationToggle={
                locationSupplierManagement.handleLocationToggle
              }
              handleSelectAllLocations={() =>
                locationSupplierManagement.handleSelectAllLocations(
                  filteredLocations,
                )
              }
              handleDeselectAllLocations={
                locationSupplierManagement.handleDeselectAllLocations
              }
              locationSearch={locationSearch}
              setLocationSearch={setLocationSearch}
              handleToggleVerification={
                locationSupplierManagement.handleToggleVerification
              }
              selectedVerified={locationSupplierManagement.selectedVerified}
              selectedUnverified={locationSupplierManagement.selectedUnverified}
              openModal={openModal}
              isLoading={false}
            />
            <SuppliersCard
              filteredSuppliers={filteredSuppliersForRider}
              selectedSupplier={riderManagement.selectedSupplier}
              selectedSuppliers={riderManagement.selectedSuppliers}
              handleSupplierSelect={riderManagement.handleSupplierSelect}
              handleSupplierToggle={riderManagement.handleSupplierToggle}
              handleSelectAllSuppliers={() =>
                riderManagement.handleSelectAllSuppliers(
                  filteredSuppliersForRider,
                )
              }
              handleDeselectAllSuppliers={
                riderManagement.handleDeselectAllSuppliers
              }
              supplierSearch={supplierSearch}
              setSupplierSearch={setSupplierSearch}
              handleToggleVerification={
                riderManagement.handleToggleVerification
              }
              selectedVerified={riderManagement.selectedVerified}
              selectedUnverified={riderManagement.selectedUnverified}
              openModal={openModal}
              supplierCategory={supplierCategory}
              setSupplierCategory={setSupplierCategory}
              isLoading={loadingSuppliers}
            />
            <AssignedRidersCard
              assignedRiders={assignedRiders}
              selectedRiders={riderManagement.selectedRiders}
              selectedSupplier={riderManagement.selectedSupplier}
              handleRiderToggle={riderManagement.handleRiderToggle}
              handleSelectAllRiders={riderManagement.handleSelectAllRiders}
              handleDeselectAllRiders={riderManagement.handleDeselectAllRiders}
              openModal={(action) =>
                openModal(action, riderManagement.selectedRiders)
              }
              assignedSearch={assignedRiderSearch}
              setAssignedSearch={setAssignedRiderSearch}
              vehicleFilter={assignedVehicleFilter}
              setVehicleFilter={setAssignedVehicleFilter}
              isLoading={loadingRiders}
            />
          </>
        ) : (
          <>
            <LocationsCard
              filteredLocations={filteredLocations}
              selectedLocation={locationSupplierManagement.selectedLocation}
              selectedLocations={locationSupplierManagement.selectedLocations}
              handleLocationSelect={
                locationSupplierManagement.handleLocationSelect
              }
              handleLocationToggle={
                locationSupplierManagement.handleLocationToggle
              }
              handleSelectAllLocations={() =>
                locationSupplierManagement.handleSelectAllLocations(
                  filteredLocations,
                )
              }
              handleDeselectAllLocations={
                locationSupplierManagement.handleDeselectAllLocations
              }
              locationSearch={locationSearch}
              setLocationSearch={setLocationSearch}
              handleToggleVerification={
                locationSupplierManagement.handleToggleVerification
              }
              selectedVerified={locationSupplierManagement.selectedVerified}
              selectedUnverified={locationSupplierManagement.selectedUnverified}
              openModal={openModal}
              isLoading={false}
            />
            <SuppliersCard
              filteredSuppliers={filteredSuppliersForRider}
              selectedSupplier={riderManagement.selectedSupplier}
              selectedSuppliers={riderManagement.selectedSuppliers}
              handleSupplierSelect={riderManagement.handleSupplierSelect}
              handleSupplierToggle={riderManagement.handleSupplierToggle}
              handleSelectAllSuppliers={() =>
                riderManagement.handleSelectAllSuppliers(
                  filteredSuppliersForRider,
                )
              }
              handleDeselectAllSuppliers={
                riderManagement.handleDeselectAllSuppliers
              }
              supplierSearch={supplierSearch}
              setSupplierSearch={setSupplierSearch}
              handleToggleVerification={
                riderManagement.handleToggleVerification
              }
              selectedVerified={riderManagement.selectedVerified}
              selectedUnverified={riderManagement.selectedUnverified}
              openModal={openModal}
              supplierCategory={supplierCategory}
              setSupplierCategory={setSupplierCategory}
              isLoading={loadingSuppliers}
            />
            <AvailableRidersCard
              availableRiders={availableRiders}
              selectedRiders={riderManagement.selectedRiders}
              selectedSupplier={riderManagement.selectedSupplier}
              handleRiderToggle={riderManagement.handleRiderToggle}
              handleSelectAllRiders={riderManagement.handleSelectAllRiders}
              handleDeselectAllRiders={riderManagement.handleDeselectAllRiders}
              openModal={(action) =>
                openModal(action, riderManagement.selectedRiders)
              }
              availableSearch={availableRiderSearch}
              setAvailableSearch={setAvailableRiderSearch}
              vehicleFilter={availableVehicleFilter}
              setVehicleFilter={setAvailableVehicleFilter}
              isLoading={loadingRiders}
            />
          </>
        )}
      </div>

      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        actionType={modalAction ?? "add"}
      />
    </div>
  );
}