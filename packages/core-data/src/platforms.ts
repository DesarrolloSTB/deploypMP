import type { Platform } from "./types.js";

export const PLATFORMS: Platform[] = [
  {
    slug: "vercel",
    name: "Vercel",
    category: "Frontend",
    tagline: "Despliegue frontend con experiencia de desarrollo cuidada.",
    philosophy:
      "Acerca el despliegue al flujo de trabajo del frontend: cada cambio puede generar una vista previa y la infraestructura escala bajo demanda.",
    bestFor:
      "Aplicaciones React/Next.js, equipos frontend y sitios que necesitan previews por pull request.",
    strengths: [
      "Integración muy estrecha con Next.js",
      "Previews automáticas por rama",
      "CDN global y despliegues sencillos"
    ],
    tradeoffs: [
      "El costo de funciones y transferencia puede crecer con el tráfico",
      "Menos control sobre la infraestructura que en un proveedor cloud generalista"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 20,
      model:
        "Plan gratuito para uso personal; Pro desde aproximadamente USD 20 por usuario al mes.",
      caveat:
        "Referencia de entrada; funciones, transferencia, equipo e impuestos pueden cambiar el total.",
      officialUrl: "https://vercel.com/pricing"
    },
    features: {
      frontend: true,
      backend: true,
      database: false,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "netlify",
    name: "Netlify",
    category: "Frontend",
    tagline: "Plataforma web con workflows de deploy y edge.",
    philosophy:
      "Automatiza el ciclo de vida de un sitio moderno integrando build, deploy, distribución y funciones en un mismo flujo.",
    bestFor: "Sitios estáticos, Jamstack, documentación y equipos que priorizan deploy previews.",
    strengths: [
      "Previews y deploys conectados al repositorio",
      "Funciones y formularios integrados",
      "Flujo intuitivo para sitios estáticos"
    ],
    tradeoffs: [
      "Los límites de uso dependen del plan y del consumo",
      "La lógica de backend avanzada puede requerir servicios externos"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 19,
      model: "Nivel gratuito disponible; planes de equipo desde aproximadamente USD 19 al mes.",
      caveat:
        "La facturación depende del plan y de los créditos/uso vigentes; confirmar en la página oficial.",
      officialUrl: "https://www.netlify.com/pricing/"
    },
    features: {
      frontend: true,
      backend: true,
      database: false,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "render",
    name: "Render",
    category: "PaaS",
    tagline: "Servicios web, workers y bases de datos sin gestionar servidores.",
    philosophy:
      "Ofrece una abstracción PaaS directa: conectar un repositorio, elegir un servicio y dejar que la plataforma gestione el despliegue.",
    bestFor:
      "APIs, aplicaciones web y workers que necesitan procesos persistentes con una operación sencilla.",
    strengths: [
      "Admite servicios web, workers y bases de datos",
      "Deploys conectados a Git",
      "Experiencia simple para equipos pequeños"
    ],
    tradeoffs: [
      "Los servicios gratuitos pueden suspenderse o tener límites",
      "El tamaño y la región del servicio afectan el costo"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 7,
      model: "Nivel gratuito limitado; instancias de producción pequeñas desde unos USD 7 al mes.",
      caveat:
        "La estimación no incluye bases de datos, transferencia, discos ni servicios adicionales.",
      officialUrl: "https://render.com/pricing"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      serverless: false,
      freeTier: true
    }
  },
  {
    slug: "railway",
    name: "Railway",
    category: "PaaS",
    tagline: "Despliegue basado en proyectos y consumo.",
    philosophy:
      "Prioriza llevar una aplicación de código a un entorno desplegado rápidamente y cobrar según los recursos consumidos.",
    bestFor:
      "Prototipos, APIs, workers y proyectos que quieren desplegar varios servicios con poca configuración.",
    strengths: [
      "Experiencia rápida para desplegar desde Git",
      "Servicios y bases de datos en un mismo proyecto",
      "Visibilidad del consumo por entorno"
    ],
    tradeoffs: [
      "El gasto depende del uso y de los límites del plan",
      "Es importante configurar alertas y límites de consumo"
    ],
    pricing: {
      hobbyMonthlyUsd: 5,
      productionMonthlyUsd: 20,
      model:
        "Planes de entrada con crédito/uso incluido; referencia desde aproximadamente USD 5 al mes.",
      caveat: "El cargo final es por recursos consumidos y puede superar el precio de entrada.",
      officialUrl: "https://railway.com/pricing"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      serverless: false,
      freeTier: false
    }
  },
  {
    slug: "heroku",
    name: "Heroku",
    category: "PaaS",
    tagline: "PaaS administrado con ecosistema maduro de add-ons.",
    philosophy:
      "Reduce la carga operativa de desplegar aplicaciones mediante buildpacks, dynos y servicios gestionados.",
    bestFor:
      "Aplicaciones web tradicionales, equipos que valoran la simplicidad operativa y proyectos que usan add-ons.",
    strengths: [
      "Flujo de despliegue conocido y documentación amplia",
      "Catálogo de add-ons para necesidades comunes",
      "No requiere administrar el sistema operativo"
    ],
    tradeoffs: [
      "Ya no ofrece un nivel gratuito general para dynos",
      "El costo puede ser superior a opciones más nuevas para cargas pequeñas"
    ],
    pricing: {
      hobbyMonthlyUsd: 5,
      productionMonthlyUsd: 25,
      model: "Planes y dynos de pago; referencia desde unos USD 5 por dyno al mes.",
      caveat:
        "Dynos, bases de datos, add-ons y alta disponibilidad se facturan según sus propios planes.",
      officialUrl: "https://www.heroku.com/pricing"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      serverless: false,
      freeTier: false
    }
  },
  {
    slug: "digitalocean-app-platform",
    name: "DigitalOcean App Platform",
    category: "Cloud",
    tagline: "PaaS administrado dentro del ecosistema DigitalOcean.",
    philosophy:
      "Simplifica el deploy de aplicaciones mientras ofrece una ruta de crecimiento hacia otros servicios de DigitalOcean.",
    bestFor:
      "Equipos que desean una PaaS sencilla y ya operan droplets, bases de datos o infraestructura en DigitalOcean.",
    strengths: [
      "Despliegue de aplicaciones y componentes desde Git",
      "Integración con productos de DigitalOcean",
      "Opciones administradas para escalar servicios"
    ],
    tradeoffs: [
      "Las instancias y bases de datos se cobran por separado",
      "Menos extensible que configurar infraestructura directamente"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 5,
      model:
        "Componentes estáticos con nivel gratuito; servicios web básicos desde aproximadamente USD 5 al mes.",
      caveat:
        "El costo depende de componentes, región, base de datos, transferencia y redundancia.",
      officialUrl: "https://www.digitalocean.com/pricing/app-platform"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      serverless: false,
      freeTier: true
    }
  },
  {
    slug: "aws-amplify",
    name: "AWS Amplify (Gen 2)",
    category: "Cloud",
    tagline: "Experiencia full-stack sobre servicios de AWS.",
    philosophy:
      "Combina herramientas de frontend y definición de backend con la amplitud de servicios y regiones de AWS.",
    bestFor:
      "Equipos frontend que quieren añadir autenticación, datos y funciones serverless integrados con AWS.",
    strengths: [
      "Integración con el ecosistema AWS",
      "Backend tipado definido junto a la aplicación",
      "Escala y disponibilidad de la infraestructura subyacente"
    ],
    tradeoffs: [
      "La facturación depende de múltiples servicios AWS",
      "La curva de aprendizaje y depuración puede ser mayor que en una PaaS"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 15,
      model: "Nivel gratuito sujeto a cuotas AWS; el pago por uso puede empezar con pocos dólares.",
      caveat:
        "USD 15 es solo una referencia de escenario pequeño, no una tarifa fija de Amplify; revisar cada servicio.",
      officialUrl: "https://aws.amazon.com/amplify/pricing/"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "supabase",
    name: "Supabase",
    category: "Backend as a Service",
    tagline: "Backend open source con PostgreSQL administrado.",
    philosophy:
      "Acelera el desarrollo del backend exponiendo una base PostgreSQL junto con autenticación, almacenamiento y APIs.",
    bestFor:
      "Aplicaciones que necesitan PostgreSQL, autenticación y almacenamiento sin construir todo el backend desde cero.",
    strengths: [
      "PostgreSQL como base relacional principal",
      "Auth, Storage, Realtime y APIs integradas",
      "Herramientas locales y ecosistema open source"
    ],
    tradeoffs: [
      "No sustituye por sí solo el hosting de cualquier frontend o API",
      "Límites de uso y costos de cómputo deben revisarse por proyecto"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 25,
      model: "Plan gratuito para comenzar; Pro desde aproximadamente USD 25 por proyecto al mes.",
      caveat: "Proyectos adicionales, compute, almacenamiento y egreso pueden aumentar la factura.",
      officialUrl: "https://supabase.com/pricing"
    },
    features: {
      frontend: false,
      backend: true,
      database: true,
      serverless: true,
      freeTier: true
    }
  }
];
