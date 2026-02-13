import { getSettings } from "@/data-access/settings";

export type Settings = Awaited<ReturnType<typeof getSettings>>[number];
