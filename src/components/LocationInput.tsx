import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Crosshair, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LocationInputProps {
  label: string;
  latValue: string;
  lngValue: string;
  onLatChange: (value: string) => void;
  onLngChange: (value: string) => void;
  placeholder?: string;
}

const LocationInput = ({
  label,
  latValue,
  lngValue,
  onLatChange,
  onLngChange,
  placeholder = 'Coordinates'
}: LocationInputProps) => {
  const [isAuto, setIsAuto] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onLatChange(position.coords.latitude.toString());
        onLngChange(position.coords.longitude.toString());
        setIsAuto(true);
        setLoading(false);
        toast({
          title: "Location detected",
          description: `${position.coords.latitude.toFixed(4)}°, ${position.coords.longitude.toFixed(4)}°`
        });
      },
      (error) => {
        setLoading(false);
        toast({
          title: "Location access denied",
          description: "Please enable location access or enter manually",
          variant: "destructive"
        });
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          {label}
        </Label>
        <div className="flex gap-1">
          <Button
            type="button"
            variant={!isAuto ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setIsAuto(false)}
            className="h-7 px-2 text-xs"
          >
            Manual
          </Button>
          <Button
            type="button"
            variant={isAuto ? "secondary" : "ghost"}
            size="sm"
            onClick={getCurrentLocation}
            disabled={loading}
            className="h-7 px-2 text-xs"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Crosshair className="h-3 w-3" />
            )}
            <span className="ml-1">Auto</span>
          </Button>
        </div>
      </div>
      
      <div className="flex gap-2">
        <Input
          type="number"
          value={latValue}
          onChange={(e) => {
            onLatChange(e.target.value);
            setIsAuto(false);
          }}
          placeholder="Latitude"
          step="any"
          className="flex-1"
        />
        <Input
          type="number"
          value={lngValue}
          onChange={(e) => {
            onLngChange(e.target.value);
            setIsAuto(false);
          }}
          placeholder="Longitude"
          step="any"
          className="flex-1"
        />
      </div>
      
      {isAuto && (
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <Crosshair className="h-3 w-3 text-green-500" />
          Using current location
        </div>
      )}
    </div>
  );
};

export default LocationInput;
