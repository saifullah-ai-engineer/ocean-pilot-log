import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Map as MapIcon, Ship, Navigation } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

const LiveMap = () => {
  const [selectedVessel, setSelectedVessel] = useState<string | null>(null);

  const vessels = [
    { id: "1", name: "MV Ocean Pride", lat: 1.3521, lon: 103.8198, status: "Active", speed: "18.5kn" },
    { id: "2", name: "SS Neptune Wave", lat: 22.3080, lon: 114.2250, status: "Active", speed: "16.2kn" },
    { id: "3", name: "MV Pacific Star", lat: -33.8650, lon: 151.2090, status: "Docked", speed: "0.0kn" },
  ];

  const ports = [
    { name: "Singapore", lat: 1.3521, lon: 103.8198 },
    { name: "Hong Kong", lat: 22.3080, lon: 114.2250 },
    { name: "Sydney", lat: -33.8650, lon: 151.2090 },
    { name: "Shanghai", lat: 31.2304, lon: 121.4737 },
  ];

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
          <div className="lg:col-span-3 space-y-6">
            <Card className="p-6 bg-card/80 backdrop-blur min-h-[600px] relative overflow-hidden">
              {/* Placeholder Map - In production, integrate actual mapping library */}
              <div className="absolute inset-0 bg-gradient-to-br from-ocean-deep via-ocean-dark to-ocean-mid">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-pulse" />
                  <div className="absolute top-1/3 left-1/2 w-2 h-2 bg-primary rounded-full animate-pulse delay-100" />
                  <div className="absolute top-2/3 right-1/3 w-2 h-2 bg-accent rounded-full" />
                </div>
              </div>
              
              <div className="relative z-10 flex items-center justify-center h-full">
                <div className="text-center space-y-4">
                  <MapIcon className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold">Interactive Map View</h3>
                  <p className="text-muted-foreground max-w-md">
                    Real-time vessel tracking and route visualization. 
                    Connect to AIS data feed or integrate mapping library (Mapbox, Leaflet) for live updates.
                  </p>
                  <div className="pt-4">
                    <Button variant="default" className="mr-2">
                      <Navigation className="mr-2 h-4 w-4" />
                      Initialize Map
                    </Button>
                  </div>
                </div>
              </div>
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
