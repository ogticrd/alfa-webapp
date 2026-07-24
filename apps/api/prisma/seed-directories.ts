import { PrismaClient } from '@prisma/client';

// Enriquecimiento de directorios con los campos del diseño Figma
// (descripcion, etiquetas, horario semanal, sitio web). Idempotente.
const prisma = new PrismaClient();

const WEEK = (open: string, close: string, closedDays: string[] = []) => {
  const days = [
    'lunes',
    'martes',
    'miercoles',
    'jueves',
    'viernes',
    'sabado',
    'domingo',
  ];
  return Object.fromEntries(
    days.map((d) => [d, closedDays.includes(d) ? null : { open, close }]),
  );
};

async function main() {
  const entries = [
    {
      category: 'CLINICA' as const,
      name: 'Clínica Veterinaria San Martín',
      description:
        'Clínica veterinaria con más de 15 años de experiencia en el cuidado y tratamiento de animales domésticos. Ofrecemos servicios completos de medicina preventiva, cirugía, hospitalización, análisis clínicos y especialidades como dermatología y cardiología.',
      phone: '+34 91 234 56 78',
      whatsapp: '+34 91 234 56 78',
      email: 'info@clinicasanmartin.es',
      website: 'www.clinicasanmartin.es',
      address: 'Calle San Martín 123, 28013 Madrid',
      zone: 'Madrid Centro',
      lat: 18.4655,
      lng: -69.9304,
      tags: ['Urgencias 24h', 'Hospitalización', 'Cirugía'],
      schedule: WEEK('09:00', '20:00', ['domingo']),
    },
    {
      category: 'CLINICA' as const,
      name: 'Clínica Veterinaria PetSalud',
      description:
        'Centros médicos especializados en la atención de animales, donde se ofrecen servicios de diagnóstico, tratamiento y prevención de enfermedades.',
      phone: '+34 91 234 56 78',
      whatsapp: '+34 91 234 56 78',
      email: 'contacto@petsalud.es',
      website: 'www.petsalud.es',
      address: 'Calle Roble 234, Col. Bosques',
      zone: 'Santo Domingo Este',
      lat: 18.4885,
      lng: -69.8571,
      tags: ['Urgencias 24h', 'Hospitalización', 'Cirugía'],
      schedule: WEEK('09:00', '18:00', ['sabado', 'domingo']),
    },
    {
      category: 'REFUGIO_ADOPCION' as const,
      name: 'Refugio Patitas Felices',
      description:
        'Refugio especializado en perros y gatos con capacidad para 35 animales. Ofrecemos servicios de adopción y cuidado temporal.',
      phone: '+34 91 234 56 78',
      email: 'adopciones@patitasfelices.org',
      website: 'www.patitasfelices.org',
      address: 'Calle Roble 234, Col. Naciones',
      zone: 'Santo Domingo Oeste',
      lat: 18.5001,
      lng: -70.0031,
      tags: ['Adopciones', 'Cuidado temporal'],
      schedule: WEEK('10:00', '16:00', ['lunes']),
    },
    {
      category: 'ALBERGUE' as const,
      name: 'Albergue Esperanza Animal',
      description:
        'Espacio temporal donde se brinda refugio, alimentación y cuidados básicos a animales rescatados mientras se busca una solución permanente.',
      phone: '809-555-0101',
      email: 'contacto@esperanzaanimal.do',
      address: 'Av. Principal 12, Santo Domingo',
      zone: 'Santo Domingo, Distrito Nacional',
      tags: ['Refugio temporal', 'Cuidados básicos', 'Rehabilitación'],
      schedule: WEEK('08:00', '17:00', ['sabado', 'domingo']),
    },
  ];

  for (const e of entries) {
    const existing = await prisma.directoryEntry.findFirst({
      where: { name: e.name },
      select: { id: true },
    });
    if (existing) {
      await prisma.directoryEntry.update({
        where: { id: existing.id },
        data: e,
      });
    } else {
      await prisma.directoryEntry.create({ data: e });
    }
  }
  console.log(`Directorios enriquecidos: ${entries.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
