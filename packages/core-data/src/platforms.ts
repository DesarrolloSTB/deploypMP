import type { Platform } from "./types.js";

export const PLATFORMS: Platform[] = [
  {
    slug: "vercel",
    name: "Vercel",
    category: "Frontend",
    tagline: "Despliegue frontend con una vista previa por cada cambio.",
    whatIs:
      "Una plataforma en la nube para publicar páginas web y funciones, creada por el equipo de Next.js.",
    howItWorks:
      "Sirve la web desde una red global (CDN) y ejecuta el backend como funciones que arrancan cuando llega una petición.",
    philosophy:
      "Acerca el despliegue al flujo de trabajo del frontend: cada cambio puede generar una vista previa y la infraestructura escala bajo demanda.",
    bestFor:
      "Aplicaciones React/Next.js, equipos frontend y sitios que necesitan previews por pull request.",
    notFor:
      "Backends con procesos permanentes o apps comerciales que quieran quedarse en el plan gratuito.",
    deploySteps: [
      "Conecta el repositorio de GitHub o ejecuta vercel deploy con su CLI.",
      "Vercel detecta el framework, construye la web y publica la API como funciones.",
      "Cada rama recibe una URL de vista previa; la rama de producción usa la URL principal."
    ],
    rules: [
      "El plan Hobby es solo para uso personal o no comercial.",
      "Si Hobby supera sus límites, Vercel puede pausar el equipo y no permite comprar más uso.",
      "Los contenedores corren como funciones sin estado: el disco local no persiste."
    ],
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
        "Hobby gratis; Pro cuesta USD 20 al mes por desarrollador e incluye USD 20 de crédito de uso.",
      caveat: "En Pro, el cómputo y los builds que superen el crédito se cobran aparte.",
      usage: {
        compute: "USD 0.128 por hora de CPU activa y USD 0.0106 por GB-hora de memoria",
        includedBandwidthGb: 1000,
        bandwidthGbUsd: 0.15,
        includedBuildMinutes: 0,
        buildMinuteUsd: 0.007
      },
      officialUrl: "https://vercel.com/pricing",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: false,
      storage: true,
      docker: true,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "netlify",
    name: "Netlify",
    category: "Frontend",
    tagline: "Sitios y apps web con deploy continuo y funciones en el edge.",
    whatIs: "Una plataforma para publicar sitios web estáticos y añadirles funciones de backend.",
    howItWorks:
      "Construye la web, la reparte desde una CDN y ejecuta el backend como funciones que arrancan cuando llega una petición.",
    philosophy:
      "Automatiza el ciclo de vida de un sitio moderno integrando build, deploy, distribución y funciones en un mismo flujo.",
    bestFor: "Sitios estáticos, Jamstack, documentación y equipos que priorizan deploy previews.",
    notFor:
      "Equipos que necesitan desplegar su propia imagen Docker o un servidor siempre encendido.",
    deploySteps: [
      "Describe el build, la carpeta publicada y las funciones en netlify.toml.",
      "Conecta el repositorio o ejecuta netlify deploy con su CLI.",
      "Con --alias publicas una versión de prueba; con --prod, la principal."
    ],
    rules: [
      "Todo se paga con créditos: 15 por deploy a producción y 20 por GB transferido.",
      "Al agotar los 300 créditos gratis, todos los sitios se pausan hasta el siguiente ciclo.",
      "El plan Personal permite un solo dueño; los repositorios privados de una organización piden Pro."
    ],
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
      productionMonthlyUsd: 9,
      model:
        "Gratis con 300 créditos al mes; Personal cuesta USD 9 (1 000 créditos) y Pro USD 20 por equipo (3 000 créditos).",
      caveat:
        "Los 50 GB incluidos suponen gastar los 1 000 créditos solo en transferencia; deploys y funciones también consumen créditos.",
      usage: {
        compute: "10 créditos por GB-hora de funciones",
        includedBandwidthGb: 50,
        bandwidthGbUsd: 0.2,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://www.netlify.com/pricing/",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: true,
      docker: false,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "render",
    name: "Render",
    category: "PaaS",
    tagline: "Servicios web, workers y bases de datos sin gestionar servidores.",
    whatIs:
      "Una plataforma como servicio (PaaS) para alojar APIs, webs, tareas en segundo plano y bases de datos.",
    howItWorks:
      "Corre tu API en un contenedor y sirve la web estática desde una CDN, sin que administres el servidor.",
    philosophy:
      "Ofrece una abstracción PaaS directa: conectar un repositorio, elegir un servicio y dejar que la plataforma gestione el despliegue.",
    bestFor:
      "APIs, aplicaciones web y workers que necesitan procesos persistentes con una operación sencilla.",
    notFor:
      "APIs en el plan gratuito que deben responder siempre al instante, o sitios con mucha transferencia.",
    deploySteps: [
      "Describe la API y la web en render.yaml y conecta el repositorio.",
      "Render construye la imagen Docker de la API y publica los archivos de la web.",
      "Cada despliegue empieza con un push o con una llamada a su deploy hook."
    ],
    rules: [
      "El servicio gratis se duerme tras 15 minutos sin tráfico y tarda cerca de un minuto en despertar.",
      "Hay 750 horas gratis al mes por workspace; al agotarlas, los servicios gratis se suspenden.",
      "La base PostgreSQL gratis expira a los 30 días.",
      "Los discos persistentes solo existen en servicios de pago."
    ],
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
      model:
        "Servicio web gratis con límites; la instancia más pequeña que no se duerme cuesta USD 7 al mes.",
      caveat: "No incluye base de datos (desde USD 6 al mes) ni discos (USD 0.25 por GB al mes).",
      usage: {
        compute: "USD 7 al mes por instancia de 512 MB",
        includedBandwidthGb: 5,
        bandwidthGbUsd: 0.15,
        includedBuildMinutes: 500,
        buildMinuteUsd: 0.005
      },
      officialUrl: "https://render.com/pricing",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: true,
      docker: true,
      serverless: false,
      freeTier: true
    }
  },
  {
    slug: "railway",
    name: "Railway",
    category: "PaaS",
    tagline: "Servicios agrupados por proyecto y pago según el consumo.",
    whatIs:
      "Una plataforma como servicio (PaaS) para desplegar varios servicios y bases de datos en un mismo proyecto.",
    howItWorks:
      "Construye tu código como un contenedor, lo mantiene encendido y cobra por la CPU y la memoria que usa.",
    philosophy:
      "Prioriza llevar una aplicación de código a un entorno desplegado rápidamente y cobrar según los recursos consumidos.",
    bestFor:
      "Prototipos, APIs, workers y proyectos que quieren desplegar varios servicios con poca configuración.",
    notFor: "Equipos que necesitan una factura fija: el costo cambia con el consumo.",
    deploySteps: [
      "Crea un proyecto con un entorno para QA y otro para producción.",
      "Conecta el repositorio o ejecuta railway up con su CLI.",
      "Railway construye con tu Dockerfile, o detecta el lenguaje, y arranca el servicio."
    ],
    rules: [
      "El plan Free no pide tarjeta y da USD 5 de uso al mes; al gastarlos, los servicios se detienen.",
      "En Free los servicios se duermen tras 5 a 10 minutos sin tráfico de salida.",
      "Free permite 1 proyecto y 3 servicios."
    ],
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
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 5,
      model:
        "Free con USD 5 de uso al mes; Hobby cuesta USD 5 e incluye USD 5 de uso; Pro, USD 20 por workspace.",
      caveat:
        "CPU, memoria y transferencia consumen el crédito incluido; lo que lo supere se cobra aparte.",
      usage: {
        compute: "USD 10 por GB de RAM y USD 20 por vCPU al mes",
        includedBandwidthGb: 0,
        bandwidthGbUsd: 0.05,
        includedBuildMinutes: 0,
        buildMinuteUsd: 0
      },
      officialUrl: "https://railway.com/pricing",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: true,
      docker: true,
      serverless: false,
      freeTier: true
    }
  },
  {
    slug: "heroku",
    name: "Heroku",
    category: "PaaS",
    tagline: "PaaS administrado con ecosistema maduro de add-ons.",
    whatIs:
      "Una de las primeras plataformas como servicio (PaaS): alojas tu app sin configurar servidores.",
    howItWorks:
      "Convierte tu código en un paquete ejecutable y lo corre en contenedores llamados dynos.",
    philosophy:
      "Reduce la carga operativa de desplegar aplicaciones mediante buildpacks, dynos y servicios gestionados.",
    bestFor:
      "Aplicaciones web tradicionales, equipos que valoran la simplicidad operativa y proyectos que usan add-ons.",
    notFor: "Pruebas sin presupuesto o apps que guardan archivos en disco.",
    deploySteps: [
      "Crea la app y escribe en el Procfile el comando que la arranca.",
      "Sube el código con git push heroku main.",
      "Heroku instala, construye y arranca el dyno en el puerto $PORT."
    ],
    rules: [
      "Pide verificar la cuenta con tarjeta antes de crear una app.",
      "El dyno Eco se duerme tras 30 minutos sin tráfico y comparte 1 000 horas al mes por cuenta.",
      "La app debe abrir el puerto $PORT en 60 segundos.",
      "El disco es efímero: se borra en cada reinicio."
    ],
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
      productionMonthlyUsd: 7,
      model: "Sin plan gratuito: Eco cuesta USD 5 al mes; Basic, USD 7 por dyno y no se duerme.",
      caveat: "No incluye base de datos (Postgres Essential-0 desde USD 5 al mes) ni add-ons.",
      usage: {
        compute: "USD 7 al mes por dyno Basic de 512 MB",
        includedBandwidthGb: 2000,
        bandwidthGbUsd: null,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://www.heroku.com/pricing",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: false,
      docker: true,
      serverless: false,
      freeTier: false
    }
  },
  {
    slug: "digitalocean-app-platform",
    name: "DigitalOcean App Platform",
    category: "PaaS",
    tagline: "PaaS administrado dentro del ecosistema DigitalOcean.",
    whatIs:
      "El servicio PaaS de DigitalOcean: publica webs, APIs y contenedores sin administrar máquinas virtuales.",
    howItWorks:
      "Construye tu repositorio, corre la API en contenedores de tamaño fijo y sirve la web estática desde una CDN.",
    philosophy:
      "Simplifica el deploy de aplicaciones mientras ofrece una ruta de crecimiento hacia otros servicios de DigitalOcean.",
    bestFor:
      "Equipos que desean una PaaS sencilla y ya operan droplets, bases de datos o infraestructura en DigitalOcean.",
    notFor: "Backends gratuitos: el nivel gratis solo cubre sitios estáticos.",
    deploySteps: [
      "Describe la API y la web en un archivo de especificación (app spec).",
      "Crea la app desde el panel o con doctl apps create --spec.",
      "App Platform construye con tu Dockerfile o con un buildpack y publica la URL."
    ],
    rules: [
      "Gratis hasta 3 apps con sitios estáticos y 1 GiB de transferencia por app.",
      "App Platform no tiene volúmenes: el disco local se pierde en cada deploy y tiene un máximo de 4 GiB.",
      "Los archivos persistentes van a Spaces, que se contrata aparte."
    ],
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
        "Sitios estáticos gratis; el contenedor más pequeño (1 vCPU compartida, 512 MiB) cuesta USD 5 al mes.",
      caveat:
        "No incluye base de datos de desarrollo (USD 7 al mes) ni Spaces (desde USD 5 al mes).",
      usage: {
        compute: "USD 5 al mes por contenedor de 512 MiB",
        includedBandwidthGb: 50,
        bandwidthGbUsd: 0.02,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://www.digitalocean.com/pricing/app-platform",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: true,
      docker: true,
      serverless: false,
      freeTier: true
    }
  },
  {
    slug: "aws-amplify",
    name: "AWS Amplify (Gen 2)",
    category: "Cloud",
    tagline: "Experiencia full-stack sobre servicios de AWS.",
    whatIs:
      "El servicio de AWS para publicar aplicaciones web y conectarlas con un backend en la misma nube.",
    howItWorks:
      "Construye y publica la web desde Git, y crea el backend en AWS a partir de código TypeScript.",
    philosophy:
      "Combina herramientas de frontend y definición de backend con la amplitud de servicios y regiones de AWS.",
    bestFor:
      "Equipos frontend que quieren añadir autenticación, datos y funciones serverless integrados con AWS.",
    notFor: "Equipos que quieren desplegar un contenedor propio o evitar el ecosistema de AWS.",
    deploySteps: [
      "Define el backend en TypeScript dentro de la carpeta amplify.",
      "Conecta el repositorio en la consola de Amplify; amplify.yml describe el build.",
      "Cada rama conectada tiene su propia URL y su propio backend."
    ],
    rules: [
      "Al agotar una cuota de Basic, ese recurso se pausa hasta el mes siguiente y no se cobra.",
      "Cada build puede durar 1 hora como máximo.",
      "Las funciones SSR tienen un límite de 60 segundos y 2 048 MB de memoria."
    ],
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
      productionMonthlyUsd: 20,
      model:
        "Basic gratis con cuotas; Pro cuesta USD 20 al mes y los excedentes vienen desactivados.",
      caveat:
        "Los archivos se guardan en Amazon S3 y se cobran aparte; los builds consumen las horas de cómputo.",
      usage: {
        compute: "USD 0.12 por vCPU-hora y USD 0.016 por GB-hora",
        includedBandwidthGb: 1000,
        bandwidthGbUsd: 0,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://aws.amazon.com/amplify/pricing/",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: true,
      backend: true,
      database: true,
      storage: true,
      docker: false,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "supabase",
    name: "Supabase",
    category: "Backend as a Service",
    tagline: "Backend open source con PostgreSQL administrado.",
    whatIs:
      "Un backend como servicio (BaaS): una base PostgreSQL lista, con autenticación, archivos y funciones.",
    howItWorks:
      "Crea una base PostgreSQL, genera una API sobre ella y ejecuta tu propio código en Edge Functions.",
    philosophy:
      "Acelera el desarrollo del backend exponiendo una base PostgreSQL junto con autenticación, almacenamiento y APIs.",
    bestFor:
      "Aplicaciones que necesitan PostgreSQL, autenticación y almacenamiento sin construir todo el backend desde cero.",
    notFor: "Alojar el frontend o una API Node.js ya hecha: las Edge Functions corren en Deno.",
    deploySteps: [
      "Crea un proyecto en el panel de Supabase.",
      "Publica la API con supabase functions deploy.",
      "Publica la web en otro proveedor, como Netlify: Supabase no aloja páginas web."
    ],
    rules: [
      "Un proyecto gratis se pausa tras 1 semana sin actividad.",
      "El plan gratis permite 2 proyectos activos.",
      "Cada Edge Function tiene 256 MB de memoria y 2 segundos de CPU."
    ],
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
      model:
        "Free con 500 MB de base de datos; Pro desde USD 25 al mes con USD 10 de crédito de cómputo.",
      caveat: "Cada proyecto adicional suma al menos USD 10 al mes de cómputo.",
      usage: {
        compute:
          "USD 2 por millón de invocaciones de Edge Functions; instancia Micro por USD 10 al mes",
        includedBandwidthGb: 250,
        bandwidthGbUsd: 0.09,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://supabase.com/pricing",
      checkedAt: "2026-12-16"
    },
    features: {
      frontend: false,
      backend: true,
      database: true,
      storage: true,
      docker: false,
      serverless: true,
      freeTier: true
    }
  },
  {
    slug: "aws-elastic-beanstalk",
    name: "AWS Elastic Beanstalk",
    category: "Cloud",
    tagline: "PaaS administrada sobre EC2 para publicar aplicaciones en AWS.",
    whatIs:
      "El servicio de AWS para desplegar aplicaciones web y APIs sobre instancias EC2 administradas sin configurar servidores.",
    howItWorks:
      "Subes un paquete ZIP o imagen y Elastic Beanstalk aprovisiona la instancia EC2, el runtime y la red automáticamente.",
    philosophy:
      "Automatiza el aprovisionamiento y las actualizaciones de tu aplicación en AWS manteniendo acceso directo a los recursos EC2 subyacentes.",
    bestFor:
      "Equipos que quieren desplegar en AWS con control de instancias EC2 sin gestionar scripts de infraestructura.",
    notFor:
      "Proyectos pequeños que buscan despliegues instantáneos desde Git sin configurar roles ni permisos IAM.",
    deploySteps: [
      "Crea la aplicación y el entorno web en Elastic Beanstalk con Node.js 22 en instancia única t3.micro.",
      "Configura las variables SERVE_STATIC=true y NODE_ENV=production en las propiedades del entorno.",
      "Compila el monorepo y sube el paquete ZIP mediante la consola o el workflow de GitHub Actions."
    ],
    rules: [
      "El servicio Elastic Beanstalk no tiene cargo adicional; solo se facturan los recursos EC2, EBS, IPv4 y S3 usados.",
      "La capa gratuita de AWS cubre 750 horas al mes de t3.micro durante los primeros 12 meses.",
      "El modo instancia única evita el costo fijo de un Application Load Balancer."
    ],
    strengths: [
      "Control directo de instancias EC2 y variables de entorno",
      "Integración nativa con IAM, S3 y CloudWatch en AWS",
      "Actualizaciones de versión con rollback sencillo"
    ],
    tradeoffs: [
      "Requiere empaquetar dependencias compiladas para Linux en el ZIP",
      "Los despliegues tardan varios minutos al aprovisionar EC2"
    ],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: 11,
      model:
        "Sin costo extra por el servicio; pagas la instancia EC2 (gratis 12 meses en capa gratuita, luego desde USD 11/mes con IPv4).",
      caveat:
        "Activar balanceador de carga o base de datos RDS suma cargos fijos mensuales adicionales.",
      usage: {
        compute: "USD 0.0104 por hora en t3.micro más USD 0.005 por hora de IPv4 pública",
        includedBandwidthGb: 100,
        bandwidthGbUsd: 0.09,
        includedBuildMinutes: 0,
        buildMinuteUsd: null
      },
      officialUrl: "https://aws.amazon.com/elasticbeanstalk/pricing/",
      checkedAt: "2026-12-21"
    },
    features: {
      frontend: true,
      backend: true,
      database: false,
      storage: true,
      docker: true,
      serverless: false,
      freeTier: true
    }
  }
];
