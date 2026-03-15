import { getApiBaseUrl } from "./backoffice-api";

export type SiteContent<TPayload extends Record<string, unknown>> = {
  key: string;
  title: string;
  description: string | null;
  payload: TPayload;
  updated_at?: string;
};

export type PublicDirectoryCategory = {
  slug: string;
  name: string;
  description: string;
  image: string | null;
  payload: Record<string, unknown>;
  entry_count: number;
};

export type PublicDirectoryEntry = {
  id: string;
  name: string;
  description: string;
  status_label: string | null;
  region: string | null;
  address: string;
  phone: string | null;
  hours: string | null;
  services: unknown;
  animals: unknown;
  image: string | null;
  website: string | null;
  is_featured: boolean;
};

export type PublicDirectoryDetail = Omit<PublicDirectoryCategory, "entry_count"> & {
  entries: PublicDirectoryEntry[];
};

type HomePayload = {
  heroTitle: string;
  heroDescription: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  aboutTitle: string;
  aboutBody: string;
  processTitle: string;
  steps: Array<{ title: string; description: string }>;
  directoryTitle: string;
  directoryDescription: string;
};

type FaqPayload = {
  intro: string;
  groups: Array<{
    section: string;
    items: Array<{
      question: string;
      answer?: string;
    }>;
  }>;
  contactTitle: string;
  contactDescription: string;
};

type PrivacyPayload = {
  intro: string;
  highlights: Array<{ title: string; description: string }>;
  purposes: string[];
  securityCards: Array<{ title: string; description: string }>;
  rights: Array<{ title: string; description: string }>;
  cookieTypes: Array<{ title: string; description: string }>;
};

type DirectoriesPayload = {
  intro: string;
  recommendationTitle: string;
  recommendationDescription: string;
};

const FALLBACK_SITE_CONTENT: Record<
  "home" | "faq" | "privacy" | "directories",
  SiteContent<Record<string, unknown>>
