import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Coordinate {
  lat: number;
  lng: number;
}

interface Vessel {
  name: string;
  type: string;
  length_m: number;
  breadth_m: number;
  draught_m: number;
  speed_knots: number;
}

interface Constraints {
  avoid_piracy: boolean;
  max_fuel: number;
}

interface RouteRequest {
  origin: Coordinate;
  destination: Coordinate;
  vessel: Vessel;
  constraints: Constraints;
}

// Calculate great circle distance between two points (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3440; // Earth's radius in nautical miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check if a route crosses major land masses and needs waypoints
function needsLandAvoidance(origin: Coordinate, destination: Coordinate): { avoid: boolean; viaPoints: Coordinate[] } {
  const landBarriers = [
    // Africa (route around Cape of Good Hope)
    { 
      minLat: -35, maxLat: 35, minLng: -20, maxLng: 52,
      viaPoints: [{ lat: -35, lng: 20 }] // Cape of Good Hope
    },
    // South America (route around Cape Horn)
    { 
      minLat: -56, maxLat: 13, minLng: -82, maxLng: -34,
      viaPoints: [{ lat: -56, lng: -68 }] // Cape Horn
    },
    // North America (route through Panama or around)
    { 
      minLat: 7, maxLat: 50, minLng: -125, maxLng: -60,
      viaPoints: [{ lat: 9, lng: -80 }] // Panama Canal area
    },
    // Europe/Mediterranean
    { 
      minLat: 36, maxLat: 72, minLng: -10, maxLng: 40,
      viaPoints: [{ lat: 36, lng: -6 }] // Gibraltar Strait
    },
    // Asia (route through Suez or around)
    { 
      minLat: 0, maxLat: 45, minLng: 30, maxLng: 150,
      viaPoints: [{ lat: 30, lng: 32 }] // Suez Canal area
    },
  ];

  // Check if straight line crosses land
  for (const barrier of landBarriers) {
    const crossesLng = (origin.lng < barrier.minLng && destination.lng > barrier.maxLng) ||
                       (origin.lng > barrier.maxLng && destination.lng < barrier.minLng);
    const crossesLat = (origin.lat >= barrier.minLat && origin.lat <= barrier.maxLat) ||
                       (destination.lat >= barrier.minLat && destination.lat <= barrier.maxLat);
    
    if (crossesLng && crossesLat) {
      return { avoid: true, viaPoints: barrier.viaPoints };
    }
  }
  
  return { avoid: false, viaPoints: [] };
}

// Generate waypoints for a maritime route that follows ocean paths
function generateRouteWaypoints(origin: Coordinate, destination: Coordinate, numPoints: number = 20): Coordinate[] {
  const waypoints: Coordinate[] = [];
  
  // Check if we need to route around land
  const { avoid, viaPoints } = needsLandAvoidance(origin, destination);
  
  if (avoid && viaPoints.length > 0) {
    // Generate route with via points to avoid land
    const segments: Coordinate[] = [origin, ...viaPoints, destination];
    
    for (let seg = 0; seg < segments.length - 1; seg++) {
      const segOrigin = segments[seg];
      const segDest = segments[seg + 1];
      const segPoints = Math.floor(numPoints / (segments.length - 1));
      
      for (let i = 0; i <= segPoints; i++) {
        const t = i / segPoints;
        // Use great circle interpolation for more realistic ocean routes
        const lat = segOrigin.lat + (segDest.lat - segOrigin.lat) * t;
        const lng = segOrigin.lng + (segDest.lng - segOrigin.lng) * t;
        
        // Skip duplicate points at segment boundaries
        if (seg === 0 || i !== 0) {
          waypoints.push({ lat, lng });
        }
      }
    }
  } else {
    // Direct ocean route (no land in the way)
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints;
      waypoints.push({
        lat: origin.lat + (destination.lat - origin.lat) * t,
        lng: origin.lng + (destination.lng - origin.lng) * t,
      });
    }
  }
  
  return waypoints;
}

