import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  // Habilitar headers personalizados para PWA
  async headers() {
    return [
      {
        source: '/service-worker.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
    ];
  },
  
  // Configuración para Leaflet y librerías del lado del cliente
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Configuración para evitar errores de SSR con librerías del cliente
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
  
  // Configuración de Turbopack (nueva sintaxis para Next.js 15)
  turbopack: {
    rules: {
      '*.leaflet.css': {
        loaders: ['raw-loader'],
      },
    },
  },
  
  // Configuración de imágenes para mapas satelitales
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'server.arcgisonline.com',
        port: '',
        pathname: '/ArcGIS/rest/services/**',
      },
      {
        protocol: 'https',
        hostname: 'services.arcgisonline.com',
        port: '',
        pathname: '/ArcGIS/rest/services/**',
      },
      {
        protocol: 'https',
        hostname: '*.tile.openstreetmap.org',
        port: '',
        pathname: '/**',
      },
    ],
  },
  
  // Configuración de transpilación para librerías específicas
  transpilePackages: ['leaflet'],
  
  // Optimización para producción (ya incluida por defecto en Next.js 15)
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;