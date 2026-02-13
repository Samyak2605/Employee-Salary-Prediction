export async function fetchCities(): Promise<City[]> {
  const response = await fetch("/api/location/city");
  if (!response.ok) {
    throw new Error("Failed to fetch cities");
  }
  const result = await response.json();
  return result.data;
}
