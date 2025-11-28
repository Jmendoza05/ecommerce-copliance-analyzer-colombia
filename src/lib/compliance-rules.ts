/**
 * MOTOR DE REGLAS DE CUMPLIMIENTO NORMATIVO - ECOMMERCE COLOMBIA 2025-2026
 * 
 * Este módulo contiene todas las reglas de verificación basadas en la
 * legislación colombiana vigente para comercio electrónico y servicios turísticos.
 * 
 * NORMATIVA BASE:
 * - Ley 2439 de 2024 (Nueva Ley de Comercio Electrónico)
 * - Ley 1480 de 2011 (Estatuto del Consumidor)
 * - Ley 1581 de 2012 (Protección de Datos Personales)
 * - Ley 527 de 1999 (Comercio Electrónico)
 * - Ley 633 de 2000 Art. 91 (Registro Mercantil Web)
 * - Ley 2068 de 2020 (Turismo)
 * - Decreto 1836 de 2021 (RNT)
 * - Resolución DIAN 000165 de 2023 (Facturación Electrónica)
 */

import { 
  ComplianceItem, 
  ComplianceLevel, 
  SeverityLevel, 
  LegalReference,
  ScrapedData 
} from '@/types/compliance';

interface RuleDefinition {
  id: string;
  seccion: string;
  requisito: string;
  descripcionLegal: string;
  referenciaLegal: LegalReference;
  severidad: SeverityLevel;
  plazoImplementacion: string;
  sancionPotencial?: string;
  verificar: (data: ScrapedData) => {
    estado: ComplianceLevel;
    ubicacion: string;
    hallazgo: string;
    recomendacion: string;
  };
}

// ============================================================================
// SECCIÓN 1: INFORMACIÓN DEL PROVEEDOR (Ley 2439/2024, Art. 4 - Lit. b)
// ============================================================================

const reglaIdentificacionProveedor: RuleDefinition = {
  id: 'INFO-001',
  seccion: 'IDENTIFICACIÓN DEL PROVEEDOR',
  requisito: 'Identificación completa del proveedor o vendedor',
  descripcionLegal: 'El proveedor debe suministrar información clara sobre su identidad: nombre o razón social, NIT, dirección física, datos de contacto.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 4, literal b) - Modifica Art. 50 Ley 1480/2011',
    descripcion: 'Obligación de suministrar información cierta, fidedigna, suficiente, clara y actualizada',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas hasta 2.000 SMLMV - Cierre de establecimiento',
  verificar: (data: ScrapedData) => {
    const textLower = data.text.toLowerCase();
    const htmlLower = data.html.toLowerCase();
    
    const tieneNIT = /nit[:\s]*[\d\.\-]+/i.test(data.text) || /\d{9,10}[\-\.]\d/i.test(data.text);
    const tieneDireccion = /(direcci[óo]n|ubicaci[óo]n|sede|oficina)[:\s]*[a-záéíóúñ\d\s,\.#\-]+/i.test(data.text);
    const tieneRazonSocial = /(raz[óo]n\s*social|empresa|compa[ñn][íi]a)[:\s]*[a-záéíóúñ\s\.]+/i.test(data.text);
    const tieneContacto = /(tel[ée]fono|contacto|email|correo|whatsapp)/i.test(data.text);
    
    const cumplidos = [tieneNIT, tieneDireccion, tieneRazonSocial, tieneContacto].filter(Boolean).length;
    
    let estado: ComplianceLevel;
    let hallazgo: string;
    let recomendacion: string;
    
    if (cumplidos >= 4) {
      estado = 'CUMPLE';
      hallazgo = 'Se identificaron todos los elementos de identificación del proveedor requeridos por ley.';
      recomendacion = 'Mantener la información actualizada y visible en todas las páginas del sitio.';
    } else if (cumplidos >= 2) {
      estado = 'PARCIAL';
      const faltantes = [];
      if (!tieneNIT) faltantes.push('NIT');
      if (!tieneDireccion) faltantes.push('Dirección física');
      if (!tieneRazonSocial) faltantes.push('Razón social');
      if (!tieneContacto) faltantes.push('Datos de contacto');
      hallazgo = `Información parcial del proveedor. Faltan: ${faltantes.join(', ')}.`;
      recomendacion = `ACCIÓN URGENTE: Incluir en el footer o sección "Quiénes Somos": ${faltantes.join(', ')}. La Ley 2439/2024 exige esta información de forma clara y visible.`;
    } else {
      estado = 'NO_CUMPLE';
      hallazgo = 'No se identifica información del proveedor conforme a la normativa vigente.';
      recomendacion = 'CRÍTICO: Crear inmediatamente una sección de identificación del proveedor que incluya: Razón Social, NIT, Dirección física, Teléfono, Email. Esta información debe ser visible en el footer de todas las páginas.';
    }
    
    return {
      estado,
      ubicacion: 'Footer, Página "Quiénes Somos", Contacto',
      hallazgo,
      recomendacion
    };
  }
};

const reglaRegistroMercantil: RuleDefinition = {
  id: 'INFO-002',
  seccion: 'IDENTIFICACIÓN DEL PROVEEDOR',
  requisito: 'Inscripción en Registro Mercantil',
  descripcionLegal: 'Toda página web colombiana con actividad de comercio electrónico debe inscribirse en el Registro Mercantil.',
  referenciaLegal: {
    norma: 'Ley 633 de 2000',
    articulo: 'Artículo 91',
    descripcion: 'Obligación de inscripción en Registro Mercantil para páginas web de e-commerce colombianas',
    vigencia: 'Vigente'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Inmediato si no está registrado',
  sancionPotencial: 'Sanciones de la SIC y DIAN',
  verificar: (data: ScrapedData) => {
    const textLower = data.text.toLowerCase();
    const tieneMatricula = /(matr[íi]cula\s*mercantil|registro\s*mercantil|c[áa]mara\s*de\s*comercio)/i.test(data.text);
    
    if (tieneMatricula) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Sección legal o footer',
        hallazgo: 'Se hace referencia al registro mercantil en el sitio.',
        recomendacion: 'Asegurar que el número de matrícula mercantil esté actualizado y vigente.'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'No identificado',
      hallazgo: 'No se evidencia mención del Registro Mercantil en el sitio web.',
      recomendacion: 'REQUERIDO: Incluir número de matrícula mercantil en la sección legal del sitio. Verificar inscripción ante la Cámara de Comercio correspondiente.'
    };
  }
};

// ============================================================================
// SECCIÓN 2: INFORMACIÓN DE PRODUCTOS/SERVICIOS (Ley 2439/2024)
// ============================================================================

const reglaDescripcionServicios: RuleDefinition = {
  id: 'PROD-001',
  seccion: 'INFORMACIÓN DE SERVICIOS TURÍSTICOS',
  requisito: 'Descripción clara y detallada de servicios',
  descripcionLegal: 'Para servicios, debe suministrarse descripción adecuada de las prestaciones incluidas. Información cierta, fidedigna, suficiente, clara y actualizada.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 4, literal b) - Modifica Art. 50 Ley 1480/2011',
    descripcion: 'Obligación de descripción detallada de servicios turísticos',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas SIC hasta 2.000 SMLMV',
  verificar: (data: ScrapedData) => {
    const textLower = data.text.toLowerCase();
    
    // Verificar elementos de descripción de servicios turísticos
    const tieneItinerario = /(itinerario|programa|cronograma|actividades\s*incluidas)/i.test(data.text);
    const tieneIncluye = /(incluye|inclusi[óo]n|contempla|comprende)/i.test(data.text);
    const tieneNoIncluye = /(no\s*incluye|exclu[iy]e|adicional|opcional)/i.test(data.text);
    const tienePrecios = /(precio|tarifa|costo|valor|cop|\$)/i.test(data.text);
    const tieneDuracion = /(duraci[óo]n|d[íi]as|noches|horas)/i.test(data.text);
    const tieneDestino = /(destino|ubicaci[óo]n|hotel|alojamiento|transporte)/i.test(data.text);
    
    const elementosCumplidos = [tieneItinerario, tieneIncluye, tieneNoIncluye, tienePrecios, tieneDuracion, tieneDestino].filter(Boolean).length;
    
    if (elementosCumplidos >= 5) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Páginas de servicios/productos',
        hallazgo: 'Las descripciones de servicios contienen información detallada conforme a la Ley 2439/2024.',
        recomendacion: 'Verificar que cada servicio individual mantenga el mismo nivel de detalle.'
      };
    } else if (elementosCumplidos >= 3) {
      const faltantes = [];
      if (!tieneItinerario) faltantes.push('Itinerario detallado');
      if (!tieneIncluye) faltantes.push('Servicios incluidos');
      if (!tieneNoIncluye) faltantes.push('Servicios NO incluidos');
      if (!tienePrecios) faltantes.push('Precios claros');
      if (!tieneDuracion) faltantes.push('Duración del servicio');
      
      return {
        estado: 'PARCIAL',
        ubicacion: 'Páginas de servicios',
        hallazgo: `Descripciones parcialmente completas. Elementos faltantes: ${faltantes.join(', ')}.`,
        recomendacion: `OBLIGATORIO: Cada servicio turístico debe especificar claramente: ${faltantes.join(', ')}. La Ley 2439/2024 exige información "suficiente y clara".`
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'Páginas de servicios',
      hallazgo: 'Las descripciones de servicios no cumplen con los requisitos mínimos de la Ley 2439/2024.',
      recomendacion: 'URGENTE: Reformular todas las descripciones de servicios incluyendo: 1) Itinerario detallado, 2) Servicios incluidos, 3) Servicios NO incluidos, 4) Precios en COP, 5) Duración, 6) Condiciones.'
    };
  }
};

