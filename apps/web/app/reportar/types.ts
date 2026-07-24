export interface WizardData {
  type: string;
  files: File[];
  incidentDate: string;
  incidentTime: string;
  description: string;
  species: string;
  breed: string;
  color: string;
  size: string;
  tagId: string;
  hasOffspring: string;
  lat: number | null;
  lng: number | null;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  reference: string;
  wantsNotifications: boolean;
  cedula: string;
  fullName: string;
  email: string;
  phone: string;
  consentAccepted: boolean;
}

export interface SubmitResult {
  publicId: string;
  createdAt: string;
}

export const TYPE_OPTIONS = [
  {
    value: "ANIMAL_PERDIDO",
    title: "Animal Perdido",
    description: "Reporta la desaparición de tu mascota o un animal que conozcas",
    icon: "search",
  },
  {
    value: "ANIMAL_ENCONTRADO",
    title: "Animal Encontrado",
    description: "Reporta un animal que has encontrado y podría estar perdido",
    icon: "dog",
  },
  {
    value: "MALTRATO",
    title: "Maltrato Animal",
    description: "Reporta casos de abuso o maltrato contra animales",
    icon: "danger",
  },
  {
    value: "EMERGENCIA",
    title: "Emergencia Animal",
    description: "Reporta animales heridos o en situación de peligro inmediato",
    icon: "truck",
  },
  {
    value: "SIN_HOGAR",
    title: "Animal sin Hogar",
    description: "Reporta animales callejeros que necesitan atención o un hogar",
    icon: "home",
  },
  {
    value: "OTRO",
    title: "Otro tipo",
    description: "Reporta cualquier otra situación relacionada con animales",
    icon: "plus",
  },
] as const;
