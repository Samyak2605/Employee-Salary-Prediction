// Form-level vacation (used in Add/Edit modals)
export interface VacationFormData {
  name: string;
  mobile: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: string;
}

// API-level vacation (response from backend)
export interface ApiVacation {
  id: number;
  name: string;
  mobile: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: string;
}

// UI-level vacation (frontend display form)
export interface Vacation {
  id: number;
  name: string;
  mobile: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: string
}
