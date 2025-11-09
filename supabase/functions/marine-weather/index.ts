import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEOCODE_API_KEY = "4984c38191a36c76119d25ab944f1a1a";

async function geocodeLocation(locationName: string): Promise<{ lat: number; lon: number; name: string; country: string } | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(locationName)}&limit=1&appid=${GEOCODE_API_KEY}`,
      { signal: controller.signal }
    );
    
    clearTimeout(timeoutId);
    
    if (!response.ok) throw new Error("Geocoding failed");
    
    const results = await response.json();
    if (results && results.length > 0) {
      return { 
        lat: results[0].lat, 
        lon: results[0].lon,
        name: results[0].name,
        country: results[0].country
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    let lat = body.lat;
    let lon = body.lon;
    let locationName = body.location;
    let geocodedName = "";
    let geocodedCountry = "";

    // If location name is provided, geocode it first
    if (locationName && (!lat || !lon)) {
      console.log(`Geocoding location: ${locationName}`);
      const coords = await geocodeLocation(locationName);
      
      if (!coords) {
        return new Response(
          JSON.stringify({ error: `Could not find location: ${locationName}` }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      lat = coords.lat;
      lon = coords.lon;
      geocodedName = coords.name;
      geocodedCountry = coords.country;
      console.log(`Geocoded ${locationName} to: ${lat}, ${lon}`);
    }

    if (!lat || !lon) {
      return new Response(
        JSON.stringify({ error: 'Either location name OR latitude and longitude are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&daily=wave_height_max,wind_wave_period_max,wind_wave_height_max&hourly=wave_height,wave_direction,wind_wave_peak_period,wind_wave_height,wind_wave_direction,ocean_current_direction,ocean_current_velocity&current=ocean_current_direction&timezone=auto`;

    console.log(`Fetching marine data for: ${lat}, ${lon}`);
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Marine API error: ${response.status}`);
    }

    const data = await response.json();

    return new Response(
      JSON.stringify({ 
        daily: data.daily || {}, 
        hourly: data.hourly || {},
        current: data.current || {},
        location: geocodedName ? `${geocodedName}, ${geocodedCountry}` : null,
        coordinates: { lat, lon }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in marine-weather function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
