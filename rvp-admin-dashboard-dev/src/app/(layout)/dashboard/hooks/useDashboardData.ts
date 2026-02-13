import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../../../../lib/api/dashboard";

export const useSummaryData = (startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ["dashboard-summary", startDate, endDate],
    queryFn: () => dashboardApi.getSummary(startDate, endDate),
    staleTime: 1000 * 60 * 5,
  });
};
export const useDeliveriesData = () => {
  return useQuery({
    queryKey: ["dashboard-deliveries"],
    queryFn: dashboardApi.getDeliveries,
    refetchInterval: 1000 * 60 * 2,
  });
};

export const useVacationHistoryData = () => {
  return useQuery({
    queryKey: ["dashboard-vacation-history"],
    queryFn: dashboardApi.getVacationHistory,
    refetchInterval: 1000 * 60 * 2,
  });
};

export const useFarmVisitsData = () => {
  return useQuery({
    queryKey: ["dashboard-farm-visits"],
    queryFn: dashboardApi.getFarmVisits,
  });
};

export const useMilkTestsData = () => {
  return useQuery({
    queryKey: ["dashboard-milk-tests"],
    queryFn: dashboardApi.getMilkTests,
  });
};

export const useActiveVacationsData = () => {
  return useQuery({
    queryKey: ["dashboard-active-vacations"],
    queryFn: dashboardApi.getActiveVacationsToday,
    refetchInterval: 1000 * 60 * 2, // Refetch every 2 minutes for real-time updates
  });
};