> = {
  home: {
    key: "home",
    title: "Portal ALFA",
    description: "Landing principal del portal.",
    payload: {
      heroTitle: "Reporta una incidencia y activa la atención",
      heroDescription:
        "Portal ALFA conecta a ciudadanos con instituciones para reportar casos de maltrato animal y activar una red de apoyo inmediata.",
      heroPrimaryLabel: "Reportar incidencia",
      heroSecondaryLabel: "Directorios",
      aboutTitle: "¿Qué es ALFA?",
      aboutBody:
        "ALFA es una plataforma digital que permite reportar incidencias de maltrato animal y coordinar la atención inmediata mediante una red de instituciones y ciudadanos comprometidos.",
      processTitle: "¿Cómo funciona?",
      steps: [
        {
          title: "Reporta la incidencia",
          description: "Completa el formulario con información, ubicación y evidencia.",
        },
        {
          title: "Activamos la red de apoyo",
          description: "El caso pasa a revisión y se deriva al equipo correspondiente.",
        },
        {
          title: "Seguimiento del caso",
          description: "Recibe actualizaciones y consulta el estado público del caso.",
        },
      ],
      directoryTitle: "¿Con quiénes trabajamos?",
      directoryDescription:
        "Trabajamos con organizaciones y centros especializados en rescate, salud y adopción animal.",
    } satisfies HomePayload,
  },
  faq: {
    key: "faq",
    title: "Preguntas frecuentes",
    description: "FAQ pública del portal.",
    payload: {
      intro:
        "Encuentra respuestas a las dudas más comunes sobre el Portal ALFA y el proceso de reportes.",
      groups: [
        {
          section: "Sobre reportes de incidencias",
          items: [
            {
              question: "¿Cómo puedo reportar una incidencia de maltrato animal?",
              answer:
                "Desde el formulario público puedes registrar el caso, adjuntar evidencia y enviar tus datos de contacto si deseas seguimiento.",
            },
            {
              question: "¿Qué sucede después de enviar mi reporte?",
              answer:
                "El caso entra al flujo interno de triage, validación y gestión operativa del equipo ALFA.",
            },
          ],
        },
        {
          section: "Privacidad y seguimiento",
          items: [
            {
              question: "¿Mi identidad será revelada públicamente?",
              answer:
                "No. Los datos personales no se exponen en los endpoints ni en la vista pública del portal.",
            },
          ],
        },
      ],
      contactTitle: "¿No encuentras respuesta a tu pregunta?",
      contactDescription:
        "Puedes contactarnos directamente y responderemos a la brevedad posible.",
    } satisfies FaqPayload,
  },
  privacy: {
    key: "privacy",
    title: "Política de Privacidad y Términos de Uso",
    description: "Política pública del portal.",
    payload: {
      intro:
        "ALFA protege la información personal recopilada durante la gestión de reportes y la utiliza únicamente para los fines operativos del portal.",
      highlights: [
        {
          title: "Información de contacto",
          description: "Correo y teléfono si la persona desea seguimiento del caso.",
        },
        {
          title: "Datos del incidente",
          description: "Descripción, ubicación y evidencia relacionada con el hecho reportado.",
        },
      ],
      purposes: [
        "Procesar y gestionar reportes recibidos.",
        "Coordinar acciones y seguimiento con instituciones competentes.",
        "Generar estadísticas anónimas para la operación del portal.",
      ],
      securityCards: [
        {
          title: "Almacenamiento seguro",
          description: "Los datos se almacenan en servicios protegidos con acceso restringido.",
        },
        {
          title: "Control de accesos",
          description: "Solo personal autorizado accede a información necesaria para la gestión.",
        },
      ],
      rights: [
        {
          title: "Acceso",
          description: "Derecho a conocer los datos personales que poseemos.",
        },
        {
          title: "Rectificación",
          description: "Derecho a corregir datos personales inexactos.",
        },
      ],
      cookieTypes: [
        {
          title: "Cookies esenciales",
          description: "Necesarias para el funcionamiento básico de la plataforma.",
        },
      ],
    } satisfies PrivacyPayload,
  },
  directories: {
    key: "directories",
    title: "Directorios",
    description: "Landing pública de directorios.",
    payload: {
      intro:
        "Encuentra información de contacto y servicios de instituciones que pueden ayudar con el cuidado y protección animal.",
      recommendationTitle:
        "¿Conoces alguna institución que debería estar en nuestros directorios?",
      recommendationDescription:
        "Ayúdanos a ampliar la red de apoyo para animales en situación de vulnerabilidad.",
    } satisfies DirectoriesPayload,
  },
};

const FALLBACK_DIRECTORY_CATEGORIES: PublicDirectoryCategory[] = [
  {
    slug: "albergues",
    name: "Albergues",
    description:
      "Espacios temporales donde se brinda refugio, alimentación y cuidados básicos a animales rescatados.",
    image: "/assets/figma/asset-8f0a8435-6a58-426f-a8cb-0461ffa9245c.png",
    payload: {
      title: "Albergues",
      intro: "Encuentra albergues para animales cerca de ti y consulta su información de contacto.",
      searchLabel: "Buscar albergues",
    },
    entry_count: 2,
  },
  {
    slug: "clinicas",
    name: "Clínicas Veterinarias",
    description:
      "Centros médicos especializados en atención, tratamiento y prevención de enfermedades en animales.",
    image: "/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png",
    payload: {
      title: "Clínicas Veterinarias",
      intro:
        "Encuentra las clínicas veterinarias más cercanas a tu ubicación y filtra por disponibilidad.",
      searchLabel: "Buscar clínicas",
    },
    entry_count: 1,
  },
  {
    slug: "refugios",
    name: "Refugios y Casas de Adopción",
    description: "Organizaciones dedicadas al rescate, rehabilitación y adopción responsable.",
    image: "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png",
    payload: {
      title: "Refugios y casas de adopción",
      intro:
        "Encuentra refugios y casas de adopción con programas de rescate y seguimiento post-adopción.",
      searchLabel: "Buscar refugios",
    },
    entry_count: 1,
  },
];

