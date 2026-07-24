import type { Metadata } from "next";
import Link from "next/link";
import { IconCheck } from "@/components/site/icons";
import { Button } from "@/components/ui/button";
import { SuggestInstitution } from "./suggest-institution";

export const metadata: Metadata = {
  title: "Directorios — ALFA",
};

const CATEGORIES = [
  {
    slug: "albergues",
    title: "Albergues",
    img: "/assets/dir_imgRectangle6.jpg",
    description:
      "Espacios temporales donde se brinda refugio, alimentación y cuidados básicos a animales rescatados mientras se busca una solución permanente.",
    bullets: ["Refugio temporal", "Cuidados básicos", "Programas de rehabilitación"],
  },
  {
    slug: "clinicas",
    title: "Clínicas veterinarias",
    img: "/assets/dir_imgRectangle7.jpg",
    description:
      "Centros médicos especializados en la atención de animales donde se ofrecen servicios de diagnóstico, tratamiento y prevención de enfermedades.",
    bullets: [
      "Atención de emergencias",
      "Servicios médicos especializados",
      "Programas de esterilización",
    ],
  },
  {
    slug: "refugios-adopcion",
    title: "Refugios y casas de adopción",
    img: "/assets/imgRectangle8.jpg",
    description:
      "Organizaciones dedicadas al rescate y rehabilitación de animales con el objetivo de encontrarles un hogar permanente a través de programas de adopción responsable.",
    bullets: [
      "Adopciones responsables",
      "Seguimiento post-adopción",
      "Programas educativos",
    ],
  },
];

export default function DirectoriosHubPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1160px] px-6 py-14">
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-3 text-center">
          <h1 className="text-[28px] font-bold leading-10 tracking-[-0.75px] text-primary">
            Directorios
          </h1>
          <p className="text-base leading-6 text-secondary-foreground">
            Encuentra información de contacto y servicios de diferentes
            instituciones que pueden ayudarte con el cuidado y protección de
            animales en situación de vulnerabilidad.
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center gap-6 md:flex-row md:items-stretch md:justify-center">
          {CATEGORIES.map((c) => (
            <div
              key={c.slug}
              className="flex w-full max-w-[369px] flex-col rounded-lg border border-border bg-card py-6 shadow-sm"
            >
              <div className="px-6">
                <div className="relative h-[150px] w-full overflow-hidden rounded-[8px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.img}
                    alt={c.title}
                    className="size-full object-cover"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-6 pb-4">
                <h2 className="text-[20px] font-semibold leading-tight tracking-[-0.6px] text-primary">
                  {c.title}
                </h2>
                <p className="text-sm leading-5 text-secondary-foreground">
                  {c.description}
                </p>
              </div>
              <ul className="flex flex-col gap-2 px-6">
                {c.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <IconCheck className="size-[17px] text-success" />
                    <span className="text-sm leading-5 text-secondary-foreground">
                      {b}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex justify-center px-6">
                <Button asChild className="w-full">
                  <Link href={`/directorios/${c.slug}`}>Ver directorio</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-16 flex max-w-[720px] flex-col items-center gap-3 text-center">
          <h2 className="text-[22px] font-bold leading-8 tracking-[-0.6px] text-primary">
            ¿Conoces alguna institución que debería estar en nuestros
            directorios?
          </h2>
          <p className="text-sm leading-6 text-secondary-foreground">
            Ayúdanos a ampliar nuestra red de apoyo para animales en situación
            de vulnerabilidad. Si conoces alguna institución que no aparece en
            nuestros directorios, puedes recomendarla para que sea incluida.
          </p>
          <SuggestInstitution />
        </div>
      </div>
    </div>
  );
}
