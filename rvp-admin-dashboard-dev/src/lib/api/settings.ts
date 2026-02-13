import { Settings } from "@/types/misc";

export async function fetchSettings(): Promise<Settings> {
  const response = await fetch("/api/settings");
  if (!response.ok) {
    throw new Error("Failed to fetch settings");
  }
  const result = await response.json();
  return result.data;
}
