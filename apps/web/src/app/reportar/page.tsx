"use client";

import { useState, type ReactNode } from "react";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
const imgIconBase = "/assets/figma/asset-c6af7e1e-2b6e-4134-97e4-fbd3316d4c74.svg";
const imgIconSearch = "/assets/figma/asset-b21e2898-8374-4e90-ac50-dc5322e6bbf6.svg";
const imgIconDog = "/assets/figma/asset-43856ddd-1295-4d52-a57d-923aaa66eb11.svg";
const imgIconAlert = "/assets/figma/asset-4fcc69ee-a32f-4dc7-bb6a-4766986cf8ae.svg";
const imgIconTruck = "/assets/figma/asset-b3dfdc30-0d02-4fa5-b7bc-f2d56b7e0904.svg";
const imgIconHome = "/assets/figma/asset-eb880acd-a4d6-4e38-b81f-4c3796d48830.svg";
const imgIconPlus = "/assets/figma/asset-9df70644-c08b-49ae-9938-917f2bb13d08.svg";
const imgUploadCloud = "/assets/figma/asset-6393be56-7294-4f92-9f4c-b2b547b31777.svg";
const imgMap = "/assets/figma/asset-26bf4a10-eacf-4d5e-a823-7f62b1de20e3.png";
const imgCheck = "/assets/figma/asset-cd8a208a-bc9b-4706-9e11-9ce2803b7723.svg";
const imgChevron = "/assets/figma/asset-137fa0c3-63eb-4713-904f-e21cc10fae67.svg";
const imgCopy = "/assets/figma/asset-00bdee7c-2df0-4cf9-9b54-8bc7fbe0c9a6.svg";
const imgManWithDog = "/assets/figma/asset-ea870b75-56e4-4fcd-9818-524b2fbb36f7.svg";

const steps = ["Tipo", "Detalles", "Ubicacion", "Contacto", "Resumen"];

const reportTypes = [
  {
    id: "perdido",
    title: "Animal Perdido",
    description: "Reporta la desaparicion de tu mascota o un animal que conozcas",
    icon: imgIconSearch,
  },
  {
    id: "encontrado",
    title: "Animal Encontrado",
    description: "Reporta un animal que has encontrado y podria estar perdido",
    icon: imgIconDog,
  },
  {
    id: "maltrato",
    title: "Maltrato Animal",
    description: "Reporta casos de abuso o maltrato contra animales",
    icon: imgIconAlert,
  },
  {
    id: "emergencia",
    title: "Emergencia Animal",
    description: "Reporta animales heridos o en situacion de peligro inmediato",
    icon: imgIconTruck,
  },
  {
    id: "sin-hogar",
    title: "Animal sin Hogar",
    description: "Reporta animales callejeros que necesitan atencion o un hogar",
    icon: imgIconHome,
  },
  {
    id: "otro",
    title: "Otro tipo",
    description: "Reporta cualquier otra situacion relacionada con animales",
    icon: imgIconPlus,
  },
];

const detailTips = [
  "Busca buena iluminacion para que se aprecien los detalles",
  "Evita usar zoom digital, mejor acercate al animal",
  "Incluye al entorno para marcar el contexto de la situacion",
];

const incidentTips = [
  "Describe la condicion fisica del animal (heridas visibles, comportamiento)",
  "Menciona si el animal llevaba collar o alguna identificacion",
  "Indica si existian testigos y su relacion con el incidente",
  "Cualquier otra informacion relevante que pueda ayudar",
];

const summaryItems = [
  { label: "Tipo de reporte:", value: "Herido/Atropello" },
  { label: "Fecha de envio:", value: "24/06/2023 - 15:32" },
  { label: "Estado:", value: "Recibido" },
];


