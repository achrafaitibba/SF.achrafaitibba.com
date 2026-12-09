import type { Species, SpeciesEntry, SpeciesPhoto } from '../types-species';
import speciesA from './species-a.json';
import speciesB from './species-b.json';
import speciesC from './species-c.json';
import speciesD from './species-d.json';
import speciesE from './species-e.json';
import speciesF from './species-f.json';
import photoData from './species-photos.json';

const RAW = [
  ...(speciesA as Species[]),
  ...(speciesB as Species[]),
  ...(speciesC as Species[]),
  ...(speciesD as Species[]),
  ...(speciesE as Species[]),
  ...(speciesF as Species[]),
];

const PHOTOS = photoData as Record<string, SpeciesPhoto[]>;

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Every species, with its photo credit and a family label for the filter. */
export const SPECIES: SpeciesEntry[] = RAW.map((s) => ({
  ...s,
  familyGroup: s.family.split('—')[0].trim(),
  photos: PHOTOS[s.id] ?? [],
})).sort((a, b) => a.english.localeCompare(b.english));

export const FAMILIES = [...new Set(SPECIES.map((s) => s.family))].sort((a, b) =>
  a.localeCompare(b),
);

export const COASTS = ['Atlantic', 'Mediterranean'] as const;

export function statusClass(status: string): string {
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
