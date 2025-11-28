/**
 * TIPOS PARA ANÁLISIS DE CUMPLIMIENTO NORMATIVO ECOMMERCE COLOMBIA 2025-2026
 * 
 * Basado en:
 * - Ley 2439 de 2024 (Comercio Electrónico)
 * - Ley 1480 de 2011 (Estatuto del Consumidor)
 * - Ley 1581 de 2012 (Protección de Datos Personales)
 * - Ley 527 de 1999 (Comercio Electrónico y Firma Digital)
 * - Ley 2068 de 2020 (Turismo)
 * - Decreto 1836 de 2021 (Registro Nacional de Turismo)
 * - Resolución DIAN 000165 de 2023 (Facturación Electrónica)
 */

export type ComplianceLevel = 'CUMPLE' | 'PARCIAL' | 'NO_CUMPLE' | 'NO_APLICA';

export type SeverityLevel = 'CRÍTICO' | 'ALTO' | 'MEDIO' | 'BAJO';

export interface LegalReference {
  norma: string;
  articulo: string;
  descripcion: string;
  vigencia: string;
}

export interface ComplianceItem {
  id: string;
  seccion: string;
  requisito: string;
  descripcionLegal: string;
  referenciaLegal: LegalReference;
  estado: ComplianceLevel;
  severidad: SeverityLevel;
  ubicacionEnPagina: string;
  hallazgo: string;
  recomendacion: string;
  plazoImplementacion: string;
  sancionPotencial?: string;
}

export interface SectionAnalysis {
  nombre: string;
  descripcion: string;
  cumplimientoGeneral: number;
  items: ComplianceItem[];
}

export interface AnalysisReport {
  url: string;
  fechaAnalisis: string;
  resumenEjecutivo: {
    puntuacionGeneral: number;
    totalRequisitos: number;
    cumplidos: number;
    parciales: number;
    noCumplidos: number;
    noAplican: number;
    riesgoCritico: number;
    riesgoAlto: number;
    riesgoMedio: number;
    riesgoBajo: number;
  };
  secciones: SectionAnalysis[];
  metadatos: {
    tiempoAnalisis: number;
    versionHerramienta: string;
    normativaBase: string[];
  };
}

export interface ScrapedData {
  url: string;
  title: string;
  html: string;
  text: string;
  links: string[];
  images: string[];
  forms: FormData[];
  metaTags: MetaTag[];
  scripts: string[];
  cookies: string[];
  headers: Record<string, string>;
}

export interface FormData {
  action: string;
  method: string;
  fields: FormField[];
}

export interface FormField {
  name: string;
  type: string;
  required: boolean;
  placeholder?: string;
  label?: string;
}

export interface MetaTag {
  name?: string;
  property?: string;
  content?: string;
}

export interface AnalysisRequest {
  url: string;
  tipoServicio: 'TURISMO' | 'GENERAL';
  profundidad: 'BASICO' | 'COMPLETO';
}

export interface AnalysisResponse {
  success: boolean;
  report?: AnalysisReport;
  error?: string;
}
