export const DEFAULT_ADMIN_ROLES = [
  {
    id: 'role-supervisor',
    name: 'Supervisor',
    description: 'Supervisa colas, SLA y resolución final de casos.',
  },
  {
    id: 'role-case-manager',
    name: 'Gestor de casos',
    description: 'Gestiona asignaciones, seguimiento y cierre operativo.',
  },
  {
    id: 'role-evidence-reviewer',
    name: 'Revisor de evidencia',
    description: 'Valida evidencia y completa el checklist documental.',
  },
  {
    id: 'role-content-editor',
    name: 'Editor de contenido',
    description: 'Administra directorios y contenido público del portal.',
  },
];

export const DEFAULT_ADMIN_USERS = [
  {
    id: 'user-supervisor',
    name: 'María Supervisión',
    email: 'supervision@alfa.local',
    title: 'Coordinadora general',
    roles: ['Supervisor'],
  },
  {
    id: 'user-case-manager',
    name: 'Luis Gestión',
    email: 'casos@alfa.local',
    title: 'Gestor de casos',
    roles: ['Gestor de casos'],
  },
  {
    id: 'user-reviewer',
    name: 'Elena Revisión',
    email: 'evidencia@alfa.local',
    title: 'Revisora documental',
    roles: ['Revisor de evidencia'],
  },
  {
    id: 'user-editor',
    name: 'Sofía Contenido',
    email: 'contenido@alfa.local',
    title: 'Editora pública',
    roles: ['Editor de contenido'],
  },
];

export const DEFAULT_ADMIN_AREAS = [
  {
    id: 'area-triage',
    name: 'Mesa de entrada',
    slug: 'mesa-de-entrada',
    description: 'Recibe casos nuevos y realiza el triaje inicial.',
    color: '#2563EB',
  },
  {
    id: 'area-validation',
    name: 'Validación',
    slug: 'validacion',
    description: 'Valida evidencia, datos y calidad del reporte.',
    color: '#7C3AED',
  },
  {
    id: 'area-operations',
    name: 'Operaciones',
    slug: 'operaciones',
    description: 'Ejecuta la gestión operativa del caso.',
    color: '#0F766E',
  },
  {
    id: 'area-comms',
    name: 'Comunicaciones',
    slug: 'comunicaciones',
    description: 'Gestiona respuestas y seguimiento al reportante.',
    color: '#EA580C',
  },
];

export const DEFAULT_COMMUNICATION_TEMPLATES = [
  {
    id: 'template-email-confirmation',
    name: 'Confirmación de revisión',
    channel: 'email',
    subject: 'Actualización de tu reporte en ALFA',
    body: 'Hola, hemos recibido y validado tu caso {{report_id}}. Nuestro equipo ya se encuentra gestionándolo.',
  },
  {
    id: 'template-email-resolution',
    name: 'Resolución de caso',
    channel: 'email',
    subject: 'Resolución del caso {{report_id}}',
    body: 'Te informamos que el caso {{report_id}} ha sido actualizado a {{public_state}}. Gracias por colaborar con ALFA.',
  },
  {
    id: 'template-whatsapp-followup',
    name: 'Seguimiento WhatsApp',
    channel: 'whatsapp',
    subject: null,
    body: 'ALFA: tu caso {{report_id}} fue actualizado. Estado actual: {{public_state}}.',
  },
];

export const DEFAULT_ADMIN_SETTINGS = [
  {
    id: 'setting-sla-presets',
    key: 'sla-presets',
    label: 'SLA operativos',
    value: {
      low: { hours: 72, label: 'Baja prioridad' },
      medium: { hours: 48, label: 'Prioridad media' },
      high: { hours: 24, label: 'Alta prioridad' },
      urgent: { hours: 8, label: 'Urgente' },
    },
  },
  {
    id: 'setting-ui-quick-filters',
    key: 'ui-quick-filters',
    label: 'Filtros rápidos admin',
    value: {
      dashboard: [
        'Sin asignar',
        'Vencidos',
        'Pendientes de revisión',
        'Resueltos hoy',
      ],
    },
  },
];

