import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Safety thresholds based on marine standards (from notebook)
const SAFETY_LIMITS = {
  wave_height_max: 3.0,          // meters
  wind_wave_height_max: 2.5,     // meters
  wind_wave_peak_period: 10.0,   // seconds
  sea_level_height_msl: 2.0,     // meters
  ocean_current_velocity: 1.5,   // m/s
};

// Port depth database
const PORT_DEPTHS: Record<string, { lat: number; lon: number; depth: number }> = {
  "Singapore": { lat: 1.3521, lon: 103.8198, depth: 18 },
  "Shanghai": { lat: 31.2304, lon: 121.4737, depth: 15 },
  "Rotterdam": { lat: 51.9244, lon: 4.4777, depth: 20 },
  "Hamburg": { lat: 53.5511, lon: 9.9937, depth: 17 },
  "Los Angeles": { lat: 33.7405, lon: -118.2775, depth: 16 },
  "New York": { lat: 40.6840, lon: -74.0062, depth: 14 },
  "Tokyo": { lat: 35.6561, lon: 139.7514, depth: 15 },
  "Dubai": { lat: 25.2655, lon: 55.3090, depth: 15 },
  "Mumbai": { lat: 18.9440, lon: 72.8230, depth: 15 },
  "Hong Kong": { lat: 22.3080, lon: 114.2250, depth: 17 },
};

// Calculate risk percentage (0-200%) - from notebook
function calculateRisk(value: number, limit: number): number {
  if (value <= limit) {
    return (value / limit) * 100; // Safe range: 0-100%
  } else {
    const excess = value - limit;
    return Math.min(100 + (excess / limit * 100), 200); // Danger range: 100-200%
  }
}

