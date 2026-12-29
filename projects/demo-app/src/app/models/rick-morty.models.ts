/**
 * Resource endpoints available in the Rick and Morty API explorer.
 */
export type ResourceType = 'characters' | 'episodes' | 'locations';

/**
 * Allowed character status filter values supported by the explorer.
 */
export type StatusFilter = 'alive' | 'dead' | 'unknown';

/**
 * Pagination metadata returned by list endpoints of the Rick and Morty API.
 */
export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

/**
 * Generic paginated response envelope from the Rick and Morty API.
 *
 * @typeParam T - Resource item type inside `results`.
 */
export interface ApiResponse<T> {
  info: ApiInfo;
  results: T[];
}

/**
 * Lightweight link object embedded inside character records.
 */
export interface NamedResourceLink {
  name: string;
  url: string;
}

/**
 * Character entity returned by `GET /api/character`.
 */
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: NamedResourceLink;
  location: NamedResourceLink;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

/**
 * Episode entity returned by `GET /api/episode`.
 */
export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}

/**
 * Location entity returned by `GET /api/location`.
 */
export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

/**
 * Union of all resource records rendered in the explorer table and detail modal.
 */
export type ResourceRecord = Character | Episode | Location;