export const DEFAULT_SITE_CONTENT = [
  {
    id: 'content-home',
    key: 'home',
    title: 'Portal ALFA',
    description: 'Landing principal del portal.',
    payload: {
      heroTitle: 'Reporta una incidencia y activa la atención',
      heroDescription:
        'Portal ALFA conecta a ciudadanos con instituciones para reportar casos de maltrato animal y activar una red de apoyo inmediata.',
      heroPrimaryLabel: 'Reportar incidencia',
      heroSecondaryLabel: 'Directorios',
      aboutTitle: '¿Qué es ALFA?',
      aboutBody:
        'ALFA es una plataforma digital que permite reportar incidencias de maltrato animal y coordinar la atención inmediata mediante una red de instituciones y ciudadanos comprometidos.',
      processTitle: '¿Cómo funciona?',
      steps: [
        {
          title: 'Reporta la incidencia',
          description:
            'Completa el formulario con información, ubicación y evidencia.',
        },
        {
          title: 'Activamos la red de apoyo',
          description:
            'El caso pasa a revisión y se deriva al equipo correspondiente.',
        },
        {
          title: 'Seguimiento del caso',
          description:
            'Recibe actualizaciones y consulta el estado público del caso.',
        },
      ],
      directoryTitle: '¿Con quiénes trabajamos?',
      directoryDescription:
        'Trabajamos con organizaciones y centros especializados en rescate, salud y adopción animal.',
    },
  },
  {
    id: 'content-faq',
    key: 'faq',
    title: 'Preguntas frecuentes',
    description: 'FAQ pública del portal.',
    payload: {
      intro:
        'Encuentra respuestas a las dudas más comunes sobre el Portal ALFA y el proceso de reportes.',
      groups: [
        {
          section: 'Sobre reportes de incidencias',
          items: [
            {
              question:
                '¿Cómo puedo reportar una incidencia de maltrato animal?',
              answer:
                'Desde el formulario público puedes registrar el caso, adjuntar evidencia y enviar tus datos de contacto si deseas seguimiento.',
            },
            {
              question: '¿Qué sucede después de enviar mi reporte?',
              answer:
                'El caso entra al flujo interno de triage, validación y gestión operativa del equipo ALFA.',
            },
          ],
        },
        {
          section: 'Privacidad y seguimiento',
          items: [
            {
              question: '¿Mi identidad será revelada públicamente?',
              answer:
                'No. Los datos personales no se exponen en los endpoints ni en la vista pública del portal.',
            },
          ],
        },
      ],
      contactTitle: '¿No encuentras respuesta a tu pregunta?',
      contactDescription:
        'Puedes contactarnos directamente y responderemos a la brevedad posible.',
    },
  },
  {
    id: 'content-privacy',
    key: 'privacy',
    title: 'Política de Privacidad y Términos de Uso',
    description: 'Política pública del portal.',
    payload: {
      intro:
        'ALFA protege la información personal recopilada durante la gestión de reportes y la utiliza únicamente para los fines operativos del portal.',
      highlights: [
        {
          title: 'Información de contacto',
          description:
            'Correo y teléfono si la persona desea seguimiento del caso.',
        },
        {
          title: 'Datos del incidente',
          description:
            'Descripción, ubicación y evidencia relacionada con el hecho reportado.',
        },
      ],
      purposes: [
        'Procesar y gestionar reportes recibidos.',
        'Coordinar acciones y seguimiento con instituciones competentes.',
        'Generar estadísticas anónimas para la operación del portal.',
      ],
      securityCards: [
        {
          title: 'Almacenamiento seguro',
          description:
            'Los datos se almacenan en servicios protegidos con acceso restringido.',
        },
        {
          title: 'Control de accesos',
          description:
            'Solo personal autorizado accede a información necesaria para la gestión.',
        },
      ],
      rights: [
        {
          title: 'Acceso',
          description: 'Derecho a conocer los datos personales que poseemos.',
        },
        {
          title: 'Rectificación',
          description: 'Derecho a corregir datos personales inexactos.',
        },
      ],
      cookieTypes: [
        {
          title: 'Cookies esenciales',
          description:
            'Necesarias para el funcionamiento básico de la plataforma.',
        },
      ],
    },
  },
  {
    id: 'content-directories',
    key: 'directories',
    title: 'Directorios',
    description: 'Landing pública de directorios.',
    payload: {
      intro:
        'Encuentra información de contacto y servicios de instituciones que pueden ayudar con el cuidado y protección animal.',
      recommendationTitle:
        '¿Conoces alguna institución que debería estar en nuestros directorios?',
      recommendationDescription:
        'Ayúdanos a ampliar la red de apoyo para animales en situación de vulnerabilidad.',
    },
  },
];

