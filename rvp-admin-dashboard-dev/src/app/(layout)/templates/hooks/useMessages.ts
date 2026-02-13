import { useQuery } from "@tanstack/react-query";
import { fetchTemplates } from "@/lib/api/messages";
import { transformFacebookTemplate } from "../utils/template-utils";
import type { Template } from "@/types/messages";
import type { FacebookTemplate } from "@/types/messages";

export interface UseMessagesReturn {
  templates: Template[];
  facebookTemplates: FacebookTemplate[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Custom hook for fetching WhatsApp message templates using TanStack Query
 */
export function useMessages(): UseMessagesReturn {
  const {
    data: facebookTemplates = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<FacebookTemplate[]>({
    queryKey: ["whatsapp-templates"],
    queryFn: () => fetchTemplates(),
    staleTime: 5 * 60 * 1000, // 5 minutes - templates don't change frequently
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });

  // Transform Facebook templates to UI templates
  const templates: Template[] = facebookTemplates.map(transformFacebookTemplate);

  return {
    templates,
    facebookTemplates,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  };
}

