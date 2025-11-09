import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Ship, Navigation, Loader2, Map as MapIcon, CloudRain, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import MapView from "@/components/MapView";
import WeatherLayer from "@/components/WeatherLayer";
import LocationInput from "@/components/LocationInput";
import RouteComparisonTable from "@/components/RouteComparisonTable";

const LiveMap = () => {
  const [selectedVessel, setSelectedVessel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [routes, setRoutes] = useState<any[]>([]);
  const [routeCandidates, setRouteCandidates] = useState<any[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [showWeather, setShowWeather] = useState(false);
  const { toast } = useToast();

  // Form state
  const [originLat, setOriginLat] = useState("63.3166");
  const [originLng, setOriginLng] = useState("9.85");
  const [destLat, setDestLat] = useState("35.6761");
  const [destLng, setDestLng] = useState("139.6503");
  const [vesselName, setVesselName] = useState("MV Ocean Pride");
  const [vesselType, setVesselType] = useState("Container");
  const [vesselLength, setVesselLength] = useState("300");
  const [vesselBreadth, setVesselBreadth] = useState("40");
  const [vesselDraught, setVesselDraught] = useState("15");
  const [vesselSpeed, setVesselSpeed] = useState("18.5");
  const [avoidPiracy, setAvoidPiracy] = useState(true);
  const [maxFuel, setMaxFuel] = useState("1000");

  const [vessels, setVessels] = useState<any[]>([]);

  // Fetch vessels from database
  useEffect(() => {
    const fetchVessels = async () => {
      const { data, error } = await supabase
        .from('vessels')
        .select('*');
      
      if (error) {
        console.error('Error fetching vessels:', error);
      } else if (data) {
        setVessels(data.map(v => ({
          ...v,
          lat: typeof v.lat === 'string' ? parseFloat(v.lat) : v.lat,
          lon: typeof v.lon === 'string' ? parseFloat(v.lon) : v.lon
        })));
      }
    };

    fetchVessels();
  }, []);

  const ports = [
    { name: "Singapore", lat: 1.3521, lon: 103.8198, depth: 18 },
    { name: "Hong Kong", lat: 22.3080, lon: 114.2250, depth: 17 },
    { name: "Sydney", lat: -33.8650, lon: 151.2090, depth: 14 },
    { name: "Shanghai", lat: 31.2304, lon: 121.4737, depth: 15 },
    { name: "Rotterdam", lat: 51.9244, lon: 4.4777, depth: 20 },
    { name: "Hamburg", lat: 53.5511, lon: 9.9937, depth: 17 },
    { name: "Dubai", lat: 25.2655, lon: 55.3090, depth: 15 },
    { name: "Mumbai", lat: 18.9440, lon: 72.8230, depth: 15 },
    { name: "Tokyo", lat: 35.6561, lon: 139.7514, depth: 15 },
    { name: "Busan", lat: 35.0951, lon: 129.0104, depth: 16 },
  ];

  const optimizeRoute = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('optimize-route', {
        body: {
          origin: {
            lat: parseFloat(originLat),
            lng: parseFloat(originLng)
          },
          destination: {
            lat: parseFloat(destLat),
            lng: parseFloat(destLng)
          },
          vessel: {
            name: vesselName,
            type: vesselType,
            length_m: parseFloat(vesselLength),
            breadth_m: parseFloat(vesselBreadth),
            draught_m: parseFloat(vesselDraught),
            speed_knots: parseFloat(vesselSpeed)
          },
          constraints: {
            avoid_piracy: avoidPiracy,
            max_fuel: parseFloat(maxFuel)
          }
        }
      });

      if (error) throw error;

      if (data?.candidates) {
        setRouteCandidates(data.candidates);
        setRoutes(data.candidates.map((c: any) => c.coordinates || []));
        setSelectedRouteId(data.candidates[0]?.id || null);
        toast({
          title: "Routes Optimized",
          description: `Found ${data.candidates.length} route option(s)`
        });
      }
    } catch (error: any) {
      console.error('Route optimization error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to optimize route",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapIcon className="h-6 w-6 text-primary" />
            Live Ship Tracking
          </h1>
          <div className="w-32" />
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Route Optimizer Form */}
          <Card className="lg:col-span-1 p-6 bg-card/80 backdrop-blur h-fit space-y-4">
            <h2 className="text-lg font-bold mb-4">Route Optimizer</h2>
            
            <LocationInput
              label="Origin"
              latValue={originLat}
              lngValue={originLng}
              onLatChange={setOriginLat}
              onLngChange={setOriginLng}
            />

            <LocationInput
              label="Destination"
              latValue={destLat}
              lngValue={destLng}
              onLatChange={setDestLat}
              onLngChange={setDestLng}
            />

            <div className="space-y-2">
              <Label>Vessel Name</Label>
              <Input value={vesselName} onChange={(e) => setVesselName(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Draught (m)</Label>
              <Input type="number" value={vesselDraught} onChange={(e) => setVesselDraught(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Speed (knots)</Label>
              <Input type="number" value={vesselSpeed} onChange={(e) => setVesselSpeed(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Max Fuel (tons)</Label>
              <Input type="number" value={maxFuel} onChange={(e) => setMaxFuel(e.target.value)} />
            </div>

            <Button onClick={optimizeRoute} disabled={loading} className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Navigation className="mr-2 h-4 w-4" />}
              Optimize Route
            </Button>
          </Card>

          {/* Vessel List Sidebar */}
          <Card className="lg:col-span-1 p-6 bg-card/80 backdrop-blur h-fit">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Ship className="h-5 w-5 text-primary" />
              Active Vessels
            </h2>
            <div className="space-y-3">
              {vessels.map((vessel) => (
                <div
                  key={vessel.id}
                  onClick={() => setSelectedVessel(vessel.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    selectedVessel === vessel.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary hover:bg-secondary/80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm">{vessel.name}</p>
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div className="text-xs space-y-1">
                    <p className="flex items-center justify-between">
                      <span>Status:</span>
                      <span className={vessel.status === "Active" ? "text-green-400" : "text-yellow-400"}>
                        {vessel.status}
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span>Speed:</span>
                      <span>{vessel.speed}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <h3 className="text-sm font-semibold mb-3">Major Ports</h3>
              <div className="space-y-2">
                {ports.map((port, idx) => (
                  <div key={idx} className="text-xs p-2 rounded bg-secondary/50">
                    <p className="font-medium">{port.name}</p>
                    <p className="text-muted-foreground">
                      {port.lat.toFixed(2)}°, {port.lon.toFixed(2)}°
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Map Display */}
          <div className="lg:col-span-2 space-y-6 relative">
            <Card className="p-6 bg-card/80 backdrop-blur min-h-[600px] relative">
              <div className="absolute top-4 right-4 z-10">
                <Button
                  variant={showWeather ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setShowWeather(!showWeather)}
                  className="gap-2"
                >
                  {showWeather ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <CloudRain className="h-4 w-4" />
                  Weather
                </Button>
              </div>
              
              <MapView 
                ports={ports} 
                routes={routes} 
                selectedVesselId={selectedVessel}
                vessels={vessels}
              />
              
              <WeatherLayer 
                routes={routes} 
                visible={showWeather}
                onToggle={() => setShowWeather(!showWeather)}
              />
            </Card>

            {/* Legend */}
            <Card className="p-4 bg-card/80 backdrop-blur">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-primary rounded-full" />
                    <span className="text-sm">Active Vessel</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-accent rounded-full" />
                    <span className="text-sm">Port Location</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                    <span className="text-sm">Hazard Zone</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Last updated: 2 minutes ago
                </div>
              </div>
            </Card>

            {/* Route Comparison Table */}
            {routeCandidates.length > 0 && (
              <RouteComparisonTable 
                candidates={routeCandidates}
                selectedRouteId={selectedRouteId}
                onSelectRoute={(routeId) => {
                  setSelectedRouteId(routeId);
                  const selected = routeCandidates.find(c => c.id === routeId);
                  if (selected) {
                    setRoutes([selected.coordinates]);
                    toast({
                      title: "Route Selected",
                      description: `Now viewing: ${selected.name}`
                    });
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
