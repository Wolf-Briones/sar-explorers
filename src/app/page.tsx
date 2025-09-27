'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Componente de mapa que se carga dinámicamente para evitar problemas de SSR
const MapComponent = dynamic(() => import('@/components/features/MapComponent'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full">Cargando mapa...</div>
});

interface Region {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
}

interface AnalysisResult {
  changePercent: number;
  affectedArea: number;
  hypotheses: Hypothesis[];
}

interface Hypothesis {
  title: string;
  description: string;
  confidence: number;
}

const regions: Region[] = [
  { id: 'cajamarca', name: 'Cajamarca - Glaciar Pastoruri', center: [-9.1899, -78.5422], zoom: 9 },
  { id: 'amazon', name: 'Amazonía - Río Marañón', center: [-4.5, -74.5], zoom: 8 },
  { id: 'coast', name: 'Costa Norte - Humedales', center: [-6.7706, -79.8371], zoom: 9 },
  { id: 'andes', name: 'Cordillera Blanca - Glaciares', center: [-9.5, -77.5], zoom: 8 }
];

const hypothesesData: Record<string, Hypothesis[]> = {
  cajamarca: [
    {
      title: 'Retroceso Glaciar',
      description: 'La reducción en la señal de retrodispersión sugiere pérdida de masa glaciar. El hielo compacto refleja menos señal SAR que el agua líquida.',
      confidence: 85
    },
    {
      title: 'Cambios en Humedad del Suelo',
      description: 'Aumento en la humedad superficial detectado en zonas de deshielo. Patrón consistente con temporada de lluvias.',
      confidence: 72
    }
  ],
  amazon: [
    {
      title: 'Inundación Estacional',
      description: 'Disminución significativa de retrodispersión indica presencia de agua superficial en áreas previamente secas.',
      confidence: 92
    },
    {
      title: 'Cambios en Vegetación',
      description: 'Variación en polarización VH sugiere cambios en estructura de dosel forestal, posiblemente por estrés hídrico.',
      confidence: 68
    }
  ],
  coast: [
    {
      title: 'Expansión de Humedales',
      description: 'Incremento en áreas con baja retrodispersión correlaciona con expansión de cuerpos de agua costeros.',
      confidence: 79
    }
  ],
  andes: [
    {
      title: 'Pérdida de Cobertura Glaciar',
      description: 'Cambio dramático en polarización HH indica transición de hielo sólido a superficie rocosa expuesta.',
      confidence: 88
    }
  ]
};

