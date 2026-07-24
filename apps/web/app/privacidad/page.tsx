import type { Metadata } from "next";
import Link from "next/link";
import { IconCheck } from "@/components/site/icons";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Política de privacidad — ALFA",
};

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 text-[20px] font-semibold tracking-[-0.5px] text-primary">
      {children}
    </h2>
  );
}

function InfoRow({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold text-primary">{title}</p>
      <p className="text-sm leading-6 text-secondary-foreground">{text}</p>
    </div>
  );
}

function SecurityCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-md border border-border bg-roan-50 p-4">
      <p className="text-sm font-semibold text-primary">{title}</p>
      <p className="mt-1 text-sm leading-5 text-secondary-foreground">{text}</p>
    </div>
  );
}

const PURPOSES = [
  "Gestionar y dar seguimiento a las incidencias reportadas relacionadas con el bienestar animal.",
  "Coordinar respuestas y asistencia entre nuestra red de colaboradores y voluntarios.",
  "Enviarle actualizaciones sobre el estado de las incidencias reportadas.",
  "Generar estadísticas anónimas para análisis internos y mejora de nuestros servicios.",
  "Mejorar y personalizar su experiencia en nuestra plataforma.",
];

const RIGHTS = [
  { t: "Acceso", d: "Derecho a solicitar copias de sus datos personales." },
  { t: "Rectificación", d: "Derecho a corregir datos inexactos o incompletos." },
  { t: "Supresión", d: "Derecho a solicitar la eliminación de sus datos." },
  { t: "Limitación", d: "Derecho a solicitar la restricción del procesamiento." },
  { t: "Portabilidad", d: "Derecho a transferir datos a otro servicio." },
  { t: "Oposición", d: "Derecho a oponerse al procesamiento de sus datos." },
];

