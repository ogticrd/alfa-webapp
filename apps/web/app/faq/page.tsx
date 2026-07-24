import type { Metadata } from "next";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FaqForm } from "./faq-form";

export const metadata: Metadata = {
  title: "Preguntas frecuentes — ALFA",
};

// Respuestas redactadas a partir del comportamiento real del sistema (PDR/CU);
// los textos con [Figma] provienen literalmente del diseño. Pendiente
// validación editorial de UX para el resto.
const SECTIONS: {
  title: string;
  items: { q: string; a: string }[];
}[] = [
  {
    title: "Sobre reportes de incidencias",
    items: [
      {
        q: "¿Cómo puedo reportar una incidencia de maltrato animal?",
        a: 'Haz clic en "Reportar Incidencia" y completa el formulario de 5 pasos: tipo de incidente, detalles y evidencia, ubicación, datos de contacto (opcionales) y envío. Al finalizar recibirás un ID único para dar seguimiento a tu reporte.',
      },
      {
        q: "¿Qué tipo de incidencias puedo reportar en el portal?",
        a: "Puedes reportar animales perdidos, animales encontrados, casos de maltrato, emergencias, animales sin hogar y cualquier otra situación relacionada con el bienestar animal.",
      },
      {
        q: "¿Es necesario proporcionar evidencias fotográficas?",
        a: "Las evidencias fotográficas o de video son recomendadas porque ayudan a validar y priorizar el caso, pero puedes enviar tu reporte sin ellas. Se aceptan formatos JPG, PNG y MP4, hasta 5 archivos.",
      },
      {
        q: "¿Qué sucede después de enviar mi reporte?",
        a: "Tu reporte queda registrado con un ID único y pasa a revisión del equipo de Fundación LASO, que lo valida y coordina la atención con la red de apoyo. Si proporcionaste datos de contacto, recibirás notificaciones con cada cambio de estado del caso.",
      },
    ],
  },
  {
    title: "Sobre el uso del portal",
    items: [
      {
        q: "¿Cómo puedo consultar los directorios de servicios para animales?",
        a: 'Puedes acceder a los directorios desde el menú principal, haciendo clic en "Directorios". Allí encontrarás listados de albergues, clínicas veterinarias, refugios y casas de adopción. Cada entidad cuenta con información detallada como dirección, horarios, servicios y datos de contacto.',
      },
      {
        q: "¿Puedo dar seguimiento a las incidencias que he reportado?",
        a: "Sí. Guarda el ID que recibes al enviar tu reporte y, si activaste las notificaciones, recibirás actualizaciones por correo electrónico o WhatsApp cada vez que el estado de tu caso cambie.",
      },
      {
        q: "¿El portal ALFA está disponible como aplicación móvil?",
        a: "ALFA es una aplicación web optimizada para móviles: no necesitas instalar nada. Puedes agregarla a tu pantalla de inicio desde el navegador para usarla como una app.",
      },
    ],
  },
  {
    title: "Privacidad y datos personales",
    items: [
      {
        q: "¿Cómo se protegen mis datos personales al reportar incidencias?",
        a: "Conservamos sus datos personales durante el tiempo necesario para cumplir con los fines para los que fueron recopilados, a menos que se requiera o permita un período de retención más largo por ley.",
      },
      {
        q: "¿Mi identidad será revelada al denunciar un caso de maltrato animal?",
        a: "No. El listado público de incidencias es anónimo: nunca se publica tu nombre, cédula, correo, teléfono ni la ubicación exacta del reporte. Tus datos solo los usa el equipo de gestión para dar seguimiento al caso.",
      },
      {
        q: "¿Qué uso se da a las fotografías subidas como evidencia?",
        a: "La evidencia se usa exclusivamente para validar y gestionar el caso. Nunca se publica en el portal ni se comparte fuera del proceso de atención.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1340px] px-6 py-12 lg:px-12">
        <div className="mx-auto max-w-[760px] text-center">
          <h1 className="text-[28px] font-bold leading-10 tracking-[-0.75px] text-primary">
            Preguntas frecuentes
          </h1>
          <p className="mt-2 text-base leading-6 text-secondary-foreground">
            Encuentra respuestas a las dudas más comunes sobre el Portal ALFA y
            el proceso de reportes de incidencias.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-8 lg:col-span-2">
            {SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="text-[18px] font-semibold text-primary">
                  {section.title}
                </h2>
                <Accordion
                  type="single"
                  collapsible
                  className="mt-3 flex flex-col gap-2"
                >
                  {section.items.map((item, i) => (
                    <AccordionItem
                      key={item.q}
                      value={`${section.title}-${i}`}
                      className="rounded-md border border-border bg-roan-50 px-4"
                    >
                      <AccordionTrigger className="py-3 text-left text-sm font-medium text-primary hover:no-underline">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-sm leading-6 text-secondary-foreground">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            ))}
          </div>

          <aside>
            <div className="rounded-lg border border-border bg-primary p-6 text-center">
              <h2 className="text-[18px] font-semibold text-primary-foreground">
                ¿Necesitas reportar una incidencia?
              </h2>
              <p className="mt-2 text-sm leading-5 text-roan-200">
                Si has presenciado un caso de maltrato o abandono animal,
                repórtalo de inmediato para que podamos actuar.
              </p>
              <Button
                asChild
                className="mt-4 w-full bg-secondary text-primary hover:bg-accent"
              >
                <Link href="/reportar">Reportar Incidencia</Link>
              </Button>
              <p className="mt-3 text-xs text-roan-200">
                Tu reporte puede salvar una vida animal
              </p>
            </div>
          </aside>
        </div>

        <section className="mx-auto mt-16 max-w-[760px] rounded-lg border border-border bg-roan-50 p-6">
          <h2 className="text-center text-[18px] font-semibold text-primary">
            ¿No encuentras respuesta a tu pregunta?
          </h2>
          <p className="mt-1 text-center text-sm leading-5 text-secondary-foreground">
            Si no has encontrado respuesta a tu duda, puedes contactarnos
            directamente y te responderemos a la brevedad posible.
          </p>
          <FaqForm />
        </section>
      </div>
    </div>
  );
}
