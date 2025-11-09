import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const portsData: Record<string, { lat: number; lon: number; depth: number }> = {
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

async function evaluateHazards(lat: number, lon: number, shipDraft: number, portName: string, portDepth: number) {
  const warnings: Array<{ name: string; risk: number; description: string; icon: string }> = [];

  // Draft check
  if (shipDraft > portDepth) {
    warnings.push({
      name: "Shallow Water Risk",
      risk: 85,
      description: `Ship draft (${shipDraft}m) exceeds port depth (${portDepth}m)`,
      icon: "Anchor"
    });
  }

  // Fetch marine weather
  try {
    const weatherUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&daily=wave_height_max&current=wave_height`;
    const weatherResp = await fetch(weatherUrl);
    
    if (weatherResp.ok) {
      const weatherData = await weatherResp.json();
      const maxWaveHeight = weatherData.daily?.wave_height_max?.[0];
      
      if (maxWaveHeight && maxWaveHeight > 4) {
        const risk = Math.min(Math.round((maxWaveHeight / 10) * 100), 95);
        warnings.push({
          name: "Storm Risk",
          risk,
          description: `High waves detected: ${maxWaveHeight.toFixed(1)}m maximum height`,
          icon: "Waves"
        });
      }
    }
  } catch (e) {
    console.error('Weather fetch error:', e);
  }

  // Piracy risk (simulated - in production, use actual piracy data sources)
  const piracyRiskZones = ["Somalia", "Gulf of Aden", "Malacca Strait"];
  if (Math.random() < 0.15) {
    warnings.push({
      name: "Piracy Risk",
      risk: Math.round(Math.random() * 30 + 20),
      description: "Elevated piracy activity reported in surrounding waters",
      icon: "AlertTriangle"
    });
  }

  // Port congestion (simulated - in production, connect to AIS data)
  const congestionPorts = ["Singapore", "Shanghai", "Los Angeles", "Rotterdam"];
  if (congestionPorts.includes(portName) && Math.random() < 0.4) {
    warnings.push({
      name: "Port Congestion",
      risk: Math.round(Math.random() * 40 + 30),
      description: "High traffic volume - expect 2-6 hour delays",
      icon: "Ship"
    });
  }

  return warnings;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { portName, shipDraft = 15 } = await req.json();

    if (!portName) {
      return new Response(
        JSON.stringify({ error: 'Port name is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const portInfo = portsData[portName];
    
    if (!portInfo) {
      return new Response(
        JSON.stringify({ error: 'Invalid port selected', availablePorts: Object.keys(portsData) }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const hazards = await evaluateHazards(
      portInfo.lat,
      portInfo.lon,
      shipDraft,
      portName,
      portInfo.depth
    );

    return new Response(
      JSON.stringify({ 
        port: portName,
        location: { lat: portInfo.lat, lon: portInfo.lon },
        hazards,
        summary: hazards.length > 0 
          ? `${hazards.length} hazard(s) detected` 
          : "No hazards detected - safe passage"
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in hazard-detection function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
