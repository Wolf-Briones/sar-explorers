// Tipos para Leaflet en Next.js
declare module 'leaflet' {
  export * from 'leaflet';
}

// Extensión de Window para Leaflet global
declare global {
  interface Window {
    L: typeof import('leaflet');
  }
}

// Tipos específicos para la aplicación SAR
export interface SARLayer {
  id: string;
  name: string;
  opacity: number;
  visible: boolean;
  type: 'base' | 'comparison';
  polarization: string;
  date: string;
}

export interface ChangePoint {
  id: string;
  coordinates: [number, number];
  type: 'deforestation' | 'flood' | 'glacier_retreat' | 'urban_expansion';
  confidence: number;
  magnitude: number;
  description: string;
}

export interface SARAnalysisData {
  region: string;
  dateRange: {
    start: string;
    end: string;
  };
  changePoints: ChangePoint[];
  statistics: {
    totalArea: number;
    changedArea: number;
    changePercentage: number;
  };
}