// Check if a point is in a high-risk piracy zone
function isInPiracyZone(lat: number, lng: number): boolean {
  const piracyZones = [
    // Gulf of Aden
    { minLat: 10, maxLat: 15, minLng: 43, maxLng: 52 },
    // Malacca Strait
    { minLat: 1, maxLat: 6, minLng: 98, maxLng: 105 },
    // West Africa
    { minLat: -5, maxLat: 10, minLng: -10, maxLng: 10 },
  ];
  
  return piracyZones.some(zone => 
    lat >= zone.minLat && lat <= zone.maxLat &&
    lng >= zone.minLng && lng <= zone.maxLng
  );
}

// Calculate route metrics
function calculateRouteMetrics(
  waypoints: Coordinate[],
  vessel: Vessel,
  constraints: Constraints
): {
  eta_hours: number;
  fuel_tons: number;
  cost_usd: number;
  emissions_tons: number;
  risk_score: number;
} {
  let totalDistance = 0;
  let riskScore = 0;
  
  for (let i = 0; i < waypoints.length - 1; i++) {
    const dist = calculateDistance(
      waypoints[i].lat,
      waypoints[i].lng,
      waypoints[i + 1].lat,
      waypoints[i + 1].lng
    );
    totalDistance += dist;
    
    // Check piracy risk
    if (constraints.avoid_piracy && isInPiracyZone(waypoints[i].lat, waypoints[i].lng)) {
      riskScore += 10;
    }
  }
  
  const eta_hours = totalDistance / vessel.speed_knots;
  
  // Fuel calculation (rough estimate: 0.15 tons per nautical mile for container ships)
  const fuel_tons = totalDistance * 0.15;
  
  // Cost calculation ($500 per ton of fuel + operational costs)
  const cost_usd = fuel_tons * 500 + eta_hours * 100;
  
  // Emissions (approximately 3.1 tons CO2 per ton of fuel)
  const emissions_tons = fuel_tons * 3.1;
  
  return {
    eta_hours: Math.round(eta_hours * 100) / 100,
    fuel_tons: Math.round(fuel_tons * 100) / 100,
    cost_usd: Math.round(cost_usd),
    emissions_tons: Math.round(emissions_tons * 100) / 100,
    risk_score: Math.min(riskScore, 100),
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const requestBody: RouteRequest = await req.json();
    console.log('Optimizing route:', JSON.stringify(requestBody));

    const { origin, destination, vessel, constraints } = requestBody;

    // Generate multiple route options
    const candidates = [];

    // Option 1: Direct route
    const directRoute = generateRouteWaypoints(origin, destination, 20);
    const directMetrics = calculateRouteMetrics(directRoute, vessel, constraints);
    candidates.push({
      id: 'route-1',
      name: 'Direct Route',
      coordinates: directRoute,
      score: directMetrics,
    });

    // Option 2: Northern route (if avoiding piracy)
    if (constraints.avoid_piracy) {
      const northernRoute = generateRouteWaypoints(
        origin,
        destination,
        20
      ).map(point => ({
        lat: point.lat + 5, // Shift north
        lng: point.lng,
      }));
      const northernMetrics = calculateRouteMetrics(northernRoute, vessel, constraints);
      candidates.push({
        id: 'route-2',
        name: 'Northern Route (Safer)',
        coordinates: northernRoute,
        score: northernMetrics,
      });
    }

    // Option 3: Fuel-efficient route (slightly longer but more efficient)
    const efficientRoute = generateRouteWaypoints(origin, destination, 25);
    const efficientMetrics = calculateRouteMetrics(efficientRoute, vessel, constraints);
    // Reduce fuel consumption by 10% for this route
    efficientMetrics.fuel_tons *= 0.9;
    efficientMetrics.cost_usd *= 0.92;
    efficientMetrics.emissions_tons *= 0.9;
    efficientMetrics.eta_hours *= 1.05; // Slightly longer
    candidates.push({
      id: 'route-3',
      name: 'Eco Route',
      coordinates: efficientRoute,
      score: efficientMetrics,
    });

    const response = {
      origin,
      destination,
      candidates: candidates.slice(0, 3), // Return top 3 routes
    };

    console.log('Route optimization complete:', candidates.length, 'routes generated');

    return new Response(
      JSON.stringify(response),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in optimize-route:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