const reglaPreciosTransparentes: RuleDefinition = {
  id: 'PROD-002',
  seccion: 'INFORMACIÓN DE SERVICIOS TURÍSTICOS',
  requisito: 'Precios en pesos colombianos con impuestos incluidos',
  descripcionLegal: 'Los precios deben indicarse en pesos colombianos (COP), incluyendo todos los impuestos aplicables.',
  referenciaLegal: {
    norma: 'Ley 1480 de 2011',
    articulo: 'Artículo 26 - Información mínima del precio',
    descripcion: 'Precio total incluyendo impuestos debe ser claro y visible',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Publicidad engañosa - Multas SIC',
  verificar: (data: ScrapedData) => {
    const tienePrecioCOP = /(\$\s*[\d\.,]+|[\d\.,]+\s*(cop|pesos|colombianos))/i.test(data.text);
    const tieneImpuestos = /(iva|impuesto|incluye\s*impuestos|m[áa]s\s*impuestos|total\s*incluido)/i.test(data.text);
    const tienePrecioUSD = /(usd|d[óo]lares|us\$)/i.test(data.text);
    
    if (tienePrecioCOP && tieneImpuestos) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Páginas de precios/servicios',
        hallazgo: 'Precios expresados en COP con indicación de impuestos.',
        recomendacion: 'Mantener claridad en la estructura de precios. Desde mayo 2025, las facturas electrónicas deben emitirse solo en COP.'
      };
    } else if (tienePrecioCOP) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Páginas de precios',
        hallazgo: 'Precios en COP pero sin claridad sobre impuestos incluidos.',
        recomendacion: 'OBLIGATORIO: Especificar si el precio incluye IVA y otros impuestos. Formato recomendado: "$X.XXX.XXX COP (IVA incluido)" o "$X.XXX.XXX COP + IVA".'
      };
    }
    
    if (tienePrecioUSD && !tienePrecioCOP) {
      return {
        estado: 'NO_CUMPLE',
        ubicacion: 'Páginas de precios',
        hallazgo: 'ALERTA: Precios en USD sin equivalente en COP.',
        recomendacion: 'CRÍTICO: La Resolución DIAN de mayo 2025 exige facturación únicamente en COP. Mostrar precios primarios en pesos colombianos. Si usa USD, incluir conversión a COP.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se identifican precios claros en el sitio web.',
      recomendacion: 'URGENTE: Publicar todos los precios de servicios en COP, indicando claramente si incluyen o excluyen impuestos.'
    };
  }
};