const FALLBACK_DIRECTORY_DETAILS: Record<string, PublicDirectoryDetail> = {
  albergues: {
    ...FALLBACK_DIRECTORY_CATEGORIES[0],
    entries: [
      {
        id: "dir-entry-shelter-1",
        name: "Refugio Patitas Felices",
        description:
          "Refugio especializado en perros y gatos con capacidad para 50 animales y programas de adopción.",
        status_label: "Abierto ahora",
        region: "Norte",
        address: "Calle Roble 234, Col. Bosques",
        phone: "+34 91 234 56 78",
        hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
        services: ["Refugio temporal", "Adopción", "Rehabilitación"],
        animals: ["Perros", "Gatos"],
        image: "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png",
        website: null,
        is_featured: true,
      },
      {
        id: "dir-entry-shelter-2",
        name: "Casa Refugio Esperanza",
        description: "Albergue comunitario con programas de rehabilitación para animales rescatados.",
        status_label: "Abierto ahora",
        region: "Este",
        address: "Av. Primavera 1021, Barrio Jardín",
        phone: "+34 91 445 78 90",
        hours: "Lun-Sáb: 8:30-19:00",
        services: ["Refugio temporal", "Adopciones responsables"],
        animals: ["Perros", "Gatos"],
        image: "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png",
        website: null,
        is_featured: false,
      },
    ],
  },
  clinicas: {
    ...FALLBACK_DIRECTORY_CATEGORIES[1],
    entries: [
      {
        id: "dir-entry-clinic-1",
        name: "Clínica Veterinaria PetSalud",
        description: "Clínica veterinaria con atención de urgencias, hospitalización y cirugía.",
        status_label: "Abierto ahora",
        region: "Centro",
        address: "Calle Roble 234, Col. Bosques",
        phone: "+34 91 234 56 78",
        hours: "Lun-Dom: 8:00-20:00",
        services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
        animals: ["Perros", "Gatos"],
        image: "/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png",
        website: null,
        is_featured: true,
      },
    ],
  },
  refugios: {
    ...FALLBACK_DIRECTORY_CATEGORIES[2],
    entries: [
      {
        id: "dir-entry-refuge-1",
        name: "Refugio Huellas de Vida",
        description:
          "Refugio especializado en rescate y rehabilitación con programas de adopción responsable.",
        status_label: "Abierto ahora",
        region: "Centro",
        address: "Calle Magnolia 88, Centro Histórico",
        phone: "+34 91 412 34 56",
        hours: "Lun-Sáb: 9:00-18:00",
        services: ["Rescate", "Rehabilitación", "Adopción"],
        animals: ["Perros", "Gatos"],
        image: "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png",
        website: null,
        is_featured: true,
      },
    ],
  },
};

async function readApi<T>(path: string) {
  try {
    const response = await fetch(new URL(path, getApiBaseUrl()), {
      next: { revalidate: 30 },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getSiteContent<TPayload extends Record<string, unknown>>(
  key: keyof typeof FALLBACK_SITE_CONTENT,
) {
  const remote = await readApi<SiteContent<TPayload>>(`/api/v1/site-content/${key}`);
  return remote ?? (FALLBACK_SITE_CONTENT[key] as SiteContent<TPayload>);
}

export async function getDirectoryCategories() {
  const remote = await readApi<PublicDirectoryCategory[]>("/api/v1/directories");
  return remote ?? FALLBACK_DIRECTORY_CATEGORIES;
}

export async function getDirectoryCategory(slug: string) {
  const remote = await readApi<PublicDirectoryDetail>(`/api/v1/directories/${slug}`);
  return remote ?? FALLBACK_DIRECTORY_DETAILS[slug] ?? null;
}

export function toStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}
