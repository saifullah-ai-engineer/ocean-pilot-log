import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Cloud, Waves, Wind, Thermometer } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import LocationInput from "@/components/LocationInput";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const WeatherConditions = () => {
  const [locationLat, setLocationLat] = useState("1.3521");
  const [locationLng, setLocationLng] = useState("103.8198");
  const [weatherData, setWeatherData] = useState([
    {
      label: "Wave Height",
      value: "3.2m",
      unit: "meters",
      icon: Waves,
      status: "Moderate",
      color: "text-yellow-500"
    },
    {
      label: "Wind Speed",
      value: "18kn",
      unit: "knots",
      icon: Wind,
      status: "Normal",
      color: "text-green-500"
    },
    {
      label: "Ocean Depth",
      value: "4,280m",
      unit: "meters",
      icon: Thermometer,
      status: "Deep Water",
      color: "text-blue-500"
    },
    {
      label: "Sea State",
      value: "3",
      unit: "Douglas Scale",
      icon: Cloud,
      status: "Slight",
      color: "text-green-500"
    }
  ]);
  const { toast } = useToast();

  const forecast = [
    { time: "00:00", wave: 2.8, wind: 15, temp: 24 },
    { time: "06:00", wave: 3.2, wind: 18, temp: 23 },
    { time: "12:00", wave: 3.5, wind: 20, temp: 25 },
    { time: "18:00", wave: 3.1, wind: 17, temp: 24 },
    { time: "24:00", wave: 2.9, wind: 16, temp: 23 },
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
            <Cloud className="h-6 w-6 text-primary" />
            Live Weather & Ocean Conditions
          </h1>
          <div className="w-32" />
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Location Input */}
          <Card className="p-6 bg-card/80 backdrop-blur">
            <LocationInput
              label="Weather Location"
              latValue={locationLat}
              lngValue={locationLng}
              onLatChange={setLocationLat}
              onLngChange={setLocationLng}
            />
          </Card>

          {/* Current Conditions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {weatherData.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card key={idx} className="p-6 bg-card/80 backdrop-blur border-border hover:border-primary/50 transition-all hover:shadow-[0_0_20px_rgba(0,188,212,0.3)]">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-3 rounded-lg bg-secondary">
                      <Icon className={`h-6 w-6 ${item.color}`} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className={`text-xs font-medium ${item.color}`}>{item.status}</p>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-foreground">{item.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{item.unit}</p>
                </Card>
              );
            })}
          </div>

          {/* 24-Hour Forecast */}
          <Card className="p-6 bg-card/80 backdrop-blur">
            <h2 className="text-xl font-bold mb-6">24-Hour Forecast</h2>
            <div className="grid grid-cols-5 gap-4">
              {forecast.map((item, idx) => (
                <div key={idx} className="text-center p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                  <p className="text-sm font-medium text-muted-foreground mb-3">{item.time}</p>
                  <div className="space-y-2">
                    <div>
                      <Waves className="h-4 w-4 mx-auto mb-1 text-primary" />
                      <p className="text-lg font-bold">{item.wave}m</p>
                    </div>
                    <div>
                      <Wind className="h-4 w-4 mx-auto mb-1 text-green-500" />
                      <p className="text-sm">{item.wind}kn</p>
                    </div>
                    <div>
                      <Thermometer className="h-4 w-4 mx-auto mb-1 text-orange-500" />
                      <p className="text-sm">{item.temp}°C</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Marine Warnings */}
          <Card className="p-6 bg-gradient-to-r from-secondary to-card backdrop-blur border-primary/30">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Cloud className="h-5 w-5 text-primary" />
              Marine Weather Advisory
            </h3>
            <p className="text-muted-foreground">
              Current conditions are favorable for navigation. Wind speeds expected to increase to 20-25 knots by midday. 
              Wave heights may reach 4.0m in exposed areas. Safe passage conditions maintained.
            </p>
          </Card>

          {/* Location Info */}
          <Card className="p-6 bg-card/80 backdrop-blur">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Position</p>
                <p className="text-lg font-semibold">1°17'N 103°51'E</p>
                <p className="text-xs text-muted-foreground">Singapore Strait</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
                <p className="text-lg font-semibold">5 minutes ago</p>
                <p className="text-xs text-muted-foreground">Real-time data</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Data Source</p>
                <p className="text-lg font-semibold">Marine-API</p>
                <p className="text-xs text-muted-foreground">Open-Meteo Marine</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WeatherConditions;
