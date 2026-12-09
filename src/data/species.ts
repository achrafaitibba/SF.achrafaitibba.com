import type { Species, SpeciesEntry, SpeciesPhoto, SpeciesStatus } from '../types-species';
import type { Locale } from '../i18n/types';
import type { TranslationKey } from '../i18n/en';
import { FAMILY_AR, FAMILY_FR } from './families';
import speciesA from './species-a.json';
import speciesB from './species-b.json';
import speciesC from './species-c.json';
import speciesD from './species-d.json';
import speciesE from './species-e.json';
import speciesF from './species-f.json';
import photoData from './species-photos.json';
import frText from './species-i18n-fr.json';
import arText from './species-i18n-ar.json';

const RAW = [
  ...(speciesA as Species[]),
  ...(speciesB as Species[]),
  ...(speciesC as Species[]),
  ...(speciesD as Species[]),
  ...(speciesE as Species[]),
  ...(speciesF as Species[]),
];

const PHOTOS = photoData as Record<string, SpeciesPhoto[]>;

type SpeciesTextField =
  | 'minSize'
  | 'legalNote'
  | 'depth'
  | 'habitat'
  | 'season'
  | 'conditions'
  | 'approach'
  | 'identification'
  | 'notes'
  | 'iucn';

type SpeciesTranslation = Pick<Species, SpeciesTextField>;
const FR = frText as Record<string, SpeciesTranslation>;
const AR = arText as Record<string, SpeciesTranslation>;

export function familyLabel(family: string, locale: Locale): string {
  if (locale === 'fr') return FAMILY_FR[family] ?? family;
  if (locale === 'ar') return FAMILY_AR[family] ?? family;
  return family;
}

export function statusKey(status: SpeciesStatus): TranslationKey {
  switch (status) {
    case 'Protected':
      return 'status.protected';
    case 'Regulated':
      return 'status.regulated';
    case 'Closed Jul–Aug':
      return 'status.closedJulAug';
    case 'No minimum listed':
      return 'status.noMinimum';
    default:
      return 'status.legal';
  }
}

/** Every species, with its photo credit and a family label for the filter. */
export const SPECIES: SpeciesEntry[] = RAW.map((s) => {
  const native = s.localNames[0] ?? s.english;
  return {
    ...s,
    familyKey: s.family,
    familyGroup: s.family.split('—')[0].trim(),
    photos: PHOTOS[s.id] ?? [],
    displayName: s.english,
    secondaryName: s.french,
    // Keep the first Darija name reachable for the Arabic display name.
    localNames: s.localNames.length ? s.localNames : [native],
  };
}).sort((a, b) => a.english.localeCompare(b.english));

export const FAMILIES = [...new Set(SPECIES.map((s) => s.family))].sort((a, b) =>
  a.localeCompare(b),
);

export const COASTS = ['Atlantic', 'Mediterranean'] as const;

export function statusClass(status: SpeciesStatus): string {
  switch (status) {
    case 'Protected':
      return 'protected';
    case 'Regulated':
      return 'regulated';
    case 'Closed Jul–Aug':
      return 'closed';
    case 'No minimum listed':
      return 'gap';
    default:
      return 'legal';
  }
}

/** Overlay the translated sheet text and the localised display names. */
export function localizeSpecies(entry: SpeciesEntry, locale: Locale): SpeciesEntry {
  if (locale === 'en') return entry;
  const text = locale === 'fr' ? FR[entry.id] : AR[entry.id];
  if (!text) return entry;
  const displayName =
    locale === 'fr' ? entry.french : entry.localNames[0] ?? entry.english;
  const secondaryName = locale === 'fr' ? entry.english : entry.french;
  return {
    ...entry,
    ...text,
    family: familyLabel(entry.familyKey, locale),
    displayName,
    secondaryName,
  };
}