const reglaValidezOferta: RuleDefinition = {
  id: 'PROD-003',
  seccion: 'INFORMACIÓN DE SERVICIOS TURÍSTICOS',
  requisito: 'Plazo de validez de ofertas y disponibilidad',
  descripcionLegal: 'Se debe indicar el plazo de validez de la oferta y la disponibilidad del producto/servicio.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 4, literal b)',
    descripcion: 'Obligación de informar plazo de validez de ofertas y disponibilidad',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'MEDIO',
  plazoImplementacion: '30 días',
  verificar: (data: ScrapedData) => {
    const tieneValidez = /(v[áa]lido\s*hasta|vigente\s*hasta|promoción\s*hasta|oferta\s*hasta|fecha\s*l[íi]mite)/i.test(data.text);
    const tieneDisponibilidad = /(disponibilidad|cupos|plazas|disponibles|agotado|sold\s*out)/i.test(data.text);
    
    if (tieneValidez && tieneDisponibilidad) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Sección de ofertas y productos',
        hallazgo: 'Se indica validez de ofertas y disponibilidad de servicios.',
        recomendacion: 'Mantener actualizada la información de disponibilidad en tiempo real.'
      };
    } else if (tieneValidez || tieneDisponibilidad) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Sección de ofertas',
        hallazgo: `Falta ${!tieneValidez ? 'plazo de validez de ofertas' : 'información de disponibilidad'}.`,
        recomendacion: 'Complementar con la información faltante según Ley 2439/2024.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'Páginas de servicios',
      hallazgo: 'No se indica validez de ofertas ni disponibilidad de servicios.',
      recomendacion: 'REQUERIDO: Implementar sistema de indicación de disponibilidad y fechas de vigencia en todas las ofertas.'
    };
  }
};

// ============================================================================
// SECCIÓN 3: DERECHO DE RETRACTO (Ley 2439/2024, Art. 3)
// ============================================================================

const reglaDerechoRetracto: RuleDefinition = {
  id: 'RET-001',
  seccion: 'DERECHO DE RETRACTO',
  requisito: 'Información sobre derecho de retracto (5 días hábiles)',
  descripcionLegal: 'El consumidor tiene derecho a retractarse dentro de los 5 días hábiles siguientes a la entrega del bien o celebración del contrato de servicios.',
  referenciaLegal: {
    norma: 'Ley 1480 de 2011 modificada por Ley 2439 de 2024',
    articulo: 'Artículo 47 - Derecho de Retracto',
    descripcion: 'Derecho del consumidor a retractarse en ventas a distancia',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas SIC, reclamaciones de consumidores',
  verificar: (data: ScrapedData) => {
    const tieneRetracto = /(retracto|desistimiento|devoluci[óo]n|cancelaci[óo]n\s*de\s*compra)/i.test(data.text);
    const tienePlazo = /(5\s*d[íi]as|cinco\s*d[íi]as\s*h[áa]biles|plazo\s*de\s*retracto)/i.test(data.text);
    const tieneCondiciones = /(condiciones\s*(de|para)\s*retracto|pol[íi]tica\s*de\s*(retracto|devoluci[óo]n|cancelaci[óo]n))/i.test(data.text);
    
    if (tieneRetracto && tienePlazo && tieneCondiciones) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Términos y condiciones / Política de devoluciones',
        hallazgo: 'Política de retracto documentada con plazo legal de 5 días hábiles.',
        recomendacion: 'Verificar que el proceso de retracto sea efectivo y sin obstáculos según Art. 47 Ley 1480/2011.'
      };
    } else if (tieneRetracto) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Términos y condiciones',
        hallazgo: 'Se menciona el retracto pero falta especificar el plazo legal (5 días hábiles) o las condiciones claras.',
        recomendacion: 'OBLIGATORIO: Especificar claramente: "El consumidor tiene derecho a retractarse dentro de los 5 días hábiles siguientes a la celebración del contrato, sin penalidad alguna."'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se encuentra información sobre el derecho de retracto del consumidor.',
      recomendacion: 'CRÍTICO: Crear política de retracto visible que incluya: 1) Plazo de 5 días hábiles, 2) Procedimiento para ejercerlo, 3) Excepciones aplicables a servicios turísticos.'
    };
  }
};

const reglaDevolucionDinero: RuleDefinition = {
  id: 'RET-002',
  seccion: 'DERECHO DE RETRACTO',
  requisito: 'Devolución del dinero en 15 días calendario',
  descripcionLegal: 'En comercio electrónico, la devolución del dinero no puede exceder 15 días calendario desde que se ejerció el derecho de retracto.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 3 - Modifica Art. 47 Ley 1480/2011',
    descripcion: 'Plazo máximo de 15 días calendario para devolución de dinero',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Sanciones SIC - Multas hasta 2.000 SMLMV',
  verificar: (data: ScrapedData) => {
    const tienePlazo15Dias = /(15\s*d[íi]as|quince\s*d[íi]as\s*calendario)/i.test(data.text);
    const tieneDevolucion = /(devoluci[óo]n\s*(del|de)\s*dinero|reembolso|reintegro)/i.test(data.text);
    const tieneMedioPago = /(mismo\s*medio\s*de\s*pago|instrumento\s*de\s*pago|tarjeta|transferencia)/i.test(data.text);
    
    if (tienePlazo15Dias && tieneDevolucion && tieneMedioPago) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Política de devoluciones/reembolsos',
        hallazgo: 'Política de devolución conforme a Ley 2439/2024: 15 días calendario, mismo medio de pago.',
        recomendacion: 'Asegurar que el proceso interno cumpla efectivamente este plazo. Incluir todas las entidades financieras en el cumplimiento.'
      };
    } else if (tieneDevolucion) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Política de devoluciones',
        hallazgo: 'Se menciona devolución pero no se especifica el plazo legal de 15 días calendario o el medio de reembolso.',
        recomendacion: 'ACTUALIZAR URGENTE: La Ley 2439/2024 redujo el plazo de 30 días hábiles a 15 días calendario. Especificar que la devolución se hará por el mismo medio de pago utilizado.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se encuentra política de devolución de dinero conforme a la nueva legislación.',
      recomendacion: 'CRÍTICO: Implementar política de reembolso que cumpla con Ley 2439/2024: máximo 15 días calendario, mediante el mismo instrumento de pago o medio acordado.'
    };
  }
};

// ============================================================================
// SECCIÓN 4: PROTECCIÓN DE DATOS PERSONALES (Ley 1581/2012)
// ============================================================================

