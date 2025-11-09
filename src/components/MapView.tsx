import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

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

interface MapViewProps {
  ports?: Port[];
  routes?: RouteCoordinate[][];
  selectedVesselId?: string | null;
}

const MapView = ({ ports = [], routes = [] }: MapViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://demotiles.maplibre.org/style.json',
      center: [25.5, 65.0],
      zoom: 2
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers and layers
    const markers = document.getElementsByClassName('maplibregl-marker');
    while (markers[0]) {
      markers[0].remove();
    }

    // Add port markers
    ports.forEach((port) => {
      const el = document.createElement('div');
      el.className = 'port-marker';
      el.style.width = '12px';
      el.style.height = '12px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = 'hsl(var(--primary))';
      el.style.border = '2px solid hsl(var(--background))';
      el.style.cursor = 'pointer';

      const popup = new maplibregl.Popup({ offset: 25 }).setHTML(
        `<div style="color: hsl(var(--foreground)); padding: 4px;">
          <strong>${port.name}</strong><br/>
          Depth: ${port.depth}m
        </div>`
      );

      new maplibregl.Marker(el)
        .setLngLat([port.lon, port.lat])
        .setPopup(popup)
        .addTo(map.current!);
    });

    // Add route lines
    routes.forEach((route, idx) => {
      const sourceId = `route-${idx}`;
      const layerId = `route-layer-${idx}`;

      if (map.current!.getSource(sourceId)) {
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
          'line-width': 3,
          'line-opacity': 0.8
        }
      });
    });
  }, [ports, routes]);

  return (
    <div className="relative w-full h-full min-h-[600px]">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg" />
    </div>
  );
};

export default MapView;
