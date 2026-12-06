import type { CSFDFilmTypes, CSFDScreening } from './global';

export interface CSFDCreator {
  id: number;
  name: string;
  birthday: string | null;
  birthplace: string;
  photo: string;
  age: number | string;
  bio: string;
  /** The first role on the profile, the creator's main one */
  films: CSFDCreatorScreening[];
  /** Every role on the profile */
  filmography: CSFDFilmography;
}

export interface CSFDCreatorScreening extends Omit<CSFDScreening, 'url'> {
  /** ČSFD's notes on the credit, e.g. "archivní záběry", "vypravěč", "průvodce" */
  notes: string[];
  /** The table it is listed in on the profile, `null` under a heading this library doesn't know */
  category: CSFDCreatorCategory | null;
}

/** ČSFD splits each role into tables: Filmy, Krátkometrážní, Seriály, Pořady, Dokumentární, … */
export type CSFDCreatorCategory =
  | 'film'
  | 'short'
  | 'documentary'
  | Extract<
      CSFDFilmTypes,
      'series' | 'tv-show' | 'concert' | 'theatrical' | 'music-video' | 'video-compilation'
    >;

/**
 * Named like a movie's `creators`. `createdBy` is the creator of a series, `performers` are
 * appearances as oneself, mostly in documentaries.
 */
export type CSFDCreatorRole =
  | 'actors'
  | 'directors'
  | 'music'
  | 'writers'
  | 'basedOn'
  | 'cinematography'
  | 'producers'
  | 'filmEditing'
  | 'sound'
  | 'productionDesign'
  | 'makeup'
  | 'costumeDesign'
  | 'createdBy'
  | 'performers'
  | 'casting';

export type CSFDFilmography = Partial<Record<CSFDCreatorRole, CSFDCreatorScreening[]>>;
