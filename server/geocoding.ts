import { Request, Response } from "express";

// Mock reverse geocoding - converts lat/lng to address
export async function handleReverseGeocode(req: Request, res: Response) {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        error: "missing_params",
        message: "Latitude and longitude are required"
      });
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        error: "invalid_params",
        message: "Invalid latitude or longitude"
      });
    }

    console.log(`[Reverse Geocode] Converting lat=${latitude}, lng=${longitude} to address`);

    // For MVP, use mock reverse geocoding with realistic location names
    const address = mockReverseGeocode(latitude, longitude);

    console.log(`[Reverse Geocode] Resolved to: ${address}`);

    res.json({ address, lat: latitude, lng: longitude });
  } catch (error) {
    console.error("[Reverse Geocode] Error:", error);
    res.status(500).json({
      error: "geocoding_failed",
      message: "Failed to reverse geocode coordinates"
    });
  }
}

// Mock reverse geocoding - converts lat/lng to address
function mockReverseGeocode(lat: number, lng: number): string {
  // Simulate different locations based on coordinates
  // In production, use Google Maps Geocoding API or similar service

  // Specific neighborhood mappings with lat/lng ranges for Chennai and other cities
  const neighborhoods: {
    name: string;
    city: string;
    lat: { min: number; max: number };
    lng: { min: number; max: number };
  }[] = [
    // Chennai Neighborhoods
    {
      name: "Jeppiar Institute of Technology Area",
      city: "Chennai",
      lat: { min: 12.87, max: 12.90 },
      lng: { min: 79.85, max: 79.89 }
    },
    {
      name: "Pallavaram",
      city: "Chennai",
      lat: { min: 12.91, max: 12.98 },
      lng: { min: 80.10, max: 80.20 }
    },
    {
      name: "Marina Beach",
      city: "Chennai",
      lat: { min: 13.04, max: 13.07 },
      lng: { min: 80.26, max: 80.29 }
    },
    {
      name: "Mount Road",
      city: "Chennai",
      lat: { min: 13.06, max: 13.10 },
      lng: { min: 80.25, max: 80.30 }
    },
    {
      name: "Anna Salai",
      city: "Chennai",
      lat: { min: 13.05, max: 13.09 },
      lng: { min: 80.24, max: 80.28 }
    },
    {
      name: "Adyar",
      city: "Chennai",
      lat: { min: 13.00, max: 13.06 },
      lng: { min: 80.24, max: 80.28 }
    },
    {
      name: "Besant Nagar",
      city: "Chennai",
      lat: { min: 12.98, max: 13.04 },
      lng: { min: 80.24, max: 80.28 }
    },
    {
      name: "T. Nagar",
      city: "Chennai",
      lat: { min: 13.02, max: 13.07 },
      lng: { min: 80.20, max: 80.26 }
    },
    {
      name: "Thousands Lights",
      city: "Chennai",
      lat: { min: 13.03, max: 13.08 },
      lng: { min: 80.22, max: 80.27 }
    },
    {
      name: "Mylapore",
      city: "Chennai",
      lat: { min: 12.99, max: 13.04 },
      lng: { min: 80.26, max: 80.32 }
    },
    {
      name: "Velachery",
      city: "Chennai",
      lat: { min: 12.96, max: 13.02 },
      lng: { min: 80.20, max: 80.26 }
    },
    {
      name: "Ashok Nagar",
      city: "Chennai",
      lat: { min: 12.98, max: 13.02 },
      lng: { min: 80.14, max: 80.20 }
    },
    // Bangalore Neighborhoods
    {
      name: "Indiranagar",
      city: "Bangalore",
      lat: { min: 12.97, max: 13.00 },
      lng: { min: 77.64, max: 77.68 }
    },
    {
      name: "Koramangala",
      city: "Bangalore",
      lat: { min: 12.93, max: 12.96 },
      lng: { min: 77.62, max: 77.66 }
    },
    {
      name: "Whitefield",
      city: "Bangalore",
      lat: { min: 12.96, max: 13.00 },
      lng: { min: 77.74, max: 77.80 }
    },
    // Hyderabad Neighborhoods
    {
      name: "Hitech City",
      city: "Hyderabad",
      lat: { min: 17.36, max: 17.40 },
      lng: { min: 78.40, max: 78.44 }
    },
    {
      name: "Banjara Hills",
      city: "Hyderabad",
      lat: { min: 17.38, max: 17.42 },
      lng: { min: 78.47, max: 78.51 }
    }
  ];

  // Find matching neighborhood based on coordinates
  for (const neighborhood of neighborhoods) {
    if (
      lat >= neighborhood.lat.min &&
      lat <= neighborhood.lat.max &&
      lng >= neighborhood.lng.min &&
      lng <= neighborhood.lng.max
    ) {
      console.log(`[Reverse Geocode] Matched neighborhood: ${neighborhood.name}, ${neighborhood.city}`);
      return `${neighborhood.name}, ${neighborhood.city}`;
    }
  }

  // Fallback: Generic location if not in mapped neighborhoods
  const genAreas = [
    "Downtown District",
    "Business District",
    "Residential Area",
    "Market Area",
    "Industrial Zone",
    "Park Area",
    "Hospital Area",
    "Shopping District"
  ];

  const area = genAreas[Math.floor(Math.random() * genAreas.length)];
  return `${area} - Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
}

// Optional: Real reverse geocoding with Google Maps API (commented for MVP)
/*
async function realReverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_MAPS_API_KEY environment variable not set");
    }

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );

    if (!response.ok) {
      throw new Error(`Google Maps API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.results && data.results.length > 0) {
      return data.results[0].formatted_address;
    }

    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch (error) {
    console.error("[Real Reverse Geocode] Error:", error);
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}
*/
