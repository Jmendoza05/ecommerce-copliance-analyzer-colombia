import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Analizador de Cumplimiento Normativo | E-commerce Colombia 2025',
  description: 'Herramienta profesional de análisis de cumplimiento normativo para comercio electrónico y servicios turísticos según la legislación colombiana vigente: Ley 2439/2024, Ley 1480/2011, Ley 1581/2012.',
  keywords: [
    'cumplimiento normativo Colombia',
    'ecommerce Colombia',
    'Ley 2439 2024',
    'Estatuto del Consumidor',
    'protección de datos Colombia',
    'RNT turismo',
    'análisis legal ecommerce',
  ],
  authors: [{ name: 'Compliance Analyzer Colombia' }],
  openGraph: {
    title: 'Analizador de Cumplimiento Normativo E-commerce Colombia',
    description: 'Verifica si tu ecommerce cumple con la normativa colombiana 2025-2026',
    type: 'website',
    locale: 'es_CO',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CO">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚖️</text></svg>" />
      </head>
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          {/* Header con barra de Colombia */}
          <header className="relative">
            <div className="colombia-bar" />
            <nav className="glass border-b border-white/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">⚖️</span>
                    <div>
                      <h1 className="text-lg font-display font-bold text-white tracking-tight">
                        Compliance Analyzer
                      </h1>
                      <p className="text-xs text-slate-400 -mt-1">
                        Colombia 2025-2026
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <span className="text-slate-400">
                      Normativa: Ley 2439/2024 • Ley 1480/2011 • Ley 1581/2012
                    </span>
                  </div>
                </div>
              </div>
            </nav>
          </header>

          {/* Main content */}
          <main className="flex-1">
            {children}
          </main>

          {/* Footer */}
          <footer className="glass border-t border-white/10 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Base Normativa
                  </h3>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>• Ley 2439 de 2024 (Comercio Electrónico)</li>
                    <li>• Ley 1480 de 2011 (Estatuto del Consumidor)</li>
                    <li>• Ley 1581 de 2012 (Protección de Datos)</li>
                    <li>• Ley 2068 de 2020 (Turismo)</li>
                    <li>• Decreto 1836 de 2021 (RNT)</li>
                    <li>• Resolución DIAN 000165 de 2023</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Entidades de Control
                  </h3>
                  <ul className="text-xs text-slate-400 space-y-1">
                    <li>• Superintendencia de Industria y Comercio (SIC)</li>
                    <li>• Dirección de Impuestos y Aduanas (DIAN)</li>
                    <li>• Ministerio de Comercio, Industria y Turismo</li>
                    <li>• Cámaras de Comercio</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Aviso Legal
                  </h3>
                  <p className="text-xs text-slate-400">
                    Esta herramienta proporciona un análisis orientativo y no 
                    constituye asesoría legal formal. Se recomienda consultar 
                    con un abogado especializado para validar el cumplimiento 
                    específico de su operación.
                  </p>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 text-center">
                <p className="text-xs text-slate-500">
                  © {new Date().getFullYear()} Compliance Analyzer Colombia • 
                  Herramienta de análisis normativo para servicios turísticos
                </p>
              </div>
            </div>
            <div className="colombia-bar" />
          </footer>
        </div>
      </body>
    </html>
  );
}