export default function PrivacidadPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[860px] px-6 py-12">
        <h1 className="text-[28px] font-bold leading-10 tracking-[-0.75px] text-primary">
          Política de privacidad y términos de uso
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Última actualización: 15 de octubre de 2023
        </p>

        <H2>1. Información que recopilamos</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          En Portal ALFA, nos comprometemos a proteger su privacidad y a ser
          transparentes sobre cómo utilizamos sus datos. Recopilamos la
          siguiente información:
        </p>
        <InfoRow
          title="Información personal:"
          text="Nombre, dirección de correo electrónico y número de teléfono cuando reporta una incidencia o se registra en nuestra plataforma."
        />
        <InfoRow
          title="Datos de ubicación:"
          text="Ubicación geográfica cuando reporta una incidencia para poder localizar correctamente el lugar del suceso."
        />
        <InfoRow
          title="Contenido multimedia:"
          text="Fotografías o videos que suba relacionados con las incidencias reportadas."
        />
        <InfoRow
          title="Información del dispositivo:"
          text="Tipo de dispositivo, sistema operativo y navegador que utiliza para acceder a nuestros servicios."
        />
        <div className="mt-4 rounded-md border border-roan-500/40 bg-accent/50 p-4 text-sm leading-6 text-primary">
          Nunca compartiremos su información personal con terceros sin su
          consentimiento explícito, excepto cuando sea requerido por ley o para
          proteger nuestros derechos.
        </div>

        <H2>2. Finalidad de la recopilación de datos</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Utilizamos la información recopilada para:
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {PURPOSES.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <IconCheck className="mt-1 size-4 shrink-0 text-success" />
              <span className="text-sm leading-6 text-secondary-foreground">
                {p}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-md bg-roan-50 p-4">
          <p className="text-sm font-semibold text-primary">
            Tiempo de conservación de datos
          </p>
          <p className="mt-1 text-sm leading-6 text-secondary-foreground">
            Conservamos sus datos personales durante el tiempo necesario para
            cumplir con los fines para los que fueron recopilados, a menos que
            se requiera o permita un período de retención más largo por ley.
          </p>
        </div>

        <H2>3. Seguridad de sus datos</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Implementamos medidas de seguridad técnicas y organizativas para
          proteger sus datos personales contra acceso no autorizado,
          modificación, divulgación o destrucción:
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <SecurityCard
            title="Encriptación SSL"
            text="Toda la información transmitida entre su dispositivo y nuestros servidores está protegida mediante encriptación SSL de 256 bits."
          />
          <SecurityCard
            title="Acceso restringido"
            text="Solo personal autorizado tiene acceso a los datos personales, bajo estrictos protocolos de confidencialidad."
          />
          <SecurityCard
            title="Servidores seguros"
            text="Nuestros servidores están protegidos por firewalls y sistemas de detección de intrusiones actualizados regularmente."
          />
          <SecurityCard
            title="Copias de seguridad"
            text="Realizamos copias de seguridad periódicas para garantizar la recuperación de datos en caso de incidentes."
          />
        </div>
        <div className="mt-4 rounded-md border border-roan-500/40 bg-accent/50 p-4">
          <p className="text-sm font-semibold text-primary">Importante</p>
          <p className="mt-1 text-sm leading-6 text-secondary-foreground">
            A pesar de nuestras medidas de seguridad, ningún método de
            transmisión por Internet o almacenamiento electrónico es 100%
            seguro. No podemos garantizar la seguridad absoluta de sus datos.
          </p>
        </div>

        <H2>4. Sus derechos</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Como usuario de Portal ALFA, tiene los siguientes derechos respecto a
          sus datos personales:
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RIGHTS.map((r) => (
            <div key={r.t} className="rounded-md border border-border p-4">
              <p className="text-sm font-semibold text-primary">{r.t}</p>
              <p className="mt-1 text-sm leading-5 text-secondary-foreground">
                {r.d}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-secondary-foreground">
          Para ejercer cualquiera de estos derechos, puede ponerse en contacto
          con nosotros a través del correo electrónico privacidad@portalalfa.org
          o mediante el formulario de contacto disponible en nuestra plataforma.
        </p>

        <div id="terminos" />
        <H2>5. Cookies y tecnologías similares</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Utilizamos cookies y tecnologías similares para mejorar su experiencia
          en nuestra plataforma, analizar el tráfico y personalizar el
          contenido. Puede gestionar sus preferencias de cookies a través de la
          configuración de su navegador.
        </p>
        <p className="mt-3 text-sm font-semibold text-primary">
          Tipos de cookies que utilizamos:
        </p>
        <InfoRow
          title="Cookies esenciales:"
          text="Necesarias para el funcionamiento básico de la plataforma."
        />
        <InfoRow
          title="Cookies analíticas:"
          text="Nos ayudan a entender cómo interactúan los usuarios con nuestra plataforma."
        />
        <InfoRow
          title="Cookies funcionales:"
          text="Permiten recordar sus preferencias y opciones."
        />
        <InfoRow
          title="Cookies de terceros:"
          text="Colocadas por servicios externos que utilizamos, como Google Analytics."
        />

        <H2>6. Cambios en la política de privacidad</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Podemos actualizar nuestra política de privacidad periódicamente para
          reflejar cambios en nuestras prácticas de información o por otros
          motivos operativos, legales o regulatorios. Le notificaremos cualquier
          cambio significativo mediante un aviso visible en nuestra plataforma o
          por correo electrónico.
        </p>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Es su responsabilidad revisar periódicamente nuestra política de
          privacidad para estar informado sobre cómo protegemos su información.
        </p>

        <H2>7. Contacto</H2>
        <p className="mt-3 text-sm leading-6 text-secondary-foreground">
          Si tiene preguntas, comentarios o inquietudes sobre nuestra política
          de privacidad o sobre cómo manejamos sus datos personales, no dude en
          ponerse en contacto con nuestro Delegado de Protección de Datos:
        </p>
        <div className="mt-4 flex items-center gap-3 rounded-md border border-border p-4">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-primary">
            MS
          </span>
          <div>
            <p className="text-sm font-semibold text-primary">María Sánchez</p>
            <p className="text-xs text-muted-foreground">
              Delegada de Protección de Datos
            </p>
            <p className="text-xs text-muted-foreground">dpo@portalalfa.org</p>
          </div>
        </div>

        <div className="mt-10 rounded-lg bg-roan-50 p-6 text-center">
          <p className="text-sm font-medium text-primary">
            ¿Ha detectado algún problema con nuestra política de privacidad o
            quiere reportar una incidencia?
          </p>
          <Button asChild className="mt-3">
            <Link href="/reportar">Reportar incidencia</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
