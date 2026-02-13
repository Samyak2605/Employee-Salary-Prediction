import { resolveImageURL } from "@/lib/utils";
import type { Banner, ApiBanner } from "@/types/banner";

export async function fetchBanners(): Promise<Banner[]> {
  const res = await fetch("/api/banners");

  if (!res.ok) {
    throw new Error("Failed to fetch banners");
  }

  const apiResponse = await res.json();
  const apiData: ApiBanner[] = apiResponse?.data ?? [];

  const allBanners: Banner[] = apiData.map((item) => ({
    id: item.id,
    type: item.type ?? "generic",
    status: item.status === 1 ? "ACTIVE" : "INACTIVE",
    img: resolveImageURL(item.img),
  }));

  return allBanners;
}
