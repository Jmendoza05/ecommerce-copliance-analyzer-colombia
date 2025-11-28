/**
 * GENERADOR DE REPORTES DE CUMPLIMIENTO NORMATIVO
 * 
 * Genera reportes estructurados con el análisis de cumplimiento
 * según la normativa colombiana para ecommerce 2025-2026.
 */

import { 
  AnalysisReport, 
  SectionAnalysis, 
  ComplianceItem, 
  ComplianceLevel,
  ScrapedData 
} from '@/types/compliance';
import { ejecutarAnalisis } from './compliance-rules';

export function generarReporte(data: ScrapedData): AnalysisReport {
  const startTime = Date.now();
  
  // Ejecutar análisis de todas las reglas
  const items = ejecutarAnalisis(data);
  
  // Agrupar por sección
  const seccionesMap = new Map<string, ComplianceItem[]>();
  
  for (const item of items) {
    const seccionItems = seccionesMap.get(item.seccion) || [];
    seccionItems.push(item);
    seccionesMap.set(item.seccion, seccionItems);
  }
  
  // Calcular métricas por sección
  const secciones: SectionAnalysis[] = [];
  
  for (const [nombre, seccionItems] of seccionesMap) {
    const cumplidos = seccionItems.filter(i => i.estado === 'CUMPLE').length;
    const total = seccionItems.filter(i => i.estado !== 'NO_APLICA').length;
    const cumplimientoGeneral = total > 0 ? Math.round((cumplidos / total) * 100) : 100;
    
    secciones.push({
      nombre,
      descripcion: obtenerDescripcionSeccion(nombre),
      cumplimientoGeneral,
      items: seccionItems,
    });
  }
  
  // Ordenar secciones por cumplimiento (menor primero para priorizar problemas)
  secciones.sort((a, b) => a.cumplimientoGeneral - b.cumplimientoGeneral);
  
  // Calcular resumen ejecutivo
  const totalRequisitos = items.length;
  const cumplidos = items.filter(i => i.estado === 'CUMPLE').length;
  const parciales = items.filter(i => i.estado === 'PARCIAL').length;
  const noCumplidos = items.filter(i => i.estado === 'NO_CUMPLE').length;
  const noAplican = items.filter(i => i.estado === 'NO_APLICA').length;
  
  const riesgoCritico = items.filter(i => i.severidad === 'CRÍTICO' && i.estado !== 'CUMPLE' && i.estado !== 'NO_APLICA').length;
  const riesgoAlto = items.filter(i => i.severidad === 'ALTO' && i.estado !== 'CUMPLE' && i.estado !== 'NO_APLICA').length;
  const riesgoMedio = items.filter(i => i.severidad === 'MEDIO' && i.estado !== 'CUMPLE' && i.estado !== 'NO_APLICA').length;
  const riesgoBajo = items.filter(i => i.severidad === 'BAJO' && i.estado !== 'CUMPLE' && i.estado !== 'NO_APLICA').length;
  
  // Calcular puntuación general ponderada
  const puntuacionGeneral = calcularPuntuacionPonderada(items);
  
  const endTime = Date.now();
  
  return {
    url: data.url,
    fechaAnalisis: new Date().toISOString(),
    resumenEjecutivo: {
      puntuacionGeneral,
      totalRequisitos,
      cumplidos,
      parciales,
      noCumplidos,
      noAplican,
      riesgoCritico,
      riesgoAlto,
      riesgoMedio,
      riesgoBajo,
    },
    secciones,
    metadatos: {
      tiempoAnalisis: endTime - startTime,
      versionHerramienta: '1.0.0',
      normativaBase: [
        'Ley 2439 de 2024 (Comercio Electrónico)',
        'Ley 1480 de 2011 (Estatuto del Consumidor)',
        'Ley 1581 de 2012 (Protección de Datos)',
        'Ley 527 de 1999 (Firma Digital)',
        'Ley 2068 de 2020 (Turismo)',
        'Decreto 1836 de 2021 (RNT)',
        'Resolución DIAN 000165 de 2023',
      ],
    },
  };
}

