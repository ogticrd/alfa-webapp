import Link from "next/link";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
} from "@/components/site/icons";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    n: "1",
    img: "/assets/imgManWithDogRescue.svg",
    title: "Reporta la incidencia",
    text: "Completa el formulario con información sobre el tipo de incidencia, ubicación y evidencia fotográfica si es posible.",
  },
  {
    n: "2",
    img: "/assets/imgNotificationsRed.svg",
    title: "Activamos la red de apoyo",
    text: "Tu reporte es analizado y enviado a las instituciones adecuadas según el tipo de incidencia y ubicación.",
  },
  {
    n: "3",
    img: "/assets/imgDoctorPets.svg",
    title: "Seguimiento del caso",
    text: "Recibe todas las actualizaciones sobre el progreso de la atención y el estado del animal reportado.",
  },
];

const PARTNERS = [
  {
    img: "/assets/imgRectangle6.jpg",
    title: "Autoridades y fiscalías",
    text: "Instituciones gubernamentales encargadas de hacer cumplir las leyes de protección animal y sancionar el maltrato.",
    bullets: [
      "Fiscalías especializadas",
      "Policía ambiental",
      "Procuradurías de protección",
    ],
  },
  {
    img: "/assets/imgRectangle7.jpg",
    title: "Clínicas veterinarias",
    text: "Red de centros médicos veterinarios que proporcionan atención de emergencia y tratamiento a animales maltratados.",
    bullets: [
      "Atención de emergencias",
      "Tratamientos especializados",
      "Recuperación y rehabilitación",
    ],
  },
  {
    img: "/assets/imgRectangle8.jpg",
    title: "Albergues y refugios",
    text: "Espacios seguros donde los animales rescatados se recuperan y esperan un hogar definitivo.",
    bullets: [
      "Rescate y rehabilitación",
      "Programas de adopción",
      "Seguimiento post-adopción",
    ],
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-[453px] overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/imgRectangle1.jpg"
            alt=""
            className="size-full object-cover object-[center_35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/75" />
          <div className="absolute inset-0 bg-black/30 md:bg-transparent" />
        </div>
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center gap-8 px-6 lg:px-[50px]">
          <div className="flex max-w-[640px] flex-col gap-2">
            <h1 className="max-w-[479px] text-[28px] font-bold leading-10 tracking-[-0.75px] text-primary-foreground md:text-[34px]">
              Reporta una incidencia y activa la atención
            </h1>
            <p className="max-w-[479px] text-base leading-6 text-roan-200">
              Portal ALFA conecta a ciudadanos con instituciones para reportar
              casos de maltrato animal y activar una red de apoyo inmediata. Tu
              reporte puede salvar una vida.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/reportar">Reportar Incidencia</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/directorios">Directorios</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ¿Qué es ALFA? */}
      <section className="relative overflow-hidden bg-white py-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/imgPath1.svg"
          alt=""
          aria-hidden
          className="absolute -left-[65px] -top-[37px] hidden h-[167px] w-[166px] -rotate-[30.5deg] lg:block"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/imgPath2.svg"
          alt=""
          aria-hidden
          className="absolute right-[-60px] top-[69px] hidden h-[169px] w-[166px] rotate-[16.7deg] lg:block"
        />
        <div className="mx-auto flex max-w-[840px] flex-col items-center gap-10 px-6 md:flex-row md:items-start md:gap-[88px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/imgGroup1000003700.svg"
            alt=""
            className="h-[128px] w-[131px] shrink-0"
          />
          <div className="flex flex-col gap-8 text-primary">
            <h2 className="text-[24px] font-bold leading-10 tracking-[-0.75px]">
              ¿Qué es ALFA?
            </h2>
            <p className="text-base leading-6">
              ALFA es una plataforma digital que permite reportar incidencias de
              maltrato animal y coordinar la atención inmediata mediante una red
              de instituciones y ciudadanos comprometidos. Conectamos a quienes
              reportan con las autoridades competentes, veterinarios, albergues
              y organizaciones protectoras para garantizar una respuesta
              efectiva y oportuna.
            </p>
          </div>
        </div>
      </section>

      {/* ¿Cómo funciona? */}
      <section className="relative">
        <div className="bg-primary pb-[330px] pt-16 md:pb-[300px]">
          <h2 className="text-center text-[32px] font-bold leading-10 tracking-[-0.75px] text-white">
            ¿Cómo funciona?
          </h2>
        </div>
        <div className="relative z-10 mx-auto -mt-[300px] flex max-w-[1160px] flex-col items-center gap-4 px-6 md:-mt-[260px] md:flex-row md:items-stretch md:justify-center">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="flex w-full max-w-[369px] flex-col items-center gap-4 rounded-lg border border-border bg-card py-6 shadow-sm"
            >
              <div className="relative size-[51px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/imgEllipse3.svg"
                  alt=""
                  className="absolute inset-0 size-full"
                />
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tracking-[-0.6px] text-muted-foreground">
                  {s.n}
                </span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img} alt="" className="h-[204px] object-contain" />
              <div className="flex flex-col gap-2 px-6 text-center">
                <h3 className="text-[18px] font-semibold text-primary">
                  {s.title}
                </h3>
                <p className="text-sm leading-5 text-secondary-foreground">
                  {s.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ¿Con quiénes trabajamos? */}
      <section className="bg-secondary py-16">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center gap-3 px-6 text-center">
          <h2 className="text-[24px] font-bold leading-10 tracking-[-0.75px] text-primary md:text-[28px]">
            ¿Con quiénes trabajamos?
          </h2>
          <p className="max-w-[640px] text-base leading-6 text-secondary-foreground">
            Trabajamos en colaboración con una amplia red de organizaciones
            comprometidas con el bienestar animal
          </p>
        </div>
        <div className="mx-auto mt-10 flex max-w-[1160px] flex-col items-center gap-4 px-6 md:flex-row md:items-stretch md:justify-center">
          {PARTNERS.map((p) => (
            <div
              key={p.title}
              className="flex w-full max-w-[369px] flex-col rounded-lg border border-border bg-card py-6 shadow-sm"
            >
              <div className="px-6">
                <div className="relative h-[131px] w-full overflow-hidden rounded-[8px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.img}
                    alt={p.title}
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-0 rounded-[8px] bg-gradient-to-b from-roan-950/15 to-roan-950/80" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5 p-6">
                <h3 className="text-[20px] font-semibold leading-none tracking-[-0.6px] text-primary">
                  {p.title}
                </h3>
                <p className="text-sm leading-5 text-secondary-foreground">
                  {p.text}
                </p>
              </div>
              <ul className="flex flex-col gap-2 px-6">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <IconCheck className="size-[17px] text-success" />
                    <span className="text-sm leading-5 text-secondary-foreground">
                      {b}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Button asChild>
            <Link href="/directorios">Ver directorio completo</Link>
          </Button>
        </div>
      </section>

      {/* Instituciones involucradas */}
      <section className="relative overflow-hidden bg-white py-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/imgGroup1000003701.svg"
          alt=""
          aria-hidden
          className="absolute left-[68px] top-[60px] hidden h-[69px] w-[63px] -rotate-[19deg] lg:block"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/imgGroup1000003702.svg"
          alt=""
          aria-hidden
          className="absolute bottom-[40px] right-[80px] hidden h-[69px] w-[63px] rotate-[14deg] lg:block"
        />
        <h2 className="text-center text-[24px] font-bold leading-10 tracking-[-0.75px] text-primary">
          Instituciones Involucradas
        </h2>
        <div className="mx-auto mt-10 flex max-w-[1000px] items-center justify-center gap-4 px-6 md:gap-8">
          <button
            aria-label="Anterior"
            className="hidden rounded-md border border-border p-2 text-primary hover:bg-accent md:block"
          >
            <IconArrowLeft className="size-5" />
          </button>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 md:gap-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="flex size-[88px] items-center justify-center rounded-lg border border-border bg-card text-2xl font-semibold text-muted-foreground shadow-sm md:size-[110px]"
              >
                {n}
              </div>
            ))}
          </div>
          <button
            aria-label="Siguiente"
            className="hidden rounded-md border border-border p-2 text-primary hover:bg-accent md:block"
          >
            <IconArrowRight className="size-5" />
          </button>
        </div>
      </section>

      {/* CTA maltrato */}
      <section className="bg-roan-950 py-20">
        <div className="mx-auto flex max-w-[664px] flex-col items-center gap-5 px-6 text-center">
          <h2 className="text-[24px] font-bold leading-10 tracking-[-0.75px] text-white md:text-[28px]">
            ¿Has presenciado un caso de maltrato animal?
          </h2>
          <p className="text-base leading-6 text-roan-200">
            Tu reporte puede marcar la diferencia entre la vida y el
            sufrimiento. Actúa ahora y forma parte de la solución.
          </p>
          <Button
            asChild
            className="mt-3 bg-secondary text-primary hover:bg-accent"
          >
            <Link href="/reportar">Reportar una Incidencia</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