const reglaPoliticaPrivacidad: RuleDefinition = {
  id: 'DATA-001',
  seccion: 'PROTECCIÓN DE DATOS PERSONALES',
  requisito: 'Política de tratamiento de datos personales',
  descripcionLegal: 'Debe existir una política de tratamiento de datos que informe sobre la finalidad, responsable del tratamiento, y derechos del titular.',
  referenciaLegal: {
    norma: 'Ley 1581 de 2012',
    articulo: 'Artículos 13 y 15 - Deberes del Responsable del Tratamiento',
    descripcion: 'Obligación de contar con política de tratamiento de datos accesible',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas SIC hasta 2.000 SMLMV, suspensión de actividades hasta 6 meses',
  verificar: (data: ScrapedData) => {
    const textLower = data.text.toLowerCase();
    const htmlLower = data.html.toLowerCase();
    
    const tienePolitica = /(pol[íi]tica\s*(de)?\s*(privacidad|datos|tratamiento)|aviso\s*de\s*privacidad|habeas\s*data)/i.test(data.text);
    const tieneResponsable = /(responsable\s*(del)?\s*tratamiento|encargado\s*(del)?\s*tratamiento)/i.test(data.text);
    const tieneFinalidad = /(finalidad|prop[óo]sito|uso\s*de\s*(los|sus)?\s*datos)/i.test(data.text);
    const tieneDerechos = /(derechos\s*(del)?\s*titular|arco|acceso.*rectificaci[óo]n|conocer.*actualizar.*rectificar)/i.test(data.text);
    const tieneAutorizacion = /(autorizaci[óo]n|consentimiento|acepto.*datos|autorizo)/i.test(data.text);
    
    const elementosCumplidos = [tienePolitica, tieneResponsable, tieneFinalidad, tieneDerechos, tieneAutorizacion].filter(Boolean).length;
    
    if (elementosCumplidos >= 4) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Política de privacidad / Footer',
        hallazgo: 'Política de tratamiento de datos conforme a Ley 1581/2012.',
        recomendacion: 'Verificar registro en el Registro Nacional de Bases de Datos de la SIC.'
      };
    } else if (elementosCumplidos >= 2) {
      const faltantes = [];
      if (!tienePolitica) faltantes.push('Documento de política');
      if (!tieneResponsable) faltantes.push('Identificación del responsable');
      if (!tieneFinalidad) faltantes.push('Finalidades del tratamiento');
      if (!tieneDerechos) faltantes.push('Derechos ARCO del titular');
      if (!tieneAutorizacion) faltantes.push('Mecanismo de autorización');
      
      return {
        estado: 'PARCIAL',
        ubicacion: 'Política de privacidad',
        hallazgo: `Política de datos incompleta. Faltan: ${faltantes.join(', ')}.`,
        recomendacion: `OBLIGATORIO según Ley 1581/2012: Completar política incluyendo ${faltantes.join(', ')}. Consultar guía SIC para estructuración.`
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se identifica política de tratamiento de datos personales.',
      recomendacion: 'CRÍTICO: Implementar inmediatamente Política de Tratamiento de Datos según Ley 1581/2012 que incluya: 1) Responsable, 2) Finalidades, 3) Derechos del titular, 4) Procedimiento de consultas/reclamos, 5) Transferencias.'
    };
  }
};

const reglaConsentimiento: RuleDefinition = {
  id: 'DATA-002',
  seccion: 'PROTECCIÓN DE DATOS PERSONALES',
  requisito: 'Autorización previa, expresa e informada',
  descripcionLegal: 'Debe obtenerse autorización del titular previa, expresa e informada para el tratamiento de datos personales.',
  referenciaLegal: {
    norma: 'Ley 1581 de 2012',
    articulo: 'Artículo 9 - Autorización del Titular',
    descripcion: 'Requisito de consentimiento previo para tratamiento de datos',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas SIC, nulidad del tratamiento',
  verificar: (data: ScrapedData) => {
    const tieneCheckbox = /<input[^>]*type\s*=\s*["']checkbox["'][^>]*>/i.test(data.html);
    const tieneTextoAutorizacion = /(autorizo|acepto|consiento|he\s*le[íi]do.*pol[íi]tica|tratamiento\s*de\s*(mis)?\s*datos)/i.test(data.text);
    const tieneFormulario = data.forms.length > 0;
    const formularioConDatos = data.forms.some(f => 
      f.fields.some(field => 
        /(email|correo|telefono|nombre|cedula|documento)/i.test(field.name || '')
      )
    );
    
    if (tieneCheckbox && tieneTextoAutorizacion) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Formularios de registro/contacto',
        hallazgo: 'Mecanismo de autorización de datos implementado con checkbox y texto informativo.',
        recomendacion: 'Verificar que la autorización sea registrada y almacenada como prueba del consentimiento.'
      };
    } else if (tieneTextoAutorizacion || (formularioConDatos && tieneCheckbox)) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Formularios',
        hallazgo: 'Existe mecanismo de autorización pero puede no cumplir requisitos de ser "previo, expreso e informado".',
        recomendacion: 'Implementar checkbox obligatorio con texto: "Autorizo el tratamiento de mis datos personales conforme a la Política de Privacidad" con enlace a la política.'
      };
    } else if (formularioConDatos) {
      return {
        estado: 'NO_CUMPLE',
        ubicacion: 'Formularios de captura de datos',
        hallazgo: 'Se recolectan datos personales sin mecanismo visible de autorización.',
        recomendacion: 'CRÍTICO: Agregar checkbox obligatorio de autorización en TODOS los formularios que recolecten datos personales. El consentimiento debe ser previo, expreso e informado.'
      };
    }
    
    return {
      estado: 'NO_APLICA',
      ubicacion: 'N/A',
      hallazgo: 'No se identificaron formularios de recolección de datos.',
      recomendacion: 'Si se implementan formularios, asegurar mecanismos de autorización.'
    };
  }
};

