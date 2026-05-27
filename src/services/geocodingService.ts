import axios from "axios";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

export interface GeocodingResult {
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode: string;
  type: string;
}

function parseCoordinates(input: string): { latitude: number; longitude: number } | null {
  // Support "lat,lon" or "lat, lon" formats
  const match = input.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lon = parseFloat(match[2]);
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      return { latitude: lat, longitude: lon };
    }
  }
  return null;
}

export async function geocodeLocation(location: string): Promise<GeocodingResult> {
  const trimmed = location.trim();

  // Check for direct coordinate input
  const coords = parseCoordinates(trimmed);
  if (coords) {
    // Reverse geocode to get place name
    const { data } = await axios.get(`${NOMINATIM_BASE}/reverse`, {
      params: { lat: coords.latitude, lon: coords.longitude, format: "json" },
      headers: { "User-Agent": "WeatherApp/1.0 (PM Accelerator Assessment)" },
    });
    return {
      name: data.name || data.display_name?.split(",")[0] || `${coords.latitude}, ${coords.longitude}`,
      displayName: data.display_name || `${coords.latitude}, ${coords.longitude}`,
      latitude: coords.latitude,
      longitude: coords.longitude,
      country: data.address?.country || "",
      countryCode: data.address?.country_code?.toUpperCase() || "",
      type: "coordinates",
    };
  }

  const { data } = await axios.get(`${NOMINATIM_BASE}/search`, {
    params: {
      q: trimmed,
      format: "json",
      limit: 1,
      addressdetails: 1,
    },
    headers: { "User-Agent": "WeatherApp/1.0 (PM Accelerator Assessment)" },
  });

  if (!data || data.length === 0) {
    throw new Error(`Location "${location}" not found. Please try a different search term.`);
  }

  const result = data[0];
  const addressParts = result.address || {};
  const name =
    addressParts.city ||
    addressParts.town ||
    addressParts.village ||
    addressParts.county ||
    result.name ||
    result.display_name.split(",")[0];

  return {
    name,
    displayName: result.display_name,
    latitude: parseFloat(result.lat),
    longitude: parseFloat(result.lon),
    country: addressParts.country || "",
    countryCode: addressParts.country_code?.toUpperCase() || "",
    type: result.type || "place",
  };
}
