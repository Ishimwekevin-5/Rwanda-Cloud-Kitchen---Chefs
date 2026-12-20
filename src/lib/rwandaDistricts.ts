export type ProvinceId = 'kigali' | 'east' | 'north' | 'south' | 'west';

export interface RwandaProvince {
  id: ProvinceId;
  labels: {
    rw: string;
    en: string;
    fr: string;
  };
  districts: readonly string[];
}

export const RWANDA_PROVINCES: readonly RwandaProvince[] = [
  {
    id: 'kigali',
    labels: {
      rw: 'Umujyi wa Kigali',
      en: 'Kigali City',
      fr: 'Ville de Kigali',
    },
    districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
  },
  {
    id: 'east',
    labels: {
      rw: 'Iburasirazuba',
      en: 'Eastern Province',
      fr: 'Province de l’Est',
    },
    districts: [
      'Bugesera',
      'Gatsibo',
      'Kayonza',
      'Kirehe',
      'Ngoma',
      'Nyagatare',
      'Rwamagana',
    ],
  },
  {
    id: 'north',
    labels: {
      rw: 'Amajyaruguru',
      en: 'Northern Province',
      fr: 'Province du Nord',
    },
    districts: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
  },
  {
    id: 'south',
    labels: {
      rw: 'Amajyepfo',
      en: 'Southern Province',
      fr: 'Province du Sud',
    },
    districts: [
      'Gisagara',
      'Huye',
      'Kamonyi',
      'Muhanga',
      'Nyamagabe',
      'Nyanza',
      'Nyaruguru',
      'Ruhango',
    ],
  },
  {
    id: 'west',
    labels: {
      rw: 'Iburengerazuba',
      en: 'Western Province',
      fr: 'Province de l’Ouest',
    },
    districts: [
      'Karongi',
      'Ngororero',
      'Nyabihu',
      'Nyamasheke',
      'Rubavu',
      'Rusizi',
      'Rutsiro',
    ],
  },
] as const;

export const ALL_RWANDA_DISTRICTS: readonly string[] = RWANDA_PROVINCES.flatMap(
  (province) => province.districts
);

export const DEFAULT_DISTRICT = 'Gasabo';
