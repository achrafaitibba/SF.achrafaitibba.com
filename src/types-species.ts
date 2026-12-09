export type SpeciesStatus =
  | 'Legal'
  | 'No minimum listed'
  | 'Protected'
  | 'Regulated'
  | 'Closed Jul–Aug';

export type Coast = 'Atlantic' | 'Mediterranean';

export interface Species {
  id: string;
  english: string;
  french: string;
  scientific: string;
  family: string;
  localNames: string[];
  minSize: string;
  minSizeCm: number | null;
  legalNote: string;
  status: SpeciesStatus;
  depth: string;
  coasts: Coast[];
  habitat: string;
  season: string;
  bestMonths: number[];
  spawnMonths: number[];
  closedMonths: number[];
  conditions: string;
  approach: string;
  identification: string;
  notes: string;
  iucn: string;
  refs: string[];
}

export interface SpeciesPhoto {
  photo: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  width: number;
}

export interface SpeciesEntry extends Species {
  familyGroup: string;
  photos: SpeciesPhoto[];
  /** canonical English family label, used as the filter value */
  familyKey: string;
  /** localised primary name (English, French or the first Darija name) */
  displayName: string;
  /** localised secondary name (the other European name) */
  secondaryName: string;
}
