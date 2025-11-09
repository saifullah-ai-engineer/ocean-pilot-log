import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Ship, AlertTriangle, Anchor } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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
  const map = useRef<maplibregl.Map | null>(null);
  const [vessels, setVessels] = useState<Vessel[]>(initialVessels);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());

  // Create custom marker elements
  const createShipMarker = () => {
    const el = document.createElement('div');
    el.className = 'ship-marker';
    el.innerHTML = `
      <div style="
        background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8));
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px hsl(var(--primary) / 0.4);
        border: 3px solid hsl(var(--background));
        cursor: pointer;
        transition: transform 0.2s;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
          <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/>
          <path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/>
          <path d="M12 10v4"/>
          <path d="M12 2v3"/>
        </svg>
      </div>
    `;
    el.addEventListener('mouseenter', () => {
      el.style.transform = 'scale(1.1)';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'scale(1)';
    });
    return el;
  };

  const createHazardMarker = () => {
    const el = document.createElement('div');
    el.className = 'hazard-marker';
    el.innerHTML = `
      <div style="
        background: linear-gradient(135deg, #ff4444, #cc0000);
        border-radius: 50%;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(255, 68, 68, 0.4);
        border: 3px solid hsl(var(--background));
        cursor: pointer;
        animation: pulse 2s infinite;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
          <path d="M12 9v4"/>
          <path d="M12 17h.01"/>
        </svg>
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { box-shadow: 0 4px 12px rgba(255, 68, 68, 0.4); }
          50% { box-shadow: 0 4px 20px rgba(255, 68, 68, 0.8); }
        }
      </style>
    `;
    return el;
  };

  const createPortMarker = () => {
    const el = document.createElement('div');
    el.className = 'port-marker';
    el.innerHTML = `
      <div style="
        background: hsl(var(--accent));
        border-radius: 50%;
        width: 16px;
        height: 16px;
        border: 3px solid hsl(var(--background));
        box-shadow: 0 2px 8px hsl(var(--accent) / 0.4);
        cursor: pointer;
        transition: all 0.2s;
      "></div>
    `;
    el.addEventListener('mouseenter', () => {
      el.querySelector('div')!.style.transform = 'scale(1.3)';
    });
    el.addEventListener('mouseleave', () => {
      el.querySelector('div')!.style.transform = 'scale(1)';
    });
    return el;
  };

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'raster-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [{
          id: 'simple-tiles',
          type: 'raster',
          source: 'raster-tiles',
          minzoom: 0,
          maxzoom: 22
        }],
        glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf'
      },
      center: [67.0011, 24.8607], // Karachi coordinates
      zoom: 3,
      pitch: 0,
      bearing: 0
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.FullscreenControl(), 'top-right');

    return () => {
      map.current?.remove();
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

    // Initial update
    updatePositions();

    // Set up interval for updates every 30 seconds
    const interval = setInterval(updatePositions, 30000);

    return () => clearInterval(interval);
  }, []);

  // Update vessels from initial props
  useEffect(() => {
    if (initialVessels.length > 0) {
      setVessels(initialVessels);
    }
  }, [initialVessels]);

  useEffect(() => {
    if (!map.current) return;

    // Update or create vessel markers with smooth transitions
    vessels.forEach((vessel) => {
      const existingMarker = markersRef.current.get(vessel.id);
      
      if (existingMarker) {
        // Smoothly animate to new position
        const currentLngLat = existingMarker.getLngLat();
        const newLngLat: [number, number] = [vessel.lon, vessel.lat];
        
        // Use flyTo for smooth transition
        const marker = existingMarker.getElement();
        marker.style.transition = 'all 2s ease-in-out';
        
        existingMarker.setLngLat(newLngLat);
      } else {
        // Create new marker
        const el = createShipMarker();
        const isSelected = selectedVesselId === vessel.id;
        
        // Add smooth transition CSS
        el.style.transition = 'transform 2s ease-in-out';
        
        if (isSelected) {
          el.querySelector('div')!.style.transform = 'scale(1.2)';
          el.querySelector('div')!.style.boxShadow = '0 6px 20px hsl(var(--primary) / 0.6)';
        }

        const popup = new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML(
          `<div style="
            background: hsl(var(--card));
            color: hsl(var(--foreground));
            padding: 12px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            min-width: 200px;
          ">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary))" stroke-width="2">
                <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
                <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/>
                <path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/>
                <path d="M12 10v4"/>
                <path d="M12 2v3"/>
              </svg>
              <strong style="font-size: 14px;">${vessel.name}</strong>
            </div>
            <div style="font-size: 12px; color: hsl(var(--muted-foreground)); line-height: 1.6;">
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
              <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid hsl(var(--border)); font-size: 10px; color: hsl(var(--muted-foreground));">
                🔄 Live tracking active
              </div>
            </div>
          </div>`
        );

        const marker = new maplibregl.Marker(el)
          .setLngLat([vessel.lon, vessel.lat])
          .setPopup(popup)
          .addTo(map.current!);
        
        markersRef.current.set(vessel.id, marker);
      }
    });

    // Remove markers for vessels that no longer exist
    markersRef.current.forEach((marker, id) => {
      if (!vessels.find(v => v.id === id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add port markers
    ports.forEach((port) => {
      const el = createPortMarker();

      const popup = new maplibregl.Popup({ offset: 20, closeButton: false }).setHTML(
        `<div style="
          background: hsl(var(--card));
          color: hsl(var(--foreground));
          padding: 12px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          min-width: 180px;
        ">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--accent))" stroke-width="2">
              <circle cx="12" cy="5" r="3"/>
              <path d="M12 22V8"/>
              <path d="M5 12H2a10 10 0 0 0 20 0h-3"/>
            </svg>
            <strong style="font-size: 14px;">${port.name}</strong>
          </div>
          <div style="font-size: 12px; color: hsl(var(--muted-foreground)); line-height: 1.6;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Max Depth:</span>
              <span style="font-weight: 600;">${port.depth}m</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Coordinates:</span>
              <span style="font-weight: 600; font-size: 11px;">${port.lat.toFixed(2)}°, ${port.lon.toFixed(2)}°</span>
            </div>
          </div>
        </div>`
      );

      new maplibregl.Marker(el)
        .setLngLat([port.lon, port.lat])
        .setPopup(popup)
        .addTo(map.current!);
    });

    // Add simulated hazard zones near some ports
    const hazardZones = [
      { lat: 25.5, lon: 66.2, warning: "High Wave Risk", severity: "High" },
      { lat: 20.0, lon: 70.0, warning: "Storm Warning", severity: "Medium" },
      { lat: 15.0, lon: 60.0, warning: "Piracy Risk", severity: "Critical" }
    ];

    hazardZones.forEach((hazard) => {
      const el = createHazardMarker();

      const popup = new maplibregl.Popup({ offset: 20, closeButton: false }).setHTML(
        `<div style="
          background: hsl(var(--card));
          color: hsl(var(--foreground));
          padding: 12px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          min-width: 200px;
          border-left: 4px solid #ff4444;
        ">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff4444" stroke-width="2">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <path d="M12 9v4"/>
              <path d="M12 17h.01"/>
            </svg>
            <strong style="font-size: 14px; color: #ff4444;">⚠️ ${hazard.warning}</strong>
          </div>
          <div style="font-size: 12px; color: hsl(var(--muted-foreground)); line-height: 1.6;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Severity:</span>
              <span style="color: #ff4444; font-weight: 600;">${hazard.severity}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Location:</span>
              <span style="font-weight: 600; font-size: 11px;">${hazard.lat.toFixed(2)}°, ${hazard.lon.toFixed(2)}°</span>
            </div>
          </div>
          <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid hsl(var(--border)); font-size: 11px; color: hsl(var(--muted-foreground));">
            🛡️ Exercise caution in this area
          </div>
        </div>`
      );

      new maplibregl.Marker(el)
        .setLngLat([hazard.lon, hazard.lat])
        .setPopup(popup)
        .addTo(map.current!);
    });

    // Add route lines with animation effect
    routes.forEach((route, idx) => {
      const sourceId = `route-${idx}`;
      const layerId = `route-layer-${idx}`;
      const outlineLayerId = `route-outline-${idx}`;

      if (map.current!.getSource(sourceId)) {
        if (map.current!.getLayer(outlineLayerId)) {
          map.current!.removeLayer(outlineLayerId);
        }
        map.current!.removeLayer(layerId);
        map.current!.removeSource(sourceId);
      }

      map.current!.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: route.map(coord => [coord.lng, coord.lat])
          }
        }
      });

      // Add outline for better visibility
      map.current!.addLayer({
        id: outlineLayerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#ffffff',
          'line-width': 6,
          'line-opacity': 0.5
        }
      });

      map.current!.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': idx === 0 ? 'hsl(var(--primary))' : 'hsl(var(--accent))',
          'line-width': 4,
          'line-opacity': 1,
          'line-dasharray': [2, 2]
        }
      });
    });

    // Fit map to show all markers if there are any
    if (vessels.length > 0 || ports.length > 0 || routes.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      
      vessels.forEach(v => bounds.extend([v.lon, v.lat]));
      ports.forEach(p => bounds.extend([p.lon, p.lat]));
      routes.forEach(route => {
        route.forEach(coord => bounds.extend([coord.lng, coord.lat]));
      });

      map.current!.fitBounds(bounds, { padding: 50, maxZoom: 8, duration: 1000 });
    }
  }, [ports, routes, vessels, selectedVesselId]);

  return (
    <div className="relative w-full h-full min-h-[600px]">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
      <div className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-border z-10">
        <div className="text-xs font-semibold mb-2 text-foreground">🗺️ Live Maritime View</div>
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