function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      {steps.map((step, index) => {
        const isComplete = index < currentStep - 1;
        const isCurrent = index === currentStep - 1;
        return (
          <div className="flex items-center gap-4" key={step}>
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  isComplete
                    ? ""
                    : isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
                style={
                  isComplete
                    ? {
                        backgroundColor: "#16a34a",
                        color: "#faf7f2",
                      }
                    : undefined
                }
              >
                {index + 1}
              </div>
                <span
                  className={`font-medium ${
                    isComplete ? "" : "text-primary"
                  }`}
                  style={isComplete ? { color: "#16a34a" } : undefined}
                >
                  {step}
                </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`hidden h-px w-14 rounded-full sm:block ${
                  index < currentStep - 1 ? "bg-success" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Badge({ selectedType }: { selectedType: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs text-primary">
      <span className="font-medium">Tipo de reporte seleccionado:</span>
      <span className="font-semibold">{selectedType}</span>
    </div>
  );
}

function InputField({
  label,
  placeholder,
  optional,
  rightElement,
}: {
  label: string;
  placeholder: string;
  optional?: boolean;
  rightElement?: ReactNode;
}) {
  return (
    <label className="flex w-full flex-col gap-2 text-sm text-primary">
      <span className="font-medium">
        {label} {optional ? <span className="text-muted-foreground">(opcional)</span> : ""}
      </span>
      <div className="flex items-center gap-2">
        <input
          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-primary placeholder:text-muted-foreground"
          placeholder={placeholder}
        />
        {rightElement}
      </div>
    </label>
  );
}

function SelectField({
  label,
  placeholder,
  required,
}: {
  label: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="flex w-full flex-col gap-2 text-sm text-primary">
      <span className="font-medium">
        {label} {required ? <span className="text-primary">*</span> : ""}
      </span>
      <div className="relative">
        <select className="w-full appearance-none rounded-md border border-border bg-white px-3 py-2 pr-10 text-sm text-muted-foreground">
          <option>{placeholder}</option>
        </select>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.6"
          />
        </svg>
      </div>
    </label>
  );
}

function ActionBar({
  currentStep,
  onBack,
  onNext,
}: {
  currentStep: number;
  onBack: () => void;
  onNext: () => void;
}) {
  if (currentStep >= steps.length) {
    return null;
  }

  const nextLabel = currentStep === 4 ? "Enviar Reporte" : "Continuar";

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-white/95 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            currentStep === 1
              ? "cursor-not-allowed text-muted-foreground"
              : "bg-muted text-primary transition-colors hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          }`}
          disabled={currentStep === 1}
          onClick={onBack}
        >
          Atras
        </button>
        <button
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={onNext}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  );
}

export default function ReportWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedType, setSelectedType] = useState(reportTypes[0].title);
  const [followUp, setFollowUp] = useState(false);
  const [cedula, setCedula] = useState("");
  const [isCedulaValidated, setIsCedulaValidated] = useState(false);

  const handleNext = () => {
    setCurrentStep((step) => Math.min(step + 1, steps.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setCurrentStep((step) => Math.max(step - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-background text-foreground">
      <SiteHeader />
      <main className="pb-24">
        <section className="mx-auto max-w-6xl px-6 py-10">
          {currentStep > 1 && <Badge selectedType={selectedType} />}
          <div className="mt-4">
            {currentStep === 1 && (
              <>
                <h1 className="text-2xl font-semibold text-primary">
                  ¿Que deseas reportar?
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Selecciona el tipo de incidente que quieres reportar para
                  comenzar el proceso.
                </p>
              </>
            )}
            {currentStep === 2 && (
              <>
                <h1 className="text-2xl font-semibold text-primary">
                  Cuentanos que ocurrio
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Detalla los pormenores del incidente para poder brindar la
                  asistencia adecuada.
                </p>
              </>
            )}
            {currentStep === 3 && (
              <>
                <h1 className="text-2xl font-semibold text-primary">
                  Ubicacion del incidente
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Ingresa los detalles de la ubicacion exacta para facilitar la
                  identificacion y busqueda.
                </p>
              </>
            )}
            {currentStep === 4 && (
              <>
                <h1 className="text-2xl font-semibold text-primary">
                  Datos para notificaciones
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Por favor, proporcione sus datos de contacto para recibir
                  notificaciones sobre el estado de su reporte.
                </p>
              </>
            )}
            {currentStep === 5 && (
              <>
                <h1 className="text-2xl font-semibold text-primary">
                  Datos para notificaciones
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Por favor, proporcione sus datos de contacto para recibir
                  notificaciones sobre el estado de su reporte.
                </p>
              </>
            )}
          </div>
          <div className="mt-6">
            <Stepper currentStep={currentStep} />
          </div>
        </section>

        {currentStep === 1 && (
          <section className="mx-auto max-w-6xl px-6 pb-16">
            <div className="grid gap-6 md:grid-cols-2">
              {reportTypes.map((type) => {
                const isSelected = selectedType === type.title;
                return (
                  <button
                    className={`flex h-full flex-col items-center rounded-lg border border-border bg-white px-6 py-8 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                      isSelected ? "ring-2 ring-primary" : "hover:border-primary/40"
                    }`}
                    key={type.id}
                    onClick={() => setSelectedType(type.title)}
                    type="button"
                  >
                    <div className="relative flex h-[90px] w-[90px] items-center justify-center">
                      <img
                        alt=""
                        className="absolute inset-0 h-full w-full object-contain"
                        src={imgIconBase}
                      />
                      <img
                        alt=""
                        className="relative z-10 h-10 w-10"
                        src={type.icon}
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-primary">
                      {type.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {type.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {currentStep === 2 && (
          <section className="mx-auto max-w-5xl space-y-6 px-6 pb-16">
            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-primary">
                ¿Tienes evidencias fotograficas o de video?
              </h2>
              <div className="mt-4 rounded-lg bg-muted px-4 py-3 text-xs text-muted-foreground">
                <p className="font-semibold text-primary">Consejos para mejores fotografias:</p>
                <ul className="mt-2 space-y-1">
                  {detailTips.map((tip) => (
                    <li key={tip}>• {tip}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 rounded-lg border border-dashed border-border bg-white px-6 py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <img alt="" className="h-5 w-5" src={imgUploadCloud} />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Arrastra y suelta archivos aqui o
                </p>
                <button className="mt-3 rounded-md border border-border px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  Seleccionar archivos
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-primary">Horario del incidente</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Indica cuando ocurrio el incidente lo mas preciso posible.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
                <InputField label="Fecha" placeholder="06 Octubre, 2023" />
                <InputField label="Hora" placeholder="14:55" />
                <button className="h-10 self-end rounded-md border border-border px-4 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  Cambiar horario
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-primary">Descripcion del incidente</h2>
              <div className="mt-4 rounded-lg bg-muted px-4 py-3 text-xs text-muted-foreground">
                <p className="font-semibold text-primary">Consejos para tu descripcion:</p>
                <ul className="mt-2 space-y-1">
                  {incidentTips.map((tip) => (
                    <li key={tip}>• {tip}</li>
                  ))}
                </ul>
              </div>
              <textarea
                className="mt-4 w-full rounded-lg border border-border px-4 py-3 text-sm text-primary placeholder:text-muted-foreground"
                placeholder="Describe con detalle lo que ocurrio..."
                rows={4}
              />
            </div>

            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-primary">Detalles adicionales</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <SelectField label="Especie" placeholder="Seleccionar" required />
                <InputField label="Raza" placeholder="Escribe la raza del animal" optional />
                <InputField
                  label="Color del animal"
                  placeholder="Ej: Negro con manchas blancas"
                />
                <SelectField label="Tamano aproximado" placeholder="Seleccionar" />
                <InputField
                  label="Placa/Identificacion"
                  placeholder="Numero o texto en la placa"
                  optional
                />
                <div className="flex flex-col gap-3 text-sm text-primary">
                  <span className="font-medium">¿Hay crias? (opcional)</span>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    {["Si", "No", "No se"].map((option) => (
                      <label className="flex items-center gap-2" key={option}>
                        <input
                          className="h-4 w-4 accent-primary"
                          name="crias"
                          type="radio"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-6 rounded-lg bg-muted px-4 py-3 text-xs text-muted-foreground">
                <span className="font-semibold text-primary">Aviso importante:</span>
                <span>
                  {" "}Para denuncias, evite incluir datos personales de terceros.
                  Describe unicamente los hechos observables de manera objetiva.
                </span>
              </div>
            </div>
          </section>
        )}

        {currentStep === 3 && (
          <section className="mx-auto max-w-5xl space-y-6 px-6 pb-16">
            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-base font-semibold text-primary">
                Ubicacion del incidente
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Por favor, indique la ubicacion exacta donde ocurrio el
                incidente. Puede usar el boton para detectar automaticamente su
                ubicacion o mover el pin en el mapa para seleccionar manualmente.
              </p>
              <button className="mt-4 inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                <span className="h-4 w-4 rounded-full border border-primary" />
                Usar mi ubicacion
              </button>
              <div className="mt-6 overflow-hidden rounded-lg border border-border">
                <img alt="Mapa" className="h-72 w-full object-cover" src={imgMap} />
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InputField label="Direccion" placeholder="Av. Constitucion 1523, Centro" />
                <InputField label="Ciudad" placeholder="Santo Domingo" />
                <InputField label="Estado/Provincia" placeholder="Santo Domingo" />
                <InputField label="Codigo Postal" placeholder="44100" />
              </div>
              <label className="mt-6 flex flex-col gap-2 text-sm text-primary">
                <span className="font-medium">
                  Punto de referencia <span className="text-muted-foreground">(opcional)</span>
                </span>
                <textarea
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm text-primary placeholder:text-muted-foreground"
                  placeholder="Proporcione detalles adicionales que ayuden a identificar el lugar exacto"
                  rows={3}
                />
              </label>
              <p className="mt-2 text-xs italic text-muted-foreground">
                Ejemplo: "Frente al supermercado Mercadona" o "En la esquina con
                la calle Reforma".
              </p>
            </div>
          </section>
        )}

        {currentStep === 4 && (
          <section className="mx-auto max-w-5xl space-y-6 px-6 pb-16">
            <div className="rounded-lg border border-border bg-white p-6">
              <div className="flex items-center justify-between gap-6">
                <p className="text-sm font-semibold text-primary">
                  ¿Deseas dar seguimiento y recibir notificaciones sobre el estado
                  de la incidencia reportada?
                </p>
                <button
                  aria-pressed={followUp}
                  className={`relative h-6 w-11 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                    followUp ? "bg-success" : "bg-muted"
                  }`}
                  onClick={() => setFollowUp((value) => !value)}
                  type="button"
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                      followUp ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>

            {followUp && (
              <div className="rounded-lg border border-border bg-white p-6">
                <h2 className="text-base font-semibold text-primary">Datos personales</h2>
                <div className="mt-4 flex flex-col gap-4">
                  <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
                    <label className="flex w-full flex-col gap-2 text-sm text-primary">
                      <span className="font-medium">Cédula</span>
                      <div className="relative">
                        <input
                          className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-primary placeholder:text-muted-foreground"
                          placeholder="000-000000-0"
                          type="text"
                          value={cedula}
                          onChange={(event) => {
                            const digits = event.target.value.replace(/\D/g, "").slice(0, 10);
                            const formatted = [
                              digits.slice(0, 3),
                              digits.slice(3, 9),
                              digits.slice(9, 10),
                            ]
                              .filter(Boolean)
                              .join("-");
                            setCedula(formatted);
                            setIsCedulaValidated(false);
                          }}
                        />
                        <button
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-primary px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          type="button"
                          onClick={() => {
                            const digits = cedula.replace(/\D/g, "");
                            setIsCedulaValidated(digits.length === 10);
                          }}
                        >
                          Validar
                        </button>
                      </div>
                    </label>
                    {isCedulaValidated ? (
                      <label className="flex w-full flex-col gap-2 text-sm text-primary">
                        <span className="font-medium">Su primer nombre es</span>
                        <input
                          className="rounded-md border border-border bg-muted px-3 py-2 text-sm text-primary"
                          readOnly
                          value="María"
                        />
                      </label>
                    ) : null}
                  </div>
                </div>
                <h2 className="mt-6 text-base font-semibold text-primary">Contacto</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <InputField
                    label="Correo electronico"
                    placeholder="Ingrese su correo electronico"
                  />
                  <InputField
                    label="Numero de telefono (WhatsApp)"
                    placeholder="+1 000 - 000 - 0000"
                  />
                </div>
                <label className="mt-6 flex items-start gap-3 text-sm text-muted-foreground">
                  <input className="mt-1 h-4 w-4 accent-primary" type="checkbox" />
                  <span>
                    Acepto que Portal ALFA utilice mis datos para el seguimiento de
                    este caso y acepto los <span className="font-medium text-primary">terminos de privacidad</span>.
                  </span>
                </label>
              </div>
            )}

            <p className="text-xs italic text-muted-foreground">
              * Todos los campos son obligatorios. Sus datos seran tratados con
              confidencialidad segun nuestra politica de privacidad.
            </p>
          </section>
        )}

        {currentStep === 5 && (
          <section className="mx-auto max-w-5xl space-y-6 px-6 pb-16">
            <div className="rounded-lg border border-border bg-white p-10">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success">
                  <img alt="" className="h-6 w-6" src={imgCheck} />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-primary">
                  Reporte recibido
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Su reporte ha sido enviado correctamente. Gracias por contribuir
                  al bienestar animal.
                </p>
              </div>
              <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
                <div className="flex items-center justify-center rounded-lg bg-white p-4">
                  <img alt="Man with dog" className="h-48 w-auto" src={imgManWithDog} />
                </div>
                <div className="rounded-lg bg-muted p-6 text-center">
                  <p className="text-xs font-semibold text-muted-foreground">
                    ID del Reporte:
                  </p>
                  <p className="mt-2 text-2xl font-bold text-primary">INC-23875649</p>
                  <button className="mt-3 inline-flex items-center gap-2 rounded-md border border-border bg-white px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    <img alt="" className="h-4 w-4" src={imgCopy} />
                    Copiar ID
                  </button>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Guarde este identificador para consultas futuras
                  </p>
                </div>
              </div>
              <div className="mt-6 rounded-lg border border-border bg-white px-6 py-4">
                <div className="grid gap-4 text-sm text-muted-foreground md:grid-cols-3">
                  {summaryItems.map((item) => (
                    <div key={item.label}>
                      <p>{item.label}</p>
                      <p className="font-semibold text-primary">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-center text-sm text-primary">
                Recibira una notificacion por correo electronico y whatsapp con
                los detalles de su reporte y proximos pasos. Nuestro equipo
                revisara su caso a la brevedad.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  Ver directorios
                </button>
                <button
                  className="rounded-md bg-muted px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={() => setCurrentStep(1)}
                >
                  Volver al inicio
                </button>
              </div>
              <div className="my-8 h-px w-full bg-border" />
              <p className="text-center text-sm text-muted-foreground">
                ¿Tiene alguna pregunta? <span className="font-medium text-primary">Contactenos</span> o
                visite nuestra seccion de <span className="font-medium text-primary">Preguntas Frecuentes</span>.
              </p>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
      <ActionBar currentStep={currentStep} onBack={handleBack} onNext={handleNext} />
    </div>
  );
}