export default function SARAnalysisApp() {
  const [selectedRegion, setSelectedRegion] = useState<string>('cajamarca');
  const [polarization, setPolarization] = useState<string>('VV');
  const [dateBase, setDateBase] = useState<string>('2024-01');
  const [dateCompare, setDateCompare] = useState<string>('2024-07');
  const [temporalSlider, setTemporalSlider] = useState<number>(50);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null);
  const [showResults, setShowResults] = useState<boolean>(false);

  const handleRegionChange = (regionId: string) => {
    setSelectedRegion(regionId);
    setIsLoading(true);
    
    // Simular carga de datos
    setTimeout(() => {
      setIsLoading(false);
      showNotification('Región cargada exitosamente');
    }, 1500);
  };

  const loadSARData = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      showNotification('Datos SAR cargados exitosamente');
    }, 2000);
  };

  const detectChanges = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      const changePercent = Math.random() * 30 + 5;
      const affectedArea = Math.random() * 150 + 20;
      
      setAnalysisResults({
        changePercent: Number(changePercent.toFixed(1)),
        affectedArea: Number(affectedArea.toFixed(1)),
        hypotheses: []
      });
      
      setShowResults(true);
      setIsLoading(false);
      showNotification('Análisis de cambios completado');
    }, 1500);
  };

  const generateHypothesis = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      const regionHypotheses = hypothesesData[selectedRegion] || hypothesesData.cajamarca;
      
      setAnalysisResults(prev => prev ? {
        ...prev,
        hypotheses: regionHypotheses
      } : {
        changePercent: 0,
        affectedArea: 0,
        hypotheses: regionHypotheses
      });
      
      setShowResults(true);
      setIsLoading(false);
      showNotification('Hipótesis generadas exitosamente');
    }, 1200);
  };

  const showNotification = (message: string) => {
    // En una implementación real, usarías una librería de notificaciones como react-toastify
    console.log(`Notificación: ${message}`);
  };

  const formatDate = (dateStr: string) => {
    const months: Record<string, string> = {
      '01': 'Enero', '03': 'Marzo', '05': 'Mayo',
      '07': 'Julio', '09': 'Septiembre', '11': 'Noviembre'
    };
    const [year, month] = dateStr.split('-');
    return `${months[month]} ${year}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-white/10 p-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent flex items-center gap-3">
          🛰️ SAR Analysis - NASA Challenge
        </h1>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-80 bg-black/40 backdrop-blur-sm border-r border-white/10 p-5 overflow-y-auto">
          
          {/* Área de Estudio */}
          <div className="mb-6 p-5 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-cyan-400 mb-4 text-lg font-semibold">🔍 Área de Estudio</h3>
            <div className="mb-4">
              <label className="block text-gray-300 text-sm mb-2">Región de Interés</label>
              <select 
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full p-3 bg-black/30 border border-white/20 rounded-lg text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              >
                {regions.map(region => (
                  <option key={region.id} value={region.id}>{region.name}</option>
                ))}
              </select>
            </div>
            <button 
              onClick={() => handleRegionChange(selectedRegion)}
              className="w-full p-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg font-semibold hover:from-cyan-400 hover:to-purple-500 transition-all duration-300 hover:transform hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-500/30"
            >
              Cargar Región
            </button>
          </div>

          {/* Configuración SAR */}
          <div className="mb-6 p-5 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-cyan-400 mb-4 text-lg font-semibold">📡 Configuración SAR</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 text-sm mb-2">Polarización</label>
              <select 
                value={polarization}
                onChange={(e) => setPolarization(e.target.value)}
                className="w-full p-3 bg-black/30 border border-white/20 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="VV">VV - Vertical/Vertical</option>
                <option value="HH">HH - Horizontal/Horizontal</option>
                <option value="VH">VH - Vertical/Horizontal</option>
                <option value="HV">HV - Horizontal/Vertical</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 text-sm mb-2">Fecha Base</label>
              <select 
                value={dateBase}
                onChange={(e) => setDateBase(e.target.value)}
                className="w-full p-3 bg-black/30 border border-white/20 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="2024-01">Enero 2024</option>
                <option value="2024-03">Marzo 2024</option>
                <option value="2024-05">Mayo 2024</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 text-sm mb-2">Fecha Comparación</label>
              <select 
                value={dateCompare}
                onChange={(e) => setDateCompare(e.target.value)}
                className="w-full p-3 bg-black/30 border border-white/20 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="2024-07">Julio 2024</option>
                <option value="2024-09">Septiembre 2024</option>
                <option value="2024-11">Noviembre 2024</option>
              </select>
            </div>

            <button 
              onClick={loadSARData}
              className="w-full p-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg font-semibold hover:from-cyan-400 hover:to-purple-500 transition-all duration-300"
            >
              Analizar Datos SAR
            </button>
          </div>

          {/* Análisis Automático */}
          <div className="mb-6 p-5 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-cyan-400 mb-4 text-lg font-semibold">🔬 Análisis Automático</h3>
            
            <button 
              onClick={detectChanges}
              className="w-full p-3 mb-3 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300"
            >
              Detectar Cambios
            </button>
            
            <button 
              onClick={generateHypothesis}
              className="w-full p-3 mb-4 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300"
            >
              Generar Hipótesis
            </button>

            {/* Resultados del Análisis */}
            {showResults && analysisResults && (
              <div className="bg-black/20 rounded-lg p-4 mt-4">
                <h4 className="text-cyan-400 mb-3 font-semibold">Resultados del Análisis</h4>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-black/30 p-3 rounded-lg text-center">
                    <div className="text-xl font-bold text-cyan-400">{analysisResults.changePercent}%</div>
                    <div className="text-xs text-gray-400">% Cambio Detectado</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-lg text-center">
                    <div className="text-xl font-bold text-cyan-400">{analysisResults.affectedArea}</div>
                    <div className="text-xs text-gray-400">Área Afectada (km²)</div>
                  </div>
                </div>

                {/* Hipótesis */}
                {analysisResults.hypotheses.map((hypothesis, index) => (
                  <div key={index} className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border-l-4 border-cyan-400 p-4 mb-3 rounded-r-lg">
                    <h4 className="text-cyan-400 font-semibold mb-2">{hypothesis.title}</h4>
                    <p className="text-sm text-gray-300 mb-2">{hypothesis.description}</p>
                    <div className="text-xs text-cyan-400">
                      Confianza: {hypothesis.confidence}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Exportar Resultados */}
          <div className="p-5 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-cyan-400 mb-4 text-lg font-semibold">📊 Exportar Resultados</h3>
            
            <button className="w-full p-3 mb-2 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300">
              Exportar Mapa
            </button>
            <button className="w-full p-3 mb-2 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300">
              Generar Reporte PDF
            </button>
            <button className="w-full p-3 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300">
              Compartir en Comunidad
            </button>
          </div>
        </div>

        {/* Área del Mapa */}
        <div className="flex-1 relative">
          <MapComponent 
            region={regions.find(r => r.id === selectedRegion)}
            temporalSlider={temporalSlider}
            dateBase={dateBase}
            dateCompare={dateCompare}
          />
          
          {/* Slider de Comparación Temporal */}
          <div className="absolute top-5 right-5 bg-black/70 backdrop-blur-sm p-4 rounded-xl border border-white/20 z-[1000]">
            <label className="block text-white text-sm mb-3">Comparación Temporal</label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={temporalSlider}
              onChange={(e) => setTemporalSlider(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-300 mt-2">
              <span>{formatDate(dateBase)}</span>
              <span>{formatDate(dateCompare)}</span>
            </div>
          </div>

          {/* Leyenda */}
          <div className="absolute bottom-5 left-5 bg-black/70 backdrop-blur-sm p-4 rounded-xl border border-white/20 z-[1000]">
            <h4 className="text-cyan-400 font-semibold mb-3">Leyenda SAR</h4>
            <div className="space-y-2">
              <div className="flex items-center">
                <div className="w-5 h-5 bg-blue-900 rounded mr-3"></div>
                <span className="text-sm">Agua/Hielo</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-green-800 rounded mr-3"></div>
                <span className="text-sm">Vegetación</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-amber-700 rounded mr-3"></div>
                <span className="text-sm">Suelo/Roca</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-red-500 rounded mr-3"></div>
                <span className="text-sm">Cambios Detectados</span>
              </div>
            </div>
          </div>

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-[1001]">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-white/20 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
                <div className="text-white">Procesando datos SAR...</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}