// Fetch marine weather data
async function fetchMarineData(lat: number, lon: number) {
  const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&daily=wave_height_max,wind_wave_height_max&hourly=wave_height,wave_direction,ocean_current_direction,ocean_current_velocity,wind_wave_peak_period&current=ocean_current_velocity,wind_wave_peak_period,sea_level_height_msl&timezone=auto`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Marine API error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching marine data:', error);
    return null;
  }
}

// Analyze hazards and calculate risks - enhanced from notebook
function analyzeHazards(data: any, shipDraft: number, portDepth: number, portLat: number, portLon: number) {
  const hazards = [];
  const risks: Record<string, number> = {};

  // Check ship draft vs port depth
  if (shipDraft > portDepth) {
    hazards.push({
      name: "Draft Exceeds Port Depth",
      risk: 100,
      description: `Ship draft (${shipDraft}m) exceeds port maximum depth (${portDepth}m). Docking not recommended.`,
      icon: "AlertTriangle"
    });
  } else if (shipDraft > portDepth * 0.8) {
    const risk = ((shipDraft / portDepth) * 100);
    hazards.push({
      name: "Shallow Water Warning",
      risk: Math.round(risk),
      description: `Ship draft is ${Math.round((shipDraft / portDepth) * 100)}% of port depth. Exercise caution.`,
      icon: "Anchor"
    });
  }

  // Analyze daily wave data
  const daily = data?.daily || {};
  if (daily.wave_height_max && daily.wave_height_max[0] != null) {
    const waveHeight = daily.wave_height_max[0];
    const risk = calculateRisk(waveHeight, SAFETY_LIMITS.wave_height_max);
    risks.wave_height_max = risk;

    if (risk > 100) {
      hazards.push({
        name: "High Wave Alert",
        risk: Math.round(risk),
        description: `Maximum wave height ${waveHeight.toFixed(1)}m exceeds safe limit of ${SAFETY_LIMITS.wave_height_max}m.`,
        icon: "Waves"
      });
    } else if (risk > 70) {
      hazards.push({
        name: "Moderate Wave Conditions",
        risk: Math.round(risk),
        description: `Wave height ${waveHeight.toFixed(1)}m approaching safe limit. Monitor conditions.`,
        icon: "Waves"
      });
    }
  }

  if (daily.wind_wave_height_max && daily.wind_wave_height_max[0] != null) {
    const windWaveHeight = daily.wind_wave_height_max[0];
    const risk = calculateRisk(windWaveHeight, SAFETY_LIMITS.wind_wave_height_max);
    risks.wind_wave_height_max = risk;

    if (risk > 100) {
      hazards.push({
        name: "Strong Wind Waves",
        risk: Math.round(risk),
        description: `Wind-driven waves ${windWaveHeight.toFixed(1)}m exceed safe limit of ${SAFETY_LIMITS.wind_wave_height_max}m.`,
        icon: "AlertTriangle"
      });
    }
  }

  // Analyze current conditions
  const current = data?.current || {};
  
  if (current.ocean_current_velocity != null) {
    const currentVelocity = current.ocean_current_velocity;
    const risk = calculateRisk(currentVelocity, SAFETY_LIMITS.ocean_current_velocity);
    risks.ocean_current_velocity = risk;

    if (risk > 100) {
      hazards.push({
        name: "Strong Ocean Currents",
        risk: Math.round(risk),
        description: `Ocean current velocity ${currentVelocity.toFixed(1)}m/s exceeds safe limit. Navigation caution required.`,
        icon: "Ship"
      });
    }
  }

  if (current.wind_wave_peak_period != null) {
    const wavePeriod = current.wind_wave_peak_period;
    const risk = calculateRisk(wavePeriod, SAFETY_LIMITS.wind_wave_peak_period);
    risks.wind_wave_peak_period = risk;

    if (risk > 100) {
      hazards.push({
        name: "Irregular Wave Period",
        risk: Math.round(risk),
        description: `Wave period ${wavePeriod.toFixed(1)}s indicates potentially hazardous sea state.`,
        icon: "Waves"
      });
    }
  }

  if (current.sea_level_height_msl != null) {
    const seaLevel = Math.abs(current.sea_level_height_msl);
    const risk = calculateRisk(seaLevel, SAFETY_LIMITS.sea_level_height_msl);
    risks.sea_level_height_msl = risk;

    if (risk > 100) {
      hazards.push({
        name: "Abnormal Sea Level",
        risk: Math.round(risk),
        description: `Sea level deviation ${seaLevel.toFixed(2)}m from mean. Possible storm surge or tide anomaly.`,
        icon: "AlertTriangle"
      });
    }
  }

  // Piracy risk based on geographic zones
  const piracyRiskZones = [
    { minLat: 10, maxLat: 15, minLon: 43, maxLon: 52, risk: 80, name: "Gulf of Aden" },
    { minLat: 1, maxLat: 6, minLon: 98, maxLon: 105, risk: 60, name: "Malacca Strait" },
    { minLat: -5, maxLat: 10, minLon: -10, maxLon: 10, risk: 70, name: "West Africa" },
  ];

  for (const zone of piracyRiskZones) {
    if (portLat >= zone.minLat && portLat <= zone.maxLat && 
        portLon >= zone.minLon && portLon <= zone.maxLon) {
      hazards.push({
        name: "Piracy Risk Zone",
        risk: zone.risk,
        description: `Vessel approaching ${zone.name}, a known piracy risk area. Enhanced security measures recommended.`,
        icon: "AlertTriangle"
      });
      break;
    }
  }

  // Port congestion simulation
  if (Math.random() > 0.7) {
    hazards.push({
      name: "Port Congestion",
      risk: Math.round(40 + Math.random() * 30),
      description: "High vessel traffic reported. Expect delays in berthing and cargo operations.",
      icon: "Ship"
    });
  }

  // If no hazards detected
  if (hazards.length === 0) {
    hazards.push({
      name: "All Clear",
      risk: 0,
      description: "No significant hazards detected. Conditions are favorable for safe passage.",
      icon: "Ship"
    });
  }

  return { hazards, risks };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { portName, shipDraft = 15, lat, lon } = await req.json();

    console.log('Hazard detection request:', { portName, shipDraft, lat, lon });

    // Get port information
    let portInfo = PORT_DEPTHS[portName];
    let coordinates = { lat: portInfo?.lat, lon: portInfo?.lon };
    
    // Use custom coordinates if provided
    if (lat != null && lon != null) {
      coordinates = { lat: parseFloat(lat), lon: parseFloat(lon) };
    }

    if (!coordinates.lat || !coordinates.lon) {
      return new Response(
        JSON.stringify({ error: 'Invalid port or coordinates' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch marine data
    const marineData = await fetchMarineData(coordinates.lat, coordinates.lon);

    if (!marineData) {
      return new Response(
        JSON.stringify({
          hazards: [{
            name: "Data Unavailable",
            risk: 0,
            description: "Unable to fetch marine weather data for this location.",
            icon: "AlertTriangle"
          }]
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Analyze hazards
    const portDepth = portInfo?.depth || 15;
    const { hazards, risks } = analyzeHazards(
      marineData, 
      shipDraft, 
      portDepth,
      coordinates.lat,
      coordinates.lon
    );

    console.log('Hazards detected:', hazards.length, 'Risk metrics:', Object.keys(risks).length);

    return new Response(
      JSON.stringify({ 
        hazards,
        risks,
        location: {
          lat: coordinates.lat,
          lon: coordinates.lon,
          portName: portName || 'Custom Location'
        },
        safetyLimits: SAFETY_LIMITS,
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in hazard-detection function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error",
        hazards: [{
          name: "System Error",
          risk: 0,
          description: "Unable to perform hazard analysis. Please try again.",
          icon: "AlertTriangle"
        }]
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
