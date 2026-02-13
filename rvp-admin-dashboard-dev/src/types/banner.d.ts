// Form-level banner (used in Add/Edit modals)
export interface BannerFormData {
  img: File;
  status: string; // "0" or "1"
  type: string;
  url: string;
}

//API-level banner (as returned by backend)
export interface ApiBanner {
  id: number;
  type?: string;
  status: number;
  img: string;
  url?: string;
}

// UI-level banner (used in frontend rendering)
export interface Banner {
  id: number;
  type: string;
  status: "ACTIVE" | "INACTIVE";
  img: string;
  url?: string;
}

export type Props = {
  filters: Filters;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onFilterChange: (key: keyof Filters, value: string) => void;
  onClearFilters: () => void;
  banners: Banner[];
  onBannerAdded: () => void;
};

// Filters for search + filter UI
export type Filters = {
  status: "ACTIVE" | "INACTIVE" | "ALL";
  type: string;
};
