/**
 * MÓDULO DE WEB SCRAPING PARA ANÁLISIS DE ECOMMERCE
 * 
 * Este módulo realiza la extracción de contenido de páginas web
 * para su posterior análisis de cumplimiento normativo.
 */

import * as cheerio from 'cheerio';
import { ScrapedData, FormData, FormField, MetaTag } from '@/types/compliance';

export interface ScrapingOptions {
  timeout?: number;
  followRedirects?: boolean;
  userAgent?: string;
}

const DEFAULT_USER_AGENT = 'EcommerceComplianceAnalyzer/1.0 (Normativa Colombia 2025; contact@analyzer.co)';

export async function scrapePage(url: string, options: ScrapingOptions = {}): Promise<ScrapedData> {
  const {
    timeout = 30000,
    userAgent = DEFAULT_USER_AGENT,
  } = options;

  try {
    // Validar URL
    const validUrl = new URL(url);
    
    // Realizar la petición
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(validUrl.toString(), {
      method: 'GET',
      headers: {
        'User-Agent': userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-CO,es;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Cache-Control': 'no-cache',
        'Authorization': 'Basic c21hcnRpbmZvOnNtYXJ0MmsyMy4q',
        'Cookie': 'web_tsa=e5ad97a85f8c00519fb41d0d59f1549b'
      },
      signal: controller.signal,
      redirect: 'follow',
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extraer texto limpio
    const text = extractCleanText($);

    // Extraer enlaces
    const links = extractLinks($, validUrl.origin);

    // Extraer imágenes
    const images = extractImages($, validUrl.origin);

    // Extraer formularios
    const forms = extractForms($);

    // Extraer meta tags
    const metaTags = extractMetaTags($);

    // Extraer scripts (para detectar analytics, etc.)
    const scripts = extractScripts($);

    // Extraer headers de respuesta
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      url: validUrl.toString(),
      title: $('title').text().trim(),
      html,
      text,
      links,
      images,
      forms,
      metaTags,
      scripts,
      cookies: extractCookiesFromHeaders(headers),
      headers,
    };

  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error(`Timeout: La página no respondió en ${timeout / 1000} segundos`);
      }
      throw new Error(`Error al obtener la página: ${error.message}`);
    }
    throw new Error('Error desconocido al realizar scraping');
  }
}

function extractCleanText($: cheerio.CheerioAPI): string {
  // Remover scripts, styles, y elementos ocultos
  $('script, style, noscript, iframe, svg, path').remove();
  
  // Obtener texto del body
  let text = $('body').text();
  
  // Limpiar espacios múltiples y saltos de línea
  text = text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
  
  return text;
}

function extractLinks($: cheerio.CheerioAPI, baseUrl: string): string[] {
  const links: Set<string> = new Set();
  
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (href) {
      try {
        const absoluteUrl = new URL(href, baseUrl).toString();
        links.add(absoluteUrl);
      } catch {
        // URL inválida, ignorar
      }
    }
  });
  
  return Array.from(links);
}

function extractImages($: cheerio.CheerioAPI, baseUrl: string): string[] {
  const images: Set<string> = new Set();
  
  $('img[src]').each((_, el) => {
    const src = $(el).attr('src');
    if (src) {
      try {
        const absoluteUrl = new URL(src, baseUrl).toString();
        images.add(absoluteUrl);
      } catch {
        // URL inválida, ignorar
      }
    }
  });
  
  return Array.from(images);
}

function extractForms($: cheerio.CheerioAPI): FormData[] {
  const forms: FormData[] = [];
  
  $('form').each((_, formEl) => {
    const $form = $(formEl);
    const action = $form.attr('action') || '';
    const method = ($form.attr('method') || 'GET').toUpperCase();
    
    const fields: FormField[] = [];
    
    // Extraer inputs
    $form.find('input, select, textarea').each((_, fieldEl) => {
      const $field = $(fieldEl);
      const name = $field.attr('name') || '';
      const type = $field.attr('type') || 'text';
      const required = $field.attr('required') !== undefined;
      const placeholder = $field.attr('placeholder');
      
      // Buscar label asociado
      const id = $field.attr('id');
      let label: string | undefined;
      if (id) {
        label = $(`label[for="${id}"]`).text().trim() || undefined;
      }
      
      if (name) {
        fields.push({ name, type, required, placeholder, label });
      }
    });
    
    forms.push({ action, method, fields });
  });
  
  return forms;
}

