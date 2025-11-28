'use client';

import { useState } from 'react';
import { 
  Search, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  MinusCircle,
  ChevronDown,
  ChevronRight,
  FileText,
  Scale,
  Globe,
  Lock,
  CreditCard,
  Users,
  Clock,
  MapPin,
  Receipt,
  Download,
  Loader2,
  ExternalLink,
  Info,
} from 'lucide-react';
import { AnalysisReport, ComplianceItem, SectionAnalysis } from '@/types/compliance';

export default function HomePage() {
  const [url, setUrl] = useState('');
  const [profundidad, setProfundidad] = useState<'BASICO' | 'COMPLETO'>('COMPLETO');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Por favor, ingrese la URL del sitio a analizar.');
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': 'Basic c21hcnRpbmZvOnNtYXJ0MmsyMy4q',
          'Cookie': 'web_tsa=e5ad97a85f8c00519fb41d0d59f1549b'},
        body: JSON.stringify({
          url: url.trim(),
          tipoServicio: 'TURISMO',
          profundidad,
        }),
      });


      

      const data = await response.json();

      if (!data.success) {
        setError(data.error || 'Error en el análisis');
        return;
      }

      setReport(data.report);
      // Expandir secciones con problemas críticos
      const criticalSections = new Set<string>(
        data.report.secciones
          .filter((s: SectionAnalysis) => s.cumplimientoGeneral < 70)
          .map((s: SectionAnalysis) => s.nombre)
      );
      setExpandedSections(criticalSections);

    } catch (err) {
      setError('Error de conexión. Verifique su conexión a internet.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (sectionName: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionName)) {
      newExpanded.delete(sectionName);
    } else {
      newExpanded.add(sectionName);
    }
    setExpandedSections(newExpanded);
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'CUMPLE':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'PARCIAL':
        return <MinusCircle className="w-5 h-5 text-amber-400" />;
      case 'NO_CUMPLE':
        return <XCircle className="w-5 h-5 text-rose-400" />;
      default:
        return <MinusCircle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusBadgeClass = (estado: string) => {
    switch (estado) {
      case 'CUMPLE':
        return 'badge-cumple';
      case 'PARCIAL':
        return 'badge-parcial';
      case 'NO_CUMPLE':
        return 'badge-no-cumple';
      default:
        return 'badge-no-aplica';
    }
  };

  const getSeverityClass = (severidad: string) => {
    switch (severidad) {
      case 'CRÍTICO':
        return 'severity-critico';
      case 'ALTO':
        return 'severity-alto';
      case 'MEDIO':
        return 'severity-medio';
      default:
        return 'severity-bajo';
    }
  };

  const getSectionIcon = (nombre: string) => {
    if (nombre.includes('IDENTIFICACIÓN')) return <Users className="w-5 h-5" />;
    if (nombre.includes('SERVICIOS')) return <Globe className="w-5 h-5" />;
    if (nombre.includes('RETRACTO')) return <Clock className="w-5 h-5" />;
    if (nombre.includes('DATOS')) return <Lock className="w-5 h-5" />;
    if (nombre.includes('ATENCIÓN')) return <Users className="w-5 h-5" />;
    if (nombre.includes('ENTREGA')) return <Clock className="w-5 h-5" />;
    if (nombre.includes('TURISMO')) return <MapPin className="w-5 h-5" />;
    if (nombre.includes('FACTURACIÓN')) return <Receipt className="w-5 h-5" />;
    if (nombre.includes('TÉRMINOS')) return <FileText className="w-5 h-5" />;
    if (nombre.includes('REVERSIÓN')) return <CreditCard className="w-5 h-5" />;
    if (nombre.includes('SEGURIDAD')) return <Shield className="w-5 h-5" />;
    return <Scale className="w-5 h-5" />;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#f43f5e';
  };

  const circumference = 2 * Math.PI * 70;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-colombia-yellow/10 border border-colombia-yellow/30 rounded-full px-4 py-2 mb-6">
          <Scale className="w-4 h-4 text-colombia-yellow" />
          <span className="text-sm text-colombia-yellow font-medium">
            Actualizado: Ley 2439 de 2024 (Vigente desde abril 2025)
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          Analizador de Cumplimiento
          <br />
          <span className="text-colombia-yellow">Normativo E-commerce</span>
        </h1>
        
        <p className="text-lg text-slate-400 max-w-3xl mx-auto mb-8">
          Herramienta profesional de auditoría para verificar el cumplimiento de la 
          legislación colombiana en comercio electrónico y servicios turísticos. 
          Basada en normativa vigente 2025-2026.
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12">
          <div className="glass-light rounded-xl p-4">
            <div className="text-2xl font-bold text-white">22+</div>
            <div className="text-xs text-slate-400">Requisitos Evaluados</div>
          </div>
          <div className="glass-light rounded-xl p-4">
            <div className="text-2xl font-bold text-white">7</div>
            <div className="text-xs text-slate-400">Leyes Aplicadas</div>
          </div>
          <div className="glass-light rounded-xl p-4">
            <div className="text-2xl font-bold text-white">11</div>
            <div className="text-xs text-slate-400">Secciones de Análisis</div>
          </div>
          <div className="glass-light rounded-xl p-4">
            <div className="text-2xl font-bold text-white">2025</div>
            <div className="text-xs text-slate-400">Normativa Actualizada</div>
          </div>
        </div>
      </div>

      {/* Analysis Form */}
      <div className="glass rounded-2xl p-8 mb-12">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="url" className="block text-sm font-medium text-slate-300 mb-2">
              URL del E-commerce a Analizar
            </label>
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.ejemplo-turismo.com"
                className="w-full pl-12 pr-4"
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="md:w-48">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Profundidad
            </label>
            <select
              value={profundidad}
              onChange={(e) => setProfundidad(e.target.value as 'BASICO' | 'COMPLETO')}
              className="w-full bg-slate-800/80 border-2 border-slate-600/30 rounded-xl px-4 py-4 text-white"
              disabled={loading}
            >
              <option value="BASICO">Básico</option>
              <option value="COMPLETO">Completo</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="btn-primary w-full md:w-auto flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analizando...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analizar
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-rose-300 text-sm">{error}</p>
          </div>
        )}

        {/* Info box */}
        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-300">
            <p className="font-medium mb-1">Información del análisis:</p>
            <ul className="text-blue-300/80 space-y-1">
              <li>• El análisis <strong>Básico</strong> evalúa solo la página principal.</li>
              <li>• El análisis <strong>Completo</strong> incluye páginas internas relevantes (términos, contacto, servicios).</li>
              <li>• El proceso puede tardar 30-90 segundos dependiendo del tamaño del sitio.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="glass rounded-2xl p-12 text-center mb-12">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-slate-700 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-colombia-yellow rounded-full animate-spin" />
            <Scale className="absolute inset-0 m-auto w-10 h-10 text-colombia-yellow animate-pulse" />
          </div>
          <h3 className="text-xl font-display font-bold text-white mb-2">
            Analizando Cumplimiento Normativo
          </h3>
          <p className="text-slate-400 max-w-md mx-auto">
            Extrayendo contenido y verificando contra la normativa colombiana vigente. 
            Este proceso puede tardar hasta 90 segundos.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {['Ley 2439/2024', 'Ley 1480/2011', 'Ley 1581/2012', 'Ley 2068/2020'].map((ley) => (
              <span key={ley} className="text-xs bg-slate-700/50 px-3 py-1 rounded-full text-slate-400">
                {ley}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {report && !loading && (
        <div className="space-y-8">
          {/* Executive Summary */}
          <div className="glass rounded-2xl p-8">
            <h2 className="text-2xl font-display font-bold text-white mb-6">
              Resumen Ejecutivo
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Score Ring */}
              <div className="flex flex-col items-center justify-center">
                <div className="score-ring relative">
                  <svg width="180" height="180" viewBox="0 0 180 180">
                    {/* Background circle */}
                    <circle
                      cx="90"
                      cy="90"
                      r="70"
                      fill="none"
                      stroke="rgba(100, 116, 139, 0.2)"
                      strokeWidth="12"
                    />
                    {/* Progress circle */}
                    <circle
                      cx="90"
                      cy="90"
                      r="70"
                      fill="none"
                      stroke={getScoreColor(report.resumenEjecutivo.puntuacionGeneral)}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference - (circumference * report.resumenEjecutivo.puntuacionGeneral) / 100}
                      className="progress-ring transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span 
                      className="text-4xl font-display font-bold"
                      style={{ color: getScoreColor(report.resumenEjecutivo.puntuacionGeneral) }}
                    >
                      {report.resumenEjecutivo.puntuacionGeneral}%
                    </span>
                    <span className="text-sm text-slate-400">Cumplimiento</span>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mt-4 text-center">
                  Puntuación ponderada por severidad
                </p>
              </div>

              {/* Status Breakdown */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
                  Estado de Requisitos
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-slate-300">Cumple</span>
                    </div>
                    <span className="text-xl font-bold text-emerald-400">
                      {report.resumenEjecutivo.cumplidos}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MinusCircle className="w-5 h-5 text-amber-400" />
                      <span className="text-slate-300">Parcial</span>
                    </div>
                    <span className="text-xl font-bold text-amber-400">
                      {report.resumenEjecutivo.parciales}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-rose-400" />
                      <span className="text-slate-300">No Cumple</span>
                    </div>
                    <span className="text-xl font-bold text-rose-400">
                      {report.resumenEjecutivo.noCumplidos}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MinusCircle className="w-5 h-5 text-slate-500" />
                      <span className="text-slate-400">No Aplica</span>
                    </div>
                    <span className="text-xl font-bold text-slate-500">
                      {report.resumenEjecutivo.noAplican}
                    </span>
                  </div>
                </div>
              </div>

              {/* Risk Breakdown */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
                  Riesgos Identificados
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-rose-500/10 rounded-lg border border-rose-500/30">
                    <span className="text-rose-300">🔴 Crítico</span>
                    <span className="text-xl font-bold text-rose-400">
                      {report.resumenEjecutivo.riesgoCritico}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-orange-500/10 rounded-lg border border-orange-500/30">
                    <span className="text-orange-300">🟠 Alto</span>
                    <span className="text-xl font-bold text-orange-400">
                      {report.resumenEjecutivo.riesgoAlto}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                    <span className="text-yellow-300">🟡 Medio</span>
                    <span className="text-xl font-bold text-yellow-400">
                      {report.resumenEjecutivo.riesgoMedio}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <span className="text-green-300">🟢 Bajo</span>
                    <span className="text-xl font-bold text-green-400">
                      {report.resumenEjecutivo.riesgoBajo}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* URL and metadata */}
            <div className="mt-8 pt-6 border-t border-slate-700/50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Globe className="w-4 h-4" />
                <a 
                  href={report.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  {report.url}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="text-sm text-slate-400">
                Analizado el {new Date(report.fechaAnalisis).toLocaleString('es-CO')}
              </div>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold text-white mb-6">
              Análisis por Sección
            </h2>

            {report.secciones.map((seccion) => (
              <div key={seccion.nombre} className="glass rounded-2xl overflow-hidden">
                {/* Section Header */}
                <button
                  onClick={() => toggleSection(seccion.nombre)}
                  className="w-full section-header p-6 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-700/50 flex items-center justify-center text-colombia-yellow">
                      {getSectionIcon(seccion.nombre)}
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-display font-semibold text-white">
                        {seccion.nombre}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {seccion.items.length} requisitos evaluados
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div 
                        className="text-2xl font-bold"
                        style={{ color: getScoreColor(seccion.cumplimientoGeneral) }}
                      >
                        {seccion.cumplimientoGeneral}%
                      </div>
                      <div className="text-xs text-slate-400">cumplimiento</div>
                    </div>
                    {expandedSections.has(seccion.nombre) ? (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Section Items */}
                {expandedSections.has(seccion.nombre) && (
                  <div className="border-t border-slate-700/50 p-6 space-y-4">
                    {seccion.items.map((item) => (
                      <div 
                        key={item.id} 
                        className={`analysis-card ${getSeverityClass(item.severidad)}`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="flex items-start gap-3">
                            {getStatusIcon(item.estado)}
                            <div>
                              <h4 className="font-semibold text-white">
                                {item.requisito}
                              </h4>
                              <p className="text-sm text-slate-400 mt-1">
                                {item.descripcionLegal}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(item.estado)}`}>
                              {item.estado.replace('_', ' ')}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              item.severidad === 'CRÍTICO' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                              item.severidad === 'ALTO' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                              item.severidad === 'MEDIO' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                              'bg-green-500/20 text-green-300 border border-green-500/30'
                            }`}>
                              {item.severidad}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-slate-800/50 rounded-lg p-4">
                            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                              Hallazgo
                            </h5>
                            <p className="text-sm text-slate-300">{item.hallazgo}</p>
                          </div>
                          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                            <h5 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">
                              Recomendación
                            </h5>
                            <p className="text-sm text-blue-200">{item.recomendacion}</p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                          <div className="flex items-center gap-1">
                            <Scale className="w-3 h-3" />
                            <span>{item.referenciaLegal.norma}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Art. </span>
                            {item.referenciaLegal.articulo}
                          </div>
                          <div>
                            <span className="text-slate-500">Ubicación: </span>
                            {item.ubicacionEnPagina}
                          </div>
                          {item.sancionPotencial && (
                            <div className="text-rose-400">
                              <span className="text-slate-500">Sanción: </span>
                              {item.sancionPotencial}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Metadata */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-lg font-display font-semibold text-white mb-4">
              Información del Análisis
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-slate-400">Tiempo de análisis:</span>
                <p className="text-white font-medium">{report.metadatos.tiempoAnalisis}ms</p>
              </div>
              <div>
                <span className="text-slate-400">Versión:</span>
                <p className="text-white font-medium">{report.metadatos.versionHerramienta}</p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Normativa aplicada:</span>
                <p className="text-white font-medium">
                  {report.metadatos.normativaBase.length} leyes y resoluciones
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!report && !loading && !error && (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-slate-800 flex items-center justify-center">
            <Scale className="w-12 h-12 text-slate-600" />
          </div>
          <h3 className="text-xl font-display font-bold text-white mb-2">
            Ingrese una URL para comenzar
          </h3>
          <p className="text-slate-400 max-w-md mx-auto">
            Introduzca la dirección de su ecommerce de servicios turísticos para 
            realizar un análisis de cumplimiento normativo según la legislación 
            colombiana vigente.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <div className="glass-light rounded-lg px-4 py-2 text-sm text-slate-300">
              ✓ Ley 2439/2024 - Comercio Electrónico
            </div>
            <div className="glass-light rounded-lg px-4 py-2 text-sm text-slate-300">
              ✓ Ley 1480/2011 - Estatuto del Consumidor
            </div>
            <div className="glass-light rounded-lg px-4 py-2 text-sm text-slate-300">
              ✓ Ley 1581/2012 - Protección de Datos
            </div>
            <div className="glass-light rounded-lg px-4 py-2 text-sm text-slate-300">
              ✓ Ley 2068/2020 - Turismo y RNT
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
