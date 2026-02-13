import { useMemo } from "react";
import { DeliveryLocation } from "../components/types";

export const useLocationFilters = (
  locations: DeliveryLocation[],
  locationSearch: string,
  showVerifiedOnly: boolean | null,
) => {
  const filteredLocations = useMemo(() => {
    const searchLower = locationSearch.toLowerCase();
    
    return locations.filter((location) => {
      if (showVerifiedOnly !== null && location.verified !== showVerifiedOnly) {
        return false;
      }

      if (!locationSearch) {
        return true;
      }

      const nameMatch =
        location.name?.toLowerCase().includes(searchLower) ?? false;
      const cityMatch =
        location.city?.toLowerCase().includes(searchLower) ?? false;
      const pincodeMatch = location.pincode?.toString().toLowerCase().includes(searchLower) ?? false;

      return nameMatch || cityMatch || pincodeMatch;
    });
  }, [locations, locationSearch, showVerifiedOnly]);

  return { filteredLocations };
};
