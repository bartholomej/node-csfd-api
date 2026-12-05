import type { CSFDScreening } from './global';

export interface CSFDCreator {
  id: number;
  name: string;
  birthday: string | null;
  birthplace: string;
  photo: string;
  age: number | string;
  bio: string;
  films: CSFDCreatorScreening[];
}

export interface CSFDCreatorScreening extends Omit<CSFDScreening, 'url'> {
  /** ČSFD's notes on the credit, e.g. "archivní záběry", "vypravěč", "průvodce" */
  notes: string[];
}
