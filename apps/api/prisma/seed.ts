import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@alfa.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'Alfa2026!';

  const passwordHash = await hash(password, 10);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, name: 'Administración LASO' },
  });
  console.log(`Admin listo: ${email}`);

  const count = await prisma.directoryEntry.count();
  if (count === 0) {
    await prisma.directoryEntry.createMany({
      data: [
        {
          category: 'ALBERGUE',
          name: 'Albergue Municipal Santo Domingo',
          phone: '809-555-0101',
          address: 'Av. Principal 12, Santo Domingo',
          zone: 'Santo Domingo, Distrito Nacional',
          hours: 'Lun–Vie 8:00–17:00',
        },
        {
          category: 'CLINICA',
          name: 'Clínica Veterinaria La Esperanza',
          phone: '809-555-0202',
          whatsapp: '809-555-0202',
          email: 'contacto@vetlaesperanza.do',
          address: 'Calle Duarte 45, Santiago',
          zone: 'Santiago',
          hours: 'Lun–Sab 9:00–18:00',
        },
        {
          category: 'REFUGIO_ADOPCION',
          name: 'Refugio Huellas y Amor',
          email: 'adopciones@huellasyamor.do',
          address: 'Km 8 Autopista Duarte',
          zone: 'Santo Domingo Oeste',
          hours: 'Sab–Dom 10:00–16:00',
        },
      ],
    });
    console.log('Directorios de ejemplo creados (3 entidades).');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
