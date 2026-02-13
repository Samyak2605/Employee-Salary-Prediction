"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MapPin, Building2, CheckCircle, XCircle } from "lucide-react";
import { DeliveryLocation } from "./types";
import { cn } from "@/lib/utils";
import Loading from "@/components/loading";

interface LocationsCardProps {
  filteredLocations: DeliveryLocation[];
  selectedLocation: string | null;
  selectedLocations: string[];
  handleLocationSelect: (id: string) => void;
  handleLocationToggle: (id: string) => void;
  handleSelectAllLocations: () => void;
  handleDeselectAllLocations: () => void;
  locationSearch: string;
  setLocationSearch: (val: string) => void;
  handleToggleVerification: (ids: string[], toVerified: boolean) => void;
  selectedVerified: string[];
  selectedUnverified: string[];
  openModal: (action: "verify" | "unverify", payload: string[]) => void;
  isLoading?: boolean;
}

export default function LocationsCard({
  filteredLocations,
  selectedLocation,
  selectedLocations,
  handleLocationSelect,
  handleLocationToggle,
  handleSelectAllLocations,
  handleDeselectAllLocations,
  locationSearch,
  setLocationSearch,
  openModal,
  isLoading = false,
}: LocationsCardProps) {
  const selectedVerified = selectedLocations.filter((id) =>
    filteredLocations.find((loc) => loc.id === id && loc.verified)
  );

  const selectedUnverified = selectedLocations.filter((id) =>
    filteredLocations.find((loc) => loc.id === id && !loc.verified)
  );

  console.log('LocationsCard rendered', { filteredLocations, selectedLocation, selectedLocations, locationSearch });

  return (
    <Card>
     <CardHeader className="pb-2 space-y-2 w-full">

  {/* ---------------- Row 1: Title ---------------- */}
  <div>
    <CardTitle
      className="
        flex items-center gap-1
        text-[10px] sm:text-[11px] md:text-sm
        font-semibold whitespace-nowrap
      "
    >
      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      Delivery Locations
    </CardTitle>
  </div>

  {/* ---------------- Row 2: Search Input ---------------- */}
  <Input
    placeholder="Search locations..."
    value={locationSearch}
    onChange={(e) => setLocationSearch(e.target.value)}
    className="
      w-full sm:max-w-md
      text-[9px] sm:text-[10px] md:text-xs
      h-9 sm:h-9 md:h-9
    "
  />

  {/* ---------------- Row 3: Action Buttons ---------------- */}
  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full">

    {/* Select All */}
    <Button
      variant="ghost"
      size="sm"
      className="
        px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
        sm:px-2 md:px-3 lg:px-3
        sm:py-1 md:py-1.5 lg:py-2
        whitespace-nowrap border border-black
      "
      onClick={handleSelectAllLocations}
      disabled={selectedLocations.length === filteredLocations.length || isLoading}
    >
      Select All
    </Button>

    {/* Clear */}
    <Button
      variant="ghost"
      size="sm"
      className="
        px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
        sm:px-2 md:px-3 lg:px-3
        sm:py-1 md:py-1.5 lg:py-2
        whitespace-nowrap border border-red-800 text-red-800
      "
      onClick={handleDeselectAllLocations}
      disabled={selectedLocations.length === 0 || isLoading}
    >
      Clear
    </Button>

    {/* Conditional Action Buttons */}
    {selectedLocations.length > 0 && (
      <>
        {selectedVerified.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="
              px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
              sm:px-2 md:px-3 lg:px-3
              sm:py-1 md:py-1.5 lg:py-2
              whitespace-nowrap
              bg-red-200 border border-red-600 text-black
            "
            onClick={() => openModal('unverify', selectedVerified)}
            disabled={isLoading}
          >
            Mark as Unverified
          </Button>
        )}

        {selectedUnverified.length > 0 && (
          <Button
            size="sm"
            className="
              px-2 py-1 text-[9px] sm:text-[10px] md:text-xs
              sm:px-2 md:px-3 lg:px-3
              sm:py-1 md:py-1.5 lg:py-2
              whitespace-nowrap
              bg-green-200 border border-green-600 text-black
            "
            onClick={() => openModal('verify', selectedUnverified)}
            disabled={isLoading}
          >
            Mark as Verified
          </Button>
        )}
      </>
    )}

  </div>

</CardHeader>


      <CardContent className="space-y-2 max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loading/>
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            No locations found
          </div>
        ) : (
          filteredLocations.map((location) => (
            <div
              key={location.id}
              className={cn(
                "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50",
                selectedLocation === location.id &&
                  "bg-primary/10 border-primary",
                selectedLocations.includes(location.id) &&
                  "ring-2 ring-primary/20"
              )}
              onClick={() => handleLocationSelect(location.id)}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={selectedLocations.includes(location.id)}
                  onCheckedChange={() => handleLocationToggle(location.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm truncate">
                      {location.name}
                    </h4>
                    {location.verified ? (
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {location.address}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Building2 className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {location.city}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {/* Always use supplierCount which comes from API (now fixed) or verified accurate count */}
                      {location.supplierCount ?? 0} suppliers
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}