const reglaCookies: RuleDefinition = {
  id: 'DATA-003',
  seccion: 'PROTECCIÓN DE DATOS PERSONALES',
  requisito: 'Aviso y consentimiento de cookies',
  descripcionLegal: 'El uso de cookies que recolectan datos personales requiere información clara y consentimiento del usuario.',
  referenciaLegal: {
    norma: 'Ley 1581 de 2012 / Decreto 1377 de 2013',
    articulo: 'Artículo 12 Ley 1581 - Deber de informar',
    descripcion: 'Información sobre tratamiento automatizado de datos',
    vigencia: 'Vigente'
  },
  severidad: 'MEDIO',
  plazoImplementacion: '30 días',
  verificar: (data: ScrapedData) => {
    const tieneBannerCookies = /(cookie|galletita|accept.*cookie|pol[íi]tica\s*de\s*cookies|aviso\s*de\s*cookies)/i.test(data.html);
    const tieneScriptsAnalytics = /(google-analytics|gtag|facebook.*pixel|hotjar|analytics)/i.test(data.html);
    
    if (tieneBannerCookies) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Banner de cookies / Footer',
        hallazgo: 'Banner de consentimiento de cookies identificado.',
        recomendacion: 'Asegurar que el banner permita aceptar/rechazar cookies no esenciales y que funcione correctamente.'
      };
    } else if (tieneScriptsAnalytics) {
      return {
        estado: 'NO_CUMPLE',
        ubicacion: 'Scripts de tracking detectados',
        hallazgo: 'Se utilizan cookies de tracking/analytics sin banner de consentimiento visible.',
        recomendacion: 'REQUERIDO: Implementar banner de cookies que informe sobre el uso de herramientas de análisis y solicite consentimiento antes de su activación.'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'No verificable',
      hallazgo: 'No se detectó banner de cookies. Verificar manualmente si el sitio usa cookies.',
      recomendacion: 'Auditar cookies del sitio e implementar aviso de cookies si se utilizan para tracking o personalización.'
    };
  }
};

// ============================================================================
// SECCIÓN 5: CANALES DE ATENCIÓN (Ley 2439/2024)
// ============================================================================

const reglaCanalPQRS: RuleDefinition = {
  id: 'ATEN-001',
  seccion: 'CANALES DE ATENCIÓN AL CONSUMIDOR',
  requisito: 'Canales de fácil acceso para PQRS',
  descripcionLegal: 'El proveedor debe disponer en el mismo medio de comercio electrónico canales de fácil acceso que garanticen la orientación y asistencia a los consumidores.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 4, literal g) - Modifica Art. 50 Ley 1480/2011',
    descripcion: 'Obligación de habilitar canales de atención con trazabilidad',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas SIC',
  verificar: (data: ScrapedData) => {
    const tienePQRS = /(pqrs?|petici[óo]n|queja|reclamo|sugerencia)/i.test(data.text);
    const tieneFormularioContacto = data.forms.some(f => 
      /(contact|pqr|queja|reclamo|soporte)/i.test(f.action || '')
    );
    const tieneChat = /(chat|whatsapp|messenger|soporte\s*en\s*l[íi]nea|atenci[óo]n\s*al\s*cliente)/i.test(data.html);
    const tieneTelefono = /(\+57|601|602|604|605)?\s*\d{7,10}/i.test(data.text);
    const tieneEmail = /[\w\.\-]+@[\w\.\-]+\.\w+/.test(data.text);
    const tieneTrazabilidad = /(n[úu]mero\s*de\s*(radicado|caso|ticket)|seguimiento|trazabilidad)/i.test(data.text);
    
    const canalesCumplidos = [tieneFormularioContacto || tienePQRS, tieneChat, tieneTelefono, tieneEmail].filter(Boolean).length;
    
    if (canalesCumplidos >= 3 && tieneTrazabilidad) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Sección Contacto / PQRS',
        hallazgo: 'Múltiples canales de atención con sistema de trazabilidad identificados.',
        recomendacion: 'Verificar que el sistema de trazabilidad registre fecha y hora de radicación conforme a Ley 2439/2024.'
      };
    } else if (canalesCumplidos >= 2) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Sección Contacto',
        hallazgo: `Canales de atención disponibles pero ${!tieneTrazabilidad ? 'sin sistema de trazabilidad visible' : 'con canales limitados'}.`,
        recomendacion: 'OBLIGATORIO Ley 2439/2024: Implementar sistema que asigne número de radicado con fecha y hora. El consumidor debe poder dar seguimiento a sus reclamaciones.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'Canales de atención insuficientes o no identificados.',
      recomendacion: 'CRÍTICO: Implementar canales de PQRS que incluyan: 1) Formulario web, 2) Email, 3) Teléfono/WhatsApp, 4) Sistema de trazabilidad con número de caso.'
    };
  }
};

// ============================================================================
// SECCIÓN 6: PLAZOS DE ENTREGA (Ley 2439/2024)
// ============================================================================

const reglaPlazoEntrega: RuleDefinition = {
  id: 'ENT-001',
  seccion: 'PLAZOS DE ENTREGA',
  requisito: 'Plazo máximo de entrega de 30 días calendario',
  descripcionLegal: 'De no pactarse plazo, el proveedor tiene 30 días calendario para entregar el producto/servicio. Si no hay disponibilidad, debe informar inmediatamente.',
  referenciaLegal: {
    norma: 'Ley 2439 de 2024',
    articulo: 'Artículo 4, literal h) - Modifica Art. 50 Ley 1480/2011',
    descripcion: 'Plazo máximo de entrega y obligación de informar disponibilidad',
    vigencia: 'Vigente desde 19 de abril de 2025'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Derecho del consumidor a terminar contrato y solicitar devolución',
  verificar: (data: ScrapedData) => {
    const tienePlazoEntrega = /(plazo\s*de\s*entrega|tiempo\s*de\s*entrega|entrega\s*en|d[íi]as\s*(h[áa]biles|calendario))/i.test(data.text);
    const tiene30Dias = /(30\s*d[íi]as|treinta\s*d[íi]as)/i.test(data.text);
    const tieneDisponibilidad = /(disponibilidad|disponible|sin\s*cupos|agotado)/i.test(data.text);
    
    if (tienePlazoEntrega && tieneDisponibilidad) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Información de servicios / Términos',
        hallazgo: 'Se especifican plazos de entrega y disponibilidad de servicios.',
        recomendacion: 'Asegurar que si no se cumple el plazo o no hay disponibilidad, se informe inmediatamente al consumidor.'
      };
    } else if (tienePlazoEntrega || tieneDisponibilidad) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Información de servicios',
        hallazgo: `Información parcial sobre ${!tienePlazoEntrega ? 'plazos de entrega' : 'disponibilidad'}.`,
        recomendacion: 'OBLIGATORIO: Especificar plazos de entrega/prestación de servicios. Si no se pacta plazo específico, aplica el máximo legal de 30 días calendario.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se identifican plazos de entrega ni información de disponibilidad.',
      recomendacion: 'REQUERIDO: Incluir plazos de prestación de servicios turísticos y sistema de disponibilidad en tiempo real.'
    };
  }
};

// ============================================================================
// SECCIÓN 7: REGISTRO NACIONAL DE TURISMO (Ley 2068/2020)
// ============================================================================

