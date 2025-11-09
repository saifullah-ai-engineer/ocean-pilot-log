import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Wind, Waves, AlertTriangle, CloudRain, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WeatherData {
  wave_height: number;
  wind_speed: number;
  wind_direction: number;
  sea_level: number;
  warning?: string;
}

interface WeatherLayerProps {
  routes: Array<Array<{ lat: number; lng: number }>>;
  visible: boolean;
  onToggle: () => void;
}

const WeatherLayer = ({ routes, visible, onToggle }: WeatherLayerProps) => {
  const [weatherData, setWeatherData] = useState<Map<string, WeatherData>>(new Map());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible || routes.length === 0) return;

    const fetchWeatherForRoutes = async () => {
      setLoading(true);
      const weatherMap = new Map<string, WeatherData>();

      // Sample points along routes (every 5th point to avoid too many requests)
      for (const route of routes) {
        for (let i = 0; i < route.length; i += 5) {
          const point = route[i];
          try {
            const { data, error } = await supabase.functions.invoke('marine-weather', {
              body: { lat: point.lat, lon: point.lng }
            });

            if (!error && data) {
              const key = `${point.lat.toFixed(2)},${point.lng.toFixed(2)}`;
              weatherMap.set(key, {
                wave_height: data.hourly?.wave_height?.[0] || 0,
                wind_speed: data.hourly?.wind_wave_height?.[0] || 0,
                wind_direction: data.hourly?.wind_wave_direction?.[0] || 0,
                sea_level: data.current?.sea_level_height_msl || 0,
                warning: determineWarning(data)
              });
            }
          } catch (err) {
            console.error('Error fetching weather:', err);
          }
        }
      }

      setWeatherData(weatherMap);
      setLoading(false);
    };

    fetchWeatherForRoutes();
  }, [routes, visible]);

  const determineWarning = (data: any): string | undefined => {
    const waveHeight = data.hourly?.wave_height?.[0] || 0;
    const windSpeed = data.hourly?.wind_wave_height?.[0] || 0;

    if (waveHeight > 4 || windSpeed > 15) {
      return 'Severe conditions';
    } else if (waveHeight > 2.5 || windSpeed > 10) {
      return 'Rough seas';
    }
    return undefined;
  };

  if (!visible) return null;

  return (
    <div className="absolute top-20 right-4 z-10 space-y-2 max-w-xs">
      <Card className="bg-card/95 backdrop-blur-sm p-4 shadow-lg border border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CloudRain className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-semibold">Weather Overlay</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-8 w-8 p-0"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>

        {loading ? (
          <div className="text-xs text-muted-foreground">Loading weather data...</div>
        ) : weatherData.size > 0 ? (
          <div className="space-y-3">
            {Array.from(weatherData.entries()).slice(0, 5).map(([location, data]) => (
              <div key={location} className="space-y-2 pb-3 border-b border-border last:border-0 last:pb-0">
                <div className="text-xs font-medium text-muted-foreground">
                  {location}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4 text-blue-500" />
                    <div>
                      <div className="font-medium">{data.wave_height.toFixed(1)}m</div>
                      <div className="text-muted-foreground">Waves</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wind className="h-4 w-4 text-cyan-500" />
                    <div>
                      <div className="font-medium">{data.wind_speed.toFixed(1)}m/s</div>
                      <div className="text-muted-foreground">Wind</div>
                    </div>
                  </div>
                </div>
                {data.warning && (
                  <div className="flex items-center gap-2 text-xs p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                    <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                    <span className="text-yellow-600 dark:text-yellow-400">{data.warning}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            No weather data available
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-border">
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span>Calm (&lt;2.5m waves)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span>Rough (2.5-4m waves)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span>Severe (&gt;4m waves)</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WeatherLayer;
