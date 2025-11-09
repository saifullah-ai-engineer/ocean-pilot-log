import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const GOOGLE_MAPS_API_KEY = 'AIzaSyBNyOBBAK7PLDlFxMBxTAZE2Ots6lhftK0';

interface Port {
  name: string;
  lat: number;
  lon: number;
  depth: number;
}

interface RouteCoordinate {
  lat: number;
  lng: number;
}

interface Vessel {
  id: string;
  name: string;
  lat: number;
  lon: number;
  status: string;
  speed: string;
}

interface MapViewProps {
  ports?: Port[];
  routes?: RouteCoordinate[][];
  selectedVesselId?: string | null;
  vessels?: Vessel[];
}

const MapView = ({ ports = [], routes = [], selectedVesselId = null, vessels: initialVessels = [] }: MapViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const [vessels, setVessels] = useState<Vessel[]>(initialVessels);
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize Google Maps
  useEffect(() => {
    // Check if Google Maps script is already loaded
    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      initializeMap();
    };
    script.onerror = () => {
      console.error('Error loading Google Maps');
    };
    document.head.appendChild(script);

    function initializeMap() {
      setIsLoaded(true);
      
      if (mapContainer.current && !map.current) {
        map.current = new google.maps.Map(mapContainer.current, {
          center: { lat: 24.8607, lng: 67.0011 }, // Karachi
          zoom: 3,
          mapTypeId: google.maps.MapTypeId.SATELLITE,
          styles: [
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#193341' }]
            },
            {
              featureType: 'landscape',
              elementType: 'geometry',
              stylers: [{ color: '#2c5a71' }]
            }
          ]
        });
      }
    }

    return () => {
      // Cleanup markers
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current.clear();
      
      // Cleanup polylines
      polylinesRef.current.forEach(line => line.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  // Subscribe to real-time vessel updates
  useEffect(() => {
    const channel = supabase
      .channel('vessel-position-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'vessels'
        },
        (payload) => {
          console.log('Vessel position updated:', payload);
          setVessels(prev => 
            prev.map(v => 
              v.id === payload.new.id 
                ? { 
                    ...v, 
                    lat: parseFloat(payload.new.lat), 
                    lon: parseFloat(payload.new.lon),
                    status: payload.new.status,
                    speed: payload.new.speed
                  }
                : v
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Trigger position updates every 30 seconds
  useEffect(() => {
    const updatePositions = async () => {
      try {
        await supabase.functions.invoke('update-vessel-positions');
        console.log('Vessel positions updated');
      } catch (error) {
        console.error('Error updating vessel positions:', error);
      }
    };

    updatePositions();
    const interval = setInterval(updatePositions, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update vessels from initial props
  useEffect(() => {
    if (initialVessels.length > 0) {
      setVessels(initialVessels);
    }
  }, [initialVessels]);

  // Render vessels, ports, and routes
  useEffect(() => {
    if (!map.current || !isLoaded) return;

    // Clear existing polylines
    polylinesRef.current.forEach(line => line.setMap(null));
    polylinesRef.current = [];

    // Add vessel markers
    vessels.forEach((vessel) => {
      let marker = markersRef.current.get(vessel.id);
      
      if (marker) {
        // Animate to new position
        const newPos = { lat: vessel.lat, lng: vessel.lon };
        marker.setPosition(newPos);
      } else {
        // Create new marker with custom ship icon
        const isSelected = selectedVesselId === vessel.id;
        
        marker = new google.maps.Marker({
          position: { lat: vessel.lat, lng: vessel.lon },
          map: map.current,
          icon: {
            path: 'M 12 2 L 19 14 L 5 14 Z M 12 14 L 12 21',
            fillColor: isSelected ? '#00BCD4' : '#0EA5E9',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            scale: 1.5,
            anchor: new google.maps.Point(12, 12)
          },
          title: vessel.name,
          animation: google.maps.Animation.DROP
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; min-width: 200px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <strong style="font-size: 14px; color: #0EA5E9;">🚢 ${vessel.name}</strong>
              </div>
              <div style="font-size: 12px; color: #666; line-height: 1.6;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <span>Status:</span>
                  <span style="color: ${vessel.status === 'Active' ? '#10b981' : '#f59e0b'}; font-weight: 600;">${vessel.status}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <span>Speed:</span>
                  <span style="font-weight: 600;">${vessel.speed}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Position:</span>
                  <span style="font-weight: 600;">${vessel.lat.toFixed(4)}°, ${vessel.lon.toFixed(4)}°</span>
                </div>
                <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 10px; color: #999;">
                  🔄 Live tracking active
                </div>
              </div>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(map.current, marker);
        });

        markersRef.current.set(vessel.id, marker);
      }
    });

    // Remove markers for vessels that no longer exist
    markersRef.current.forEach((marker, id) => {
      if (!vessels.find(v => v.id === id)) {
        marker.setMap(null);
        markersRef.current.delete(id);
      }
    });

    // Add port markers
    ports.forEach((port) => {
      const marker = new google.maps.Marker({
        position: { lat: port.lat, lng: port.lon },
        map: map.current,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: '#F59E0B',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 6
        },
        title: port.name
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 180px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <strong style="font-size: 14px; color: #F59E0B;">⚓ ${port.name}</strong>
            </div>
            <div style="font-size: 12px; color: #666; line-height: 1.6;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span>Max Depth:</span>
                <span style="font-weight: 600;">${port.depth}m</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Coordinates:</span>
                <span style="font-weight: 600; font-size: 11px;">${port.lat.toFixed(2)}°, ${port.lon.toFixed(2)}°</span>
              </div>
            </div>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map.current, marker);
      });
    });

    // Add hazard zones
    const hazardZones = [
      { lat: 25.5, lng: 66.2, warning: "High Wave Risk", severity: "High" },
      { lat: 20.0, lng: 70.0, warning: "Storm Warning", severity: "Medium" },
      { lat: 15.0, lng: 60.0, warning: "Piracy Risk", severity: "Critical" }
    ];

    hazardZones.forEach((hazard) => {
      const marker = new google.maps.Marker({
        position: { lat: hazard.lat, lng: hazard.lng },
        map: map.current,
        icon: {
          path: 'M 12 2 L 22 20 L 2 20 Z',
          fillColor: '#EF4444',
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 1.2,
          anchor: new google.maps.Point(12, 12)
        },
        title: hazard.warning,
        animation: google.maps.Animation.BOUNCE
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 200px; border-left: 4px solid #EF4444;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <strong style="font-size: 14px; color: #EF4444;">⚠️ ${hazard.warning}</strong>
            </div>
            <div style="font-size: 12px; color: #666; line-height: 1.6;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span>Severity:</span>
                <span style="color: #EF4444; font-weight: 600;">${hazard.severity}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Location:</span>
                <span style="font-weight: 600; font-size: 11px;">${hazard.lat.toFixed(2)}°, ${hazard.lng.toFixed(2)}°</span>
              </div>
            </div>
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #999;">
              🛡️ Exercise caution in this area
            </div>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map.current, marker);
      });
    });

    // Add route lines
    routes.forEach((route, idx) => {
      const path = route.map(coord => ({ lat: coord.lat, lng: coord.lng }));
      
      const polyline = new google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeColor: idx === 0 ? '#00BCD4' : '#F59E0B',
        strokeOpacity: 0.8,
        strokeWeight: 3,
        map: map.current
      });

      polylinesRef.current.push(polyline);
    });

    // Fit map to show all markers
    if (vessels.length > 0 || ports.length > 0 || routes.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      
      vessels.forEach(v => bounds.extend({ lat: v.lat, lng: v.lon }));
      ports.forEach(p => bounds.extend({ lat: p.lat, lng: p.lon }));
      routes.forEach(route => {
        route.forEach(coord => bounds.extend({ lat: coord.lat, lng: coord.lng }));
      });

      map.current?.fitBounds(bounds);
    }
  }, [vessels, ports, routes, selectedVesselId, isLoaded]);

  return (
    <div className="relative w-full h-full min-h-[600px]">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
      <div className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-border z-10">
        <div className="text-xs font-semibold mb-2 text-foreground">🗺️ Live Maritime View (Google Maps)</div>
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-md" />
            <span className="text-muted-foreground">Ships</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-accent shadow-md" />
            <span className="text-muted-foreground">Ports</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-md animate-pulse" />
            <span className="text-muted-foreground">Hazards</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