function obtenerDescripcionSeccion(nombre: string): string {
  const descripciones: Record<string, string> = {
    'IDENTIFICACIÓN DEL PROVEEDOR': 
      'Información obligatoria del proveedor según Ley 2439/2024 y Ley 633/2000.',
    'INFORMACIÓN DE SERVICIOS TURÍSTICOS': 
      'Descripción de servicios conforme a Ley 2439/2024, Art. 4 lit. b.',
    'DERECHO DE RETRACTO': 
      'Cumplimiento del derecho de retracto según Ley 1480/2011 modificada por Ley 2439/2024.',
    'PROTECCIÓN DE DATOS PERSONALES': 
      'Cumplimiento de Ley 1581/2012 de Habeas Data.',
    'CANALES DE ATENCIÓN AL CONSUMIDOR': 
      'Obligaciones de atención al consumidor según Ley 2439/2024, Art. 4 lit. g.',
    'PLAZOS DE ENTREGA': 
      'Cumplimiento de plazos según Ley 2439/2024, Art. 4 lit. h.',
    'REGISTRO NACIONAL DE TURISMO': 
      'Obligaciones de RNT según Ley 2068/2020 y Decreto 1836/2021.',
    'FACTURACIÓN ELECTRÓNICA': 
      'Cumplimiento de facturación electrónica según Resolución DIAN 000165/2023.',
    'TÉRMINOS Y CONDICIONES': 
      'Validez de condiciones contractuales según Ley 1480/2011.',
    'REVERSIÓN DEL PAGO': 
      'Derecho de reversión según Ley 1480/2011 y Decreto 587/2016.',
    'SEGURIDAD DE TRANSACCIONES': 
      'Medidas de seguridad según Ley 527/1999 y Ley 1581/2012.',
  };
  
  return descripciones[nombre] || 'Sección de cumplimiento normativo.';
}

function calcularPuntuacionPonderada(items: ComplianceItem[]): number {
  const pesos = {
    'CRÍTICO': 4,
    'ALTO': 3,
    'MEDIO': 2,
    'BAJO': 1,
  };
  
  const puntuacionEstado = {
    'CUMPLE': 1,
    'PARCIAL': 0.5,
    'NO_CUMPLE': 0,
    'NO_APLICA': null, // No cuenta
  };
  
  let pesoTotal = 0;
  let puntuacionAcumulada = 0;
  
  for (const item of items) {
    const puntuacion = puntuacionEstado[item.estado];
    
    if (puntuacion !== null) {
      const peso = pesos[item.severidad];
      pesoTotal += peso;
      puntuacionAcumulada += puntuacion * peso;
    }
  }
  
  if (pesoTotal === 0) return 100;
  
  return Math.round((puntuacionAcumulada / pesoTotal) * 100);
}

export function obtenerResumenPrioritario(report: AnalysisReport): {
  accionesInmediatas: ComplianceItem[];
  accionesCortoPlazo: ComplianceItem[];
  accionesMedioLazo: ComplianceItem[];
} {
  const todosItems = report.secciones.flatMap(s => s.items);
  
  // Acciones inmediatas: Críticos no cumplidos
  const accionesInmediatas = todosItems.filter(
    i => i.severidad === 'CRÍTICO' && (i.estado === 'NO_CUMPLE' || i.estado === 'PARCIAL')
  );
  
  // Corto plazo: Altos no cumplidos
  const accionesCortoPlazo = todosItems.filter(
    i => i.severidad === 'ALTO' && (i.estado === 'NO_CUMPLE' || i.estado === 'PARCIAL')
  );
  
  // Medio plazo: Medios y bajos
  const accionesMedioLazo = todosItems.filter(
    i => (i.severidad === 'MEDIO' || i.severidad === 'BAJO') && 
         (i.estado === 'NO_CUMPLE' || i.estado === 'PARCIAL')
  );
  
  return {
    accionesInmediatas,
    accionesCortoPlazo,
    accionesMedioLazo,
  };
}