const reglaRNT: RuleDefinition = {
  id: 'TUR-001',
  seccion: 'REGISTRO NACIONAL DE TURISMO',
  requisito: 'Inscripción activa en RNT',
  descripcionLegal: 'Todo prestador de servicios turísticos debe contar con inscripción activa y vigente en el Registro Nacional de Turismo antes de ofrecer servicios.',
  referenciaLegal: {
    norma: 'Ley 2068 de 2020 / Decreto 1836 de 2021',
    articulo: 'Artículo 33 Ley 2068 / Art. 2.2.4.1.1.12 Decreto 1836',
    descripcion: 'Obligatoriedad del RNT para prestadores de servicios turísticos',
    vigencia: 'Vigente - Renovación anual hasta 31 de marzo'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Multas de 5 a 50 SMLMV, cierre de establecimiento',
  verificar: (data: ScrapedData) => {
    const tieneRNT = /(rnt|registro\s*nacional\s*de\s*turismo)/i.test(data.text);
    const tieneNumeroRNT = /rnt[:\s]*\d+/i.test(data.text);
    const esAgenciaTurismo = /(agencia\s*de\s*viajes|operador\s*tur[íi]stico|tour|paquete\s*tur[íi]stico)/i.test(data.text);
    
    if (tieneNumeroRNT) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Footer / Información legal',
        hallazgo: 'Número de RNT visible en el sitio web.',
        recomendacion: 'Verificar que el RNT esté activo y vigente. Renovación anual obligatoria antes del 31 de marzo.'
      };
    } else if (tieneRNT) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Información legal',
        hallazgo: 'Se menciona RNT pero no se muestra el número de registro.',
        recomendacion: 'OBLIGATORIO: Publicar el número completo del RNT de forma visible. Consultar estado en rnt.confecamaras.co'
      };
    } else if (esAgenciaTurismo) {
      return {
        estado: 'NO_CUMPLE',
        ubicacion: 'No identificado',
        hallazgo: 'Sitio de servicios turísticos sin número de RNT visible.',
        recomendacion: 'CRÍTICO: Todo prestador de servicios turísticos DEBE mostrar su número de RNT. Sanciones: multas de 5-50 SMLMV y cierre de establecimiento. Gestionar inscripción en rnt.confecamaras.co'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'No verificable',
      hallazgo: 'No se puede determinar si aplica RNT sin verificar tipo de servicio.',
      recomendacion: 'Si presta servicios turísticos (agencia, tours, alojamiento), debe inscribirse y mostrar número de RNT.'
    };
  }
};

const reglaContribucionParafiscal: RuleDefinition = {
  id: 'TUR-002',
  seccion: 'REGISTRO NACIONAL DE TURISMO',
  requisito: 'Contribución parafiscal para el turismo',
  descripcionLegal: 'Los prestadores de servicios turísticos deben aportar la contribución parafiscal del 2.5 por mil sobre ingresos operacionales.',
  referenciaLegal: {
    norma: 'Ley 2068 de 2020',
    articulo: 'Artículo 36 - Tarifa de Contribución Parafiscal',
    descripcion: 'Contribución parafiscal obligatoria para el sector turismo',
    vigencia: 'Vigente'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Verificar estado de pagos',
  sancionPotencial: 'Suspensión del RNT',
  verificar: (data: ScrapedData) => {
    // Esta verificación es informativa, no puede validarse solo con scraping
    return {
      estado: 'PARCIAL',
      ubicacion: 'Documentación interna',
      hallazgo: 'La contribución parafiscal no es verificable mediante análisis web.',
      recomendacion: 'VERIFICAR INTERNAMENTE: Confirmar pago de contribución parafiscal (2.5‰ de ingresos operacionales) al FONTUR. Incluir código de actividad CIIU correcto.'
    };
  }
};

// ============================================================================
// SECCIÓN 8: FACTURACIÓN ELECTRÓNICA (Resolución DIAN 000165/2023)
// ============================================================================

const reglaFacturacionElectronica: RuleDefinition = {
  id: 'FACT-001',
  seccion: 'FACTURACIÓN ELECTRÓNICA',
  requisito: 'Habilitación para facturación electrónica',
  descripcionLegal: 'Las empresas obligadas deben emitir factura electrónica con validación previa de la DIAN.',
  referenciaLegal: {
    norma: 'Resolución DIAN 000165 de 2023',
    articulo: 'Artículos 6, 7 y 8',
    descripcion: 'Obligatoriedad de facturación electrónica',
    vigencia: 'Vigente - Actualizado por Res. 000202 de 2025'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato si no está habilitado',
  sancionPotencial: 'Sanciones DIAN, cierre de establecimiento',
  verificar: (data: ScrapedData) => {
    const tieneFacturaElectronica = /(factura\s*electr[óo]nica|facturaci[óo]n\s*electr[óo]nica|dian|proveedor\s*tecnol[óo]gico)/i.test(data.text);
    const tieneTerminosPago = /(forma\s*de\s*pago|m[ée]todos\s*de\s*pago|pago\s*con\s*tarjeta|pse|nequi|daviplata)/i.test(data.text);
    
    if (tieneFacturaElectronica) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Información de pagos/facturación',
        hallazgo: 'Se hace referencia a facturación electrónica.',
        recomendacion: 'Verificar habilitación activa ante DIAN. Desde mayo 2025, facturas solo en COP.'
      };
    } else if (tieneTerminosPago) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Sección de pagos',
        hallazgo: 'Hay información de pagos pero no se menciona facturación electrónica.',
        recomendacion: 'VERIFICAR: Confirmar habilitación como facturador electrónico ante DIAN. Informar al cliente sobre emisión de factura electrónica.'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'No identificado',
      hallazgo: 'No se puede verificar cumplimiento de facturación electrónica solo con análisis web.',
      recomendacion: 'OBLIGATORIO: Verificar habilitación en portal DIAN. Todos los responsables de IVA/INC deben facturar electrónicamente.'
    };
  }
};

// ============================================================================
// SECCIÓN 9: TÉRMINOS Y CONDICIONES (Ley 1480/2011)
// ============================================================================

