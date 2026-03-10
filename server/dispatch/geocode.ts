type GeocodeResult = {
  lat: number;
  lng: number;
  formattedAddress?: string;
};

export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  if (!address || address.trim().length === 0) return null;

  try {
    console.log(`[Geocoding] Attempting to geocode: "${address}"`);
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("q", address);

    console.log(`[Geocoding] Nominatim URL: ${url.toString()}`);
    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "ResQlink-Dispatch/1.0",
      },
    });

    console.log(`[Geocoding] Response status: ${response.status}`);
    if (!response.ok) {
      console.error(`[Geocoding] Failed with status ${response.status}`);
      return null;
    }

    const results = (await response.json()) as Array<any>;
    console.log(`[Geocoding] Results count: ${results?.length || 0}`);
    const top = results?.[0];
    if (!top) {
      console.warn(`[Geocoding] No results found for "${address}"`);
      return null;
    }

    const lat = Number(top.lat);
    const lng = Number(top.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      console.error(`[Geocoding] Invalid coordinates: lat=${lat}, lng=${lng}`);
      return null;
    }

    console.log(`[Geocoding] Success! lat=${lat}, lng=${lng}, display_name=${top.display_name}`);
    return {
      lat,
      lng,
      formattedAddress: top.display_name,
    };
  } catch (error) {
    console.error("[Geocoding] Error:", error);
    return null;
  }
}
