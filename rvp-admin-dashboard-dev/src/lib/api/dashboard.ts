export const dashboardApi = {
  getSummary: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    params.append("action", "summary");
    if (startDate) params.append("from", startDate);
    if (endDate) params.append("to", endDate);
    
    const res = await fetch(`/api/dashboard-statistics?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch summary data");
    const data = await res.json();
    return data.data.cardsData;
  },

 

   getDeliveries: async () => {
    const res = await fetch(`/api/dashboard-statistics?action=deliveries`);
    if (!res.ok) throw new Error("Failed to fetch deliveries");
    const data = await res.json();
    return data.data.todayDeliveries;
  },

  getFarmVisits: async () => {
    const res = await fetch(`/api/dashboard-statistics?action=farm_visit`);
    if (!res.ok) throw new Error("Failed to fetch farm visits");
    const data = await res.json();
    return data.data.farmVisits;
  },

  getVacationHistory: async () => {
    const res = await fetch(
      `/api/dashboard-statistics?action=vacation_history`,
    );
    if (!res.ok) throw new Error("Failed to fetch Vacation History");
    const data = await res.json();
    return data.data.vacationHistory;
  },

  getMilkTests: async () => {
    const res = await fetch(`/api/dashboard-statistics?action=milk_test`);
    if (!res.ok) throw new Error("Failed to fetch milk tests");
    const data = await res.json();
    return data.data.milkTestRequests;
  },

  getActiveVacationsToday: async () => {
    const res = await fetch(`/api/dashboard-statistics?action=active_vacations`);
    if (!res.ok) throw new Error("Failed to fetch active vacations");
    const data = await res.json();
    return data.data.activeVacationsToday;
  },
};