function extractMetaTags($: cheerio.CheerioAPI): MetaTag[] {
  const metaTags: MetaTag[] = [];
  
  $('meta').each((_, el) => {
    const $meta = $(el);
    const name = $meta.attr('name');
    const property = $meta.attr('property');
    const content = $meta.attr('content');
    
    if (name || property) {
      metaTags.push({ name, property, content });
    }
  });
  
  return metaTags;
}

function extractScripts($: cheerio.CheerioAPI): string[] {
  const scripts: string[] = [];
  
  $('script[src]').each((_, el) => {
    const src = $(el).attr('src');
    if (src) {
      scripts.push(src);
    }
  });
  
  // También buscar scripts inline que contengan tracking
  $('script:not([src])').each((_, el) => {
    const content = $(el).html() || '';
    
    // Detectar patrones de analytics comunes
    const analyticsPatterns = [
      'gtag', 'google-analytics', 'ga.js', 'analytics.js',
      'fbq', 'facebook', 'pixel',
      'hotjar', 'hj.',
      'mixpanel', 'amplitude', 'segment',
      'linkedin', 'twitter', 'tiktok'
    ];
    
    for (const pattern of analyticsPatterns) {
      if (content.toLowerCase().includes(pattern)) {
        scripts.push(`[inline:${pattern}]`);
        break;
      }
    }
  });
  
  return scripts;
}

function extractCookiesFromHeaders(headers: Record<string, string>): string[] {
  const cookies: string[] = [];
  
  const setCookie = headers['set-cookie'];
  if (setCookie) {
    // Parsear cookies
    const cookieParts = setCookie.split(/,(?=[^;]*=)/);
    for (const part of cookieParts) {
      const cookieName = part.split('=')[0]?.trim();
      if (cookieName) {
        cookies.push(cookieName);
      }
    }
  }
  
  return cookies;
}

/**
 * Función para obtener múltiples páginas de un sitio
 */
export async function scrapeMultiplePages(
  urls: string[],
  options: ScrapingOptions = {}
): Promise<Map<string, ScrapedData>> {
  const results = new Map<string, ScrapedData>();
  
  for (const url of urls) {
    try {
      const data = await scrapePage(url, options);
      results.set(url, data);
      // Esperar un poco entre requests para no sobrecargar el servidor
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
    }
  }
  
  return results;
}

/**
 * Descubre URLs internas de un sitio para análisis profundo
 */
export function discoverInternalUrls(data: ScrapedData, maxUrls: number = 10): string[] {
  const baseUrl = new URL(data.url);
  const internalUrls: Set<string> = new Set();
  
  // Patrones de páginas importantes para compliance
  const importantPatterns = [
    /terminos/i, /condiciones/i, /legal/i,
    /privacidad/i, /politica/i, /datos/i,
    /contacto/i, /pqrs?/i, /soporte/i,
    /nosotros/i, /quienes/i, /empresa/i,
    /servicios?/i, /productos?/i, /tours?/i,
    /destinos?/i, /paquetes?/i, /viajes?/i,
    /reserv/i, /comprar/i, /checkout/i,
    /faq/i, /ayuda/i, /preguntas/i,
    /devolucion/i, /reembolso/i, /retracto/i,
  ];
  
  for (const link of data.links) {
    try {
      const linkUrl = new URL(link);
      
      // Solo incluir URLs del mismo dominio
      if (linkUrl.hostname === baseUrl.hostname) {
        // Priorizar páginas importantes
        const path = linkUrl.pathname.toLowerCase();
        const isImportant = importantPatterns.some(pattern => pattern.test(path));
        
        if (isImportant || internalUrls.size < maxUrls) {
          // Normalizar URL (sin hash, sin parámetros de tracking)
          linkUrl.hash = '';
          const params = new URLSearchParams(linkUrl.search);
          ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid'].forEach(p => params.delete(p));
          linkUrl.search = params.toString();
          
          internalUrls.add(linkUrl.toString());
        }
      }
    } catch {
      // URL inválida, ignorar
    }
    
    if (internalUrls.size >= maxUrls) break;
  }
  
  return Array.from(internalUrls);
}
