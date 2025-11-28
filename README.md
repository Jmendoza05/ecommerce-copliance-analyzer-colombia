# 🇨🇴 Analizador de Cumplimiento Normativo E-commerce Colombia 2025-2026

## Herramienta de Auditoría para Servicios Turísticos

Esta herramienta permite analizar sitios de comercio electrónico para verificar su cumplimiento con la normativa colombiana vigente, con énfasis especial en servicios turísticos.

---

## 📋 Normativa Base

La herramienta evalúa el cumplimiento de:

| Norma | Descripción | Estado |
|-------|-------------|--------|
| **Ley 2439 de 2024** | Nueva Ley de Comercio Electrónico | Vigente desde 19/04/2025 |
| **Ley 1480 de 2011** | Estatuto del Consumidor | Vigente |
| **Ley 1581 de 2012** | Protección de Datos Personales | Vigente |
| **Ley 527 de 1999** | Comercio Electrónico y Firma Digital | Vigente |
| **Ley 633 de 2000** | Registro Mercantil Web (Art. 91) | Vigente |
| **Ley 2068 de 2020** | Ley de Turismo | Vigente |
| **Decreto 1836 de 2021** | Registro Nacional de Turismo | Vigente |
| **Resolución DIAN 000165/2023** | Facturación Electrónica | Vigente |

---

## 🚀 Instalación y Ejecución

### Requisitos Previos
- Node.js 18+ 
- pnpm (recomendado) o npm

### Pasos de Instalación

```bash
# 1. Navegar al directorio del proyecto
cd ecommerce-compliance-analyzer

# 2. Instalar dependencias con pnpm
pnpm install

# 3. Ejecutar en modo desarrollo
pnpm dev
```

La aplicación estará disponible en: **http://localhost:3000**

### Construcción para Producción

```bash
# Construir la aplicación
pnpm build

# Ejecutar en modo producción
pnpm start
```

---

## 📊 Secciones de Análisis

La herramienta evalúa **22+ requisitos** organizados en **11 secciones**:

### 1. Identificación del Proveedor
- Razón social, NIT, dirección física
- Datos de contacto
- Registro Mercantil

### 2. Información de Servicios Turísticos
- Descripción detallada de servicios
- Precios en COP con impuestos
- Validez de ofertas y disponibilidad

### 3. Derecho de Retracto
- Política de retracto (5 días hábiles)
- Devolución en 15 días calendario (Ley 2439/2024)

### 4. Protección de Datos Personales
- Política de tratamiento de datos
- Mecanismo de consentimiento
- Aviso de cookies

### 5. Canales de Atención al Consumidor
- Sistema PQRS con trazabilidad
- Fecha y hora de radicación

### 6. Plazos de Entrega
- Plazo máximo 30 días calendario
- Información de disponibilidad

### 7. Registro Nacional de Turismo
- Inscripción activa RNT
- Contribución parafiscal FONTUR

### 8. Facturación Electrónica
- Habilitación ante DIAN
- Cumplimiento Resolución 000165/2023

### 9. Términos y Condiciones
- Condiciones claras y accesibles
- Ausencia de cláusulas abusivas

### 10. Reversión del Pago
- Información sobre derecho de reversión
- Decreto 587/2016

### 11. Seguridad de Transacciones
- Certificado SSL/TLS
- Pasarela de pago certificada PCI DSS

---

## 🎯 Niveles de Cumplimiento

| Estado | Descripción |
|--------|-------------|
| ✅ **CUMPLE** | El requisito se cumple satisfactoriamente |
| 🟡 **PARCIAL** | Cumplimiento incompleto, requiere mejoras |
| ❌ **NO CUMPLE** | No se cumple el requisito normativo |
| ⚪ **NO APLICA** | El requisito no aplica al sitio analizado |

## ⚠️ Niveles de Severidad

| Severidad | Descripción | Acción Requerida |
|-----------|-------------|------------------|
| 🔴 **CRÍTICO** | Incumplimiento grave con riesgo de sanciones altas | Inmediata |
| 🟠 **ALTO** | Incumplimiento significativo | 15 días |
| 🟡 **MEDIO** | Mejora recomendada para cumplimiento total | 30 días |
| 🟢 **BAJO** | Observación menor | Planificado |

---

## 🔧 API Endpoints

### POST /api/analyze

Realiza el análisis de cumplimiento normativo.

**Request:**
```json
{
  "url": "https://www.ejemplo-turismo.com",
  "tipoServicio": "TURISMO",
  "profundidad": "COMPLETO"
}
```

**Response:**
```json
{
  "success": true,
  "report": {
    "url": "https://www.ejemplo-turismo.com",
    "fechaAnalisis": "2025-11-28T...",
    "resumenEjecutivo": {
      "puntuacionGeneral": 72,
      "totalRequisitos": 22,
      "cumplidos": 12,
      "parciales": 6,
      "noCumplidos": 3,
      "noAplican": 1,
      "riesgoCritico": 2,
      "riesgoAlto": 3,
      "riesgoMedio": 2,
      "riesgoBajo": 2
    },
    "secciones": [...],
    "metadatos": {...}
  }
}
```

---

## 📁 Estructura del Proyecto

```
ecommerce-compliance-analyzer/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── analyze/
│   │   │       └── route.ts      # API endpoint
│   │   ├── globals.css           # Estilos globales
│   │   ├── layout.tsx            # Layout principal
│   │   └── page.tsx              # Página principal
│   ├── components/               # Componentes React
│   ├── lib/
│   │   ├── compliance-rules.ts   # Reglas de cumplimiento
│   │   ├── report-generator.ts   # Generador de reportes
│   │   └── scraper.ts            # Web scraping
│   └── types/
│       └── compliance.ts         # Tipos TypeScript
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## ⚖️ Aviso Legal

> **IMPORTANTE:** Esta herramienta proporciona un análisis orientativo y no constituye asesoría legal formal. Se recomienda consultar con un abogado especializado para validar el cumplimiento normativo específico de su operación.

### Entidades de Control

- **Superintendencia de Industria y Comercio (SIC):** Protección al consumidor y datos personales
- **Dirección de Impuestos y Aduanas Nacionales (DIAN):** Facturación electrónica
- **Ministerio de Comercio, Industria y Turismo:** Registro Nacional de Turismo
- **Cámaras de Comercio:** Registro Mercantil

---

## 📞 Recursos Adicionales

- [Observatorio E-commerce MinTIC](https://observatorioecommerce.mintic.gov.co)
- [Registro Nacional de Turismo](https://rnt.confecamaras.co)
- [SIC - Protección al Consumidor](https://www.sic.gov.co)
- [DIAN - Facturación Electrónica](https://www.dian.gov.co)

---

## 🏷️ Versión

**v1.0.0** - Noviembre 2025

Incluye la normativa actualizada hasta la Ley 2439 de 2024 (vigente desde abril 2025).

---

*Desarrollado para el cumplimiento de la normativa colombiana en comercio electrónico y servicios turísticos.*
