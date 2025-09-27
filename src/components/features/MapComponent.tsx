'use client';
// MapComponent.tsx o un archivo global.d.ts
// import type * as L from "leaflet"; // Not needed as we use window.L
import type { LatLngTuple } from "leaflet";
import type { Map, TileLayer, CircleMarker } from "leaflet";

import { useEffect, useRef, useCallback } from 'react';

// Si necesitas tipar region
interface Region {
  id: string;
  name: string;
  center: LatLngTuple;
  zoom: number;
}

interface MapComponentProps {
  region?: Region;
  temporalSlider: number;
  dateBase?: string;   // lo puse opcional porque no lo usas aún
  dateCompare?: string; // idem
}

// Declaración global para Leaflet
declare global {
  interface Window {
    L: typeof import('leaflet');
  }
}

export default function MapComponent({ region, temporalSlider, dateBase, dateCompare }: MapComponentProps) {
  // Evitar warning de variables no usadas hasta que las implementes
  void dateBase;
  void dateCompare;
  // Ref para el elemento DOM del mapa
  const mapRef = useRef<HTMLDivElement>(null);
  // Ref para la instancia del mapa
  const mapInstance = useRef<Map | null>(null);
  const sarLayer1 = useRef<TileLayer | null>(null);
  const sarLayer2 = useRef<TileLayer | null>(null);
  const changeMarkers = useRef<CircleMarker[]>([]);

  const createSARLayers = useCallback(() => {
    if (!mapInstance.current || !window.L) return;

    const L = window.L;

    // Remover capas anteriores
    if (sarLayer1.current) mapInstance.current.removeLayer(sarLayer1.current);
    if (sarLayer2.current) mapInstance.current.removeLayer(sarLayer2.current);

    // Crear capas SAR simuladas
    sarLayer1.current = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      opacity: 0.7
    }).addTo(mapInstance.current);

    sarLayer2.current = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}', {
      opacity: 0.3
    }).addTo(mapInstance.current);
  }, []);

  const updateLayerOpacity = useCallback(() => {
    if (!sarLayer1.current || !sarLayer2.current) return;

    const opacity = temporalSlider / 100;
    sarLayer1.current.setOpacity(1 - opacity);
    sarLayer2.current.setOpacity(opacity);
  }, [temporalSlider]);

  const updateChangeMarkers = useCallback(() => {
    if (!mapInstance.current || !window.L || !region) return;

    const L = window.L;

    // Limpiar marcadores anteriores
    changeMarkers.current.forEach(marker => {
      if (mapInstance.current) {
        mapInstance.current.removeLayer(marker);
      }
    });
    changeMarkers.current = [];

    // Simular puntos de cambio detectados
    const changePoints: LatLngTuple[] = [
      [region.center[0] + 0.1, region.center[1] + 0.1],
      [region.center[0] - 0.05, region.center[1] - 0.08],
      [region.center[0] + 0.08, region.center[1] - 0.12]
    ];

    changePoints.forEach((point, index) => {
      if (!mapInstance.current || !window.L) return;
      
      const marker = window.L.circleMarker(point, {
        color: '#ff4444',
        fillColor: '#ff6666',
        fillOpacity: 0.7,
        radius: 8,
      }).bindPopup(`
        <div style="color: #333;">
          <strong>Cambio detectado #${index + 1}</strong><br>
          Retrodispersión: ${(Math.random() * 20 - 10).toFixed(2)} dB<br>
          Tipo: ${getChangeType(index)}
        </div>
      `);

      marker.addTo(mapInstance.current);
      changeMarkers.current.push(marker);
    });
  }, [region]);

  const getChangeType = (index: number): string => {
    const types = ['Deshielo', 'Inundación', 'Deforestación'];
    return types[index % types.length];
  };

  useEffect(() => {
    // Cargar Leaflet dinámicamente
    const loadLeaflet = async () => {
      if (typeof window !== 'undefined' && !window.L) {
        // Cargar CSS de Leaflet
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(link);

        // Cargar JS de Leaflet
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
        script.onload = () => initMap();
        document.head.appendChild(script);
      } else if (window.L) {
        initMap();
      }
    };

    const initMap = () => {
      if (!mapRef.current || mapInstance.current) return;

      const L = window.L;

      // Inicializar mapa
      mapInstance.current = L.map(mapRef.current).setView([-9.1899, -78.5422], 8);

      // Capa base
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstance.current);

      createSARLayers();
    };

    loadLeaflet();

    // Cleanup
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [createSARLayers]);

  useEffect(() => {
    if (region && mapInstance.current) {
      mapInstance.current.setView(region.center, region.zoom);
      updateChangeMarkers();
    }
  }, [region, updateChangeMarkers]);

  useEffect(() => {
    updateLayerOpacity();
  }, [temporalSlider, updateLayerOpacity]);

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    />
  );
}