export const DEFAULT_DIRECTORY_CATEGORIES = [
  {
    id: 'dir-category-shelters',
    slug: 'albergues',
    name: 'Albergues',
    description:
      'Espacios temporales donde se brinda refugio, alimentación y cuidados básicos a animales rescatados.',
    image: '/assets/figma/asset-8f0a8435-6a58-426f-a8cb-0461ffa9245c.png',
    payload: {
      title: 'Albergues',
      intro:
        'Encuentra albergues para animales cerca de ti y consulta su información de contacto.',
      searchLabel: 'Buscar albergues',
    },
  },
  {
    id: 'dir-category-clinics',
    slug: 'clinicas',
    name: 'Clínicas Veterinarias',
    description:
      'Centros médicos especializados en atención, tratamiento y prevención de enfermedades en animales.',
    image: '/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png',
    payload: {
      title: 'Clínicas Veterinarias',
      intro:
        'Encuentra las clínicas veterinarias más cercanas a tu ubicación y filtra por disponibilidad.',
      searchLabel: 'Buscar clínicas',
    },
  },
  {
    id: 'dir-category-refuges',
    slug: 'refugios',
    name: 'Refugios y Casas de Adopción',
    description:
      'Organizaciones dedicadas al rescate, rehabilitación y adopción responsable.',
    image: '/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png',
    payload: {
      title: 'Refugios y casas de adopción',
      intro:
        'Encuentra refugios y casas de adopción con programas de rescate y seguimiento post-adopción.',
      searchLabel: 'Buscar refugios',
    },
  },
];

export const DEFAULT_DIRECTORY_ENTRIES = [
  {
    id: 'dir-entry-shelter-1',
    categoryId: 'dir-category-shelters',
    name: 'Refugio Patitas Felices',
    description:
      'Refugio especializado en perros y gatos con capacidad para 50 animales y programas de adopción.',
    statusLabel: 'Abierto ahora',
    region: 'Norte',
    address: 'Calle Roble 234, Col. Bosques',
    phone: '+34 91 234 56 78',
    hours: 'Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00',
    services: ['Refugio temporal', 'Adopción', 'Rehabilitación'],
    animals: ['Perros', 'Gatos'],
    image: '/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png',
    isFeatured: true,
  },
  {
    id: 'dir-entry-shelter-2',
    categoryId: 'dir-category-shelters',
    name: 'Casa Refugio Esperanza',
    description:
      'Albergue comunitario con programas de rehabilitación para animales rescatados.',
    statusLabel: 'Abierto ahora',
    region: 'Este',
    address: 'Av. Primavera 1021, Barrio Jardín',
    phone: '+34 91 445 78 90',
    hours: 'Lun-Sáb: 8:30-19:00',
    services: ['Refugio temporal', 'Adopciones responsables'],
    animals: ['Perros', 'Gatos'],
    image: '/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png',
    isFeatured: false,
  },
  {
    id: 'dir-entry-clinic-1',
    categoryId: 'dir-category-clinics',
    name: 'Clínica Veterinaria PetSalud',
    description:
      'Clínica veterinaria con atención de urgencias, hospitalización y cirugía.',
    statusLabel: 'Abierto ahora',
    region: 'Centro',
    address: 'Calle Roble 234, Col. Bosques',
    phone: '+34 91 234 56 78',
    hours: 'Lun-Dom: 8:00-20:00',
    services: ['Urgencias 24h', 'Hospitalización', 'Cirugía'],
    animals: ['Perros', 'Gatos'],
    image: '/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png',
    isFeatured: true,
  },
  {
    id: 'dir-entry-refuge-1',
    categoryId: 'dir-category-refuges',
    name: 'Refugio Huellas de Vida',
    description:
      'Refugio especializado en rescate y rehabilitación con programas de adopción responsable.',
    statusLabel: 'Abierto ahora',
    region: 'Centro',
    address: 'Calle Magnolia 88, Centro Histórico',
    phone: '+34 91 412 34 56',
    hours: 'Lun-Sáb: 9:00-18:00',
    services: ['Rescate', 'Rehabilitación', 'Adopción'],
    animals: ['Perros', 'Gatos'],
    image: '/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png',
    isFeatured: true,
  },
];
