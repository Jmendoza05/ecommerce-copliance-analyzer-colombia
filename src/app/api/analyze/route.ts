/**
 * API ROUTE: /api/analyze
 * 
 * Endpoint para realizar análisis de cumplimiento normativo de ecommerce
 * según legislación colombiana 2025-2026.
 */

import { NextRequest, NextResponse } from 'next/server';
import { scrapePage, discoverInternalUrls, scrapeMultiplePages } from '@/lib/scraper';
import { generarReporte } from '@/lib/report-generator';
import { AnalysisRequest, AnalysisResponse, ScrapedData } from '@/types/compliance';

export async function POST(request: NextRequest): Promise<NextResponse<AnalysisResponse>> {
  try {
    const body: AnalysisRequest = await request.json();
    
    // Validar URL
    if (!body.url) {
      return NextResponse.json({
        success: false,
        error: 'La URL es requerida para el análisis.',
      }, { status: 400 });
    }

    let url: URL;
    try {
      url = new URL(body.url);
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Protocolo no soportado');
      }
    } catch {
      return NextResponse.json({
        success: false,
        error: 'URL inválida. Asegúrese de incluir el protocolo (https://)',
      }, { status: 400 });
    }

    console.log(`[Análisis] Iniciando análisis de: ${url.toString()}`);

    // Realizar scraping de la página principal
    const mainPageData = await scrapePage(url.toString(), {
      timeout: 45000,
    });

    console.log(`[Análisis] Página principal obtenida: ${mainPageData.title}`);

    // Si es análisis completo, obtener páginas adicionales
    let combinedData: ScrapedData = mainPageData;

    if (body.profundidad === 'COMPLETO') {
      console.log('[Análisis] Modo completo: descubriendo páginas internas...');
      
      const internalUrls = discoverInternalUrls(mainPageData, 8);
      console.log(`[Análisis] URLs internas encontradas: ${internalUrls.length}`);

      if (internalUrls.length > 0) {
        const additionalData = await scrapeMultiplePages(internalUrls, {
          timeout: 30000,
        });

        // Combinar datos de todas las páginas
        for (const [, pageData] of additionalData) {
          combinedData = {
            ...combinedData,
            text: combinedData.text + '\n\n' + pageData.text,
            html: combinedData.html + '\n\n' + pageData.html,
            links: [...new Set([...combinedData.links, ...pageData.links])],
            images: [...new Set([...combinedData.images, ...pageData.images])],
            forms: [...combinedData.forms, ...pageData.forms],
            metaTags: [...combinedData.metaTags, ...pageData.metaTags],
            scripts: [...new Set([...combinedData.scripts, ...pageData.scripts])],
          };
        }

        console.log(`[Análisis] Datos combinados de ${additionalData.size + 1} páginas`);
      }
    }

    // Generar reporte de cumplimiento
    console.log('[Análisis] Generando reporte de cumplimiento...');
    const report = generarReporte(combinedData);

    console.log(`[Análisis] Análisis completado. Puntuación: ${report.resumenEjecutivo.puntuacionGeneral}%`);

    return NextResponse.json({
      success: true,
      report,
    });

  } catch (error) {
    console.error('[Análisis] Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json({
      success: false,
      error: `Error en el análisis: ${errorMessage}`,
    }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    servicio: 'Analizador de Cumplimiento Normativo E-commerce Colombia',
    version: '1.0.0',
    descripcion: 'API para análisis de cumplimiento de normativa colombiana en comercio electrónico',
    normativa: [
      'Ley 2439 de 2024',
      'Ley 1480 de 2011',
      'Ley 1581 de 2012',
      'Ley 2068 de 2020',
    ],
    uso: {
      metodo: 'POST',
      body: {
        url: 'URL del ecommerce a analizar',
        tipoServicio: 'TURISMO | GENERAL',
        profundidad: 'BASICO | COMPLETO',
      },
    },
  });
}
