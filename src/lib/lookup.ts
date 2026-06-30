import states from '../data/states.json';
import codes from '../data/codes.json';
import regions from '../data/regions.json';
import stats from '../data/stats.json';

export interface Town {
  name: string; slug: string; postalCode: string | null;
}
export interface Lga {
  name: string; slug: string; postalCode: string | null;
  hasCode: boolean; townCount: number; towns: Town[];
}
export interface State {
  id: number; name: string; slug: string; capital: string | null; slogan: string | null;
  region: string; regionSlug: string; created: string | null;
  postalCode: string | null; lat: number | null; lng: number | null;
  lgaCount: number; lgaWithCodeCount: number; townCount: number; lgas: Lga[];
}
export interface CodeLocation {
  town: string; townSlug: string; lga: string; lgaSlug: string;
  state: string; stateSlug: string;
}
export interface CodeEntry {
  code: string; slug: string; locationCount: number; locations: CodeLocation[];
}

export const STATES = states as State[];
export const CODES = codes as CodeEntry[];
export const REGIONS = regions as { name: string; slug: string; stateCount: number; stateNames: string[] }[];
export const STATS = stats as {
  stateCount: number; regionCount: number; lgaCount: number;
  lgaWithCodeCount: number; townCount: number; codedTownCount: number; uniqueCodeCount: number;
};

export const getState = (slug: string) => STATES.find((s) => s.slug === slug);
export const getLga = (state: State | undefined, slug: string) =>
  state?.lgas.find((l) => l.slug === slug);
export const getCode = (code: string) => CODES.find((c) => c.code === code);