export function generarTextoResumen(report: AnalysisReport): string {
  const { resumenEjecutivo } = report;
  const prioridades = obtenerResumenPrioritario(report);
  
  let texto = `
══════════════════════════════════════════════════════════════════════════════
                    INFORME DE CUMPLIMIENTO NORMATIVO
                     ECOMMERCE COLOMBIA 2025-2026
══════════════════════════════════════════════════════════════════════════════

SITIO ANALIZADO: ${report.url}
FECHA DE ANÁLISIS: ${new Date(report.fechaAnalisis).toLocaleString('es-CO')}

══════════════════════════════════════════════════════════════════════════════
                          RESUMEN EJECUTIVO
══════════════════════════════════════════════════════════════════════════════

PUNTUACIÓN GENERAL DE CUMPLIMIENTO: ${resumenEjecutivo.puntuacionGeneral}%

┌─────────────────────────────────────────────────────────────────────────────┐
│  ESTADO                                                           CANTIDAD │
├─────────────────────────────────────────────────────────────────────────────┤
│  ✓ CUMPLE                                                              ${String(resumenEjecutivo.cumplidos).padStart(3)} │
│  ◐ PARCIAL                                                             ${String(resumenEjecutivo.parciales).padStart(3)} │
│  ✗ NO CUMPLE                                                           ${String(resumenEjecutivo.noCumplidos).padStart(3)} │
│  ○ NO APLICA                                                           ${String(resumenEjecutivo.noAplican).padStart(3)} │
├─────────────────────────────────────────────────────────────────────────────┤
│  TOTAL REQUISITOS EVALUADOS                                            ${String(resumenEjecutivo.totalRequisitos).padStart(3)} │
└─────────────────────────────────────────────────────────────────────────────┘

RIESGOS IDENTIFICADOS:
  🔴 CRÍTICO: ${resumenEjecutivo.riesgoCritico} hallazgos
  🟠 ALTO:    ${resumenEjecutivo.riesgoAlto} hallazgos
  🟡 MEDIO:   ${resumenEjecutivo.riesgoMedio} hallazgos
  🟢 BAJO:    ${resumenEjecutivo.riesgoBajo} hallazgos

`;

  if (prioridades.accionesInmediatas.length > 0) {
    texto += `
══════════════════════════════════════════════════════════════════════════════
                    🚨 ACCIONES INMEDIATAS REQUERIDAS
══════════════════════════════════════════════════════════════════════════════

`;
    for (const item of prioridades.accionesInmediatas) {
      texto += `
[${item.id}] ${item.requisito}
Sección: ${item.seccion}
Norma: ${item.referenciaLegal.norma} - ${item.referenciaLegal.articulo}
Estado: ${item.estado}
Hallazgo: ${item.hallazgo}
Recomendación: ${item.recomendacion}
Sanción potencial: ${item.sancionPotencial || 'No especificada'}
────────────────────────────────────────────────────────────────────────────
`;
    }
  }

  texto += `
══════════════════════════════════════════════════════════════════════════════
                          BASE NORMATIVA APLICADA
══════════════════════════════════════════════════════════════════════════════

`;
  for (const norma of report.metadatos.normativaBase) {
    texto += `  • ${norma}\n`;
  }

  texto += `
══════════════════════════════════════════════════════════════════════════════
                              NOTA LEGAL
══════════════════════════════════════════════════════════════════════════════

Este informe tiene carácter orientativo y no constituye asesoría legal formal.
Se recomienda consultar con un abogado especializado para validar el
cumplimiento normativo específico de su operación.

Tiempo de análisis: ${report.metadatos.tiempoAnalisis}ms
Versión de herramienta: ${report.metadatos.versionHerramienta}

══════════════════════════════════════════════════════════════════════════════
`;

  return texto;
}
