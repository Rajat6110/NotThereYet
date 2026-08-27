export type WizardLocation = {
  id: string;
  name: string;
  country: string;
  region: string | null;
  latitude: number;
  longitude: number;
};

export type WizardPerson = { id: string; name: string };