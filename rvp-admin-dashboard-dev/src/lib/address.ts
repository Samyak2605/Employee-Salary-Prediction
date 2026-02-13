export interface FormatAddressParams {
  houseNumber?: string | null;
  floor?: string | null;
  building?: string | null;
  landmark?: string | null;
  locality?: string | null;
  formatted: string | null;
  city: string;
  state?: string;
  pincode?: number | string | null;
}

export function formatAddress({
  houseNumber,
  floor,
  building,
  landmark,
  locality,
  formatted,
  city,
  state,
  pincode,
}: FormatAddressParams) {
  const parts = [
    houseNumber && `H No - ${houseNumber}`,
    floor && `floor ${floor}`,
    building,
    landmark && `near ${landmark}`,
    locality,
    formatted,
    city,
    state,
    pincode,
  ];

  return parts.filter(Boolean).join(", ");
}