const reglaTerminosCondiciones: RuleDefinition = {
  id: 'TYC-001',
  seccion: 'TÉRMINOS Y CONDICIONES',
  requisito: 'Términos y condiciones claros y accesibles',
  descripcionLegal: 'El consumidor debe conocer las condiciones del contrato antes de la compra. Las condiciones generales deben ser claras y comprensibles.',
  referenciaLegal: {
    norma: 'Ley 1480 de 2011',
    articulo: 'Artículos 34, 37 - Condiciones Generales de los Contratos',
    descripcion: 'Requisitos de claridad y accesibilidad de términos contractuales',
    vigencia: 'Vigente'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Cláusulas ineficaces de pleno derecho',
  verificar: (data: ScrapedData) => {
    const tieneTYC = /(t[ée]rminos\s*(y|&)\s*condiciones|condiciones\s*(de\s*uso|generales)|contrato)/i.test(data.text);
    const tieneEnlaceTYC = data.links.some(link => /(terminos|condiciones|terms|legal)/i.test(link));
    const tieneContenidoTYC = /(cl[áa]usula|responsabilidad|obligaci[óo]n|garant[íi]a|limitaci[óo]n)/i.test(data.text);
    
    if (tieneTYC && tieneContenidoTYC) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Sección legal / Footer',
        hallazgo: 'Términos y condiciones identificados en el sitio.',
        recomendacion: 'Verificar que incluyan: objeto, precio, forma de pago, garantías, limitaciones, ley aplicable, y que no contengan cláusulas abusivas.'
      };
    } else if (tieneEnlaceTYC || tieneTYC) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Enlace en footer',
        hallazgo: 'Existe referencia a términos y condiciones pero contenido no verificable.',
        recomendacion: 'REVISAR: Los T&C deben ser claros, legibles, y no pueden incluir cláusulas abusivas según Art. 42-43 Ley 1480/2011.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'No identificado',
      hallazgo: 'No se identifican términos y condiciones en el sitio.',
      recomendacion: 'OBLIGATORIO: Crear documento de Términos y Condiciones que incluya: alcance del servicio, precios, forma de pago, política de cancelación, garantías, limitaciones de responsabilidad.'
    };
  }
};

const reglaClausulasAbusivas: RuleDefinition = {
  id: 'TYC-002',
  seccion: 'TÉRMINOS Y CONDICIONES',
  requisito: 'Ausencia de cláusulas abusivas',
  descripcionLegal: 'Son ineficaces de pleno derecho las cláusulas que limiten la responsabilidad del productor/proveedor de forma desproporcionada.',
  referenciaLegal: {
    norma: 'Ley 1480 de 2011',
    articulo: 'Artículos 42 y 43 - Cláusulas Prohibidas',
    descripcion: 'Prohibición de cláusulas abusivas en contratos de adhesión',
    vigencia: 'Vigente'
  },
  severidad: 'ALTO',
  plazoImplementacion: 'Revisión inmediata de T&C',
  sancionPotencial: 'Cláusulas declaradas ineficaces, sanciones SIC',
  verificar: (data: ScrapedData) => {
    const textLower = data.text.toLowerCase();
    
    // Patrones de posibles cláusulas abusivas
    const patronesAbusivos = [
      /no\s*nos\s*hacemos\s*responsables/i,
      /exoneramos?\s*(de)?\s*toda\s*responsabilidad/i,
      /renunci[ae]\s*a\s*(cualquier|todo)\s*reclamo/i,
      /no\s*se\s*aceptan?\s*(devoluciones|cancelaciones)/i,
      /sin\s*derecho\s*a\s*reembolso/i,
      /nos\s*reservamos\s*el\s*derecho\s*de\s*modificar\s*unilateralmente/i,
    ];
    
    const clausulasDetectadas = patronesAbusivos.filter(patron => patron.test(data.text));
    
    if (clausulasDetectadas.length === 0) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Términos y condiciones',
        hallazgo: 'No se detectaron patrones de cláusulas potencialmente abusivas.',
        recomendacion: 'Realizar revisión legal periódica de T&C para asegurar conformidad con Ley 1480/2011.'
      };
    } else if (clausulasDetectadas.length <= 2) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Términos y condiciones',
        hallazgo: `Se detectaron ${clausulasDetectadas.length} posibles cláusulas que requieren revisión legal.`,
        recomendacion: 'REVISAR: Consultar con asesor legal las cláusulas de limitación de responsabilidad. Según Art. 43 Ley 1480, cláusulas que exoneren de responsabilidad pueden ser ineficaces.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'Términos y condiciones',
      hallazgo: `ALERTA: Se detectaron ${clausulasDetectadas.length} cláusulas potencialmente abusivas.`,
      recomendacion: 'URGENTE: Revisar y modificar cláusulas de exoneración de responsabilidad. Eliminar términos como "no nos hacemos responsables", "sin derecho a reclamo". Estas cláusulas son ineficaces según Ley 1480/2011.'
    };
  }
};

// ============================================================================
// SECCIÓN 10: REVERSIÓN DEL PAGO (Decreto 587/2016)
// ============================================================================

const reglaReversionPago: RuleDefinition = {
  id: 'REV-001',
  seccion: 'REVERSIÓN DEL PAGO',
  requisito: 'Información sobre derecho de reversión del pago',
  descripcionLegal: 'El consumidor puede solicitar reversión del pago cuando sea objeto de fraude, no reciba el producto, o el producto no corresponda a lo solicitado.',
  referenciaLegal: {
    norma: 'Ley 1480 de 2011 / Decreto 587 de 2016',
    articulo: 'Artículo 51 Ley 1480 / Decreto 587 Reglamentario',
    descripcion: 'Derecho de reversión del pago en comercio electrónico',
    vigencia: 'Vigente'
  },
  severidad: 'MEDIO',
  plazoImplementacion: '30 días',
  verificar: (data: ScrapedData) => {
    const tieneReversion = /(reversi[óo]n\s*(del)?\s*pago|contracargo|chargeback|devoluci[óo]n\s*de\s*cargo)/i.test(data.text);
    const tieneFraude = /(fraude|transacci[óo]n\s*no\s*autorizada|uso\s*fraudulento)/i.test(data.text);
    
    if (tieneReversion) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Política de pagos/devoluciones',
        hallazgo: 'Se hace referencia al derecho de reversión del pago.',
        recomendacion: 'Asegurar que el proceso de reversión esté claramente documentado y sea accesible al consumidor.'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'Políticas de pago',
      hallazgo: 'No se identifica información sobre reversión del pago.',
      recomendacion: 'RECOMENDADO: Incluir información sobre el derecho de reversión del pago según Art. 51 Ley 1480 (fraude, no entrega, producto diferente).'
    };
  }
};

// ============================================================================
// SECCIÓN 11: SEGURIDAD DE TRANSACCIONES
// ============================================================================

const reglaSSL: RuleDefinition = {
  id: 'SEG-001',
  seccion: 'SEGURIDAD DE TRANSACCIONES',
  requisito: 'Certificado SSL/TLS activo',
  descripcionLegal: 'Las transacciones electrónicas deben contar con medidas de seguridad que protejan la información del consumidor.',
  referenciaLegal: {
    norma: 'Ley 527 de 1999 / Ley 1581 de 2012',
    articulo: 'Art. 7 Ley 527 (Seguridad) / Art. 4 lit. g Ley 1581 (Principio de seguridad)',
    descripcion: 'Obligación de implementar medidas de seguridad en tratamiento de datos',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Responsabilidad por vulneración de datos',
  verificar: (data: ScrapedData) => {
    const esHTTPS = data.url.startsWith('https://');
    
    if (esHTTPS) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Configuración del servidor',
        hallazgo: 'El sitio utiliza conexión segura HTTPS.',
        recomendacion: 'Verificar vigencia del certificado SSL y configuración TLS 1.2 o superior.'
      };
    }
    
    return {
      estado: 'NO_CUMPLE',
      ubicacion: 'Configuración del servidor',
      hallazgo: 'ALERTA DE SEGURIDAD: El sitio no utiliza HTTPS.',
      recomendacion: 'CRÍTICO: Implementar certificado SSL/TLS inmediatamente. Un sitio de ecommerce SIN HTTPS expone datos de clientes y viola el principio de seguridad de la Ley 1581/2012.'
    };
  }
};

const reglaPasarelaPago: RuleDefinition = {
  id: 'SEG-002',
  seccion: 'SEGURIDAD DE TRANSACCIONES',
  requisito: 'Pasarela de pago segura',
  descripcionLegal: 'Los pagos electrónicos deben procesarse a través de sistemas seguros que cumplan estándares de seguridad.',
  referenciaLegal: {
    norma: 'Circular Básica Jurídica SFC / PCI DSS',
    articulo: 'Estándares de seguridad en pagos',
    descripcion: 'Requerimientos de seguridad para procesamiento de pagos',
    vigencia: 'Vigente'
  },
  severidad: 'CRÍTICO',
  plazoImplementacion: 'Inmediato',
  sancionPotencial: 'Responsabilidad por fraudes, sanciones SFC',
  verificar: (data: ScrapedData) => {
    const pasarelasReconocidas = [
      'payu', 'mercadopago', 'epayco', 'wompi', 'paypal', 'stripe',
      'pse', 'bancolombia', 'davivienda', 'nequi', 'daviplata',
      'payvalida', 'kushki', 'flow', 'placetopay', 'redeban'
    ];
    
    const textLower = data.text.toLowerCase();
    const htmlLower = data.html.toLowerCase();
    
    const pasarelasEncontradas = pasarelasReconocidas.filter(p => 
      textLower.includes(p) || htmlLower.includes(p)
    );
    
    const tienePagosOnline = /(pago\s*(en\s*)?l[íi]nea|pago\s*electr[óo]nico|tarjeta\s*(de)?\s*cr[ée]dito|tarjeta\s*(de)?\s*d[ée]bito)/i.test(data.text);
    
    if (pasarelasEncontradas.length > 0) {
      return {
        estado: 'CUMPLE',
        ubicacion: 'Sección de pagos',
        hallazgo: `Pasarela(s) de pago identificada(s): ${pasarelasEncontradas.join(', ')}.`,
        recomendacion: 'Verificar certificación PCI DSS de la pasarela y mantener integración actualizada.'
      };
    } else if (tienePagosOnline) {
      return {
        estado: 'PARCIAL',
        ubicacion: 'Sección de pagos',
        hallazgo: 'Se menciona pago en línea pero no se identifica pasarela de pago reconocida.',
        recomendacion: 'VERIFICAR: Confirmar que la pasarela de pago utilizada cumpla con estándares PCI DSS. Mostrar logos de pasarelas para generar confianza.'
      };
    }
    
    return {
      estado: 'PARCIAL',
      ubicacion: 'No identificado',
      hallazgo: 'No se identifica información de pagos en línea.',
      recomendacion: 'Si procesa pagos en línea, debe utilizar pasarelas certificadas PCI DSS y mostrar claramente las opciones de pago.'
    };
  }
};

// ============================================================================
// EXPORTACIÓN DE REGLAS
// ============================================================================

export const reglasCompliance: RuleDefinition[] = [
  // Sección 1: Identificación del Proveedor
  reglaIdentificacionProveedor,
  reglaRegistroMercantil,
  
  // Sección 2: Información de Productos/Servicios
  reglaDescripcionServicios,
  reglaPreciosTransparentes,
  reglaValidezOferta,
  
  // Sección 3: Derecho de Retracto
  reglaDerechoRetracto,
  reglaDevolucionDinero,
  
  // Sección 4: Protección de Datos
  reglaPoliticaPrivacidad,
  reglaConsentimiento,
  reglaCookies,
  
  // Sección 5: Canales de Atención
  reglaCanalPQRS,
  
  // Sección 6: Plazos de Entrega
  reglaPlazoEntrega,
  
  // Sección 7: Registro Nacional de Turismo
  reglaRNT,
  reglaContribucionParafiscal,
  
  // Sección 8: Facturación Electrónica
  reglaFacturacionElectronica,
  
  // Sección 9: Términos y Condiciones
  reglaTerminosCondiciones,
  reglaClausulasAbusivas,
  
  // Sección 10: Reversión del Pago
  reglaReversionPago,
  
  // Sección 11: Seguridad
  reglaSSL,
  reglaPasarelaPago,
];

export function ejecutarAnalisis(data: ScrapedData): ComplianceItem[] {
  return reglasCompliance.map(regla => {
    const resultado = regla.verificar(data);
    
    return {
      id: regla.id,
      seccion: regla.seccion,
      requisito: regla.requisito,
      descripcionLegal: regla.descripcionLegal,
      referenciaLegal: regla.referenciaLegal,
      estado: resultado.estado,
      severidad: regla.severidad,
      ubicacionEnPagina: resultado.ubicacion,
      hallazgo: resultado.hallazgo,
      recomendacion: resultado.recomendacion,
      plazoImplementacion: regla.plazoImplementacion,
      sancionPotencial: regla.sancionPotencial,
    };
  });
}
